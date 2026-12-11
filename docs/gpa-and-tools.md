# GPA estimates and tool checks

SHSID’s 2026–27 high school profile gives percentage and letter bands and says the school does not report GPA on transcripts. The planner uses those bands for high school letter entry. Its point conversions, level adjustments, and preset course credits are estimates. The credit reference is a community transcription of the Class of 2027 table. [SHSID school profile](https://www.shsid.org/DOCUMENTS/School_Profile.htm) · [Class of 2027 credit reference](https://github.com/okArelene/shsid-gpa-calculator/blob/fcc525c600c66d3815bb63b89840adf1625895cf/README.md)

Enter a credit value to override the preset for that course and semester. Clear it to restore the preset. Use the one-credit Art row when Art has a separate grade. If Visual Arts is already counted as an elective and there is only one grade, leave the separate row blank. [Issue #1](https://github.com/Zeol0tMed1tans/s-planner/issues/1)

The semester estimate divides total adjusted points × credits (summed across entered courses) by counted credits. For example, a six-credit Honors English A contributes 25.8 points. A separate one-credit Art F contributes zero points and one credit, giving 25.8 ÷ 7 = 3.686. A blank Art grade leaves English at 4.300. The overall result averages the nonempty semester estimates. In an IB schedule with both TOK and EE, the pair supplies one shared 0.5-credit result once both grades are entered. The calculator accepts A through E for these components. [IB core grading](https://ibo.org/about-the-ib/what-it-means-to-be-an-ib-student/recognizing-student-achievement/about-assessment/dp-passing-criteria)

Run the GPA regressions against both source trees with `node --test test/shsid-gpa.test.js`.

## Browser checks

The served app was exercised through all 42 active Tools cards in Chrome at a 390 × 844 viewport, with isolated local records and a local relay.

| Area | Checks |
| --- | --- |
| Planning | Looked up a scheduled lesson, a 30-minute day-plan block, the workload forecast, a priority quadrant, a countdown, a revision task and free periods around an occupied slot. |
| Focus | Started and paused the focus timer, recorded a stopwatch lap, read a saved study session, marked a habit and checked the bedtime calculation in each direction. |
| Records | Displayed a saved subject, marked attendance, checked reading totals and a two-entry budget balance, verified a marked assignment on the report, and changed GPA scores, levels and credits across semesters and a reload. |
| Maths | Checked calculator arithmetic, equation roots, a function table, base conversion and invalid digits, complex arithmetic, linear regression and mismatched data, decimal and binary byte conversion, percentage change and a plotted function value. |
| Learning | Reviewed a flashcard, filtered vocabulary, checked the formula sheet and periodic table, formatted a book reference, counted words, checked answer keys for all three offline quiz topics, recorded a mistake and saved an essay outline. |
| Utilities and export | Picked from a one-name list, checked a fixed dice range, saved scratchpad text, checked the local build for updates, exported homework CSV, opened both weeks in timetable print preview and uploaded and downloaded a file with matching bytes. |
