//! S-Planner core: the timetable-OCR image loops, compiled to WebAssembly.
//!
//! Every function here is a port of the matching function in
//! `js/timetable-ocr.js` and must produce bit-identical output, because the
//! JavaScript version stays as the fallback and the two are tested against each
//! other (`build-tools/test-wasm.mjs`). Arithmetic therefore follows the JS
//! types exactly: `Float32Array` values are `f32`, everything else is `f64`,
//! `Math.round` is `floor(x + 0.5)`, and a store into `Uint8ClampedArray`
//! clamps and rounds half to even.
//!
//! The interface is a plain C ABI over linear memory (no wasm-bindgen): JS
//! calls `alloc`, copies pixels in, calls a function, reads the result back.

#![cfg_attr(target_arch = "wasm32", no_std)]

#[cfg(target_arch = "wasm32")]
extern crate alloc;
#[cfg(target_arch = "wasm32")]
use alloc::vec::Vec;
#[cfg(target_arch = "wasm32")]
use core::panic::PanicInfo;

#[cfg(target_arch = "wasm32")]
mod wasm_alloc {
    //! A bump allocator over the module's own memory. Each OCR call allocates
    //! a few large buffers and `reset` frees them all at once, so a general
    //! purpose allocator would only add code size.
    use core::alloc::{GlobalAlloc, Layout};
    use core::cell::UnsafeCell;

    pub struct Bump {
        next: UnsafeCell<usize>,
    }
    // SAFETY: wasm32-unknown-unknown without the atomics feature is single-threaded.
    unsafe impl Sync for Bump {}

    extern "C" {
        static __heap_base: u8;
    }

    impl Bump {
        pub const fn new() -> Self {
            Bump { next: UnsafeCell::new(0) }
        }
        pub fn reset(&self) {
            unsafe { *self.next.get() = 0 };
        }
    }

    unsafe impl GlobalAlloc for Bump {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let next = &mut *self.next.get();
            if *next == 0 {
                *next = &__heap_base as *const u8 as usize;
            }
            let start = (*next + layout.align() - 1) & !(layout.align() - 1);
            let end = match start.checked_add(layout.size()) {
                Some(e) => e,
                None => return core::ptr::null_mut(),
            };
            let have = core::arch::wasm32::memory_size(0) * 65536;
            if end > have {
                let pages = (end - have + 65535) / 65536;
                if core::arch::wasm32::memory_grow(0, pages) == usize::MAX {
                    return core::ptr::null_mut();
                }
            }
            *next = end;
            start as *mut u8
        }
        unsafe fn dealloc(&self, _ptr: *mut u8, _layout: Layout) {}
    }
}

#[cfg(target_arch = "wasm32")]
#[global_allocator]
static ALLOC: wasm_alloc::Bump = wasm_alloc::Bump::new();

#[cfg(target_arch = "wasm32")]
#[panic_handler]
fn panic(_: &PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}

/* ---------- JS number semantics ---------------------------------------- */

/// `Math.round`: halves go toward +infinity.
#[inline]
fn js_round(x: f64) -> f64 {
    libm_floor(x + 0.5)
}

/// Store into `Uint8ClampedArray`: clamp, then round half to even.
#[inline]
fn clamped_u8(v: f64) -> u8 {
    if !(v > 0.0) {
        return 0; // also NaN
    }
    if v >= 255.0 {
        return 255;
    }
    let f = libm_floor(v);
    let diff = v - f;
    let r = if diff > 0.5 {
        f + 1.0
    } else if diff < 0.5 {
        f
    } else if (f as u32) % 2 == 0 {
        f
    } else {
        f + 1.0
    };
    r as u8
}

#[inline]
fn libm_floor(x: f64) -> f64 {
    // no_std has no f64::floor; values here are small and finite.
    let t = x as i64 as f64;
    if t > x { t - 1.0 } else { t }
}

