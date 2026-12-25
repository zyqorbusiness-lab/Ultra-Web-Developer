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

// R-25: a shard can pass while saying it did not check something. The gate echoes one summary line per shard and only
// repeats the child output on failure, skip or leftover, so a `# NOTRUN:` line from a passing test was dropped and a green
// gate claimed work it had not done. This pulls those lines out so the gate can print them beside the shard line.
export function parseNotRun(out) {
  // Node escapes the leading hash in a diagnostic, so the same line can arrive as `# NOTRUN: ...` or as
  // `# \# NOTRUN: ...`. The escaped form is the hiding route: a parser that matches only the first shape counts
  // nothing and the gate goes green while a test has said it checked nothing.
  const lines = [...String(out || '').matchAll(/^#\s*\\?#?\s*NOTRUN:\s*(.+)$/gm)].map((m) => m[1].trim());
  return [...new Set(lines)];
}
