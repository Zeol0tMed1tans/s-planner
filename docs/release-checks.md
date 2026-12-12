# Checking a planner release

Run from the repository root using Node 22 or newer. The QA server serves the production app on a temporary loopback port. Each run creates a fresh data directory and separate browser storage. Paired-device tests use two local sessions and the local relay.

```sh
npm test
npm ci --prefix qa
qa/node_modules/.bin/playwright-core install chromium
npm run qa
```

On Linux, use `install --with-deps chromium` when the host also needs browser libraries. The GitHub Actions workflow runs both rounds and uploads one evidence artifact per profile. For local use with installed Google Chrome, set `QA_BROWSER=chrome`.

## Round one — behavior

- The Node tests exercise release installation, rollback rejection, GPA inputs and credit calculations. Browser tests create subject-linked homework and Notes, reopen a saved note, pair a second device, edit a shared record, and upload, download and delete a sample file. They also exercise calendar navigation, to-do completion, score entry and Grades.
- Each active tool in the runtime registry needs a functional case in `qa/functions.js`. Check a meaningful result, such as a saved record, numeric output, file contents or opened form. Add populated and empty cases when a change affects both.
- The button sweep starts from the same disposable planner data for each action. It clicks enabled controls on every route, the navigation drawer and the Notes galaxy. It checks for an activation handler or native action. The tools hub also checks the resulting route. For a changed dialog, secondary menu, editor, or integration, follow that path to its result as a separate scenario. Test permissions, real device file pickers and system printing on the target platform when the change affects them.

## Round two — layout and launch

Inspect the screenshots for every route, including each settings tab and active tool. Check text contrast, clipped labels, overlapping controls, scroll reachability and unexpected empty content. A passing width check alone cannot establish that the layout is usable. The phone and foldable screenshots use the phone preview wrapper. Tablet and PC screenshots use the main shell.

| Family | CSS viewport sizes |
| --- | --- |
| Phone | 320 × 568, 390 × 844, 844 × 390 |
| Foldable | 344 × 882 cover, 512 × 717 and 717 × 512 inner display |
| iPad | 820 × 1180, 1180 × 820 |
| PC | 1280 × 720, 1920 × 1080 |

The launch check opens the installable entry point with a real service worker. It closes the last page between attempts, alternates online and offline, and checks the executing build, release version, highest remembered build and update/recovery prompts. Review the WebM recordings from the start of navigation. Six launches per profile are the default. Increase the count when investigating intermittent reports.

## Evidence and focused rechecks

The runner prints its output directory. Each profile has a JSON result per stage, page screenshots and one recording per launch. The workflow retains these files for 14 days. Local runs use fresh temporary directories by default. Use a new output directory for a focused rerun so the earlier evidence stays available.

```sh
QA_STAGES=functions,buttons,screens QA_PROFILES=phone,ipad,desktop \
QA_ROUTES=tool/units,tool/percent npm run qa

QA_STAGES=launches QA_PROFILES=phone,fold-cover QA_LAUNCHES=12 npm run qa
```

`QA_STAGES` accepts `functions`, `buttons`, `screens` and `launches`. `QA_PROFILES` uses the names in `qa/browser.js`. `QA_ROUTES` uses route names such as `homework/todo`, `notes` or `tool/percent`. Use `sync` with the functions stage for the paired-device check. Set `QA_OUTPUT` to choose an evidence directory and `QA_JOBS` to limit concurrent profiles.

Link the evidence in the PR. List the device, route and observed outcome for each failure. Distinguish browser-emulated coverage from physical hardware, and record any scenarios still requiring a device or an external service.
