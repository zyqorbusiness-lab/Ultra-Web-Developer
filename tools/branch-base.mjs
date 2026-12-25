// branch-base.mjs: does the branch the gate is judging contain main's tip?
//
// A branch cut from an older main still merges cleanly, and when it touches the same files the merge silently takes the
// older content: on 25 Dec 2026 a docs branch cut before the merge that closed R-34 removed that entry's closing status
// line and its changelog bullet while its own diff looked correct, and the gate said nothing because the content it read
// was right - only the base was old (R-372). Nothing about that shape is exotic, so it is a step rather than a habit.
//
// The check is one question with one answer: is origin/main an ancestor of HEAD? It reads git only, never the diff, so
// there is nothing to tune and nothing to allow. A missing origin/main is a FAIL, not a pass: a gate that cannot answer
// must not report that the answer was fine.
import { spawnSync } from 'node:child_process';

const git = (args, cwd) => spawnSync('git', args, { cwd, encoding: 'utf8' });

export function checkBranchBase(cwd = process.cwd(), base = process.env.BRANCH_BASE_REF || 'origin/main') {
  const known = git(['rev-parse', '--verify', '--quiet', `${base}^{commit}`], cwd);
  if (known.status !== 0) {
    return {
      ok: false,
      base,
      reason: `${base} is not a commit this clone can see, so the gate cannot tell whether this branch predates it`,
      fix: `git fetch origin ${base.replace(/^origin\//, '')}, then run the gate again`,
    };
  }
  const head = git(['rev-parse', '--verify', '--quiet', 'HEAD^{commit}'], cwd);
  if (head.status !== 0) return { ok: false, reason: 'HEAD is not a commit', fix: 'check out the branch you mean to gate' };
  const ancestor = git(['merge-base', '--is-ancestor', base, 'HEAD'], cwd);
  if (ancestor.status === 0) return { ok: true, base, head: head.stdout.trim(), baseSha: known.stdout.trim() };
  if (ancestor.status !== 1) {
    return { ok: false, reason: `git merge-base --is-ancestor exited ${ancestor.status}`, fix: 'run it by hand to see why' };
  }
  return {
    ok: false,
    base,
    reason: `this branch predates ${base} (${known.stdout.trim().slice(0, 7)}), so merging it would take the older content of every file it shares with main`,
    fix: `git merge ${base} into this branch, re-run the gate, then push - do not rebase a pushed branch`,
  };
}
