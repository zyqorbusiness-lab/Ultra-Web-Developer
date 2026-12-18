// Phase 6's rule: do not claim a command does something it does not. Every command the quick start shows for the CLI is
// run here against a temporary project, and the outcomes the guide quotes are asserted - including the exit codes, because
// "doctor exits non-zero on a mismatch" is the claim a reader depends on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, existsSync, writeFileSync, appendFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(ROOT, 'bin/ultra.mjs');
const cli = (args) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
const proj = () => mkdtempSync(join(tmpdir(), 'quick-start-'));

test('list names skills and their one-line descriptions', () => {
  const r = cli(['list']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /threejs-3d-premium/);
  assert.match(r.stdout, /\n\s{2,}\S/, 'each skill is followed by an indented description');
});

test('install copies a skill into <target>/skills/<name>/, and doctor then reports it clean', () => {
  const d = proj();
  const i = cli(['install', 'threejs-3d-premium', '--to', d]);
  assert.equal(i.status, 0, i.stderr);
  assert.match(i.stdout, /installed threejs-3d-premium/);
  assert.ok(existsSync(join(d, 'skills/threejs-3d-premium/SKILL.md')), 'SKILL.md lands in the target');
  const doc = cli(['doctor', '--to', d]);
  assert.equal(doc.status, 0, doc.stdout);
  assert.match(doc.stdout, /clean \(\d+ files match this package\)/);
});

// The claim a reader relies on: drift is an error, not a note.
test('doctor exits 1 on a drifted file and on an extra file, and --force --yes restores it', () => {
  const d = proj();
  cli(['install', 'threejs-3d-premium', '--to', d]);
  const skill = join(d, 'skills/threejs-3d-premium');
  appendFileSync(join(skill, 'SKILL.md'), '\nlocal edit\n');
  const drifted = cli(['doctor', '--to', d]);
  assert.equal(drifted.status, 1, 'a drifted file must fail the check');
  assert.match(drifted.stdout, /drifted: SKILL\.md/);
  writeFileSync(join(skill, 'EXTRA.md'), 'notes\n');
  const extra = cli(['doctor', '--to', d]);
  assert.equal(extra.status, 1);
  assert.match(extra.stdout, /extra: EXTRA\.md/);
  // No cleanup before --force: the point of the assertion is that --force clears BOTH kinds of mismatch. The earlier
  // version deleted the extra file first, so the test never ran --force against that state and could not see that cpSync
  // overwrites but never prunes (C311).
  // A373: --force alone refuses to prune a file the package does not ship;
  // --yes is the confirmation that it may.
  const refused = cli(['install', 'threejs-3d-premium', '--to', d, '--force']);
  assert.equal(refused.status, 1, '--force must refuse to prune EXTRA.md without --yes');
  assert.equal(existsSync(join(skill, 'EXTRA.md')), true, 'the extra file survives the refusal');
  const forced = cli(['install', 'threejs-3d-premium', '--to', d, '--force', '--yes']);
  assert.equal(forced.status, 0, forced.stderr);
  assert.equal(existsSync(join(skill, 'EXTRA.md')), false, '--force --yes must prune a file the package does not ship');
  assert.equal(cli(['doctor', '--to', d]).status, 0, 'a forced reinstall must come back clean');
});

// The guide says the CLI writes nothing outside <target>/skills/. That is checkable, so it is checked.
test('install writes nothing outside the target skills folder', () => {
  const status = () => spawnSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  const before = status();
  const d = proj();
  cli(['install', 'threejs-3d-premium', '--to', d]);
  assert.ok(readFileSync(join(d, 'skills/threejs-3d-premium/SKILL.md'), 'utf8').length > 0);
  // Compared to before the run, not to empty: a developer's own uncommitted work is not the CLI's doing.
  assert.equal(status(), before, 'running the CLI must not change the repository it is run from');
});

// The package is not the repository, and the guide says so with a measured file list. If the files list in package.json
// ever grows to carry components or docs, that sentence becomes false - so it is asserted here.
test('the npm package carries skills and the CLI, and not components or docs', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  assert.deepEqual(pkg.files.filter((f) => !f.startsWith('!')).sort(), ['bin', 'skills']);
  assert.equal(pkg.bin.ultra, 'bin/ultra.mjs');
});

test('the guide names all five ways and does not invent a CLI verb', () => {
  const md = readFileSync(join(ROOT, 'docs/QUICK-START.md'), 'utf8');
  for (const heading of ['individual agent skills', 'complete repository', 'reusable UI components', 'documentation and reference', 'automated QA tools']) {
    assert.match(md, new RegExp(heading, 'i'), `the guide must have a section for ${heading}`);
  }
  const verbs = [...md.matchAll(/ultra-web-developer (\w+)/g)].map((m) => m[1]);
  for (const v of new Set(verbs)) assert.ok(['list', 'install', 'doctor'].includes(v), `the CLI has no verb "${v}"`);
});
