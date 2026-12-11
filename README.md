# S-Planner Horizon — V9.0.2

**Author:** Sam Jiang (SamTheSmart)  
**Build:** `2026-12-07.114`  
**Service worker:** `sp-v902-114`

This directory is a full, standalone copy of the existing S-Planner deployment tree. The application files are copied unchanged; this README is the only added file. The Main and Backup source snapshots were verified byte-for-byte identical.

## What it does

S-Planner is a local-first study planner with a browser application and a Node.js HTTP service. The service serves the web client and provides the real-time relay used to synchronize records between paired devices. The client includes Calendar, To-Do, Homework, Notes, subject management, timetable, grades and settings.

## Repository directory map

The archive expands directly to the repository root; keep these relative paths intact:

```text
.
├── README.md                     Project overview, directory map, routes and run instructions
├── server.js                     HTTP static host, sync relay, health/version and file APIs
├── package.json                  Node metadata and the `npm start` script
├── start.sh                      PORT/HOST setup and server launcher
└── app/                          Complete browser application and static assets
    ├── index.html                Source application shell
    ├── backup.html               Optimized production shell served at `/`
    ├── version.json              Release version/build metadata
    ├── sw.js                     Offline cache and client update worker
    ├── css/                      Application stylesheets
    ├── folio/                    Notes, Galaxy/Three.js engine, fonts and artwork
    │   └── vendor/three/          Local Three.js library and examples
    ├── icons/                    App, PWA and browser icons
    └── js/                       Application modules and local JavaScript assets
        └── vendor/tesseract/     Local OCR engine, worker, WASM and language data
```

Key files and directories:

- `app/` — all browser assets required at runtime; keep its internal paths unchanged.
- `app/index.html` — source/unbundled shell; the server normally serves the optimized production shell at `/`.
- `app/backup.html` — production shell used for `/` and `/index.html` when available.
- `app/js/` — planner modules, sync client, local vendor modules and OCR assets.
- `app/folio/` — Notes and Galaxy modules, artwork and the local Three.js runtime.
- `server.js` — single-port host, version/health endpoints, sync relay and attachment/file endpoints.
- `package.json` — Node project metadata and `npm start` entry.
- `start.sh` — shell entry that sets host/port defaults, then starts `server.js`.

## GitHub browser upload (preserve routes)

This package has **76 files**, so it uploads in **one batch** (GitHub's browser uploader takes at most 100 files per upload and 25 MiB per file; the largest file here is 3.8 MB).

- Upload the contents of this folder (README.md, server.js, start.sh, package.json and the `app/` folder) to the repository root.
- Files from the previous release that this one no longer uses (for example `app/folio/vendor/three/`) can stay in the repository. Nothing loads them.

### Recommended: `main` plus a full `backup` branch

1. In GitHub, open the **private** repository, create/select the `main` branch, and remain at the repository root.
2. Choose **Add file → Upload files** and drag the batch's **contents** from File Explorer into the upload area. Do not upload the ZIP archive and do not upload the `Batch-XX` wrapper folder.
3. Keep the `app/` directory hierarchy intact. Before each commit, inspect GitHub's file preview. Paths must begin with `app/...` for application files, while `README.md`, `server.js`, `package.json`, and `start.sh` belong at repository root. If the preview shows `Batch-XX/...` or flattened paths, cancel and correct the selection.
4. Commit the batch to the `main` branch, always from repository root. The first batch includes the root `README.md`, so GitHub renders the project description at the top of the repository as soon as that batch is committed.
5. When `main` is complete, use GitHub's branch control to create `backup` from `main`. This makes `backup` a second complete branch with every route/file intact, without uploading the same files again.

Do **not** put half the batches on `main` and half on `backup`: branches are separate snapshots, so neither branch would contain the complete working project. If you instead need an independently uploaded backup, upload all six Backup batches to the `backup` branch. The Main and Backup source files are byte-for-byte identical.

GitHub browser uploads support dropping files or folders. Always verify the shown destination paths before committing; the paths listed above are repository-root-relative (e.g. `app/folio/vendor/three/examples/jsm/...`).

## HTTP routes

### Application and status

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Serve the application entry point. |
| `GET` | `/index.html` | Serve the application entry point. |
| `GET` | `/<asset-path>` | Serve files from `app/` (HTML, JavaScript, CSS, images, fonts and other bundled assets). |
| `GET` | `/api/version` | Return the deployed version/build metadata used by client update checks. |
| `GET` | `/api/health` | Return relay/service health. |
| `GET` | `/api/sync/health` | Health-check alias for the sync relay. |
| `GET` | `/?raw=1` | Serve the unbundled HTML shell for diagnostics/development. |

### Device synchronization

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/sync/handshake` | Join or initialize a device in a sync room and retrieve its current cursor/device state. |
| `POST` | `/api/sync/push` | Submit record changes and deletion tombstones. |
| `GET` | `/api/sync/pull` | Retrieve room changes after a cursor. |
| `GET` | `/api/sync/stream` | Open the Server-Sent Events stream for live change notifications. |
| `POST` | `/api/sync/device` | Register, rename or remove a device from a room. |
| `GET` | `/api/sync/room` | Read a room summary and connected-device information. |
| `POST` | `/api/sync/rekey` | Move a legacy sync code to a current-format code while preserving its room mapping. |

### Attachments and files

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/files/list` | List files associated with a sync room. |
| `GET` | `/api/files/get` | Retrieve a room file by its file ID. |
| `POST` | `/api/files/upload` | Upload a file to the selected sync room. |
| `POST` | `/api/files/delete` | Delete a room file. |

Sync and file operations use the application's existing room/device protocol; pairing codes, access parameters and real user data are intentionally not documented here.

## Run locally

Requirements: Node.js 18 or newer.

```sh
npm start
```

The server reads `PORT` (defaults to `3000`) and `HOST` (defaults to `0.0.0.0`). Relay data is written beneath `.data/` by default (room logs, uploaded files, backups and aliases). Keep runtime data and backups outside source control.

## Repository and access-configuration warning

This copy preserves the existing app configuration so it behaves like the deployed build. The browser client contains configured WorkBuddy relay access mappings. **Keep this repository private. Do not push these files to a public repository or publish the mappings in an issue, log, or documentation.** If a public repository is required, first move/reconfigure access data safely and rotate the affected access credentials; that would change this exact-copy snapshot and requires separate verification.

The archive contains source/deployment files only; it does not include live relay room storage or personal planner records.
