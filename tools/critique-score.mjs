#!/usr/bin/env node
// Validate and total a critique scorecard (docs/critique-rubric.md). Exit 1 = may not ship, 2 = bad file.
import { readFileSync } from 'node:fs';
const f = process.argv[2];
if (!f) { console.error('usage: node tools/critique-score.mjs <scorecard.json>'); process.exit(2); }
let c; try { c = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { console.error('cannot read scorecard: ' + e.message); process.exit(2); }
const problems = [], blockers = [];
if (!c.target || typeof c.target !== 'string') problems.push('target missing');
if (!Array.isArray(c.widths) || !c.widths.includes(1440) || !c.widths.includes(390)) problems.push('widths must include 1440 and 390 (reviewed at both)');
let total = 0;
for (let i = 1; i <= 10; i++) {
  const s = c.scores?.[i];
  if (!s || !Number.isInteger(s.score) || s.score < 0 || s.score > 4) { problems.push(`criterion ${i}: score must be an integer 0-4`); continue; }
  if (typeof s.evidence !== 'string' || s.evidence.trim().length < 15) { problems.push(`criterion ${i}: evidence missing or too short (15+ characters)`); continue; }
  total += s.score; if (s.score <= 1) blockers.push(`criterion ${i} scored ${s.score}`);
}
const fixes = Array.isArray(c.fixes) ? c.fixes : [];
for (const [n, x] of fixes.entries()) if (![1, 2, 3, 4].includes(x.severity) || !x.where || !x.change) problems.push(`fix ${n + 1}: needs severity 1-4, where and change`);
for (const x of fixes) if (x.severity >= 3 && !x.done) blockers.push(`severity ${x.severity} fix open: ${x.where}`);
if (problems.length) { console.error('INVALID scorecard:\n- ' + problems.join('\n- ')); process.exit(2); }
const ranked = [...fixes].sort((a, b) => b.severity - a.severity).map((x) => `  [${x.severity}] ${x.where}: ${x.change}${x.done ? ' (done)' : ''}`);
console.log(`critique: ${c.target} total ${total}/40`); if (ranked.length) console.log('fixes by severity:\n' + ranked.join('\n'));
const ready = !blockers.length && total >= 32;
if (blockers.length) console.log('blocked by: ' + blockers.join('; ')); else if (!ready) console.log(`below the bar: ${total} < 32`);
console.log(ready ? 'critique: READY for the owner' : 'critique: NOT READY'); process.exit(ready ? 0 : 1);
