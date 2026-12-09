import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/gravitas-thinking/SKILL.md'), 'utf8');

test('the six agreements keep their names and order', () => {
  const names = ['Ground before mutating', 'Stay in declared scope', 'Completion needs fresh, executed evidence', 'Never exact-retry a failure', 'Satisfy the stated contract', 'Say what you cannot verify'];
  names.forEach((n, i) => assert.match(skill, new RegExp(`${i + 1}\\. \\*\\*${n.replace(/[.*]/g, (c) => '\\' + c)}`), `agreement ${i + 1} changed`));
});

test('every verification command named in the skill exists on disk', () => {
  const paths = ['skills/qa-harness/qa.mjs', 'skills/responsive-phone-pc-parity/scripts/parity-check.mjs',
    'skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs', 'skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs',
    'skills/seo-and-meta/scripts/seo-check.mjs', 'skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs',
    'skills/taste-skill/scripts/copy-lint.mjs', 'tools/credits-check.mjs'];
  for (const p of paths) assert.ok(existsSync(join(ROOT, p)), `missing ${p}`);
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  assert.ok(pkg.scripts.guidance, 'package.json lost the guidance script');
  assert.match(readFileSync(join(ROOT, 'guidance/skills/modern-web-guidance/modern-web.mjs'), 'utf8'), /legacy-scan \[paths/, 'legacy-scan command gone');
});

test('planning depths, verdict line, report format and the AGENTS.md pointer stay', () => {
  for (const d of ['**direct**', '**compact**', '**deep**', '**replan**']) assert.ok(skill.includes(d), `planning depth ${d} lost`);
  assert.match(skill, /VERDICT: PASS` or `VERDICT: FAIL/, 'verdict line changed');
  for (const s of ['What changed', 'Evidence', 'Why', 'Not verified']) assert.ok(skill.includes(`**${s}**`), `report section ${s} lost`);
  assert.match(readFileSync(join(ROOT, 'AGENTS.md'), 'utf8'), /gravitas-thinking/, 'AGENTS.md no longer points at the skill');
});
