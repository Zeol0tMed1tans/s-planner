# Phone Notes and navigation in issue 9

The production server reported V9.2.0, build `2026-12-12.138`. The checks used disposable data on the local Node relay. The [release guide](release-checks.md) lists all ten Chrome profiles and the commands to run them.

## What changed

| Area | Verification |
| --- | --- |
| [GNOME Galaxy](screenshots/issue-9-galaxy.png) | Phone and PC loaded the same M31 catalogue. The renderer reported 292,100 main stars and 300,040 stars in total on each. The populated 390 px test showed 14 labels with no overlaps or connector lines. The introductory hint reserves its own space. |
| [Fast List](screenshots/issue-9-list.png) | On the 320 px and 390 px phones and the 344 px foldable cover, the list scrolled and made no Galaxy asset requests before switching modes. Creating, starring, searching, filtering by subject, editing, switching views, reopening after reload and deleting all passed. |
| [Phone menu](screenshots/issue-9-drawer.png) | The drawer covered the viewport and the close glyph was centred within one CSS pixel in the GNOME checks. Below 360 px, Settings stays in the menu and its duplicate Galaxy header shortcut is hidden. Calendar and Timetable fit with enlarged navigation text at 375 px. |
| Recovery | A blocked Notes bundle returned to Fast List and a retry loaded Galaxy. A blocked M31 field produced the procedural fallback. With WebGL disabled, the recovery view opened and Fast List could still display the saved note. |

## Release evidence

All 19 Node tests and 494 browser workflow checks passed. The full control sweep covered 8,789 actions. It began on build `.137`, before the last phone menu contrast and filter selection changes. The 586 Calendar and Notes actions across the six phone and foldable profiles were repeated on `.138`. Both app and Folio build checks passed.

The screenshot review covered 560 route captures and ten extra Galaxy views in the phone wrapper and main shell. The 60 recorded launches alternated online and offline, checking the running version, build and update prompts.

In the accompanying local `release-evidence.zip`, `profiles/<profile>/` contains screenshots, launch recordings and test results. `control-recheck/` contains the focused repeats. `populated/`, `themes/` and `recovery/` contain additional phone captures. See `review/` for page and recording contact sheets and `results/counts.json` for per-profile totals.

The layouts were emulated in Chrome with software WebGL. Physical phone frame rate, battery use and vendor-specific WebView behaviour remain unmeasured. On crowded screens, labels without enough free space can be reached through Subjects.
