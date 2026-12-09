import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// contact-sheet.py needs Pillow; CI installs it in .github/workflows/ci.yml (ubuntu-latest has none).
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LINT = join(ROOT, 'skills/build-spec-and-storyboard/scripts/spec-lint.mjs');
const SHEET = join(ROOT, 'skills/build-spec-and-storyboard/scripts/contact-sheet.py');

test('spec-lint: the worked example SPEC-halyard-arc.md prints READY (exit 0)', () => {
  const r = spawnSync('node', [LINT, join(ROOT, 'skills/build-spec-and-storyboard/example/SPEC-halyard-arc.md')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /READY/);
});

test('spec-lint: a spec with gaps fails (exit 1)', () => {
  const f = join(mkdtempSync(join(tmpdir(), 'spec-')), 'SPEC.md');
  writeFileSync(f, '# Spec\n\nA modern clean website. lorem ipsum dolor sit amet.\n');
  const r = spawnSync('node', [LINT, f], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stdout);
});

test('contact-sheet.py: refuses fewer than 4 frames', () => {
  const d = mkdtempSync(join(tmpdir(), 'sb-'));
  for (const n of ['sb_01.png', 'sb_02.png', 'sb_03.png']) {
    spawnSync('python3', ['-c', `import sys; from PIL import Image; Image.new('RGB',(8,8)).save(sys.argv[1])`, join(d, n)]);
  }
  const r = spawnSync('python3', [SHEET, d], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout + r.stderr, /need 4-8 frames/);
});

test('contact-sheet.py: refuses more than 8 frames', () => {
  const d = mkdtempSync(join(tmpdir(), 'sb-'));
  for (let i = 1; i <= 9; i++) {
    spawnSync('python3', ['-c', `import sys; from PIL import Image; Image.new('RGB',(8,8)).save(sys.argv[1])`, join(d, `sb_0${i}.png`)]);
  }
  const r = spawnSync('python3', [SHEET, d], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout + r.stderr, /need 4-8 frames/);
});

test('contact-sheet.py: 4 frames build a sheet (exit 0)', () => {
  const d = mkdtempSync(join(tmpdir(), 'sb-'));
  for (const n of ['sb_01.png', 'sb_02.png', 'sb_03.png', 'sb_04.png']) {
    spawnSync('python3', ['-c', `import sys; from PIL import Image; Image.new('RGB',(8,8)).save(sys.argv[1])`, join(d, n)]);
  }
  const r = spawnSync('python3', [SHEET, d], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
