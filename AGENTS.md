## Release checks

After a batch of fixes or feature changes, run both rounds in [the release-check guide](docs/release-checks.md). Use the production entry points and disposable data. Keep evidence for phone, foldable, iPad and PC layouts.

1. Run the logic tests, exercise complete user workflows and click the controls. For a new tool, add a functional case that asserts its output.
2. Review the page screenshots and repeated-launch recordings. Check navigation, labels, scrolling, dialogs and the running build in each device family.

When a check fails, reproduce it, fix the cause, and rerun that scenario and the related pages or workflows. Record the build, profiles, evidence paths and any remaining coverage gaps in the pull request.
