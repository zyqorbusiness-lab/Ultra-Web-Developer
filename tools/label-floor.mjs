#!/usr/bin/env node
// label-floor.mjs: the label floor as the ship gate enforces it.
// slop-check reports tiny-text as a WARN, because it is one rule among many and other callers read its verdict as a
// whole. A page we ship does not get to carry a label under the floor quietly, so the gate promotes every tiny-text
// finding on a showcase folder to a FAIL - unless a recorded acceptance names that selector. An acceptance lives with
// the page's own decisions: SPEC.md in the folder, or docs/critique-examples/<site>.json for a scored page. The form is
//   tiny-text accepted: <selector> - <reason>
// and the reason is for the reader who audits it later, not for this script.
// MIT, Zyqor Studio (Sujon Hoque) 2026.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SLOP = path.join(ROOT, 'skills', 'anti-ui-slop', 'scripts', 'slop-check.mjs');

export const acceptanceSources = (dir) => {
  const out = [];
  for (const f of fs.readdirSync(dir)) if (/^SPEC\.md$/i.test(f)) out.push(path.join(dir, f));
  const critique = path.join(ROOT, 'docs', 'critique-examples', path.basename(path.resolve(dir)) + '.json');
  if (fs.existsSync(critique)) out.push(critique);
  return out;
};

export const acceptedSelectors = (dir) => {
  const set = new Set();
  for (const f of acceptanceSources(dir)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(/tiny-text accepted:\s*([^\s,;]+)/g)) set.add(m[1].replace(/[.`'"]+$/, ''));
  }
  return set;
};

// returns { findings, accepted, open } where open is what the gate must fail on
export const labelFloor = (dir) => {
  const r = spawnSync(process.execPath, [SLOP, dir, '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 180000 });
  let j = null;
  try { j = JSON.parse(r.stdout || 'null'); } catch { /* a checker that cannot answer is the caller's problem */ }
  if (!j) return { error: (r.stderr || r.stdout || 'slop-check gave no JSON').trim().split('\n').pop() };
  const findings = (j.results || []).filter((x) => x.rule === 'tiny-text');
  const accepted = acceptedSelectors(dir);
  const open = findings.filter((x) => { const sel = (/"([^"]+)"/.exec(x.detail || '') || [])[1]; return !sel || !accepted.has(sel); });
  return { findings, accepted: [...accepted], open };
};

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const dir = process.argv[2];
  if (!dir || !fs.existsSync(dir)) { console.error('usage: node tools/label-floor.mjs <site-folder>'); process.exit(2); }
  const out = labelFloor(dir);
  if (out.error) { console.error('label-floor: ERROR ' + out.error); process.exit(2); }
  for (const o of out.open) console.error('under the floor, not accepted: ' + o.detail);
  for (const a of out.accepted) console.log('accepted: ' + a);
  console.log(out.open.length ? `label-floor: FAIL (${out.open.length} open)` : `label-floor: PASS (${out.findings.length} finding(s), all accepted)`);
  process.exit(out.open.length ? 1 : 0);
}
