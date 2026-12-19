import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/premium-website-playbook/SKILL.md'), 'utf8');

test('the skill and guide counts in the text are true', () => {
  const dirs = readdirSync(join(ROOT, 'skills')).filter(d => statSync(join(ROOT, 'skills', d)).isDirectory() && existsSync(join(ROOT, 'skills', d, 'SKILL.md')));
  assert.equal(dirs.length, 44, 'skill count changed (redirect stubs have no SKILL.md and do not count)');
  const guides = Number(execSync('find skills docs -name "*.md" | wc -l', { cwd: ROOT, encoding: 'utf8' }).trim());
  const m = skill.match(/44 skills and (\d+)\+ guides/);
  assert.ok(m, 'context-discipline count line lost');
  assert.ok(guides >= Number(m[1]), `text claims ${m[1]}+ guides but only ${guides} exist`);
});

test('the route table still names 26 skills and every linked skill exists', () => {
  const section = skill.split('## 2. The 26 skills')[1].split('## 3.')[0];
  const links = [...new Set([...section.matchAll(/\]\(\.\.\/([a-z0-9-]+)\/\)/g)].map(m => m[1]))];
  assert.equal(links.length, 26, `section 2 links ${links.length} skills, not 26`);
  for (const d of links) {
    assert.ok(existsSync(join(ROOT, 'skills', d, 'SKILL.md')), `route skill missing: ${d}`);
  }
});

test('the step 15 viewport matrix matches the parity script default', () => {
  const parity = readFileSync(join(ROOT, 'skills/responsive-phone-pc-parity/scripts/parity-check.mjs'), 'utf8');
  const sizes = parity.match(/opt\('sizes', '([^']+)'\)/)[1].split(',');
  const step15 = skill.split('### Step 15.')[1].split('### Step 16.')[0];
  for (const s of sizes) {
    const w = s.split('x')[0];
    assert.ok(step15.includes(w), `step 15 matrix lost ${s}`);
  }
  assert.ok(step15.includes('844x390'), 'step 15 lost the landscape size');
});

test('the quoted cross-skill numbers match the owning skills', () => {
  const typo = readFileSync(join(ROOT, 'skills/typography-premium/SKILL.md'), 'utf8');
  assert.ok(typo.includes('-0.035em at 56-80px') || typo.includes('-0.035em at 56-80'), 'typography tracking numbers changed');
  assert.match(skill, /-0\.035em at 56-80px/, 'playbook typography numbers drifted');
  const motion = readFileSync(join(ROOT, 'skills/motion-and-scroll-storytelling/SKILL.md'), 'utf8');
  for (const v of ['cubic-bezier(.16,1,.3,1)', 'cubic-bezier(.76,0,.24,1)']) {
    assert.ok(motion.includes(v), `motion skill lost ${v}`);
    assert.ok(skill.includes(v), `playbook lost ${v}`);
  }
  assert.ok(motion.includes('16-24px') && motion.includes('400-520'), 'motion reveal numbers changed');
  assert.ok(skill.includes('16-24px') && skill.includes('400-520'), 'playbook reveal numbers drifted');
  const layout = readFileSync(join(ROOT, 'skills/layout-grid-spacing/SKILL.md'), 'utf8');
  assert.match(layout, /14 named structures/, 'layout skill structure count changed');
  assert.match(skill, /14 named structures|named structure/i, 'playbook structure reference lost');
});

test('every command the steps name resolves to a real script', () => {
  for (const p of ['skills/client-site-delivery-workflow/scripts/brief.mjs', 'skills/build-spec-and-storyboard/scripts/spec-lint.mjs', 'skills/taste-skill/scripts/copy-lint.mjs', 'tools/credits-check.mjs', 'skills/premium-website-playbook/scripts/route.mjs']) {
    assert.ok(existsSync(join(ROOT, p)), `missing ${p}`);
  }
  assert.match(readFileSync(join(ROOT, 'skills/unique-idea-and-concept/SKILL.md'), 'utf8'), /## 7\. The filter \(keep one\)/, 'unique-idea section 7 is no longer the filter');
});

test('the evidence and loop rules stay', () => {
  assert.match(skill, /Completion needs evidence observed \*\*after the last change\*\*/, 'evidence rule lost');
  assert.match(skill, /Never exact-retry a failure/, 'retry rule lost');
  assert.match(skill, /Restyles never remove working features/, 'restyle rule lost');
  assert.match(skill, /A passing run with a broken-looking page is a FAIL/, 'screenshot rule lost');
  assert.match(skill, /Ship a scorecard claim \("award-level", "Awwwards-worthy"\) as a fact/, 'award-claim don\'t lost');
});
