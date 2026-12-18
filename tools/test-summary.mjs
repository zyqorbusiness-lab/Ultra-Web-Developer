// Parse the summary block of `node --test` output in either reporter shape:
// TAP (`# tests 43`, Node 22 default when piped) and spec (`ℹ tests 43`,
// Node 24 default). The repo gate read only the TAP shape, so on Node 24
// every shard reported NaN and the gate failed a green suite (A303).
// Returns { tests, pass, fail, skipped } with NaN for anything absent, so a
// run that produced no summary still fails rather than passing quietly.
export function parseTestSummary(out) {
  const n = (k) => Number((out.match(new RegExp('^(?:#|ℹ) ' + k + ' (\\d+)', 'm')) || [])[1] ?? NaN);
  return { tests: n('tests'), pass: n('pass'), fail: n('fail'), skipped: n('skipped') };
}
