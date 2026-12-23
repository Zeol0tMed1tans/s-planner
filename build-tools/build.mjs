#!/usr/bin/env node
/* S-Planner build.
 *
 *   node build-tools/build.mjs            build with a fresh build stamp
 *   node build-tools/build.mjs --check    build into memory and compare with
 *                                         the committed bundles, write nothing
 *
 * What it produces, from the readable sources:
 *   js/halcyon-bundle.js   every js/*.js the shell needs at boot, in load order
 *   css/app.min.css        app.css and the scoped GNOME rules, minified
 *   css/gnome.min.css      css/gnome.css minified (the opt-in GNOME skin)
 * (wasm/sp_core*.wasm are built separately by `npm run wasm`.)
 * and it stamps one build id into js/build.js, index.html, sw.js and
 * version.json so a deploy can never ship two halves of different builds.
 *
 * folio/folio-bundle.js is left alone: Folio is built from folio/index.html by
 * its own pipeline and does not change in this iteration.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import * as esbuild from 'esbuild';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = process.argv.includes('--app') ? join(REPO, 'app') : REPO;
const CHECK = process.argv.includes('--check');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const write = (p, s) => { if (!CHECK) writeFileSync(join(ROOT, p), s); };

/* Load order matters: every module reads the globals of the ones before it.
   `@release` is the current-release stub (the full history in js/release.js is
   fetched lazily by the About view). */
const HALCYON = [
  'js/build.js',
  '@release',
  'js/authors.js',
  'js/i18n.js',
  'js/util.js',
  'js/logo.js',
  'js/calc.js',
  'js/shsid-gpa.js',
  'js/scicalc.js',
  'js/core-wasm.js',
  'js/store.js',
  'js/sync.js',
  'js/ui.js',
  'js/theme.js',
  'js/e67.js',
  'js/forms.js',
  'js/views.js',
  'js/tools.js',
  'js/tools-math.js',
  'js/tools-learn.js',
  'js/tools-extra.js',
  'js/transfer.js',
  'js/timetable-parse.js',
  'js/timetable-import.js',
  'js/desk.js',
  'js/app.js',
];

function loadReleases() {
  const sandbox = {};
  vm.runInNewContext(read('js/release.js'), { window: sandbox, global: sandbox }, { filename: 'release.js' });
  if (!Array.isArray(sandbox.RELEASES) || !sandbox.RELEASES.length) throw new Error('js/release.js defines no RELEASES');
  return sandbox;
}

function releaseStub(rel, stamp) {
  return '(function (global) {\n' +
    "  global.__SHELL_BUILD = " + JSON.stringify(stamp) + ";\n" +
    "  global.APP_VERSION = " + JSON.stringify(rel.APP_VERSION) + ";\n" +
    "  global.APP_CHANNEL = " + JSON.stringify(rel.APP_CHANNEL || 'release') + ";\n" +
    '  global.RELEASES = [' + JSON.stringify(rel.RELEASES[0]) + '];\n' +
    '  global.__RELEASES_PARTIAL = true;\n' +
    '})(window);\n';
}

function newStamp(previous) {
  const d = new Date();
  const day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const n = Number(String(previous).split('.')[1]) || 0;
  return day + '.' + (n + 1);
}

