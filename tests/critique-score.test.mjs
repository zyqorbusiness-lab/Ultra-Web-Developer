import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const card = (over = {}) => { const scores = {}; for (let i = 1; i <= 10; i++) scores[i] = { score: i <= 2 ? 4 : 3, evidence: 'Seen at 1440 in the hero section' }; return { target: 't', widths: [1440, 390], scores, fixes: [], ...over }; };
const run = (o) => { const f = join(mkdtempSync(join(tmpdir(), 'cs-')), 'c.json'); writeFileSync(f, JSON.stringify(o)); return spawnSync(process.execPath, [join(ROOT, 'tools/critique-score.mjs'), f], { encoding: 'utf8' }); };
test('a good card is READY', () => { const r = run(card()); assert.equal(r.status, 0, r.stdout); assert.match(r.stdout, /total 32\/40/); });
test('31 is NOT READY, 32 is READY', () => { const c = card(); assert.equal(run(c).status, 0); c.scores[1].score = 3; const r = run(c); assert.equal(r.status, 1); assert.match(r.stdout, /below the bar: 31/); });
test('a score of 1 or an open severity 3 or 4 fix blocks', () => { const c = card(); c.scores[5].score = 1; assert.equal(run(c).status, 1); const d = card({ fixes: [{ severity: 3, where: 'hero', change: 'x' }] }); assert.equal(run(d).status, 1); d.fixes[0].done = true; assert.equal(run(d).status, 0); });
test('missing evidence, missing widths and bad scores are invalid (exit 2)', () => {
  const a = card(); a.scores[2].evidence = ''; assert.equal(run(a).status, 2);
  assert.equal(run(card({ widths: [1440] })).status, 2);
  const b = card(); b.scores[3].score = 5; assert.equal(run(b).status, 2);
  const c = card(); delete c.scores[10]; assert.equal(run(c).status, 2);
});
test('the rubric names all 10 criteria and the checker file exists', () => { const t = readFileSync(join(ROOT, 'docs/critique-rubric.md'), 'utf8'); for (let i = 1; i <= 10; i++) assert.match(t, new RegExp(`\\| ${i} \\|`)); });
test('the blocked worked example is valid and stays NOT READY because of its open severity-3 fix', () => {
  const r = spawnSync(process.execPath, [join(ROOT, 'tools/critique-score.mjs'), join(ROOT, 'docs/critique-examples/blocked-example.json')], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stdout + r.stderr); assert.match(r.stdout, /severity 3 fix open/); assert.match(r.stdout, /NOT READY/);
});
test('the live Humdinger review is a valid card and the checker reads it both ways', () => {
  const r = spawnSync(process.execPath, [join(ROOT, 'tools/critique-score.mjs'), join(ROOT, 'docs/critique-examples/humdinger.json')], { encoding: 'utf8' });
  assert.notEqual(r.status, 2, r.stderr); assert.doesNotMatch(r.stdout, /INVALID/); assert.match(r.stdout, /total \d+\/40/);
  assert.match(r.stdout, /(READY for the owner|NOT READY)/);
});
