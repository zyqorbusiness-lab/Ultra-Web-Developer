import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/typography-premium/SKILL.md'), 'utf8');
const playbook = readFileSync(join(ROOT, 'skills/premium-website-playbook/SKILL.md'), 'utf8');

// typography-premium owns the numbers (START-HERE precedence: the skill is the repo standard);
// the playbook quotes them and must not drift.
test('body line-height range matches the owning skill', () => {
  const s = skill.match(/body (\d\.\d+)-(\d\.\d+)\./);
  const p = playbook.match(/body line-height (\d\.\d+)-(\d\.\d+)/);
  assert.ok(s && p, 'range not found in one of the files');
  assert.deepEqual(p.slice(1, 3), s.slice(1, 3));
});

test('body measure range matches the owning skill', () => {
  const s = skill.match(/measure (\d+)-(\d+) characters/);
  const p = playbook.match(/measure (\d+)-(\d+) characters/);
  assert.ok(s && p, 'range not found in one of the files');
  assert.deepEqual(p.slice(1, 3), s.slice(1, 3));
});

test('display tracking at 56-80px matches the owning skill table', () => {
  const s = skill.match(/\| 56-80px \| [\d.]+ \/ [\d.]+ \| (-0\.\d+em) \|/);
  assert.ok(s, 'tracking table row not found in typography-premium');
  assert.ok(playbook.includes(`${s[1]} at 56-80px`), `playbook does not quote ${s[1]} at 56-80px`);
});

test('T-R4 tracking values match type-scale.mjs tracking() at the band edges', async () => {
  const { tracking } = await import('../skills/typography-premium/scripts/type-scale.mjs');
  const t = skill;
  assert.equal(tracking(80), '-0.04em');
  assert.equal(tracking(56), '-0.035em');
  assert.match(t, /T-R4 \|[^\n]*-0\.04em at 80px\+, -0\.035em at 56-80px/);
  assert.match(t, /56-80px[^\n]*-0\.035em/); // the by-size table row agrees
});

test('section 3 scale block matches type-scale.mjs --css output exactly', async () => {
  const { execFileSync } = await import('node:child_process');
  const out = execFileSync('node', [join(ROOT, 'skills/typography-premium/scripts/type-scale.mjs'), '--css'], { encoding: 'utf8' });
  for (const m of out.matchAll(/^\s+(--fs-[a-z0-9]+:clamp\([^;]+\));/gm)) {
    assert.ok(skill.includes(m[1]), `SKILL.md section 3 drifted from the tool: ${m[1]}`);
  }
});

test('house scale table At 360/1440 column matches type-scale.mjs --check', async () => {
  const { execFileSync } = await import('node:child_process');
  const tool = join(ROOT, 'skills/typography-premium/scripts/type-scale.mjs');
  const at = (clamp, vw) => {
    const out = execFileSync('node', [tool, '--check', clamp], { encoding: 'utf8' });
    const line = out.split('\n').find((l) => l.trim().startsWith(`${vw}px wide`));
    return Number(line.match(/->\s+([\d.]+)px/)[1]);
  };
  const rows = [
    ['clamp(2.75rem, 6.5vw + 1rem, 6.5rem)', 44, 104],
    ['clamp(2rem, 4vw + 0.5rem, 4rem)', 32, 64],
    ['clamp(1.25rem, 2vw, 1.75rem)', 20, 28],
    ['clamp(1rem, 1.1vw, 1.15rem)', 16, 16],
  ];
  for (const [clamp, at360, at1440] of rows) {
    assert.ok(skill.includes(`\`${clamp}\``), `house table lost ${clamp}`);
    assert.equal(at(clamp, 360), at360, `${clamp} at 360`);
    assert.equal(at(clamp, 1440), at1440, `${clamp} at 1440`);
  }
  assert.ok(skill.includes('| 16 / 16px'), 'house Body row must quote the real 1440 value (16px, ceiling bites from about 1670px)');
});

test('section 11 font claims match the files on disk', () => {
  const dir = join(ROOT, 'skills/typography-premium/examples/fonts');
  for (const f of ['instrumentserif-400.woff2', 'instrumentserif-400-italic.woff2', 'jetbrainsmono-400.woff2']) {
    assert.ok(existsSync(join(dir, f)), `missing ${f}`);
    assert.ok(existsSync(join(dir, f + '.credit.json')), `missing credit for ${f}`);
  }
  for (const f of ['bricolage-axes.woff2', 'archivo-var.woff2']) {
    assert.ok(!existsSync(join(dir, f)), `${f} is not in examples/fonts (loads from components/_shared)`);
    assert.ok(existsSync(join(ROOT, 'components/_shared/assets/fonts', f)), `missing shared ${f}`);
  }
});
