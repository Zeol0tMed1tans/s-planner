# Issue 6 verification

The production app reports V9.2.0, build `2026-12-12.135`. The Node relay serves the application under `app/`. The root static distribution keeps its own release identifier.

## What was checked

| Scenario | Observed result |
| --- | --- |
| Original timetable PDF from issue 6 | 38 of 38 expected day, period, week and course assignments. Twelve subjects. The last Wednesday room, wrapped bilingual name and five alternating cells were read. A second import with an existing course code preserved all subject and lesson IDs. |
| 1391 × 1800 PNG rendered from the same PDF | 38 of 38 assignments and rooms matched the original. Nine of twelve subject teacher strings matched the text PDF. The interface required review before writing any data. This measurement covers this particular rendering. |
| Shared subject information | Edits from Timetable and Subjects propagated to repeated and A/B lessons. Cancel, remove one, and remove all were exercised. The course card survived removal of its lessons. |
| Timetable appearance | The three-pixel stripe filled the lesson area to its one-pixel row boundary in both skins, on desktop and phone. |
| Phone Notes | Fast List opened with readable light-theme text. Fourteen visible subject labels had zero intersecting rectangles in the populated phone Galaxy. |
| GPA | Letter grades, numeric cutoffs, preset credits, Art, electives and IB core credit cases passed. GPA remains available as a progress estimate. |
| Local relay | 20 isolated rooms, 40 simultaneously connected devices, 40 event streams receiving changes, 400 writes and 400 verified peer reads. The 95th percentile of 860 loopback HTTP operations was 111 ms in this run. |
| Deployment archives | Main and backup each started from a separate extraction. Health, static and API versions, the production app, service worker, offline reload and phone wrapper passed on each. Both archive SHA-256 hashes equal `e8b0ab0a5f8d9f017a7136c9ca218fb9480e0fab53e00362410e58e47cae93b3`. |

## Release checks

The release guide’s ten Chrome-emulated profiles covered three phones, three foldables, two iPads and two PCs. All 19 Node tests passed. The production browser completed 491 workflow checks, 8,701 control checks, 560 route captures, ten additional Galaxy captures and 60 alternating online/offline launches. Startup assertions checked the running build, persisted maximum build and unexpected update or recovery prompts.

The full control sweep began during integration. All controls on the six affected routes were checked again on the published build. The evidence archive contains the initial and focused control results, the resulting per-profile summaries, the final screenshots, and the launch recordings.

## Evidence and coverage

The accompanying `release-evidence.zip` contains `profiles/<profile>/`, `review/`, `layout/` and `results/`. The populated phone preview is [included here](screenshots/phone-notes-9.2.jpg). Run `npm test`, the commands in [the release guide](release-checks.md) and `node qa/relay-capacity.js` to reproduce the automated checks. The capacity script uses its own disposable local server.

Physical-device camera capture, production hosting capacity, and installation of signed Windows and Android packages require the target devices and deployment/signing environments. The WorkBuddy handoff includes these checks.
