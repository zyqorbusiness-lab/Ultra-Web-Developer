import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/figma-to-code-workflow/SKILL.md'), 'utf8');
const workflow = readFileSync(join(ROOT, 'WORKFLOW.md'), 'utf8');

test('the phase table matches WORKFLOW.md phase headings', () => {
  const rows = [...skill.matchAll(/\| (\d+) ([A-Za-z ]+?) \|/g)].map(m => [Number(m[1]), m[2].trim()]);
  assert.ok(rows.length >= 9, 'phase table shrank');
  for (const [n, name] of rows) {
    const heading = workflow.match(new RegExp(`## Phase ${n} - ([^:(]+)`));
    assert.ok(heading, `WORKFLOW.md lost Phase ${n}`);
    assert.ok(heading[1].trim().startsWith(name), `phase ${n}: skill says "${name}", WORKFLOW.md says "${heading[1].trim()}"`);
  }
});

test('every referenced Phase 9 script exists and the parity default is 10 sizes', () => {
  for (const p of ['skills/responsive-phone-pc-parity/scripts/parity-check.mjs', 'skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs', 'skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs', 'skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs', 'skills/seo-and-meta/scripts/seo-check.mjs']) {
    assert.ok(existsSync(join(ROOT, p)), `missing ${p}`);
  }
  const parity = readFileSync(join(ROOT, 'skills/responsive-phone-pc-parity/scripts/parity-check.mjs'), 'utf8');
  const sizes = parity.match(/opt\('sizes', '([^']+)'\)/)[1].split(',');
  assert.equal(sizes.length, 10, 'parity-check default is no longer 10 sizes');
  assert.match(skill, /default 10 sizes/, 'skill lost the 10-sizes note');
});

test('the three section-0 rules stay', () => {
  assert.match(skill, /Never build from a screenshot of the design/, 'screenshot rule lost');
  assert.match(skill, /A static frame cannot prove an ease/, 'motion-inference rule lost');
  assert.match(skill, /the phone layout is a design decision still to make/, 'desktop-only rule lost');
});

test('the delta-log contract stays', () => {
  assert.match(skill, /the log is the contract between design and code/, 'contract line lost');
  assert.match(skill, /An empty log with no recordings is not evidence/, 'empty-log rule lost');
  assert.match(skill, /accepted deviation/, 'accepted-deviation escape lost');
});

test('sibling links and the Figma Help sources resolve', () => {
  for (const p of ['skills/reference-frame-breakdown/SKILL.md', 'skills/reference-to-video/SKILL.md', 'skills/build-spec-and-storyboard/SKILL.md', 'skills/imagery-assets-licensing/SKILL.md', 'skills/model-optimisation-phone/SKILL.md', 'skills/colour-systems/scripts/palette.mjs']) {
    assert.ok(existsSync(join(ROOT, p)), `missing ${p}`);
  }
  const urls = skill.match(/https:\/\/help\.figma\.com\/hc\/en-us\/articles\/\d+-[A-Za-z-]+/g);
  assert.equal(new Set(urls).size, 3, 'expected the three Figma Help article links');
});
