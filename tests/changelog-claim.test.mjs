import test from 'node:test';
import assert from 'node:assert';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const TOOL = fileURLToPath(new URL('../tools/changelog-claim.mjs', import.meta.url));

function repo() {
  const d = mkdtempSync(join(tmpdir(), 'clc-'));
  const g = (a) => spawnSync('git', a, { cwd: d, encoding: 'utf8' });
  assert.equal(g(['init', '-q']).status, 0, 'git init');
  g(['config', 'user.email', 't@example.com']); g(['config', 'user.name', 't']);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n');
  writeFileSync(join(d, 'a.txt'), 'x\n');
  assert.equal(g(['add', '-A']).status, 0); assert.equal(g(['commit', '-qm', 'init']).status, 0);
  return { d, g };
}
const runTool = (d) => spawnSync('node', [TOOL], { cwd: d, encoding: 'utf8' });

test('CHANGELOG-only change whose bullet names a repo path exits 1', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- fixes skills/foo-bar/SKILL.md typos\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /touches it/);
});

test('change touching the named path exits 0', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'skills/foo-bar'), { recursive: true });
  writeFileSync(join(d, 'skills/foo-bar/SKILL.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- fixes skills/foo-bar/SKILL.md typos\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('record-only bullet on a CHANGELOG-only change exits 0', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- (record only) b919467 was CHANGELOG-only; edits landed in 24a5ca4\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('a bullet naming no repo path and no record-only marker exits 1', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- fixes assorted typos\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /names no repo path/);
});

test('guard: a touched path under a checked dir that no bullet names exits 1 and prints it', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'tools'), { recursive: true });
  writeFileSync(join(d, 'tools/x.mjs'), 'x\n');
  mkdirSync(join(d, 'docs'), { recursive: true });
  writeFileSync(join(d, 'docs/a.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds docs/a.md (docs only)\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /touches tools\/x\.mjs/);
});

test('guard: a named parent folder covers its tree', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'docs/court'), { recursive: true });
  writeFileSync(join(d, 'docs/court/verdict-x.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- court verdict under docs/court/\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('guard: a checked-dir change with no new bullet at all exits 1', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'tests'), { recursive: true });
  writeFileSync(join(d, 'tests/x.test.mjs'), 'x\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /touches tests\/x\.test\.mjs/);
});

test('guard: the allow list passes unnamed (llms-full.txt, llms.txt, CHANGELOG.md; package-lock.json needs package.json named, see below)', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'llms-full.txt'), 'x\n');
  writeFileSync(join(d, 'llms.txt'), 'x\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('SKIP exits 1 when CI=true (a mis-set fetch-depth cannot silently disable the check)', () => {
  const { d } = repo();
  const r = spawnSync('node', [TOOL], { cwd: d, encoding: 'utf8', env: { ...process.env, CI: 'true' } });
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match((r.stdout || '') + (r.stderr || ''), /SKIP/);
});

test('SKIP exits 0 locally (same shallow repo, no CI env)', () => {
  const { d } = repo();
  const r = spawnSync('node', [TOOL], { cwd: d, encoding: 'utf8', env: { ...process.env, CI: '' } });
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stdout, /SKIP/);
});

test('guard: an examples/ change with no bullet naming it exits 1', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'examples/demo-x'), { recursive: true });
  writeFileSync(join(d, 'examples/demo-x/file.js'), 'x\n');
  mkdirSync(join(d, 'docs'), { recursive: true });
  writeFileSync(join(d, 'docs/a.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds docs/a.md (docs only)\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /touches examples\/demo-x\/file\.js/);
});

