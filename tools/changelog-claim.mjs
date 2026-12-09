#!/usr/bin/env node
// changelog-claim.mjs: every new CHANGELOG bullet must name the repo paths its change touches, and those paths
// must be in the same change set. The reverse also holds: a touched path under skills/, tools/, tests/, docs/,
// showcase/, components/, vendor/, examples/ or a root doc (README, AGENTS, START-HERE, WORKFLOW, DESIGN,
// BUILD-RULES, ROADMAP .md) that no new bullet names (path or parent folder) is a FAIL, so a commit never
// carries work its log entry does not mention (allow list: llms-full.txt, package-lock.json, CHANGELOG.md).
// A bullet that only records history carries "(record only)" and covers nothing.
// Change set: the staged diff when present (pre-commit), else origin/main..HEAD when it exists (multi-commit push),
// else HEAD~1..HEAD. Prints "changelog-claim: SKIP <reason>" and exits 0 when no base exists (shallow CI checkout).
// Exit 0 PASS/SKIP, 1 FAIL. MIT, Zyqor Studio (Sujon Hoque) 2026.
import { spawnSync } from 'node:child_process';
const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8' });
const out = (r) => (r.stdout || '');
const skip = (why) => {
  const line = `changelog-claim: SKIP (${why})`;
  if (process.env.CI === 'true') { console.error(line + ' - on CI that means the checkout lacks a base commit; fix fetch-depth'); process.exit(1); }
  console.log(line); process.exit(0);
};
if (run('git', ['rev-parse', '--is-inside-work-tree']).status !== 0) skip('not a git checkout');
const addedBullets = (d) => out(d).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).map((l) => l.slice(1)).filter((l) => l.startsWith('- '));
let mode, changed, bullets;
const staged = run('git', ['diff', '--cached', '--name-only']);
const hasOrigin = run('git', ['rev-parse', '--verify', '-q', 'origin/main']).status === 0
  && Number(out(run('git', ['rev-list', '--count', 'origin/main..HEAD'])).trim() || '0') > 0;
if (staged.status === 0 && out(staged).trim()) {
  mode = 'staged'; changed = out(staged).trim().split('\n');
  bullets = addedBullets(run('git', ['diff', '--cached', '--', 'CHANGELOG.md']));
} else if (hasOrigin) {
  mode = 'origin/main..HEAD'; changed = out(run('git', ['diff', '--name-only', 'origin/main..HEAD'])).trim().split('\n');
  bullets = addedBullets(run('git', ['diff', 'origin/main..HEAD', '--', 'CHANGELOG.md']));
} else if (run('git', ['rev-parse', '--verify', '-q', 'HEAD~1']).status === 0) {
  mode = 'HEAD~1..HEAD'; changed = out(run('git', ['diff', '--name-only', 'HEAD~1', 'HEAD'])).trim().split('\n');
  bullets = addedBullets(run('git', ['diff', 'HEAD~1', 'HEAD', '--', 'CHANGELOG.md']));
} else {
  skip('no staged changes and no base commit: shallow checkout without origin/main or HEAD~1');
}
const ROOT_DOCS = '(?:README|AGENTS|START-HERE|WORKFLOW|DESIGN|BUILD-RULES|ROADMAP)\\.md';
const PATHRE = new RegExp('(?:skills|tools|tests|docs|components|showcase|guidance|vendor|examples)\\/[\\w./-]+|\\b' + ROOT_DOCS + '\\b', 'g');
// the reverse guard: every touched path under the checked dirs must be named (path or parent folder)
// by a new bullet, so a commit never carries work its log entry does not mention
const CHECKED = new RegExp('^(?:(?:skills|tools|tests|docs|showcase|components|vendor|examples)/|' + ROOT_DOCS + '$)');
const ALLOW = new Set(['llms-full.txt', 'package-lock.json', 'CHANGELOG.md']);
const namedIn = (b) => b.includes('(record only)') ? [] : [...b.matchAll(PATHRE)].map((m) => m[0].replace(/[.,;:)`'"\]]+$/, '').replace(/\/$/, ''));
const uncovered = changed.filter((f) => CHECKED.test(f) && !ALLOW.has(f)
  && !bullets.some((b) => namedIn(b).some((p) => f === p || f.startsWith(p + '/'))));
const fails = uncovered.map((f) => `change touches ${f} but no new bullet names it or its parent folder`);
if (!bullets.length) {
  if (fails.length) { console.error('changelog-claim: FAIL\n' + fails.map((f) => '  - ' + f).join('\n')); process.exit(1); }
  console.log(`changelog-claim: PASS (no new CHANGELOG bullets, ${mode})`); process.exit(0);
}
for (const b of bullets) {
  if (b.includes('(record only)')) continue;
  const paths = [...b.matchAll(PATHRE)].map((m) => m[0].replace(/[.,;:)`'"\]]+$/, ''));
  if (!paths.length) { fails.push(`bullet names no repo path (name one, or mark it "(record only)"): ${b.slice(0, 90)}`); continue; }
  for (const p of paths) {
    const base = p.replace(/\/$/, '');
    if (!changed.some((f) => f === base || f.startsWith(base + '/'))) fails.push(`bullet names ${p} but the change set does not touch it`);
  }
}
if (fails.length) { console.error('changelog-claim: FAIL\n' + fails.map((f) => '  - ' + f).join('\n')); process.exit(1); }
console.log(`changelog-claim: PASS (${bullets.length} bullet(s), ${mode})`);
