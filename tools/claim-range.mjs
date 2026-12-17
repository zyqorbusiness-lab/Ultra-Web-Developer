// claim-range.mjs: which range the local claim check must judge, so it judges the same one CI will.
//
// CI runs `changelog-claim.mjs --range <before>..<after>`, where before is the tip the branch had before the push. The local
// gate used to run the tool with no range, which falls back to origin/main..HEAD: a wider range, because it includes every
// bullet ever added on the branch. A240 was pushed alone, CI judged the narrow range and failed it for a path an earlier
// commit's bullet had named, after a local gate that said PASS (R-20 in ISSUE-REGISTER.md).
//
// The rule: judge <upstream>..HEAD, and when the branch has no upstream yet (every branch starts that way, and a local
// branch with several commits is exactly the dangerous case) treat origin/main as the upstream rather than falling through
// to no range at all. Nothing to push means nothing to judge, and the caller keeps the tool's own default.
export function claimRange({ run }) {
  const out = (r) => (r && typeof r.stdout === 'string' ? r.stdout : '').trim();
  const up = run('git', ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']);
  const upstream = up.status === 0 ? out(up) : '';
  const base = upstream || 'origin/main';
  if (run('git', ['rev-parse', '--verify', '-q', base]).status !== 0) return { range: null, why: `${base} does not resolve` };
  const n = Number(out(run('git', ['rev-list', '--count', `${base}..HEAD`])) || '0');
  if (!n) return { range: null, why: `nothing to push against ${base}` };
  return { range: `${base}..HEAD`, why: `${n} commit(s) ahead of ${upstream ? 'the upstream' : 'origin/main (no upstream yet)'}` };
}