test('guard: an examples/ change whose bullet names it exits 0', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'examples/demo-x'), { recursive: true });
  writeFileSync(join(d, 'examples/demo-x/file.js'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- updates examples/demo-x/file.js\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('guard: a root-doc-only change whose bullet names it exits 0', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'START-HERE.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- fixes START-HERE.md wording\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('guard: a root-doc change no bullet names exits 1 and prints it', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'START-HERE.md'), 'x\n');
  mkdirSync(join(d, 'docs'), { recursive: true });
  writeFileSync(join(d, 'docs/a.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds docs/a.md (docs only)\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /touches START-HERE\.md/);
});

test('guard: a root markdown doc outside the old named list (SECURITY.md) with no bullet exits 1', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'SECURITY.md'), 'x\n');
  mkdirSync(join(d, 'docs'), { recursive: true });
  writeFileSync(join(d, 'docs/a.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds docs/a.md (docs only)\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /touches SECURITY\.md/);
});

test('guard: a SECURITY.md change whose bullet names it exits 0', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'SECURITY.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- updates SECURITY.md contact info\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('guard: a .github/ workflow change with no bullet naming it exits 1', () => {
  const { d, g } = repo();
  mkdirSync(join(d, '.github/workflows'), { recursive: true });
  writeFileSync(join(d, '.github/workflows/ci.yml'), 'name: ci\n');
  mkdirSync(join(d, 'docs'), { recursive: true });
  writeFileSync(join(d, 'docs/a.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds docs/a.md (docs only)\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /touches \.github\/workflows\/ci\.yml/);
});

test('guard: a .github/ workflow change whose bullet names it exits 0', () => {
  const { d, g } = repo();
  mkdirSync(join(d, '.github/workflows'), { recursive: true });
  writeFileSync(join(d, '.github/workflows/ci.yml'), 'name: ci\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- updates .github/workflows/ci.yml to install Pillow\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('guard: a bare name covers only the ROOT file of that name (C251); nested files need the path or parent folder', () => {
  const { d, g } = repo();
  mkdirSync(join(d, '.github/workflows'), { recursive: true });
  writeFileSync(join(d, '.github/workflows/ci.yml'), 'name: ci\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- ci.yml now installs Pillow before npm test\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 1, 'bare ci.yml must not cover .github/workflows/ci.yml');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- .github/workflows/ci.yml now installs Pillow before npm test\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 0, 'full path names it');
});

test('guard: a bin/ change named by its full path exits 0, unnamed exits 1', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'bin'), { recursive: true });
  writeFileSync(join(d, 'bin/ultra.mjs'), '#!/usr/bin/env node\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds a CLI\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 1, 'bin/ change with no naming bullet must fail');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds bin/ultra.mjs (the CLI)\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 0, 'full path names it');
});

// A root-level filename with two dots is one path. The bare-filename branch of the pattern allowed no dot in the stem, so
// tsconfig.check.json was read as check.json and the real file looked unnamed - the tool could not represent a legitimate
// case, which is a checker defect rather than a bullet to reword (A261).
test('guard: a root file with two dots in its name is named as one path', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'tsconfig.check.json'), '{}\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds tsconfig.check.json (a config)\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
  assert.doesNotMatch(r.stderr, /check\.json/, 'the stem is not split at the second dot');
});

test('guard: package-lock.json is covered when a bullet names package.json', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'package.json'), '{}\n');
  writeFileSync(join(d, 'package-lock.json'), '{}\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- package.json gains a script\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('guard: package-lock.json alone with no naming bullet exits 1', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'package-lock.json'), '{}\n');
  mkdirSync(join(d, 'docs'), { recursive: true });
  writeFileSync(join(d, 'docs/a.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds docs/a.md (docs only)\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /package-lock\.json/);
});

test('guard: a new root file (vercel.json) with no naming bullet exits 1; named exits 0', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'vercel.json'), '{}\n');
  mkdirSync(join(d, 'docs'), { recursive: true });
  writeFileSync(join(d, 'docs/a.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds docs/a.md (docs only)\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 1);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds vercel.json for the deploy output directory and docs/a.md\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 0);
});

test('guard: a rename lists both sides (--no-renames); naming only the new path exits 1 (C250)', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'tools'), { recursive: true });
  writeFileSync(join(d, 'tools/old.mjs'), 'x\n');
  g(['add', '-A']); g(['commit', '-qm', 'add old']);
  assert.equal(g(['mv', 'tools/old.mjs', 'tools/new.mjs']).status, 0);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds tools/new.mjs\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 1, 'old path must be named too');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- renames tools/old.mjs to tools/new.mjs\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 0);
});

test('guard: "reword README.md" does not cover a nested README (C251)', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'skills/b'), { recursive: true });
  writeFileSync(join(d, 'skills/b/README.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- reword README.md\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
});

