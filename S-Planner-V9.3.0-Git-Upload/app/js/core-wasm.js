/* S-Planner — WebAssembly core loader.
 *
 * wasm/sp_core.wasm is built from build-tools/rust/sp-core (Rust, SIMD128).
 * It runs the timetable-OCR pixel loops. Loading is lazy and optional:
 * SPCore.ready stays false until the module is instantiated, and every caller
 * keeps its JavaScript path, so a browser without WebAssembly (or a failed
 * download) only loses speed, never a feature.
 */
(function (global) {
  'use strict';
  var SPCore = { ready: false, simd: false };
  var exp = null, loading = null;

  /* The smallest valid SIMD module: (func (result v128) i32.const 0 i8x16.splat).
     If it validates, the engine runs 128-bit SIMD and we can use the fast build. */
  function hasSimd() {
    try {
      return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123,
        3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));
    } catch (e) { return false; }
  }

  function assetUrl(rel) {
    var u = new URL(rel + (global.APP_BUILD ? '?v=' + encodeURIComponent(global.APP_BUILD) : ''), global.location.href);
    try {
      var code = new URL(global.location.href).searchParams.get('sharecode');
      if (code) u.searchParams.set('sharecode', code);
    } catch (e) {}
    return u.href;
  }

  SPCore.load = function () {
    if (loading) return loading;
    if (typeof WebAssembly !== 'object') return (loading = Promise.resolve(SPCore));
    var simd = hasSimd();
    var imports = { env: { sin: Math.sin, cos: Math.cos } };
    loading = fetch(assetUrl(simd ? 'wasm/sp_core.simd.wasm' : 'wasm/sp_core.wasm'))
      .then(function (r) {
        if (!r.ok) throw new Error('wasm ' + r.status);
        return WebAssembly.instantiateStreaming && /wasm/.test(r.headers.get('content-type') || '')
          ? WebAssembly.instantiateStreaming(r, imports)
          : r.arrayBuffer().then(function (b) { return WebAssembly.instantiate(b, imports); });
      })
      .then(function (m) { exp = m.instance.exports; SPCore.ready = true; SPCore.simd = simd; return SPCore; })
      .catch(function () { loading = null; return SPCore; });
    return loading;
  };

  /* Copy an ImageData into module memory. The bump allocator is reset first,
     so each call owns the whole heap and nothing leaks between calls. */
  function put(img) {
    exp.reset();
    var len = img.data.length, ptr = exp.alloc(len);
    if (!ptr) throw new Error('wasm out of memory');
    new Uint8Array(exp.memory.buffer, ptr, len).set(img.data);
    return ptr;
  }
  function spans(n) {
    return Array.prototype.slice.call(new Int32Array(exp.memory.buffer, exp.spans_ptr(), n * 2));
  }

  /* Rewrites img.data in place. Returns 1 if a dark screenshot was inverted. */
  SPCore.prepare = function (img) {
    var ptr = put(img);
    var inverted = exp.prepare(ptr, img.width, img.height);
    img.data.set(new Uint8Array(exp.memory.buffer, ptr, img.data.length));
    exp.reset();
    return inverted;
  };
  SPCore.deskew = function (img) {
    var deg = exp.deskew(put(img), img.width, img.height);
    exp.reset();
    return deg;
  };
  SPCore.hrules = function (img) {
    var out = spans(exp.hrules(put(img), img.width, img.height));
    exp.reset();
    return out;
  };
  SPCore.vrules = function (img, top, bottom) {
    var out = spans(exp.vrules(put(img), img.width, img.height, top, bottom));
    exp.reset();
    return out;
  };

  global.SPCore = SPCore;
})(window);