#[inline]
fn libm_ceil(x: f64) -> f64 {
    let t = x as i64 as f64;
    if t < x { t + 1.0 } else { t }
}

#[inline]
fn clamp(v: f64, lo: f64, hi: f64) -> f64 {
    // Math.max(lo, Math.min(hi, v)) with JS NaN behaviour.
    if v != v { return v; }
    if v < lo { lo } else if v > hi { hi } else { v }
}

/* ---------- prepare(): grayscale, invert, normalise, sharpen ------------ */

/// Port of the pixel loops in `prepare()`. `rgba` is the canvas ImageData
/// (`w * h * 4` bytes), rewritten in place. Returns 1 if the image was
/// detected as a dark-mode screenshot and inverted, 0 otherwise.
pub fn prepare_pixels(rgba: &mut [u8], w: usize, h: usize) -> u32 {
    let n = w * h;
    let mut gray: Vec<f32> = Vec::with_capacity(n);
    let mut mean = 0.0f64;
    let mut dark_bg = 0usize;
    for p in 0..n {
        let i = p * 4;
        let g = rgba[i] as f64 * 0.299 + rgba[i + 1] as f64 * 0.587 + rgba[i + 2] as f64 * 0.114;
        gray.push(g as f32);
        mean += g;
        if g < 110.0 {
            dark_bg += 1;
        }
    }
    let nn = if n > 0 { n } else { 1 } as f64;
    mean /= nn;
    let inverted = mean < 115.0 && dark_bg as f64 / nn > 0.58;
    if inverted {
        for g in gray.iter_mut() {
            *g = (255.0 - *g as f64) as f32;
        }
    }

    let iw = w + 1;
    let mut integ: Vec<f64> = Vec::with_capacity(iw * (h + 1));
    integ.resize(iw * (h + 1), 0.0);
    for y in 0..h {
        let mut row_sum = 0.0f64;
        let row_off = (y + 1) * iw;
        let prev_off = y * iw;
        let g_off = y * w;
        for x in 0..w {
            row_sum += gray[g_off + x] as f64;
            integ[row_off + x + 1] = integ[prev_off + x + 1] + row_sum;
        }
    }

    let min_wh = if w < h { w } else { h } as f64;
    let rad = clamp(js_round(min_wh * 0.026), 18.0, 44.0) as usize;
    let mut norm: Vec<f32> = Vec::with_capacity(n);
    norm.resize(n, 0.0);
    for yy in 0..h {
        let y0 = yy.saturating_sub(rad);
        let y1 = if yy + rad + 1 < h { yy + rad + 1 } else { h };
        let off0 = y0 * iw;
        let off1 = y1 * iw;
        let dy = (y1 - y0) as f64;
        let g_row = yy * w;
        for xx in 0..w {
            let x0 = xx.saturating_sub(rad);
            let x1 = if xx + rad + 1 < w { xx + rad + 1 } else { w };
            let local_mean = (integ[off1 + x1] - integ[off0 + x1] - integ[off1 + x0] + integ[off0 + x0])
                / ((x1 - x0) as f64 * dy);
            let lm = if local_mean > 28.0 || local_mean != local_mean { local_mean } else { 28.0 };
            let mut val = (gray[g_row + xx] as f64 / lm) * 246.0;
            val = if val >= 232.0 { 255.0 } else { clamp((val - 188.0) * 1.48 + 205.0, 0.0, 255.0) };
            norm[g_row + xx] = val as f32;
        }
    }

    for sy in 0..h {
        let row = sy * w;
        let up = sy.saturating_sub(1) * w;
        let dn = (if sy + 1 < h { sy + 1 } else { h - 1 }) * w;
        for sx in 0..w {
            let idx = row + sx;
            let v0 = norm[idx] as f64;
            let mut v = v0;
            if v0 < 248.0 && sx > 0 && sx < w - 1 {
                let blur = (norm[up + sx] as f64 + norm[dn + sx] as f64 + norm[idx - 1] as f64
                    + norm[idx + 1] as f64 + v0 * 4.0) * 0.125;
                v = clamp(v0 + (v0 - blur) * 0.55, 0.0, 255.0);
            }
            let b = clamped_u8(v);
            let o = idx * 4;
            rgba[o] = b;
            rgba[o + 1] = b;
            rgba[o + 2] = b;
        }
    }
    inverted as u32
}