test('guard: a root dotfile (.gitignore) is claimable by name; unnamed exits 1', () => {
  const { d, g } = repo();
  writeFileSync(join(d, '.gitignore'), 'node_modules/\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- ignore build output\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 1, 'a dotfile change with no naming bullet must fail');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- .gitignore: ignore build output\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 0, 'naming .gitignore must cover it');
});

test('guard: a change split across two commits, claimed by one bullet, passes when the pushed range is checked', () => {
  const { d, g } = repo();
  const range = (r) => spawnSync('node', [TOOL, '--range', r], { cwd: d, encoding: 'utf8' });
  writeFileSync(join(d, '.gitignore'), 'node_modules/\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- .gitignore: ignore the install folder\n');
  g(['add', '-A']); g(['commit', '-qm', 'c1']);
  mkdirSync(join(d, 'tools'), { recursive: true });
  writeFileSync(join(d, 'tools/x.mjs'), 'export const x = 1;\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- .gitignore: ignore the install folder\n- .gitignore and tools/x.mjs: one change, two commits\n');
  g(['add', '-A']); g(['commit', '-qm', 'c2']);
  assert.equal(range('HEAD~2..HEAD').status, 0, 'a split change with one honest bullet must pass over the range');
  // A133: a path in the explanation is prose, not a claim, so the guarantee is tested through the declared list -
  // the same path declared before the colon must still fail.
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- .gitignore: ignore the install folder\n- .gitignore, tools/x.mjs and skills/never-touched/SKILL.md: one change, two commits\n');
  g(['add', '-A']); g(['commit', '-q', '--amend', '--no-edit']);
  assert.equal(range('HEAD~2..HEAD').status, 1, 'a declared path outside the range must still fail');
});

test('guard: a root dotfile (.gitignore) is claimable by name; unnamed exits 1', () => {
  const { d, g } = repo();
  writeFileSync(join(d, '.gitignore'), 'node_modules/\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- ignore build output\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 1, 'a dotfile change with no naming bullet must fail');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- .gitignore: ignore build output\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 0, 'naming .gitignore must cover it');
});

test('guard: in a two-commit range each commit is judged on its own diff, so a local run cannot pass where CI fails', () => {
  const { d, g } = repo();
  writeFileSync(join(d, '.gitignore'), 'node_modules/\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- .gitignore: ignore the install folder\n');
  g(['add', '-A']); g(['commit', '-qm', 'c1']);
  mkdirSync(join(d, 'tools'), { recursive: true });
  writeFileSync(join(d, 'tools/x.mjs'), 'export const x = 1;\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- .gitignore: ignore the install folder\n- tools/x.mjs: add x\n');
  g(['add', '-A']); g(['commit', '-qm', 'c2']);
  g(['update-ref', 'refs/remotes/origin/main', 'HEAD~1']);
  assert.equal(runTool(d).status, 0, 'each commit names its own paths');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- .gitignore: ignore the install folder\n- tools/x.mjs: add x and the ignore file\n');
  g(['add', '-A']); g(['commit', '-q', '--amend', '--no-edit']);
  assert.equal(runTool(d).status, 0, 'the amended bullet names only its own path');
  // A133: the parent path is declared, not mentioned in prose, which is what "claims" means now
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- .gitignore: ignore the install folder\n- tools/x.mjs and .gitignore: add x\n');
  g(['add', '-A']); g(['commit', '-q', '--amend', '--no-edit']);
  assert.equal(runTool(d).status, 1, 'a commit that declares its parent path must fail here, as it does in CI');
});

test('a path named only in the explanation is prose, not a claim: the declared list is what must match (A133)', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'docs'), { recursive: true });
  writeFileSync(join(d, 'docs/a.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds docs/a.md: the wording follows docs/other.md, which this change does not touch\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('a declared path outside the change set still fails: the explanation does not loosen the claim (A133)', () => {
  const { d, g } = repo();
  mkdirSync(join(d, 'docs'), { recursive: true });
  writeFileSync(join(d, 'docs/a.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- adds docs/a.md and docs/other.md: both are listed as changed\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /docs\/other\.md/);
});

test('a bullet with no colon is all declaration, so a path in it is still claimed (A133)', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- fixes skills/foo-bar/SKILL.md typos\n');
  g(['add', '-A']);
  assert.equal(runTool(d).status, 1);
});

// The (wording only) marker: a bullet whose only change is words has legitimately touched nothing, so its declared paths
// must exist at the commit being judged rather than be in the change set. The exemption is visible in the CHANGELOG, so
// marking a behaviour change wording-only is a lie a reader can see, and a newly added bullet cannot use it.
function repoWithBullet() {
  const { d, g } = repo();
  mkdirSync(join(d, 'skills/foo-bar'), { recursive: true });
  writeFileSync(join(d, 'skills/foo-bar/SKILL.md'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A1 skills/foo-bar/SKILL.md: says a thing\n');
  g(['add', '-A']); g(['commit', '-qm', 'bullet']);
  return { d, g };
}
test('a (wording only) bullet naming an untouched path that exists exits 0', () => {
  const { d, g } = repoWithBullet();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A1 (wording only) skills/foo-bar/SKILL.md: says the same thing in clearer words\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});
test('the same reworded bullet without the marker exits 1', () => {
  const { d, g } = repoWithBullet();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A1 skills/foo-bar/SKILL.md: says the same thing in clearer words\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /touches it/);
});
test('a (wording only) bullet naming a path that does not exist exits 1', () => {
  const { d, g } = repoWithBullet();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A1 (wording only) skills/foo-bar/SKILL.md skills/gone/SKILL.md: says a thing\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /does not exist/);
});
test('a newly added (wording only) bullet exits 1: there is nothing to reword', () => {
  const { d, g } = repoWithBullet();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A1 skills/foo-bar/SKILL.md: says a thing\n- A2 (wording only) skills/foo-bar/SKILL.md: a new claim dressed as a reword\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /must reword a bullet already in/);
});

// C299, the court's reproduction: a real change beside a marked bullet used to pass, because the forward guard skipped
// the marked bullet's paths while the reverse guard counted the same bullet as naming the touched file. A reword touches
// nothing, so the marker is valid only when the change set holds nothing but the record files.
test('a (wording only) bullet cannot cover a change to a real file (court reproduction)', () => {
  const { d, g } = repoWithBullet();
  writeFileSync(join(d, 'tools-probe.sh'), 'echo probe\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A1 (wording only) skills/foo-bar/SKILL.md: says the same thing in clearer words\n');
  g(['add', '-A']);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /it is not a reword/);
});

