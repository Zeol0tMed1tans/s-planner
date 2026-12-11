#!/usr/bin/env node
/* Checks that wasm/sp_core*.wasm produce byte-identical output to the
 * JavaScript kernels in js/timetable-ocr.js, then times both.
 *   node build-tools/test-wasm.mjs
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const win = {};
vm.runInNewContext(readFileSync(join(ROOT, 'js/timetable-ocr.js'), 'utf8'), { window: win, global: win, document: {}, URL, console });
const K = win.TimetableOCR.kernels;

async function load(file) {
  const { instance } = await WebAssembly.instantiate(readFileSync(join(ROOT, 'wasm', file)), { env: { sin: Math.sin, cos: Math.cos } });
  return instance.exports;
}

/* Deterministic synthetic timetable photos: paper tint, shadow gradient,
   grid rules, glyph-like strokes, noise; optionally dark mode and tilt. */
function image(w, h, seed, { dark = false, tilt = 0 } = {}) {
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const d = new Uint8ClampedArray(w * h * 4);
  const t = Math.tan(tilt * Math.PI / 180);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const yy = y + (x - w / 2) * t;
    let v = 235 - 60 * (x / w) * (y / h) + (rnd() - 0.5) * 18;            // paper + shadow + noise
    if (Math.abs(yy % 64) < 2 || Math.abs(x % 120) < 2) v = 40;           // rules
    else if ((yy % 64) > 20 && (yy % 64) < 40 && ((x * 7 + Math.floor(yy) * 3) % 11) < 3) v = 70; // strokes
    if (dark) v = 255 - v;
    const i = (y * w + x) * 4;
    d[i] = v; d[i + 1] = v * 0.97; d[i + 2] = v * 0.92 + ((x / 8) % 2) * 6; d[i + 3] = 255;
  }
  return { data: d, width: w, height: h };
}

function viaWasm(ex, img, fn, ...extra) {
  ex.reset();
  const ptr = ex.alloc(img.data.length);
  new Uint8Array(ex.memory.buffer, ptr, img.data.length).set(img.data);
  const r = ex[fn](ptr, img.width, img.height, ...extra);
  return { r, out: new Uint8Array(ex.memory.buffer, ptr, img.data.length).slice() };
}

function time(fn, reps) {
  fn(); // warm-up
  const t = [];
  for (let i = 0; i < reps; i++) { const a = performance.now(); fn(); t.push(performance.now() - a); }
  t.sort((a, b) => a - b);
  return t[Math.floor(t.length / 2)];
}

const cases = [
  ['small', image(97, 61, 1)],
  ['tilted', image(640, 480, 2, { tilt: 2.3 })],
  ['dark', image(800, 600, 3, { dark: true })],
  ['photo', image(2000, 1500, 4, { tilt: -1.1 })],
];
let fail = 0;
for (const file of ['sp_core.wasm', 'sp_core.simd.wasm']) {
  const ex = await load(file);
  for (const [name, img] of cases) {
    const js = { data: new Uint8ClampedArray(img.data), width: img.width, height: img.height };
    K.preparePixels(js.data, js.width, js.height);
    const w = viaWasm(ex, img, 'prepare');
    let diff = 0;
    for (let i = 0; i < w.out.length; i++) if (w.out[i] !== js.data[i]) diff++;
    const dj = K.deskewAngle(img.data, img.width, img.height);
    const dw = viaWasm(ex, img, 'deskew').r;
    const ok = diff === 0 && dj === dw;
    if (!ok) fail++;
    console.log(`${file.padEnd(18)} ${name.padEnd(7)} prepare ${diff ? diff + ' bytes differ' : 'identical'}  deskew js=${dj} wasm=${dw}  ${ok ? 'OK' : 'FAIL'}`);
  }
}

const big = cases[3][1];
const plain = await load('sp_core.wasm'), simd = await load('sp_core.simd.wasm');
const tj = time(() => K.preparePixels(new Uint8ClampedArray(big.data), big.width, big.height), 7);
const tp = time(() => viaWasm(plain, big, 'prepare'), 7);
const ts = time(() => viaWasm(simd, big, 'prepare'), 7);
console.log(`\nprepare 2000x1500 (median of 7, incl. copies): js ${tj.toFixed(1)} ms · wasm ${tp.toFixed(1)} ms · wasm+simd ${ts.toFixed(1)} ms`);
const dj = time(() => K.deskewAngle(cases[1][1].data, 640, 480), 7);
const ds = time(() => viaWasm(simd, cases[1][1], 'deskew'), 7);
console.log(`deskew 640x480: js ${dj.toFixed(2)} ms · wasm+simd ${ds.toFixed(2)} ms`);
process.exit(fail ? 1 : 0);