/* ---------- estimateDeskewAngle() --------------------------------------- */

/// Port of `estimateDeskewAngle()` after the downscale. `rgba` is the small
/// (sw x sh) ImageData. Returns the angle in degrees, 0 for "leave it".
pub fn deskew_angle(rgba: &[u8], sw: usize, sh: usize) -> f64 {
    let swf = sw as f64;
    let shf = sh as f64;
    let mut pts: Vec<f64> = Vec::new();
    let mut y = libm_floor(shf * 0.06);
    while y < shf * 0.94 {
        let mut x = libm_floor(swf * 0.06);
        while x < swf * 0.94 {
            if rgba[((y as usize) * sw + x as usize) * 4] < 165 {
                pts.push(x - swf * 0.5);
                pts.push(y - shf * 0.5);
            }
            x += 2.0;
        }
        y += 2.0;
    }
    if pts.len() < 160 {
        return 0.0;
    }
    let mut bins: Vec<i32> = Vec::with_capacity(sh + 8);
    bins.resize(sh + 8, 0);
    let half = shf * 0.5;
    let mut score = |deg: f64| -> f64 {
        for b in bins.iter_mut() {
            *b = 0;
        }
        let r = deg * core::f64::consts::PI / 180.0;
        let (s, co) = (sin(r), cos(r));
        let mut i = 0;
        while i < pts.len() {
            let ry = js_round(pts[i] * s + pts[i + 1] * co + half);
            if ry >= 0.0 && ry < shf {
                bins[ry as usize] += 1;
            }
            i += 2;
        }
        let mut sum2 = 0.0f64;
        for j in 0..sh {
            let v = bins[j] as f64;
            sum2 += v * v;
        }
        sum2
    };
    let zero = score(0.0);
    let mut best_deg = 0.0f64;
    let mut best = zero;
    let mut d = -4.5f64;
    while d <= 4.501 {
        let sc = score(d);
        if sc > best { best = sc; best_deg = d; }
        d += 0.75;
    }
    let mut f = best_deg - 0.5;
    let fend = best_deg + 0.501;
    while f <= fend {
        let sf = score(f);
        if sf > best { best = sf; best_deg = f; }
        f += 0.25;
    }
    if (if best_deg < 0.0 { -best_deg } else { best_deg }) >= 0.45 && best > zero * 1.06 { best_deg } else { 0.0 }
}

/* The engine's own Math.sin / Math.cos, imported from JS, so the projected
   bins match the JavaScript version exactly. Native builds (tests) use std. */
#[cfg(target_arch = "wasm32")]
#[link(wasm_import_module = "env")]
extern "C" {
    #[link_name = "sin"]
    fn js_sin(x: f64) -> f64;
    #[link_name = "cos"]
    fn js_cos(x: f64) -> f64;
}
#[cfg(target_arch = "wasm32")]
fn sin(x: f64) -> f64 { unsafe { js_sin(x) } }
#[cfg(target_arch = "wasm32")]
fn cos(x: f64) -> f64 { unsafe { js_cos(x) } }
#[cfg(not(target_arch = "wasm32"))]
fn sin(x: f64) -> f64 { x.sin() }
#[cfg(not(target_arch = "wasm32"))]
fn cos(x: f64) -> f64 { x.cos() }

/* ---------- horizontalRules() / verticalRules() ------------------------- */

