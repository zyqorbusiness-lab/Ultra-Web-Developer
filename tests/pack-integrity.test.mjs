// R-230: the tree and the published npm package once shared version 2.0.1 with
// different contents (44 skills here, 43 in the registry), the registry
// description claimed components and vendored guidance that were never in the
// tarball, and the redirect stub shipped in the pack so the pack held 45 skill
// folders for 44 skills. Nothing checked the artifact itself: pack-readme
// recomputes the two numbers README quotes, packed-links checks links inside
// the pack, and neither asks what may be inside it. This file is the artifact
// contract. It runs `npm pack --dry-run --json` once and judges the file list
// npm itself reports, so a `files` edit that drops a skill, ships a repo-only
// layer, or lets a stub back in fails here with the path named.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const pkg = JSON.parse(read('package.json'));

// The last version actually published to npm, verified against the live
// registry on 19 Dec 2026 (latest 2.0.1, published 10 Dec 2026). The tree
// version must stay above it until the owner publishes; at publish time this
// pin and the published-version sentences in README.md and
// docs/QUICK-START.md move together. A tree that silently reuses the
// published version with different contents is the R-230 defect.
const LAST_PUBLISHED = '2.0.1';

let packFiles;
before(() => {
  const pack = spawnSync('npm', ['pack', '--dry-run', '--json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert.equal(pack.status, 0, pack.stderr);
  packFiles = JSON.parse(pack.stdout)[0].files.map((f) => f.path);
});

const skillDirsOnDisk = () => readdirSync(join(ROOT, 'skills'), { withFileTypes: true })
  .filter((d) => d.isDirectory()).map((d) => d.name).sort();
const realSkills = () => skillDirsOnDisk().filter((s) => existsSync(join(ROOT, 'skills', s, 'SKILL.md')));
// A redirect stub (R-90): a folder with a README naming the new home and no
// SKILL.md. It exists so old GitHub links land somewhere true. Decision
// (R-230): a stub is repo-only and never ships in the pack, because the CLI
// already skips it and shipping it makes the pack hold more skill folders
// than there are skills.
const stubSkills = () => skillDirsOnDisk().filter((s) => !existsSync(join(ROOT, 'skills', s, 'SKILL.md')));
const packSkillDirs = () => [...new Set(packFiles
  .filter((p) => p.startsWith('skills/') && p.split('/').length > 2)
  .map((p) => p.split('/')[1]))].sort();

test('the pack carries exactly the contract surface: LICENSE, README, package.json, bin and skills', () => {
  const top = [...new Set(packFiles.map((p) => p.split('/')[0]))].sort();
  assert.deepEqual(top, ['LICENSE', 'README.md', 'bin', 'package.json', 'skills'],
    `pack top level drifted: ${top.join(', ')}`);
  for (const expected of ['LICENSE', 'README.md', 'package.json', 'bin/ultra.mjs', 'skills/README.md']) {
    assert.ok(packFiles.includes(expected), `expected file missing from pack: ${expected}`);
  }
});

test('no repo-only layer or dev artifact is packed', () => {
  const bannedTop = ['components', 'docs', 'tools', 'tests', 'guidance', 'vendor', 'showcase', 'examples', '.github'];
  const leaked = packFiles.filter((p) => bannedTop.includes(p.split('/')[0]));
  assert.deepEqual(leaked, [], `repo-only files would be packed: ${leaked.slice(0, 5).join(', ')}`);
  const junk = packFiles.filter((p) =>
    p.includes('__pycache__') || p.includes('/.taste-skill/') || p.includes('node_modules/')
    || p.endsWith('/.gitignore') || p.endsWith('.DS_Store') || /(^|\/)\.env/.test(p)
    || p.endsWith('.test.mjs'));
  assert.deepEqual(junk, [], `dev artifacts would be packed: ${junk.join(', ')}`);
});

test('pack skill folders are exactly the real skills: no stub shipped, none missing, none extra', () => {
  assert.deepEqual(packSkillDirs(), realSkills(),
    'pack skill folders must equal the SKILL.md folders on disk (a shipped stub or a dropped skill breaks this)');
  for (const stub of stubSkills()) {
    assert.ok(!packFiles.some((p) => p.startsWith(`skills/${stub}/`)),
      `redirect stub ${stub} is repo-only and must not be packed`);
    assert.ok(pkg.files.includes(`!skills/${stub}/**`),
      `package.json files must carry the stub negation !skills/${stub}/**`);
  }
  for (const s of realSkills()) {
    assert.ok(packFiles.includes(`skills/${s}/SKILL.md`), `skill ${s} is missing its SKILL.md in the pack`);
  }
});

test('every packed skill carries frontmatter whose name is its folder and a non-empty description', () => {
  for (const s of packSkillDirs()) {
    const text = read(`skills/${s}/SKILL.md`);
    const fm = text.match(/^---\n([\s\S]*?)\n---/);
    assert.ok(fm, `skills/${s}/SKILL.md has no frontmatter block`);
    const name = (fm[1].match(/^name:\s*(.+)$/m) || [])[1]?.trim();
    let description = (fm[1].match(/^description:\s*(.+)$/m) || [])[1]?.trim();
    if (/^[>|]-?$/.test(description || '')) {
      // Folded/literal scalar (taste-skill, vendored): the text is the
      // indented lines that follow the description key.
      const lines = fm[1].split('\n');
      const at = lines.findIndex((l) => l.startsWith('description:'));
      description = lines.slice(at + 1)
        .filter((l) => /^\s+\S/.test(l)).map((l) => l.trim()).join(' ');
    }
    // Two vendored skills keep their upstream frontmatter names; every other
    // skill's name is its folder. The aliases are pinned here so a new
    // mismatch cannot hide behind them.
    const ALIASES = { 'taste-skill': 'design-taste-frontend', 'vercel-web-design-guidelines': 'web-design-guidelines' };
    const expectedName = ALIASES[s] || s;
    assert.equal(name, expectedName, `skills/${s}/SKILL.md frontmatter name is ${name}`);
    assert.ok(description && description.length > 20, `skills/${s}/SKILL.md description is missing or trivial`);
  }
});

test('the ultra bin entry point is declared, packed, executable-shaped and reports the tree version', () => {
  assert.deepEqual(pkg.bin, { ultra: 'bin/ultra.mjs' });
  assert.ok(packFiles.includes(pkg.bin.ultra), 'bin entry point is not in the pack');
  assert.ok(read(pkg.bin.ultra).startsWith('#!/usr/bin/env node'), 'bin/ultra.mjs lost its shebang');
  const version = spawnSync(process.execPath, [join(ROOT, pkg.bin.ultra), '--version'], { encoding: 'utf8' });
  assert.equal(version.status, 0, version.stderr);
  assert.equal(version.stdout.trim(), pkg.version, 'ultra --version must print package.json version');
  const list = spawnSync(process.execPath, [join(ROOT, pkg.bin.ultra), 'list'], { encoding: 'utf8' });
  assert.equal(list.status, 0, list.stderr);
  const listed = list.stdout.split('\n').filter((l) => l && !l.startsWith(' ')).length;
  assert.equal(listed, realSkills().length, 'ultra list must list exactly the real skills, stub excluded');
});

test('metadata counts agree with the pack, and the description does not claim repo-only layers', () => {
  const n = realSkills().length;
  const claimed = Number((pkg.description.match(/(\d+) skills/) || [])[1]);
  assert.equal(claimed, n, `package.json description claims ${claimed} skills; the pack holds ${n}`);
  assert.match(pkg.description, /not in this package/,
    'description must say the components/guidance/docs layer is not in this package');
  const readme = read('README.md');
  const readmeClaim = Number((readme.match(/\*\*(\d+) skills\*\*/) || [])[1]);
  assert.equal(readmeClaim, n, `README claims ${readmeClaim} skills; the pack holds ${n}`);
  assert.ok(readme.includes(`${packFiles.length.toLocaleString('en-US')} files`),
    `README must quote the computed pack count ${packFiles.length}`);
  const quick = read('docs/QUICK-START.md');
  assert.ok(quick.includes(`${packFiles.length.toLocaleString('en-US')} files`),
    `docs/QUICK-START.md must quote the computed pack count ${packFiles.length}`);
});

test('the tree version is above the last published version, and the lockfile agrees', () => {
  const cmp = (a, b) => {
    const pa = a.split('.').map(Number); const pb = b.split('.').map(Number);
    for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
    return 0;
  };
  assert.ok(cmp(pkg.version, LAST_PUBLISHED) > 0,
    `tree version ${pkg.version} must stay above last published ${LAST_PUBLISHED} until the owner publishes (R-230)`);
  const lock = JSON.parse(read('package-lock.json'));
  assert.equal(lock.version, pkg.version, 'package-lock.json version disagrees with package.json');
  assert.equal(lock.packages[''].version, pkg.version, 'package-lock.json root package version disagrees');
  for (const doc of ['README.md', 'docs/QUICK-START.md']) {
    const text = read(doc);
    assert.ok(text.includes(LAST_PUBLISHED), `${doc} must name the published version ${LAST_PUBLISHED}`);
    assert.ok(text.includes(pkg.version), `${doc} must name the tree version ${pkg.version} as unpublished preparation`);
  }
});

test('tools/ci.yml is a pointer, not a second workflow copy, and README does not claim a deletion that never landed', () => {
  const pointer = read('tools/ci.yml');
  assert.ok(pointer.includes('.github/workflows/ci.yml'), 'tools/ci.yml must point at the live workflow');
  for (const key of [/^jobs:/m, /^on:/m, /^\s+steps:/m, /runs-on:/]) {
    assert.ok(!key.test(pointer), `tools/ci.yml carries workflow key ${key}; a second copy drifts (R-05)`);
  }
  assert.ok(!read('README.md').includes('was deleted in A299'),
    'README must not claim tools/ci.yml was deleted in A299; that deletion never landed');
});
