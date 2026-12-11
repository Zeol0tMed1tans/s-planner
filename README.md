# S-Planner (V9.0)

MAIN Developer:SamJiang (most versions), V9.1.0 Developer: Allen, Special contributor: Henry

Local-first study operating system for high school (build `2026-12-06.111`), featuring master timetable management, homework tracking, weighted/SHSID GPA calculation, Folio Shadow-DOM Notes with a 300,040-star WebGL2 Andromeda (M31 + M110) visualizer, on-device WebAssembly timetable OCR, and 42 study tools.

## Directory Structure

- `index.html`, `sw.js`, `manifest.webmanifest`, `version.json` — App shell, dynamic PWA manifest, safe-mode boot watchdog, and cache-first service worker.
- `css/` — Full stylesheet (`app.css`) and production bundle (`app.min.css`).
- `js/` — Modular vanilla ES5 client architecture:
  - `store.js`, `sync.js`, `transfer.js` — Lamport-clock local-first store (`localStorage`), HTTP/SSE + cloud sync engine, and pairing-code File Transfer Station.
  - `app.js`, `views.js`, `forms.js`, `ui.js`, `theme.js`, `i18n.js` — Router, views (Calendar, Homework, Finished, Grades), forms, theming, and EN/ZH localization.
  - `calc.js`, `shsid-gpa.js`, `scicalc.js` — School grading bands, SHSID GPA estimator, and recursive-descent `fx-999` scientific math parser.
  - `tools.js`, `tools-math.js`, `tools-learn.js`, `tools-extra.js` — 42 active study tools across 6 categories.
  - `timetable-ocr.js`, `vendor/` — On-device canvas preprocessing pipeline + PDF.js vendor worker.
  - `folio-host.js`, `halcyon-bundle.js`, `build.js`, `release.js`, `logo.js`, `e67.js` — Shadow-DOM Folio host, production JS bundle, release history, and utilities.
- `folio/` — Standalone/embedded Folio Notes workspace, `.docx`/`.md` exporter, and WebGL2 Andromeda (`andromeda-m31.bin` + `galaxy-engine.js`) renderer.
- `icons/` — SVG and PNG PWA icons.

## Running Locally

Serve the root folder over any static HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser. All planner data is stored locally in `localStorage` offline without requiring a backend relay.
