#!/usr/bin/env node
/* measure-table.mjs: prints the markdown table a register entry pastes when it says what a checker reports, with the
   command it ran, so a measured-scope line comes from a command instead of a hand count (R-23 in docs/ISSUE-REGISTER.md).
   Usage: node tools/measure-table.mjs [--script <checker.mjs>] [--rule <rule-id>] <target...>
   One run of `<checker> <target> --json` per target, read through the contract slop-check and gpu-check both emit:
   {files, results: [{sev, rule, detail}], fails}. Exit 1 when a target cannot be read or its output does not carry that
   contract: a row of zeros for a run that failed is the wrong number in the one place nobody re-measures. MIT, Zyqor Studio (Sujon Hoque) 2026. */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const script = opt('--script') || 'skills/anti-ui-slop/scripts/slop-check.mjs';
const rule = opt('--rule');
const targets = args.filter((a, i) => !a.startsWith('--') && !['--script', '--rule'].includes(args[i - 1]));
if (!targets.length) { console.error('usage: node tools/measure-table.mjs [--script <checker.mjs>] [--rule <rule-id>] <target...>'); process.exit(2); }
const checker = path.isAbsolute(script) ? script : path.join(ROOT, script);
if (!existsSync(checker)) { console.error(`measure-table: no checker at ${script}`); process.exit(2); }

const rows = [
  '| target | files | fail | warn |' + (rule ? ` ${rule} |` : ''),
  '|' + ' --- |'.repeat(rule ? 5 : 4),
];
const total = { files: 0, fails: 0, warns: 0, hits: 0 };
let bad = 0;
for (const t of targets) {
  const r = spawnSync(process.execPath, [checker, t, '--json'], { encoding: 'utf8', cwd: ROOT });
  let j = null; try { j = JSON.parse(r.stdout); } catch { /* a checker that crashed or printed prose: reported below, never a zero row */ }
  if (!j || !Array.isArray(j.results) || typeof j.fails !== 'number') {
    bad++;
    const why = ((r.stderr || '') + (r.stdout || '')).trim().split('\n')[0] || 'no {files, results, fails} in the output';
    rows.push(`| \`${t}\` | cannot be measured: ${why.replace(/\|/g, '\\|').slice(0, 140)} |`);
    continue;
  }
  const warns = j.results.filter((x) => x.sev === 'WARN').length;
  const hits = rule ? j.results.filter((x) => x.rule === rule).length : null;
  total.files += j.files; total.fails += j.fails; total.warns += warns; if (hits !== null) total.hits += hits;
  rows.push(`| \`${t}\` | ${j.files} | ${j.fails} | ${warns} |${rule ? ` ${hits} |` : ''}`);
}
if (total.files || total.fails || total.warns) rows.push(`| **total** | ${total.files} | ${total.fails} | ${total.warns} |${rule ? ` ${total.hits} |` : ''}`);
console.log(rows.join('\n'));
console.log(`\nEach row is one run of \`node ${script} <target> --json\` from the repo root${rule ? `, counted for the rule \`${rule}\`` : ''}.`);
process.exit(bad ? 1 : 0);
