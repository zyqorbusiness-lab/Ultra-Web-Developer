import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const skill = readFileSync('skills/performance-desktop-max-and-mobile/SKILL.md', 'utf8');
const script = readFileSync('skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs', 'utf8');
const tiersSkill = readFileSync('skills/premium-tiers-normal-advanced-premium/SKILL.md', 'utf8');
const tierCheck = readFileSync('skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs', 'utf8');

const B = Function(`return ${script.match(/const BUDGET = (\{.*\});/)[1]}`)();
const row = (text, name) => text.split('\n').find((l) => l.startsWith(`| ${name}`)).split('|').slice(2, 5).map((c) => c.trim());
const kbs = (c) => Number(c.match(/<= (\d+) KB/g).pop().match(/(\d+)/)[1]);

test('the SKILL budget table matches the budget-check.mjs constants (fonts, JavaScript)', () => {
  const fonts = row(skill, 'Fonts'), js = row(skill, 'JavaScript');
  ['normal', 'advanced', 'premium'].forEach((t, i) => {
    assert.equal(kbs(fonts[i]) * 1000, B[t].fonts, `fonts ${t}`);
    assert.equal(kbs(js[i]) * 1000, B[t].js, `js ${t}`);
  });
});

test('both skills and both checkers agree on the total own-file budget, decimal megabytes', () => {
  // The house convention is decimal: 1 KB = 1000 bytes, 1 MB = 1e6 bytes (performance-desktop-max-and-mobile section 1).
  assert.match(tierCheck, /const MB = 1e6;/, 'tier-check.mjs uses the decimal megabyte');
  const perf = row(skill, 'Total own files');
  const tiers = row(tiersSkill, 'Own-file weight');
  ['normal', 'advanced', 'premium'].forEach((t, i) => {
    const perfMB = Number(perf[i].replace(/\*\*/g, '').match(/<= ([\d.]+) MB/)[1]);
    const tiersMB = Number(tiers[i].replace(/\*\*/g, '').match(/<= ([\d.]+) MB/)[1]);
    assert.equal(perfMB * 1e6, B[t].own, `perf SKILL total ${t}`);
    assert.equal(tiersMB * 1e6, B[t].own, `tiers SKILL total ${t}`);
  });
});

test('the LCP and CLS rows match the budget-check.mjs limits', () => {
  const lcp = row(skill, 'LCP');
  ['normal', 'advanced', 'premium'].forEach((t, i) => {
    const sec = Number(lcp[i].match(/<= ([\d.]+) s/)[1]);
    assert.equal(sec * 1000, B[t].lcp, `LCP ${t}`);
  });
  const cls = row(skill, 'CLS');
  cls.forEach((c) => assert.equal(c, '<= 0.1', 'CLS row'));
  assert.ok(script.includes("['CLS', +perf.cls.toFixed(3), 0.1]"), 'budget-check.mjs CLS limit changed; update the SKILL row and this test');
});


test('time-to-content is budgeted at all three tiers, in the table and script header', () => {
  const content = row(skill, 'Time-to-content');
  ['normal', 'advanced', 'premium'].forEach((tier, i) => {
    const seconds = Number(content[i].match(/<= ([\d.]+) s/)[1]);
    assert.equal(seconds * 1000, B[tier].content);
    assert.ok(script.includes(`${tier.toUpperCase()} ${B[tier].content} ms`));
  });
});
