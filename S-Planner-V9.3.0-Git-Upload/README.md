# S-Planner — V9.3.0

**Author:** Sam Jiang (SamTheSmart)
**Build:** `2026-12-13.150`

Local-first study planner (Calendar, Homework, To-Do, Timetable, Grades, 40 Study Tools, 3D Notes Galaxy) plus a zero-dependency Node.js server that hosts the app and runs the real-time pairing-code sync relay.

## Repository layout (upload to the repo root, keep paths)

```text
.
├── README.md        this file
├── server.js        static host + sync relay + file transfer + permanent room archive
├── package.json     `npm start`
├── start.sh         PORT/HOST launcher
└── app/             complete browser app (index.html, backup.html fast shell, sw.js, planner-sw.js,
                     version.json, manifest, css/, js/, folio/ Galaxy engine, icons/, wasm/)
```

## Run

```bash
npm start        # or: node server.js   (PORT, HOST, DATA_DIR env vars supported)
```

Node >= 18. No runtime dependencies.

## Data safety

- Every edit mirrors to on-device IndexedDB + OPFS; optional bound `.splanner.json` file; manual export/import.
- Sync (pairing code) stores a permanent server archive per code, so a brand-new device can restore everything years later.