async function main() {
  const rel = loadReleases();
  const prev = /APP_BUILD\s*=\s*'([^']+)'/.exec(read('js/build.js'))[1];
  const stamp = CHECK ? prev : newStamp(prev);
  const version = rel.APP_VERSION;

  /* The newest release entry describes the build being made: keep its build
     id and date in step with the stamp, so the update dialog, version.json
     and the Release notes view all name the same build. */
  if (!CHECK && rel.RELEASES[0].version === version) {
    rel.RELEASES[0].build = stamp;
    rel.RELEASES[0].date = stamp.split('.')[0];
    const relSrc = read('js/release.js');
    const i = relSrc.indexOf('global.RELEASES = [');
    const head = relSrc.slice(0, i), tail = relSrc.slice(i);
    write('js/release.js', head + tail
      .replace(/"build": "[^"]*"/, '"build": ' + JSON.stringify(stamp))
      .replace(/"date": "[^"]*"/, '"date": ' + JSON.stringify(rel.RELEASES[0].date)));
  }

  /* 1. Stamp the build id everywhere it is read. */
  const buildJs = read('js/build.js')
    .replace(/APP_BUILD\s*=\s*'[^']*'/, "APP_BUILD = '" + stamp + "'")
    .replace(/APP_VERSION\s*=\s*'[^']*'/, "APP_VERSION = '" + version + "'");
  write('js/build.js', buildJs);

  const split = existsSync(join(ROOT, 'js/halcyon-tools.js'));
  const lazy = ['shsid-gpa','scicalc','tools','tools-math','tools-learn','tools-extra','transfer','timetable-parse','timetable-ocr','timetable-import'].map(name => 'js/' + name + '.js');
  const boot = split ? HALCYON.filter(p => !lazy.includes(p)) : HALCYON;
  const sources = boot.map((p) => {
    if (p === '@release') return releaseStub(rel, stamp);
    if (p === 'js/build.js') return buildJs;
    if (!existsSync(join(ROOT, p))) throw new Error('missing source ' + p);
    return read(p);
  });
  /* Each module is a self-contained IIFE; the semicolons keep one module's
     trailing expression from swallowing the next one's leading paren. */
  const joined = sources.map((s, i) => '/* ' + boot[i] + ' */\n;' + s + '\n;').join('\n');

  const js = await esbuild.transform(joined, {
    loader: 'js', minify: true, target: 'es2015', charset: 'utf8', legalComments: 'none',
  });
  const css = await esbuild.transform(read('css/app.css'), {
    loader: 'css', minify: true, target: ['chrome80', 'safari13', 'firefox78'], charset: 'utf8',
  });
  /* The GNOME skin relies on color-mix(), :has() and :nth-child(... of ...).
     These targets are the first versions with all three, so esbuild leaves
     them alone instead of trying to lower them. */
  const gnomeCss = await esbuild.transform(read('css/gnome.css'), {
    loader: 'css', minify: true, target: ['chrome111', 'safari16.4', 'firefox121'], charset: 'utf8',
  });

  const shellCss = '/* sp-build: ' + stamp + ' */\n' + css.code + gnomeCss.code;

  if (split) {
    const { bridgewaterEngines } = await import('./bridgewater.mjs');
    const desk = await esbuild.transform(bridgewaterEngines() + '\n;' + read('js/desk-actions.js'), {
      minify: true, target: 'es2015', charset: 'utf8', legalComments: 'inline'
    });
    if (CHECK && desk.code !== read('js/halcyon-desk.js')) throw new Error('Rebuild halcyon-desk.js');
    write('js/halcyon-desk.js', desk.code);
  }
  if (CHECK) {
    const oldLen = read('js/halcyon-bundle.js').length;
    console.log('halcyon-bundle.js  built ' + js.code.length + ' B, committed ' + oldLen + ' B');
    console.log('app.min.css        built ' + shellCss.length + ' B, committed ' + read('css/app.min.css').length + ' B');
    console.log('gnome.min.css      built ' + gnomeCss.code.length + ' B, committed ' +
      (existsSync(join(ROOT, 'css/gnome.min.css')) ? read('css/gnome.min.css').length + ' B' : 'none'));
    return;
  }

  if (split) {
    const tools = await esbuild.transform(lazy.map(read).join('\n;\n'), {
      loader: 'js', minify: true, target: 'es2015', charset: 'utf8', legalComments: 'none'
    });
    write('js/halcyon-tools.js', tools.code);
    write('js/halcyon-release.js', read('js/release.js'));
  }
  write('js/halcyon-bundle.js', js.code);
  write('css/app.min.css', shellCss);
  write('css/gnome.min.css', gnomeCss.code);

  for (const entry of ['index.html', 'backup.html'].filter((p) => existsSync(join(ROOT, p)))) {
    write(entry, read(entry).replace(/\?v=[0-9]{4}-[0-9]{2}-[0-9]{2}\.[0-9]+/g, '?v=' + stamp));
  }
  const swTag = 'sp-' + version.toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + stamp.replace(/[^0-9]/g, '');
  write('sw.js', read('sw.js')
    .replace(/var BUILD = '[^']*';/, "var BUILD = '" + stamp + "';")
    .replace(/var VERSION = '[^']*';/, "var VERSION = '" + swTag + "';"));

  write('planner-sw.js', read('planner-sw.js').replace(/'\d{4}-\d{2}-\d{2}\.\d+'/g, "'" + stamp + "'"));

  const vj = JSON.parse(read('version.json'));
  vj.build = stamp;
  vj.version = version;
  vj.published = stamp.split('.')[0];
  vj.notes = (rel.RELEASES[0].notes && rel.RELEASES[0].notes.en) || vj.notes;
  vj.notesZh = (rel.RELEASES[0].notes && rel.RELEASES[0].notes.zh) || vj.notesZh;
  write('version.json', JSON.stringify(vj, null, 2) + '\n');

  console.log('build ' + stamp + '  halcyon-bundle.js ' + (js.code.length / 1024).toFixed(0) + ' KB  app.min.css ' + (shellCss.length / 1024).toFixed(0) + ' KB  gnome.min.css ' + (gnomeCss.code.length / 1024).toFixed(0) + ' KB');
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
