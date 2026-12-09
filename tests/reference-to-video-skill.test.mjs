import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillDir = join(ROOT, 'skills/reference-to-video');
const skill = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
const table = readFileSync(join(skillDir, 'recipes/TOOLS_TABLE.md'), 'utf8');

test('every command path in the tools table resolves', () => {
  const cmds = [...table.matchAll(/`([^`]+)`/g)].flatMap(m => m[1].split(/, /));
  const paths = cmds.filter(c => /\.(py|sh|jsx|mjs|md)( |$|--)/.test(c)).map(c => c.split(' ')[0]);
  assert.ok(paths.length >= 10, 'expected the table to name many script paths');
  for (const p of paths) {
    const ok = existsSync(join(skillDir, 'kit', p))
      || existsSync(join(ROOT, 'skills', p))
      || existsSync(join(skillDir, 'recipes', p));
    assert.ok(ok, `tools table path does not resolve: ${p}`);
  }
});

test('every script named in the run-status block exists', () => {
  const block = skill.split('## Media and licences')[0];
  const names = [...block.matchAll(/`([a-z_]+\.(?:py|sh|mjs))/g)].map(m => m[1]);
  assert.ok(names.length >= 10, 'expected the run-status block to name many scripts');
  for (const n of names) {
    const ok = existsSync(join(skillDir, 'kit', n)) || existsSync(join(ROOT, 'skills/sound-design/scripts', n));
    assert.ok(ok, `run-status script missing: ${n}`);
  }
});

test('the QC summary lists exactly the F-checks qc.py runs', () => {
  const qc = readFileSync(join(skillDir, 'kit/qc.py'), 'utf8');
  const inQc = [...new Set([...qc.matchAll(/[("']F(\d+)[",)]/g)].map(m => Number(m[1])))].sort((a, b) => a - b);
  assert.deepEqual(inQc, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], 'qc.py F-check set changed');
  const line = skill.match(/QC: (F1[\s\S]+?)\n\n/);
  assert.ok(line, 'skill lost its QC summary line');
  const inSkill = [...line[1].matchAll(/F(\d+)/g)].map(m => Number(m[1]));
  assert.deepEqual([...new Set(inSkill)].sort((a, b) => a - b), inQc, 'skill QC summary no longer matches qc.py');
});

test('removed recipes 12, 15 and 18 stay removed from every range claim', () => {
  for (const f of ['SKILL.md', 'kit/START.md']) {
    const t = readFileSync(join(skillDir, f), 'utf8');
    assert.ok(!/07[- ]18|07 to 18/.test(t), `${f} again claims recipes 07-18 (12, 15, 18 were removed 8 Dec 2026)`);
  }
});

test('the export and caption rules stay consistent with qc.py', () => {
  assert.match(skill, /1080×1920 30 fps, H\.264 CRF 19, AAC 192k/, 'export spec changed');
  assert.match(skill, /≤ 16 MB/, 'WhatsApp size cap lost');
  assert.match(skill, /1-3 words, ≥ 90 px/, 'ref8 caption rule lost');
  const qc = readFileSync(join(skillDir, 'kit/qc.py'), 'utf8');
  assert.match(qc, /1080, 1920/, 'qc.py F9 resolution check changed');
  assert.match(qc, />= 40 px/, 'qc.py caption floor changed (skill ref8 style is 90 px, above this floor)');
});
