// shard-plan.mjs: how the test suite is split across the gate's windows. The split used to be a round-robin over an
// alphabetical list of files, which is a count, not a cost: adding two test files moved browser-heavy files into one
// shard, that shard then needed more time than the window the gate is given, and the step could not finish (R-25 in
// ISSUE-REGISTER.md). The rule now is structural and checkable: every test file that starts a browser gets a window of
// its own, and the rest are spread over shards capped at SHARD_FILE_CAP files, so the heaviest shard has a bound
// instead of a hope. The browser-heavy list is the output of
//   grep -lE "playwright|chromium|puppeteer|launchBrowser|browser\.mjs|parity-site|qa\.mjs|consistency\.mjs" tests/*.test.mjs
// which is a claim about what those files import, not a measurement of what they cost; the cap is what keeps a file
// that turns out to be slow from taking a shard past the window, and a per-file cost table is the next step if it does.
export const SHARD_FILE_CAP = 12;
export const BROWSER_HEAVY = new Set([
  'tests/a11y-opacity-contrast.test.mjs',
  'tests/budget-time-to-content.test.mjs',
  'tests/components-smoke.test.mjs',
  'tests/component-previews.test.mjs',
  'tests/component-mobile-tap.test.mjs',
  'tests/component-destroy-runtime.test.mjs',
  'tests/consistency-cover-probes.test.mjs',
  'tests/consistency-focus-cover.test.mjs',
  'tests/consistency-paint-order.test.mjs',
  'tests/gravitas-thinking.test.mjs',
  'tests/neel-callout-clearance.test.mjs',
  'tests/parity-check.test.mjs',
  'tests/parity-phone-build.test.mjs',
  'tests/parity-resource-errors.test.mjs',
  'tests/qa-skill-example.test.mjs',
  'tests/qa-walk.test.mjs',
  'tests/regression.test.mjs',
  'tests/taste-smoke.test.mjs',
  'tests/vendored-skills.test.mjs',
  'tests/visual-signature.test.mjs',
]);
// Every file appears in exactly one shard: the heavy ones alone, the rest round-robin over just enough shards to stay
// under the cap. Deterministic for a given list, so the ledger's step ids stay stable between runs on the same tree.
export const planShards = (files, cap = SHARD_FILE_CAP, heavy = BROWSER_HEAVY) => {
  const sorted = [...files].sort();
  const rest = sorted.filter((f) => !heavy.has(f));
  const count = Math.max(1, Math.ceil(rest.length / cap));
  const groups = Array.from({ length: count }, () => []);
  rest.forEach((f, i) => groups[i % count].push(f));
  return [...groups.filter((g) => g.length), ...sorted.filter((f) => heavy.has(f)).map((f) => [f])];
};
