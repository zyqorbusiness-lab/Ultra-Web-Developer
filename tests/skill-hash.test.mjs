// R-14: a read receipt used to hash SKILL.md alone, so editing a checker under a routed skill left every receipt
// valid and the gate passed on rules the agent read before the checker changed. The cover hash includes scripts/
// and references/, framed by path. These tests build a throwaway skill tree and prove each half moves the hash.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { skillCoverFiles, skillCoverHash } from '../tools/skill-hash.mjs';

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-hash-'));
  const dir = path.join(root, 'skills', 'demo');
  fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'references'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'SKILL.md'), '# demo\n');
  fs.writeFileSync(path.join(dir, 'scripts', 'check.mjs'), 'export const x = 1;\n');
  fs.writeFileSync(path.join(dir, 'references', 'notes.md'), 'notes\n');
  fs.writeFileSync(path.join(dir, 'README.md'), 'not covered\n');
  return { root, dir };
}

test('the cover list names SKILL.md, scripts and references, and nothing else', () => {
  const { root } = fixture();
  try {
    assert.deepEqual(skillCoverFiles('demo', root), [
      'skills/demo/SKILL.md',
      'skills/demo/references/notes.md',
      'skills/demo/scripts/check.mjs',
    ]);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('editing a script or a reference stales the receipt, editing outside the cover does not', () => {
  const { root, dir } = fixture();
  try {
    const before = skillCoverHash('demo', root).sha256;
    fs.writeFileSync(path.join(dir, 'README.md'), 'changed, still not covered\n');
    assert.equal(skillCoverHash('demo', root).sha256, before, 'a file outside the cover must not move the hash');
    fs.writeFileSync(path.join(dir, 'scripts', 'check.mjs'), 'export const x = 2;\n');
    const afterScript = skillCoverHash('demo', root).sha256;
    assert.notEqual(afterScript, before, 'a checker edit must stale the receipt');
    fs.writeFileSync(path.join(dir, 'references', 'notes.md'), 'notes changed\n');
    assert.notEqual(skillCoverHash('demo', root).sha256, afterScript, 'a reference edit must stale the receipt');
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('a rename inside the cover moves the hash even with identical bytes', () => {
  const { root, dir } = fixture();
  try {
    const before = skillCoverHash('demo', root).sha256;
    fs.renameSync(path.join(dir, 'scripts', 'check.mjs'), path.join(dir, 'scripts', 'check2.mjs'));
    assert.notEqual(skillCoverHash('demo', root).sha256, before);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