// The blindness that cost eight bullets (R-38): a bullet joined onto the previous line reads as one bullet starting with
// the newest id, so the older one was never looked for. The check now compares the whole bullet set against the parent.
test('a commit that drops a bullet the parent carried exits 1 and quotes the missing bullet', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A900 first bullet naming a.txt\n- A899 second bullet naming a.txt\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'two bullets']).status, 0);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A901 third bullet naming a.txt\n- A900 first bullet naming a.txt\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'drop one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /a bullet present in the parent is missing from this commit: "- A899 second bullet naming a\.txt"/);
});

test('a commit that keeps every parent bullet and adds one exits 0', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A900 first bullet naming a.txt\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'one bullet']).status, 0);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A901 second bullet naming a.txt\n- A900 first bullet naming a.txt\n');
  writeFileSync(join(d, 'a.txt'), 'y\n'); // the bullet names a.txt, so the change has to touch it
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add one']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

// Repairing a joined line re-adds every bullet on it, and the diff cannot tell those from genuinely new ones. A bullet
// already present in the parent is not a new bullet, so its paths are not claims this change makes.
test('bullets that were only un-joined from the parent line are not treated as new claims', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A900 first bullet naming b.txt- A899 second bullet naming c.txt\n');
  writeFileSync(join(d, 'a.txt'), 'x\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'joined line']).status, 0);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A901 new bullet naming a.txt\n- A900 first bullet naming b.txt\n- A899 second bullet naming c.txt\n');
  writeFileSync(join(d, 'a.txt'), 'y\n'); // the new bullet names a.txt, so this commit has to touch it
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'un-joined and one new']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, 'the two un-joined bullets are not new claims: ' + (r.stdout || '') + (r.stderr || ''));
});

