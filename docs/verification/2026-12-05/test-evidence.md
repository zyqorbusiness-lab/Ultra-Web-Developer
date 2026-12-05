# Test evidence (local saved output only)

## Update 15:58 IST: run with a real browser
- Run 1: system Google Chrome 157.0.8103.78 (CHROME_PATH=/usr/bin/google-chrome) with playwright installed in skills/qa-harness: tests 94, pass 92, fail 0, skipped 2 (the two overlap-probe tests need the playwright browser cache).
- Run 3 (5 Dec, after adding backend-security-gate): `npm test` tests 97, pass 97, fail 0, skipped 0, exit 0; `node tools/validate.mjs` PASS, exit 0 (59/59 skills). The 3 new tests cover authz-matrix.mjs on a toy local server only. Saved files below are from this run. Still local only; CI parked.
- Run 2: after `npx playwright install chromium` (headless shell 159.0.8154.6, in ~/.cache/ms-playwright), plain `npm test`: tests 94, pass 94, fail 0, skipped 0, exit 0. This is the saved npm-test-output.txt now.
- So the 37 component demos now load in a real browser without page errors, in headless Chrome-family browsers. Still local only. GitHub Actions is inactive, no CI run. The earlier run with 54 pass and 40 skipped is kept below for the record and in git history.
- Not tested: Safari or Firefox; mobile viewports for component demos; visual quality (the tests check load, a visible key element and no page errors only).

- `node tools/validate.mjs`: "validate: PASS", exit 0 (saved in validate-output.txt).
- `npm test`: tests 94, pass 54, fail 0, skipped 40, exit 0 (saved in npm-test-output.txt).
- These ran on the sandbox only. GitHub Actions is inactive for this repo (workflow parked at .github/disabled/ci.yml.disabled), so there is no CI run.

## Earlier run: why 40 tests were skipped
All 40 need a browser that is not installed in the sandbox (the saved output says: Cannot find package 'playwright'; install with npm install and npx playwright install chromium in skills/qa-harness).
- 37 component demo load checks (tests/components-smoke.test.mjs), one per component folder.
- 1 "components smoke: browser closes cleanly" test (same file).
- 2 overlap-probe tests (tests/regression.test.mjs).
So the 37 component demos have not been loaded in a browser by these tests. That is unverified.
