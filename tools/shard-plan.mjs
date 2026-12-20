// shard-plan.mjs: how the test suite is split across the gate's windows. The split used to be a round-robin over an
// alphabetical list of files, which is a count, not a cost: adding two test files moved browser-heavy files into one
// shard, that shard then needed more time than the window the gate is given, and the step could not finish (R-25 in
// ISSUE-REGISTER.md). The rule now is structural and checkable: every test file that starts a browser gets a window of
// its own, and the rest are spread over shards capped at SHARD_FILE_CAP files, so the heaviest shard has a bound
// instead of a hope. The browser-heavy list is curated, and the grep below is its starting point rather than its output:
//   grep -lE "playwright|chromium|puppeteer|launchBrowser|browser\.mjs|parity-site|qa\.mjs|consistency\.mjs" tests/*.test.mjs
// The grep finds files that mention a browser, which is not the same question as which files start one: it yields files
// that only read a lockfile or a ratchet table, and it has missed files that drive a browser through a tool (C357 - six
// files it yielded were absent from the list, so they never got the window this rule promises). So the list is what a
// person decided, every file the grep yields is either in it or recorded in NOT_BROWSER with the reason, and
// tests/repo-gate-shards.test.mjs holds that correspondence rather than trusting the header. The cap is what keeps a
// file that turns out to be slow from taking a shard past the window, and a per-file cost table is the next step if it does.
export const SHARD_FILE_CAP = 12;
export const BROWSER_HEAVY = new Set([
  'tests/a11y-check.test.mjs',
  'tests/a11y-opacity-contrast.test.mjs',
  'tests/a11y-unmeasured-list.test.mjs',
  'tests/budget-time-to-content.test.mjs',
  'tests/component-contrast-corpus.test.mjs',
  'tests/component-destroy-runtime.test.mjs',
  'tests/component-mobile-tap.test.mjs',
  'tests/component-previews.test.mjs',
  'tests/components-smoke.test.mjs',
  'tests/consistency-cover-probes.test.mjs',
  'tests/consistency-focus-cover.test.mjs',
  'tests/consistency-paint-order.test.mjs',
  'tests/gravitas-thinking.test.mjs',
  'tests/header-contrast.test.mjs',
  'tests/marquee-keyboard.test.mjs',
  'tests/neel-callout-clearance.test.mjs',
  'tests/parity-check.test.mjs',
  'tests/parity-phone-build.test.mjs',
  'tests/parity-resource-errors.test.mjs',
  'tests/qa-skill-example.test.mjs',
  'tests/qa-walk.test.mjs',
  'tests/regression.test.mjs',
  'tests/slop-check.test.mjs',
  'tests/taste-smoke.test.mjs',
  'tests/typecheck-ratchet.test.mjs',
  'tests/vendored-skills.test.mjs',
  'tests/visual-signature.test.mjs',
]);
// Every file that shows browser evidence and is NOT in BROWSER_HEAVY, with the reason a reader can check. Evidence is
// two things now, because the grep was blind to both: the test's own text, case-insensitively (a11y-check, slop-check and
// security-defensive-only say "Playwright" or "Chromium" with a capital, which the old case-sensitive grep never saw), and
// a script the test spawns whose source launches a browser (a11y-check spawns a11y-check.mjs, which calls
// chromium.launch). The test reads this map: an entry with no evidence fails, and evidence in neither place fails, so the
// record cannot drift in either direction (C357, C358).
export const NOT_BROWSER = {
  'tests/budget-table.test.mjs': 'spawns budget-check.mjs with a fixture that exits before any launch; measured 63ms',
  'tests/cross-platform-tools.test.mjs': 'asserts on playwright as a lockfile package name; it starts no browser, measured 60ms',
  'tests/figma-workflow-skill.test.mjs': 'spawns parity-check/a11y-check/budget-check against fixtures that exit before launch; measured 84ms',
  'tests/playbook-skill.test.mjs': 'spawns parity-check.mjs for its route output only; measured 81ms',
  'tests/qa-checklist-numbers.test.mjs': 'spawns budget-check.mjs to read its numbers, no page load; measured 64ms',
  'tests/repo-gate-shards.test.mjs': "carries the browser patterns as this rule's own text, which is not an import",
  'tests/security-defensive-only.test.mjs': 'names Playwright in prose about the defensive-only rule; measured 81ms',
  'tests/temp-clean.test.mjs': 'spawns the gate in a fixture repo; the launch text it matches is a fixture string, not a browser',
};// Every file appears in exactly one shard: the heavy ones alone, the rest round-robin over just enough shards to stay
// under the cap. Deterministic for a given list, so the ledger's step ids stay stable between runs on the same tree.
export const planShards = (files, cap = SHARD_FILE_CAP, heavy = BROWSER_HEAVY) => {
  const sorted = [...files].sort();
  const rest = sorted.filter((f) => !heavy.has(f));
  const count = Math.max(1, Math.ceil(rest.length / cap));
  const groups = Array.from({ length: count }, () => []);
  rest.forEach((f, i) => groups[i % count].push(f));
  return [...groups.filter((g) => g.length), ...sorted.filter((f) => heavy.has(f)).map((f) => [f])];
};
