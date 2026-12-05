# Test evidence (local saved output only)

- `node tools/validate.mjs`: "validate: PASS", exit 0 (saved in validate-output.txt).
- `npm test`: tests 94, pass 54, fail 0, skipped 40, exit 0 (saved in npm-test-output.txt).
- These ran on the sandbox only. GitHub Actions is inactive for this repo (workflow parked at .github/disabled/ci.yml.disabled), so there is no CI run.

## Why 40 tests are skipped
All 40 need a browser that is not installed in the sandbox (the saved output says: Cannot find package 'playwright'; install with npm install and npx playwright install chromium in skills/qa-harness).
- 37 component demo load checks (tests/components-smoke.test.mjs), one per component folder.
- 1 "components smoke: browser closes cleanly" test (same file).
- 2 overlap-probe tests (tests/regression.test.mjs).
So the 37 component demos have not been loaded in a browser by these tests. That is unverified.
