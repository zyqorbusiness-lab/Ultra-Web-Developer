// shard-plan.mjs: how the test suite is split across the gate's windows. The split used to be a round-robin over an
// alphabetical list of files, which is a count, not a cost: adding two test files moved browser-heavy files into one
// shard, that shard then needed more time than the window the gate is given, and the step could not finish (R-25 in
// ISSUE-REGISTER.md). The rule is structural and checkable: a file that needs a window of its own gets one, and the rest
// are spread over shards capped at SHARD_FILE_CAP files, so the heaviest shard has a bound instead of a hope.
//
// What puts a file in BROWSER_HEAVY is one of two recorded reasons, and the test holds both:
//   1. it launches a browser - either its own text names one (any case) or it spawns a script whose source calls
//      chromium.launch / puppeteer.launch / launch( ; or
//   2. it is cost-heavy on a measurement someone took, recorded in COST_HEAVY with the number.
// A string literal in a test is not evidence by itself. It has to be the argument of a spawn call: a test that names a
// launcher as data - a compile target, an allowlist, a fixture - spawns nothing, and treating it as browser evidence can
// only be satisfied with a reason that is not true (C358: typecheck-ratchet was mislabelled that way).
//
// The old grep below is where the list started, not what it is:
//   grep -lE "playwright|chromium|puppeteer|launchBrowser|browser\.mjs|parity-site|qa\.mjs|consistency\.mjs" tests/*.test.mjs
// It is case-sensitive and it reads a file's text rather than its calls, so it both over- and under-counts (C357 found
// six of its hits missing from the list; C358 found it blind to capital-P "Playwright" and to a browser started through a
// spawned script). NOT_BROWSER records every file with browser evidence that still does not get a window, with the reason.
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

// Files that get a window for cost, not for a browser. The reason has to carry the measurement and be reproducible by a
// reader; the test rejects a cost claim on a file that also shows browser evidence, so this map cannot be used to park a
// browser test out of the way.
export const COST_HEAVY = {
  'tests/typecheck-ratchet.test.mjs': 'runs npx tsc twice (tsconfig.skills.json, then a temp config): 12,790ms, no browser',
  'tests/slop-check.test.mjs': '79 tests scanning fixtures through slop-rules.mjs: 9,289ms, no browser',
};
// Every file that shows browser evidence and still does not get a window of its own, with the reason a reader can check.
// The test reads this map: an entry with no evidence fails, and evidence in neither place fails, so the record cannot
// drift in either direction (C357, C358).
export const NOT_BROWSER = {
  'tests/cross-platform-tools.test.mjs': 'asserts on playwright as a lockfile package name; it starts no browser, measured 60ms',
  'tests/repo-gate-shards.test.mjs': "carries the browser patterns as this rule's own text, which is not an import",
  'tests/security-defensive-only.test.mjs': 'names Playwright in prose about the defensive-only rule; measured 81ms',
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