// A heading is a heading, never a bullet: the id-boundary split used to cut inside a heading line, so a heading that
// mentioned a path was policed as a claim and a deleted heading read as a missing bullet.
test('a heading line that looks like a bullet is not a claim and cannot go missing', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A900 first bullet naming a.txt\n\n## Notes - A902 skills/foo/SKILL.md\n');
  writeFileSync(join(d, 'a.txt'), 'x\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'heading']).status, 0);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A901 new bullet naming a.txt\n- A900 first bullet naming a.txt\n\n## Other - A903 skills/bar/SKILL.md\n');
  writeFileSync(join(d, 'a.txt'), 'y\n'); // the new bullet names a.txt
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'heading changed']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, 'neither the old nor the new heading is treated as a bullet: ' + (r.stdout || '') + (r.stderr || ''));
});

// C327: github.event.before is all zeros on a force push and on a new branch. The tool used to fall back to
// HEAD~1..HEAD there, so it examined one commit - the weakest view on the one push that can delete a claim.
test('a force push (before all zeros) is judged from the merge base, so a claim dropped earlier in the branch is caught', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A1 a.txt: the first claim\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'A1']).status, 0);
  g(['checkout', '-q', '-b', 'feature']);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'drops A1']).status, 0);
  writeFileSync(join(d, 'b.txt'), 'y\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A2 b.txt: another claim\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'A2']).status, 0);
  const r = spawnSync('node', [TOOL, '--range', `${'0'.repeat(40)}..HEAD`], { cwd: d, encoding: 'utf8' });
  const all = (r.stdout || '') + (r.stderr || '');
  assert.equal(r.status, 1, all);
  assert.match(all, /A1 a\.txt/, 'the dropped bullet is named');
  assert.match(all, /merge-base/, 'the widened range is named, so a reader knows what was judged');
});

// PR 56 landed raw conflict markers between two changelog bullets. Removing only the markers must not make the
// bullets around them read as new claims: the parser used to glue ======= onto the bullet above and
// >>>>>>> origin/main onto the bullet below, so the cleaned text differed from the parent and every path those
// bullets named looked freshly claimed by a change that touched none of them.
test('removing conflict markers left between bullets is not a new claim', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n- A900 a.txt: first bullet\n=======\n- A899 b.txt: second bullet\n>>>>>>> origin/main\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'markers landed']).status, 0);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n- A901 a.txt: markers removed\n\n- A900 a.txt: first bullet\n\n- A899 b.txt: second bullet\n');
  writeFileSync(join(d, 'a.txt'), 'y\n'); // the new bullet names a.txt
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'markers removed']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, 'only the new bullet is a claim: ' + (r.stdout || '') + (r.stderr || ''));
});

// The allocator in NUMBERING.md tells a branch to move its number when a parallel branch already owns the block. Doing
// that used to fail the check twice over: the parent's bullet read as deleted, and the renamed one read as a new claim
// whose paths were not in the pushed range. A renumber keeps the words and the declared paths, so it claims nothing new.
test('a bullet renumbered by the allocator is carried, not dropped and not a new claim', () => {
  const { d, g } = repo();
  const range = (r) => spawnSync('node', [TOOL, '--range', r], { cwd: d, encoding: 'utf8' });
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A900 a.txt: make the fixture say why it failed\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'first']).status, 0);
  const base = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: d, encoding: 'utf8' }).stdout.trim();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A933 a.txt: make the fixture say why it failed\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'renumber']).status, 0);
  const r = range(`${base}..HEAD`);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('a renumber that also changes the declared paths is a new claim and must name a file the range touches', () => {
  const { d, g } = repo();
  const range = (r) => spawnSync('node', [TOOL, '--range', r], { cwd: d, encoding: 'utf8' });
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A900 a.txt: make the fixture say why it failed\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'first']).status, 0);
  const base = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: d, encoding: 'utf8' }).stdout.trim();
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A933 b.txt: make the fixture say why it failed\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'renumber and retarget']).status, 0);
  const r = range(`${base}..HEAD`);
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /names b\.txt but neither the change set nor a rename in the range touches it/);
});

