# WorkBuddy AI deploy prompt — S-Planner V9.3.0 (build 2026-12-13.150)

Deploy the S-Planner project in this folder as-is. Do not rebuild, rename or edit any file.

1. Replace the contents of the live deployment tree with this folder's contents (server.js, package.json, start.sh, README.md and the whole app/ directory, including app/wasm and app/folio). Keep the server's existing DATA_DIR (rooms/, backups/, files/) untouched - never delete or reset it.
2. Start with `node server.js` (or `npm start`). Do not install any dependencies.
3. Verify after start:
   - GET /api/health (or /version.json) reports version V9.3.0, build 2026-12-13.150.
   - GET / returns the app shell with HTTP 200 and loads in under 2 seconds.
   - GET /sw.js and /version.json are served with Cache-Control: no-cache.
   - Pair two devices with a test code and confirm a record pushed on one appears on the other.
4. Keep the previous version available for rollback. Do not show users any "retrieve older version" prompt: the build number only moves forward (2026-12-13.150 is the highest).
5. Report the final URL, the version/build served, and any error.
