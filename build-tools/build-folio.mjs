#!/usr/bin/env node
/* S-Planner Folio build.
 *
 *   node build-tools/build-folio.mjs           regenerate folio/folio.js and folio/folio-bundle.js
 *   node build-tools/build-folio.mjs --check   build into memory, compare with the committed
 *                                              bundles (string literals + sizes), write nothing
 *        (needs acorn: npm i -D acorn, or ACORN=/path/to/acorn/dist/acorn.mjs)
 *   node build-tools/build-folio.mjs --out DIR write the two files into DIR instead
 *
 * Sources and order (the order of the original build):
 *   folio/folio.js
 *     window.Folio = window.Folio || {}
 *     Folio.css   = the <style> of folio/index.html + "\n" + folio/editor.css + "\n" + folio/v8.css
 *     Folio.body  = folio/index.html from <div id="app"> up to its first inline <script>
 *     every inline <script> of folio/index.html, in document order
 *     folio/cloud3d.js   (galaxy host: renderCloud3D, GalaxyReference)
 *     folio/editor.js
 *   folio/folio-bundle.js (what the planner loads, see js/app.js ensureFolio)
 *     window.Folio = {deferBoot: true}
 *     folio/export.js
 *     the folio/folio.js modules above
 *     js/folio-host.js
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = process.argv.includes('--app') ? join(REPO, 'app') : REPO;
const CHECK = process.argv.includes('--check');
const outIdx = process.argv.indexOf('--out');
const OUT = outIdx > 0 ? process.argv[outIdx + 1] : join(ROOT, 'folio');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

function fromHtml(html) {
  const st = html.indexOf('<style>');
  const en = html.indexOf('</style>', st);
  if (st < 0 || en < 0) throw new Error('folio/index.html: no <style> block');
  const css = html.slice(st + 7, en);
  const scripts = [];
  const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/g;
  let m, firstInline = -1;
  while ((m = re.exec(html))) {
    if (m[1] && /\bsrc=/.test(m[1])) continue;
    if (firstInline < 0) firstInline = m.index;
    scripts.push(m[2]);
  }
  const b = html.indexOf('<div id="app"');
  if (b < 0 || firstInline < b) throw new Error('folio/index.html: cannot find the app markup');
  return { css, body: html.slice(b, firstInline).replace(/\s+$/, ''), scripts };
}

const wrap = (name, s) => '/* ' + name + ' */\n;' + s + '\n;';

async function build() {
  const html = fromHtml(read('folio/index.html'));
  /* The committed bundles carry the stylesheet and the markup as strings. Minify
     them too (the CSS is ~40% comments and indentation), and keep them as plain
     '...' strings: esbuild otherwise turns any string with a newline into a
     template literal with real newlines, which is what grew the served files
     from 1 line to ~6000. */
  const cssMin = (await esbuild.transform(
    html.css + '\n' + read('folio/editor.css') + '\n' + read('folio/v8.css'),
    { loader: 'css', minify: true, charset: 'utf8', legalComments: 'none' })).code.trim();
  const css = cssMin;
  html.body = html.body.replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ');
  const core = [
    'window.Folio = window.Folio || {};',
    'window.Folio.css = ' + JSON.stringify(css) + ';',
    'window.Folio.body = ' + JSON.stringify(html.body) + ';',
    ...html.scripts.map((s, i) => wrap('folio/index.html inline script ' + (i + 1), s)),
    wrap('folio/cloud3d.js', read('folio/cloud3d.js')),
    wrap('folio/editor.js', read('folio/editor.js')),
  ].join('\n');
  const bundle = [
    'window.Folio = {deferBoot: true};',
    wrap('folio/export.js', read('folio/export.js')),
    core,
    wrap('js/folio-host.js', read('js/folio-host.js')),
  ].join('\n');
  const opts = { loader: 'js', minify: true, target: 'es2015', charset: 'utf8', legalComments: 'none',
    supported: { 'template-literal': false } };
  const [a, b] = await Promise.all([esbuild.transform(core, opts), esbuild.transform(bundle, opts)]);
  /* One line, no trailing newline, like the bundles this replaces. */
  return { 'folio.js': a.code.replace(/\n$/, ''), 'folio-bundle.js': b.code.replace(/\n$/, '') };
}

/* String-literal multiset: robust to renaming and reordering by the minifier. */
async function literals(code) {
  let acorn;
  try { acorn = await import(process.env.ACORN || 'acorn'); } catch (e) { return null; }
  const out = new Map();
  const walk = (n) => {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Literal' && typeof n.value === 'string') out.set(n.value, (out.get(n.value) || 0) + 1);
    if (n.type === 'TemplateElement') out.set(n.value.cooked, (out.get(n.value.cooked) || 0) + 1);
    for (const k in n) {
      const v = n[k];
      if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === 'string') walk(v);
    }
  };
  walk(acorn.parse(code, { ecmaVersion: 2022 }));
  return out;
}

async function main() {
  const built = await build();
  if (CHECK) {
    for (const f of Object.keys(built)) {
      const old = readFileSync(join(ROOT, 'folio', f), 'utf8');
      console.log(f.padEnd(16) + ' built ' + built[f].length + ' B, committed ' + old.length + ' B');
      const [x, y] = [await literals(built[f]), await literals(old)];
      if (!x) { console.log('  (install acorn to compare string literals)'); continue; }
      const diff = [];
      new Set([...x.keys(), ...y.keys()]).forEach((k) => { if ((x.get(k) || 0) !== (y.get(k) || 0)) diff.push(k); });
      console.log('  string literals differing: ' + diff.length);
      diff.slice(0, 20).forEach((k) => console.log('   ', JSON.stringify(k).slice(0, 110), x.get(k) || 0, y.get(k) || 0));
    }
    return;
  }
  mkdirSync(OUT, { recursive: true });
  for (const f of Object.keys(built)) writeFileSync(join(OUT, f), built[f]);
  console.log('folio.js ' + (built['folio.js'].length / 1024).toFixed(0) + ' KB  folio-bundle.js ' +
    (built['folio-bundle.js'].length / 1024).toFixed(0) + ' KB  -> ' + OUT);
}

/* Importable: build.mjs can `import { buildFolio } from './build-folio.mjs'` and write or
   compare the two strings itself; running this file directly does the default work. */
export { build as buildFolio };
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => { console.error(e.message || e); process.exit(1); });
}