test('a bullet naming the bare NOTICE file covers touching it', () => {
  const { d, g } = repo();
  writeFileSync(join(d, 'NOTICE'), 'credits\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A1 CHANGELOG.md, NOTICE: credit line moved\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'notice']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

// CI judged only the push range, so a pull request whose first commit adds a file and whose last commit reverts it was
// green at every push and red at the merge: each push range is honest and the range that lands nets the file out, which
// is what happened to the A720/A721 pair on the counts line in UPSTREAM-ASSETS.md (A723). Both ranges are pinned here,
// because a step that only exists in the workflow text is a step that can be deleted in the same commit it protects.
test('ci.yml runs the claim check over the push range and over the merge range', () => {
  const wf = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  const push = wf.split('- name: CHANGELOG claim check (push range)')[1]?.split('- name: ')[0] || '';
  const pr = wf.split('- name: CHANGELOG claim check (merge range)')[1]?.split('- name: ')[0] || '';
  assert.match(push, /if: github\.event_name == 'push'/, 'the push step is gated on push');
  // A merge commit on a feature branch makes the push range previous-tip..merge, where every file a bullet names was
  // already in the parent, so the check called a true bullet a lie (A736). It runs on main, where a push range is the
  // commits that actually landed; a pull request is judged by the merge-range step below.
  assert.match(push, /github\.ref == 'refs\/heads\/main'/, 'and gated to main, because a feature-branch merge commit is not a claim');
  assert.match(push, /--range "\$\{\{ github\.event\.before \}\}\.\./, 'and judges the pushed range');
  assert.match(pr, /if: github\.event_name == 'pull_request'/, 'the merge step is gated on pull_request');
  assert.match(pr, /origin\/\$\{\{ github\.base_ref \}\}\.\.HEAD/, 'and judges the merge base to HEAD');
});

// A bullet about a move was true when it was written and failed anyway: A840 added tools/types/probe-lib.d.ts and A842
// renamed it, so the old path is in neither the branch's net diff nor a range-level rename record - measured on
// origin/main..HEAD, `git diff --name-status -M` shows only `A skills/taste-skill/types/probe-lib.d.ts`. The rename is
// recorded per commit. The checker therefore reads the range's commits as well as its net diff, for the declared-path
// side only; the reverse guard still reads the net diff, so no touched work can go unnamed (A846).
const repoWithBase = () => {
  const { d, g } = repo();
  assert.equal(g(['update-ref', 'refs/remotes/origin/main', 'HEAD']).status, 0, 'a base for the multi-commit range');
  return { d, g };
};

test('a bullet naming the source side of a rename is satisfied when the range is judged', () => {
  const { d, g } = repoWithBase();
  mkdirSync(join(d, 'tools/types'), { recursive: true });
  writeFileSync(join(d, 'tools/types/probe.d.ts'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A1 tools/types/probe.d.ts: adds the declaration\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add']).status, 0);
  // the move, in a later commit of the same range, with the bullet naming the path it was written against
  mkdirSync(join(d, 'skills/taste-skill/types'), { recursive: true });
  assert.equal(g(['mv', 'tools/types/probe.d.ts', 'skills/taste-skill/types/probe.d.ts']).status, 0);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A2 tools/types/probe.d.ts: the declaration moves to skills/taste-skill/types/\n- A1 tools/types/probe.d.ts: adds the declaration\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'move']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});

test('a bullet naming a path that is neither touched nor a rename source still fails', () => {
  const { d, g } = repoWithBase();
  mkdirSync(join(d, 'tools/types'), { recursive: true });
  writeFileSync(join(d, 'tools/types/probe.d.ts'), 'x\n');
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A1 tools/types/probe.d.ts: adds the declaration\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'add']).status, 0);
  mkdirSync(join(d, 'skills/taste-skill/types'), { recursive: true });
  assert.equal(g(['mv', 'tools/types/probe.d.ts', 'skills/taste-skill/types/probe.d.ts']).status, 0);
  writeFileSync(join(d, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n- A2 tools/elsewhere/invented.d.ts: a path no commit in the range touches\n- A1 tools/types/probe.d.ts: adds the declaration\n');
  g(['add', '-A']); assert.equal(g(['commit', '-qm', 'move and invent']).status, 0);
  const r = runTool(d);
  assert.equal(r.status, 1, 'the widening is for rename sources, not for any path a reader can name');
  assert.match(r.stderr, /tools\/elsewhere\/invented\.d\.ts/);
});