/// Rows whose sampled pixels are mostly dark. Writes [start, end] pairs into
/// `out` and returns the number of pairs.
pub fn rules_h(rgba: &[u8], w: usize, h: usize, out: &mut Vec<i32>) -> usize {
    let wf = w as f64;
    let denom = libm_ceil(wf * 0.87 / 2.0);
    let x_start = libm_floor(wf * 0.08) as usize;
    let mut active: i64 = -1;
    for y in 0..h {
        let mut dark = 0u32;
        let mut x = x_start;
        while (x as f64) < wf * 0.95 {
            if rgba[(y * w + x) * 4] < 185 { dark += 1; }
            x += 2;
        }
        let is_rule = dark as f64 / denom > 0.60;
        if is_rule && active < 0 { active = y as i64; }
        if !is_rule && active >= 0 { out.push(active as i32); out.push(y as i32 - 1); active = -1; }
    }
    if active >= 0 { out.push(active as i32); out.push(h as i32 - 1); }
    out.len() / 2
}

/// Columns between `top` and `bottom` that are mostly dark. Same output shape.
pub fn rules_v(rgba: &[u8], w: usize, h: usize, top: usize, bottom: usize, out: &mut Vec<i32>) -> usize {
    let bottom = if bottom > h { h } else { bottom };
    let mut active: i64 = -1;
    for x in 0..w {
        let (mut dark, mut total) = (0u32, 0u32);
        let mut y = top;
        while y < bottom {
            total += 1;
            if rgba[(y * w + x) * 4] < 192 { dark += 1; }
            y += 2;
        }
        let is_rule = total > 0 && dark as f64 / total as f64 > 0.46;
        if is_rule && active < 0 { active = x as i64; }
        if !is_rule && active >= 0 { out.push(active as i32); out.push(x as i32 - 1); active = -1; }
    }
    if active >= 0 { out.push(active as i32); out.push(w as i32 - 1); }
    out.len() / 2
}

/* ---------- C ABI for JS ------------------------------------------------ */

#[cfg(target_arch = "wasm32")]
mod abi {
    use super::*;
    static mut SPANS: Vec<i32> = Vec::new();

    /// Reserve `len` bytes; the pointer stays valid until `reset`.
    #[no_mangle]
    pub extern "C" fn alloc(len: usize) -> *mut u8 {
        let mut v: Vec<u8> = Vec::with_capacity(len);
        let p = v.as_mut_ptr();
        core::mem::forget(v);
        p
    }
    /// Free everything allocated since the last reset.
    #[no_mangle]
    pub extern "C" fn reset() {
        unsafe { SPANS = Vec::new() };
        ALLOC.reset();
    }
    #[no_mangle]
    pub unsafe extern "C" fn prepare(ptr: *mut u8, w: usize, h: usize) -> u32 {
        prepare_pixels(core::slice::from_raw_parts_mut(ptr, w * h * 4), w, h)
    }
    #[no_mangle]
    pub unsafe extern "C" fn deskew(ptr: *const u8, w: usize, h: usize) -> f64 {
        deskew_angle(core::slice::from_raw_parts(ptr, w * h * 4), w, h)
    }
    /// Returns the pair count; read pairs from `spans_ptr()`.
    #[no_mangle]
    pub unsafe extern "C" fn hrules(ptr: *const u8, w: usize, h: usize) -> usize {
        let mut out = Vec::new();
        let n = rules_h(core::slice::from_raw_parts(ptr, w * h * 4), w, h, &mut out);
        SPANS = out;
        n
    }
    #[no_mangle]
    pub unsafe extern "C" fn vrules(ptr: *const u8, w: usize, h: usize, top: usize, bottom: usize) -> usize {
        let mut out = Vec::new();
        let n = rules_v(core::slice::from_raw_parts(ptr, w * h * 4), w, h, top, bottom, &mut out);
        SPANS = out;
        n
    }
    #[no_mangle]
    pub unsafe extern "C" fn spans_ptr() -> *const i32 {
        (*core::ptr::addr_of!(SPANS)).as_ptr()
    }
}
