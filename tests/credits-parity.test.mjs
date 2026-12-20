import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GATE = readFileSync(join(ROOT, 'tools', 'credits-check.mjs'), 'utf8');
const CREDIT = readFileSync(join(ROOT, 'skills', 'imagery-assets-licensing', 'scripts', 'credit.mjs'), 'utf8');
const IMG_SKILL = readFileSync(join(ROOT, 'skills', 'imagery-assets-licensing', 'SKILL.md'), 'utf8');
const SRC_SKILL = readFileSync(join(ROOT, 'skills', 'imagery-assets-licensing', 'SKILL.md'), 'utf8');

const listLine = (src, name) => {
  const m = src.match(new RegExp(`^const ${name} = \\[.*\\];$`, 'm'));
  assert.ok(m, `${name} not found`);
  return m[0];
};

test('credit.mjs and the gate use the identical licence lists', () => {
  for (const name of ['ALLOW', 'VERIFY_ONLY', 'REVIEW']) {
    assert.equal(listLine(CREDIT, name), listLine(GATE, name), `${name} drifted between credit.mjs and tools/credits-check.mjs`);
  }
});

test('the merged skill spells the public-domain kinds exactly as the gate accepts them', () => {
  const m = GATE.match(/\^Public domain \\\(\(([^)]+)\)\\\)\$/);
  assert.ok(m, 'gate PD regex not found');
  const kinds = m[1].split('|');
  assert.ok(IMG_SKILL.includes(`Public domain (${kinds.join('|')})`), 'imagery-assets-licensing SKILL.md PD list differs from the gate');
  for (const k of kinds) assert.ok(SRC_SKILL.includes(`(\`${k}\`)`) || SRC_SKILL.includes(`(${k})`) || SRC_SKILL.includes(k), `imagery-assets-licensing SKILL.md (merged section 2) does not name PD kind ${k}`);
});

const check = (dir, extra = []) => spawnSync(process.execPath, [join(ROOT, 'skills', 'imagery-assets-licensing', 'scripts', 'credit.mjs'), 'check', dir, ...extra], { encoding: 'utf8' });

const withCredit = (licence, author = 'Jane Example') => {
  const dir = mkdtempSync(join(tmpdir(), 'credit-parity-'));
  writeFileSync(join(dir, 'a.webp'), 'x');
  writeFileSync(join(dir, 'a.webp.credit.json'), JSON.stringify({
    title: 'A', author, author_url: 'https://example.com/a', source_url: 'https://example.com/a',
    licence, licence_url: 'https://example.com/l', attribution: `"A" by ${author}`, changes: 'none', downloaded: '2026-12-09',
  }));
  return dir;
};

test('credit.mjs check passes every gate-allowed licence the drift used to reject', () => {
  for (const licence of ['CC BY 2.0', 'Public domain (USDA)', 'Public domain (NPS)', 'Public domain (author release)']) {
    const r = check(withCredit(licence));
    assert.equal(r.status, 0, `${licence}: ${r.stdout.trim()}`);
  }
});

test('credit.mjs check rejects a public-domain kind the gate does not accept', () => {
  assert.equal(check(withCredit('Public domain (EPA)')).status, 1);
});

test('review licences fail the check by default and pass with --allow-flagged, like the gate', () => {
  assert.equal(check(withCredit('CC BY-SA 4.0')).status, 1);
  assert.equal(check(withCredit('CC BY-SA 4.0'), ['--allow-flagged']).status, 0);
});

test('"All rights reserved (own work)" requires a studio author, like the gate', () => {
  assert.equal(check(withCredit('All rights reserved (own work)', 'Someone Else'), ['--allow-flagged']).status, 1);
  assert.equal(check(withCredit('All rights reserved (own work)', 'Zyqor Studio'), ['--allow-flagged']).status, 0);
});
