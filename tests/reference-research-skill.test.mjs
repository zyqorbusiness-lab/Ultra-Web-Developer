import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/reference-research/SKILL.md'), 'utf8');

test('the reference card template keeps its required fields', () => {
  for (const field of ['- Question:', '- Source:', '- Checked:', 'Viewed:', '- Award/curation status:', '- Take:', '- Never take:']) {
    assert.ok(skill.includes(field), `card template lost the field "${field}"`);
  }
});

test('the honesty rules stay', () => {
  assert.match(skill, /Viewed means viewed/, '"viewed means viewed" rule lost');
  assert.match(skill, /Record `unavailable` \+ HTTP status/, 'source-down logging rule lost');
  assert.match(skill, /Scores are quoted, not invented/, 'quoted-scores rule lost');
  assert.match(skill, /Label\s+motion judged from a static screenshot as \*\*inferred\*\*/, 'inferred-motion labelling rule lost');
});

test('free-only stays enforced: no trials, no accounts', () => {
  assert.match(skill, /when_not_to_use: As a reason to start a trial, create an account or pay/, 'frontmatter free-only line changed');
  assert.match(skill, /do not create accounts or start trials/, 'no-trials rule lost');
  assert.match(skill, /Free sources only/, 'free-only rule lost');
});

test('the shortlist rule and the taste-profile photo count stay true', () => {
  assert.match(skill, /\*\*3-5 per project\.\*\*/, '3-5 shortlist rule lost');
  const m = skill.match(/the (\d+) study photos/);
  assert.ok(m, 'study-photo count mention lost');
  const photos = readdirSync(join(ROOT, 'docs/taste-profile/reference-photos')).filter(f => f !== 'README.md');
  assert.equal(photos.length, Number(m[1]), `skill says ${m[1]} study photos but reference-photos holds ${photos.length}`);
});

test('every sibling-skill link in the skill resolves', () => {
  const links = [...skill.matchAll(/\]\(\.\.\/([a-z0-9-]+)\/\)/g)].map(x => x[1]);
  assert.ok(links.length >= 5, 'expected several sibling links');
  for (const dir of new Set(links)) {
    assert.ok(existsSync(join(ROOT, 'skills', dir, 'SKILL.md')), `sibling link target skills/${dir}/SKILL.md missing`);
  }
});

test('the logged dead ends keep their redirect targets and UX Archive stays unverified', () => {
  assert.match(skill, /screenlane\.com redirects to pageflows\.com/, 'screenlane redirect record lost');
  assert.match(skill, /uisources\.com redirects to screensdesign\.com/, 'uisources redirect record lost');
  assert.match(skill, /UX Archive could not be read by script/, 'UX Archive status record lost');
});
