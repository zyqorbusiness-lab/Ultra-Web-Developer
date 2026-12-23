#!/usr/bin/env node
// label-floor.mjs: the two floors the ship gate enforces over slop-check's WARNs.
// slop-check reports tiny-text and gradient-text as WARN, because it is one rule among many and its other callers read
// its verdict as a whole. A page we ship does not get to carry a label under the floor, or to fill its text with a
// gradient, quietly - docs/quality-gate.md asks for gradient-text = 0 and the gate has to be the thing that holds that,
// not a doc line the gate ignores (A642). So the gate promotes every tiny-text and every gradient-text finding on a
// showcase folder to a FAIL - unless a recorded acceptance names that selector. An acceptance lives with the page's own
// decisions: SPEC.md in the folder, or docs/critique-examples/<site>.json for a scored page. The form is
//   tiny-text accepted: <selector> - <reason>
//   gradient-text accepted: <selector> - <reason>
// and the reason is for the reader who audits it later, not for this script. The selector is read as written, so a
// descendant selector keeps its space and a shared block keeps its commas, and every selector in a block has to be
// named before the block is closed.
// Known limitation: the first-word reading is kept for every acceptance, not only for ones written before A601, so an
// acceptance naming `.hero .eyebrow` also closes a finding on `.hero`. That was true before A601 and is still true;
// narrowing it to old acceptances would break the backward-compatibility guarantee that change makes, so it is stated
// here instead of being left for the next auditor to prove.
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

export const acceptedSelectors = (dir, marker = 'tiny-text') => {
  const set = new Set();
  const line = new RegExp(marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' accepted:\\s*([^\\n]+)', 'g');
  for (const f of acceptanceSources(dir)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(line)) {
      // The form is `tiny-text accepted: <selector> - <reason>`, and a selector is not always one word: a descendant
      // selector carries a space and one block can carry a comma list, so reading to the first whitespace recorded
      // `.hero` for `.hero .eyebrow` and `.a` for `.a, .b` - an acceptance that was written down and still failed the
      // gate (A601). The whole selector before the reason is read now, split on the commas a block shares, and the old
      // first-word reading is kept beside it so every acceptance written before this change closes what it closed.
      const first = m[1].match(/^[^\s,;]+/);
      if (first) set.add(first[0].replace(/[.`'"]+$/, ''));
      for (const one of m[1].split(' - ')[0].split(',')) {
        const sel = one.replace(/\s+/g, ' ').trim().replace(/[.`'"]+$/, '');
        if (sel) set.add(sel);
      }
    }
  }
  return set;
};

// returns { findings, accepted, open } where open is what the gate must fail on
export const floorFor = (dir, rule, marker = rule) => {
  const r = spawnSync(process.execPath, [SLOP, dir, '--json'], { encoding: 'utf8', maxBuffer: 64e6, timeout: 180000 });
  let j = null;
  try { j = JSON.parse(r.stdout || 'null'); } catch { /* a checker that cannot answer is the caller's problem */ }
  if (!j) return { error: (r.stderr || r.stdout || 'slop-check gave no JSON').trim().split('\n').pop() };
  const findings = (j.results || []).filter((x) => x.rule === rule);
  const accepted = acceptedSelectors(dir, marker);
  // A finding names the selector as the stylesheet writes it, so the same space and comma reach this side. The reading
  // is normalised, and every selector in a shared block has to be named: accepting one of two selectors must not
  // silence the other (A601).
  const names = (sel) => String(sel || '').replace(/\s+/g, ' ').split(',').map((x) => x.trim()).filter(Boolean);
  const open = findings.filter((x) => {
    const parts = names((/"([^"]+)"/.exec(x.detail || '') || [])[1]);
    return !parts.length || !parts.every((p) => accepted.has(p));
  });
  return { findings, accepted: [...accepted], open };
};

/** The label floor: a label under 12px on a shipped page, unless SPEC.md accepts that selector. */
export const labelFloor = (dir) => floorFor(dir, 'tiny-text', 'tiny-text');
// The gradient floor: text filled by a gradient on a shipped page, unless SPEC.md accepts that selector.
export const gradientFloor = (dir) => floorFor(dir, 'gradient-text', 'gradient-text');
// The contrast floor: a pair between 3:1 and 4.5:1, which slop-check warns about and the gate used to pass. A pair under
// 3:1 is a FAIL at slop-check itself, so an acceptance here can only ever waive the band, never a genuinely failing pair.
export const contrastFloor = (dir) => floorFor(dir, 'low-contrast', 'contrast');

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const ruleArg = args.includes('--rule') ? args[args.indexOf('--rule') + 1] : 'tiny-text';
  const dir = args.find((x) => !x.startsWith('--') && x !== ruleArg);
  if (!dir || !fs.existsSync(dir)) { console.error('usage: node tools/label-floor.mjs <site-folder> [--rule tiny-text|gradient-text]'); process.exit(2); }
  const out = floorFor(dir, ruleArg, ruleArg);
  if (out.error) { console.error(`${ruleArg}-floor: ERROR ` + out.error); process.exit(2); }
  for (const o of out.open) console.error(`over the floor, not accepted: ${o.detail}`);
  for (const a of out.accepted) console.log('accepted: ' + a);
  console.log(out.open.length ? `${ruleArg}-floor: FAIL (${out.open.length} open)` : `${ruleArg}-floor: PASS (${out.findings.length} finding(s), all accepted)`);
  process.exit(out.open.length ? 1 : 0);
}
