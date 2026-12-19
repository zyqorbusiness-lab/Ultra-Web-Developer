import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readdirSync, symlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BIN = join(ROOT, 'bin', 'ultra.mjs');
const SKILL_COUNT = readdirSync(join(ROOT, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(ROOT, 'skills', d.name, 'SKILL.md'))).length;
const run = (...a) => spawnSync(process.execPath, [BIN, ...a], { encoding: 'utf8' });

test('list prints every skill with a description', () => {
  const r = run('list');
  assert.equal(r.status, 0, r.stderr);
  const names = r.stdout.split('\n').filter((l) => l && !l.startsWith(' '));
  assert.equal(names.length, SKILL_COUNT);
  assert.ok(r.stdout.includes('threejs-3d-premium'));
});

test('install copies one skill, refuses to overwrite without --force', () => {
  const t = mkdtempSync(join(tmpdir(), 'ultra-'));
  try {
    let r = run('install', 'anti-ui-slop', '--to', t);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(join(t, 'skills', 'anti-ui-slop', 'SKILL.md')));
    assert.ok(existsSync(join(t, 'skills', 'anti-ui-slop', 'LICENSE')));
    r = run('install', 'anti-ui-slop', '--to', t);
    assert.equal(r.status, 1, 'second install without --force must fail');
    assert.match(r.stderr, /already exists/);
    r = run('install', 'anti-ui-slop', '--to', t, '--force');
    assert.equal(r.status, 0, r.stderr);
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test('install --all copies every skill; unknown names fail', () => {
  const t = mkdtempSync(join(tmpdir(), 'ultra-'));
  try {
    const r = run('install', '--all', '--to', t);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readdirSync(join(t, 'skills')).length, SKILL_COUNT);
    assert.equal(run('install', 'not-a-skill', '--to', t).status, 1);
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test('doctor passes a clean install and flags drift, missing, extra and unknown', () => {
  const t = mkdtempSync(join(tmpdir(), 'ultra-'));
  try {
    assert.equal(run('install', 'web-security', '--to', t).status, 0);
    let r = run('doctor', '--to', t);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /web-security: clean/);
    writeFileSync(join(t, 'skills', 'web-security', 'SKILL.md'), 'tampered');
    writeFileSync(join(t, 'skills', 'web-security', 'stray.txt'), 'x');
    rmSync(join(t, 'skills', 'web-security', 'LICENSE'));
    mkdirSync(join(t, 'skills', 'made-up'));
    writeFileSync(join(t, 'skills', 'made-up', 'SKILL.md'), '---\nname: made-up\n---\n');
    r = run('doctor', '--to', t);
    assert.equal(r.status, 1);
    assert.match(r.stdout, /missing: LICENSE/);
    assert.match(r.stdout, /extra: stray\.txt/);
    assert.match(r.stdout, /drifted: SKILL\.md/);
    assert.match(r.stdout, /made-up: unknown/);
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test('--version prints the package version and bad commands fail', () => {
  const r = run('--version');
  assert.equal(r.status, 0);
  assert.match(r.stdout.trim(), /^\d+\.\d+\.\d+$/);
  assert.equal(run('frobnicate').status, 1);
});

test('install --force refuses to prune added files without --yes', () => {
  const t = mkdtempSync(join(tmpdir(), 'ultra-'));
  try {
    assert.equal(run('install', 'web-security', '--to', t).status, 0);
    writeFileSync(join(t, 'skills', 'web-security', 'my-notes.txt'), 'mine');
    let r = run('install', 'web-security', '--to', t, '--force');
    assert.equal(r.status, 1, '--force must refuse to prune an added file silently');
    assert.match(r.stderr, /my-notes\.txt/);
    assert.ok(existsSync(join(t, 'skills', 'web-security', 'my-notes.txt')), 'the added file must survive the refusal');
    r = run('install', 'web-security', '--to', t, '--force', '--yes');
    assert.equal(r.status, 0, r.stderr);
    assert.ok(!existsSync(join(t, 'skills', 'web-security', 'my-notes.txt')), '--yes confirms the prune');
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test('install refuses a symlinked skills root or skill folder', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ultra-'));
  const outside = mkdtempSync(join(tmpdir(), 'ultra-out-'));
  try {
    try { symlinkSync(outside, join(dir, 'skills'), 'junction'); }
    catch { t.skip('symlinks unavailable'); return; }
    const r = run('install', 'anti-ui-slop', '--to', dir, '--force', '--yes');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /symlink/);
    assert.equal(readdirSync(outside).length, 0, 'nothing was written through the link');
  } finally { rmSync(dir, { recursive: true, force: true }); rmSync(outside, { recursive: true, force: true }); }
});
