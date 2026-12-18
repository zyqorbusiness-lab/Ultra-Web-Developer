// The house avoid list (docs/avoid-list.md) is compiled, not written by hand:
// its title count must equal its table rows, every checker id it names must exist in that checker,
// and every "avoid list" mention in the repo must link it (historical records excluded).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOC = readFileSync(join(ROOT, 'docs', 'avoid-list.md'), 'utf8');
const SLOP = readFileSync(join(ROOT, 'skills', 'anti-ui-slop', 'scripts', 'slop-rules.mjs'), 'utf8');
const TIER = readFileSync(join(ROOT, 'skills', 'premium-tiers-normal-advanced-premium', 'scripts', 'tier-check.mjs'), 'utf8');
const COPY = readFileSync(join(ROOT, 'skills', 'taste-skill', 'scripts', 'copy-lint.mjs'), 'utf8');

const rows = DOC.split('\n').filter((l) => /^\|\s*\d+\s*\|/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

test('the title count equals the number of rows', () => {
  const m = DOC.match(/avoid list \((\d+) items\)/);
  assert.ok(m, 'title carries "(N items)"');
  assert.equal(rows.length, +m[1], `title says ${m[1]} but the tables hold ${rows.length} rows`);
});

test('every named checker id exists in its checker', () => {
  for (const r of rows) {
    const [, avoid, source, enforced] = r;
    let m;
    if ((m = enforced.match(/^slop-check: ([a-z-]+)/))) assert.ok(SLOP.includes(`id: '${m[1]}'`), `row "${avoid}": no slop-check rule ${m[1]}`);
    else if ((m = enforced.match(/^tier-check: (.+)$/))) assert.ok(TIER.includes(m[1]), `row "${avoid}": no tier-check flag "${m[1]}"`);
    else if ((m = enforced.match(/^copy-lint: ([a-z-]+)/))) assert.ok(COPY.includes(`'${m[1]}'`), `row "${avoid}": no copy-lint id ${m[1]}`);
    else {
      assert.match(enforced, /^judgement only/, `row "${avoid}": unparseable "enforced by" cell`);
      const s = source.match(/([A-Z]+-R\d+)$/);
      assert.ok(s, `row "${avoid}": judgement-only row names no skill rule id`);
      const skill = source.split(' ')[0];
      assert.ok(readFileSync(join(ROOT, 'skills', skill, 'SKILL.md'), 'utf8').includes(s[1]), `row "${avoid}": ${s[1]} not in ${skill}/SKILL.md`);
    }
  }
});

test('hygiene: every "avoid list" mention links docs/avoid-list.md (court records and the CHANGELOG are history)', () => {
  const SKIP_DIRS = new Set(['node_modules', '.git', 'court']);
  const SKIP_FILES = new Set(['CHANGELOG.md', 'llms.txt', 'llms-full.txt', 'avoid-list.md', 'avoid-list.test.mjs', 'skill-text-hygiene.test.mjs', 'ISSUE-REGISTER.md', 'REPAIR-PLAN.md', 'REPOSITORY-AUDIT.md', 'CHANGELOG-ARCHIVE.md']); // dated records, like the CHANGELOG // skill-text-hygiene checks for the phrase "his avoid list", so it names it
  const walk = (d, out = []) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (SKIP_DIRS.has(e.name)) continue;
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p, out);
      else if (/\.(md|mjs)$/.test(e.name) && !SKIP_FILES.has(e.name)) out.push(p);
    }
    return out;
  };
  const bad = [];
  for (const f of walk(ROOT)) {
    const lines = readFileSync(f, 'utf8').split('\n');
    lines.forEach((l, i) => { if (/avoid[ -]list/i.test(l) && !l.includes('docs/avoid-list.md')) bad.push(`${f.slice(ROOT.length + 1)}:${i + 1}`); });
  }
  assert.deepEqual(bad, [], 'mentions without a docs/avoid-list.md link');
});
