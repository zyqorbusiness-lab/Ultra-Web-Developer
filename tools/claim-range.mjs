// claim-range.mjs: which range the local claim check must judge, so it judges the same one CI will.
//
// CI runs `changelog-claim.mjs --range <before>..<after>`, where before is the tip the branch had before the push. The local
// gate used to run the tool with no range at all, which falls back to origin/main..HEAD: a wider range, because it includes
// every bullet ever added on the branch (R-20 in docs/ISSUE-REGISTER.md).
//
// Two ways the wide range comes back, both found the hard way:
//   1. A branch with no upstream. Every branch starts that way, so a missing upstream is treated as origin/main rather than
//      falling through to no range at all.
//   2. A stale remote-tracking ref. Pushing with an explicit URL leaves origin/<branch> behind, so upstream..HEAD silently
//      covers commits CI already judged in an earlier push, and a bullet from one of them names a path this push changed.
//      That is how A248 passed locally and failed in CI on the same range. So the upstream is fetched first, best effort,
//      and the answer says when it could not be refreshed.
//
// The rule: refresh the upstream, judge <upstream>..HEAD, treat a missing upstream as origin/main, and keep the tool's own
// default only when there is nothing to push.
export function claimRange({ run }) {
  const out = (r) => (r && typeof r.stdout === 'string' ? r.stdout : '').trim();
  const up = run('git', ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']);
  const upstream = up.status === 0 ? out(up) : '';
  const base = upstream || 'origin/main';
  let refreshed = null;
  const slash = base.indexOf('/');
  if (slash > 0) {
    const remote = base.slice(0, slash), branch = base.slice(slash + 1);
    const f = run('git', ['fetch', '--quiet', remote, branch]);
    refreshed = f.status === 0 ? 'refreshed' : `not refreshed (${((f.stderr || 'fetch failed') + '').trim().split('\n').pop()})`;
  }
  if (run('git', ['rev-parse', '--verify', '-q', base]).status !== 0) return { range: null, why: `${base} does not resolve`, refreshed };
  const n = Number(out(run('git', ['rev-list', '--count', `${base}..HEAD`])) || '0');
  const note = refreshed === 'refreshed' ? '' : `; upstream ${refreshed}`;
  if (!n) return { range: null, why: `nothing to push against ${base}${note}`, refreshed };
  return { range: `${base}..HEAD`, why: `${n} commit(s) ahead of ${upstream ? 'the upstream' : 'origin/main (no upstream yet)'}${note}`, refreshed };
}
