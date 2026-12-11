# S-Planner

MAIN Developer:SamJiang (most versions), V9.1.0 Developer: Allen, Special contributor: Henry

A local-first study planner for high school: timetable, homework, grades and GPA, notes (Folio) and a set of study tools. It runs as a static PWA. Data lives in the browser (`localStorage`) and syncs between paired devices through a small relay.

Authors: see `js/authors.js` (up to four names; empty slots are hidden in the app).

## Run it

Any static server works:

```bash
npm run serve
```

Then open http://localhost:8080. Nothing needs to be built to run the committed files.

## Build

The browser loads built files, so rebuild after changing anything in `js/`, `css/` or `folio/`.

```bash
npm install
```

```bash
npm run build
```

`build-tools/build.mjs` does the following:

- Concatenates and minifies the boot modules into `js/halcyon-bundle.js`. The module order is the `HALCYON` list in the script.
- Minifies `css/app.css` to `css/app.min.css` and `css/gnome.css` to `css/gnome.min.css`.
- Writes one build id (`YYYY-MM-DD.N`) into `js/build.js`, the `?v=` query strings in `index.html`, the service worker `VERSION` in `sw.js`, and `version.json`.

`npm run build:check` builds in memory and writes nothing.

`npm run build` first rebuilds Notes (Folio): `build-tools/build-folio.mjs` turns `folio/index.html`, `folio/editor.js`, `folio/export.js` and `js/folio-host.js` into `folio/folio.js` and `folio/folio-bundle.js`. Run it alone with `npm run build:folio`.

### Rust / WebAssembly

The timetable OCR image passes run in a small Rust core compiled to WebAssembly: grayscale, dark-mode inversion, local contrast normalisation, sharpening, deskew and table rule detection. That is about 35 times faster than the JavaScript version on a 2000×1500 photo.

- Source: `build-tools/rust/sp-core`
- Output: `wasm/sp_core.wasm` and `wasm/sp_core.simd.wasm`, the SIMD build, used where the browser supports it.
- Loader: `js/core-wasm.js`. If the module cannot load, the JavaScript version in `js/timetable-ocr.js` runs instead. Both produce identical output.

Building it needs rustup with the `wasm32-unknown-unknown` target:

```bash
rustup target add wasm32-unknown-unknown
```

```bash
npm run wasm
```

`npm test` checks, byte for byte, that the WebAssembly and JavaScript versions agree, and prints timings.

## Interface style

Settings has an Interface Style choice:

- **S-Planner (original):** the default look.
- **GNOME:** a flat libadwaita-style skin.

The skin lives in `css/gnome.css`, with every rule scoped under `html[data-skin="gnome"]`. It loads only when chosen, and the choice is stored per device.

## Layout

- `index.html`, `sw.js`, `manifest.webmanifest`, `version.json`: app shell, service worker and update metadata.
- `js/`: the planner, in plain ES5 modules that attach to `window`.
  - Data: `store.js`, `sync.js`, `transfer.js`
  - App shell, views and forms: `app.js`, `views.js`, `forms.js`, `ui.js`, `theme.js`, `i18n.js` (English and Chinese)
  - Grades: `calc.js`, `shsid-gpa.js`
  - Scientific calculator: `scicalc.js`
  - Tools: `tools*.js`
  - Timetable import and OCR: `timetable-*.js`
  - Notes host: `folio-host.js`
- `folio/`: the Notes app and the galaxy view.
- `css/`: stylesheets.
- `wasm/`, `build-tools/rust/`: the Rust core.
- `js/vendor/`: third-party code. pdf.js, and tesseract.js 5.1.1 with its LSTM cores and the English and Simplified Chinese language data. Their licences are in the same folders.

## Deploying

The site is served by WorkBuddy from two hosts: a main server and a backup that takes over when the main one fails.

- Deploy the same build to both at the same time.
- Commit the built files (`js/halcyon-bundle.js`, `css/*.min.css`, `wasm/*.wasm`, `folio/folio*.js`). The host runs no build step.
- Don't change the host names, sharecodes, sync relay list or manifest ids.
