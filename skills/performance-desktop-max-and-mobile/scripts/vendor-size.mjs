#!/usr/bin/env node
// vendor-size.mjs: gzip -6 size of files, summed, compared with a tier's JavaScript budget.
// Unit: 1 KB = 1000 bytes (as browser dev tools show it), gzip level 6, whole files as served.
// Usage: node vendor-size.mjs --tier advanced file1.js file2.js ...   (exit 1 when over budget)
import { readFileSync } from 'node:fs'; import { gzipSync } from 'node:zlib';
const BUDGET_KB = { normal: 80, advanced: 250, premium: 600 };
const a = process.argv.slice(2); const ti = a.indexOf('--tier'); const tier = ti >= 0 ? a[ti + 1] : 'advanced';
const files = a.filter((x, i) => !x.startsWith('--') && a[i - 1] !== '--tier');
if (!BUDGET_KB[tier] || !files.length) { console.error('usage: node vendor-size.mjs --tier normal|advanced|premium <file>...'); process.exit(2); }
let total = 0;
for (const f of files) { const n = gzipSync(readFileSync(f), { level: 6 }).length; total += n; console.log(`${String(n).padStart(8)} B  ${f}`); }
const over = total > BUDGET_KB[tier] * 1000;
console.log(`${String(total).padStart(8)} B  total gzip -6 (${(total / 1000).toFixed(1)} KB) vs ${tier} budget ${BUDGET_KB[tier]} KB: ${over ? 'OVER' : 'within'}`);
process.exit(over ? 1 : 0);
