#!/usr/bin/env node
// audit.mjs: one merged, ranked findings report across the repo's non-browser checkers, so a site review
// reads top to bottom instead of five separate outputs.
//   node tools/audit.mjs <site-folder> [--tier normal|advanced|premium] [--json]
// Checkers merged: copy-lint (copy), slop-check (ui), seo-check (seo), tier-check (tier), web-security (security), finish-check (finish).
// Ranking: every FAIL first, then WARN; inside one severity, by area, then rule. A checker that is missing,
// crashes or prints unreadable output is itself a FAIL finding, never silently skipped. Exit 1 when any FAIL
// is present, else 0. --json prints {dir, fails, warns, infos, fragment, browserChecks, checkers, findings}. The two browser checks
// (a11y-check, qa-harness) stay in tools/ship-gate.mjs. MIT, Zyqor Studio (Sujon Hoque) 2026.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2);
const opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
const site = a.find((x, i) => !x.startsWith('--') && a[i - 1] !== '--tier');
if (!site) { console.error('usage: node tools/audit.mjs <site-folder> [--tier normal|advanced|premium] [--json]'); process.exit(2); }
const dir = path.resolve(site); if (!fs.existsSync(dir)) { console.error('no such folder: ' + site); process.exit(2); }
const tier = opt('--tier'), asJson = a.includes('--json');
if (tier && !['normal', 'advanced', 'premium'].includes(tier)) { console.error('--tier must be normal, advanced or premium'); process.exit(2); }
// A fragment (a skill demo or component page, not a deployable site) has no robots.txt or sitemap by design;
// --fragment, or auto-detect under skills/, downgrades those two seo findings to INFO.
const fragment = a.includes('--fragment') || (dir.startsWith(path.join(ROOT, 'skills') + path.sep) && !fs.existsSync(path.join(dir, 'robots.txt')) && !fs.existsSync(path.join(dir, 'sitemap.xml')));
const findings = [], checkers = [];
const add = (sev, area, rule, detail) => findings.push({ sev, area, rule, detail: String(detail).replace(/\s+/g, ' ').trim().slice(0, 200) });
const run = (name, script, args, parse, jsonFile) => {
  const p = path.join(ROOT, script);
  if (!fs.existsSync(p)) { checkers.push({ name, status: 'missing' }); return add('FAIL', 'audit', 'checker-missing', script); }
  const r = spawnSync(process.execPath, [p, ...args], { encoding: 'utf8', timeout: 300000, cwd: dir });
  if (r.error || ![0, 1].includes(r.status)) { checkers.push({ name, status: 'error' }); return add('FAIL', 'audit', 'checker-error', `${name} ${r.error ? r.error.message : 'exit ' + r.status}`); }
  try {
    const raw = jsonFile ? fs.readFileSync(jsonFile, 'utf8') : r.stdout;
    parse(JSON.parse(raw)); checkers.push({ name, status: 'ok' });
  } catch { checkers.push({ name, status: 'error' }); add('FAIL', 'audit', 'checker-error', `${name}: unreadable JSON output`); }
};
run('copy-lint', 'skills/taste-skill/scripts/copy-lint.mjs', [dir, '--json'], (j) => {
  for (const f of j.files || []) for (const x of f.findings || []) add(x.sev === 'FAIL' ? 'FAIL' : 'WARN', 'copy', x.id, `${x.msg}${x.count > 1 ? ` (x${x.count})` : ''}`);
  for (const x of (j.cross && j.cross.findings) || []) add(x.sev === 'FAIL' ? 'FAIL' : 'WARN', 'copy', x.id, x.msg);
});
run('slop-check', 'skills/anti-ui-slop/scripts/slop-check.mjs', [dir, '--json'], (j) => {
  for (const x of j.results || []) add(x.sev === 'FAIL' ? 'FAIL' : 'WARN', 'ui', x.rule, x.detail);
});
const seoOut = path.join(os.tmpdir(), `audit-seo-${process.pid}.json`);
run('seo-check', 'skills/seo-and-meta/scripts/seo-check.mjs', [dir, '--quiet', '--json', seoOut], (j) => {
  for (const x of j.issues || []) {
    const fragOnly = fragment && /^missing (robots\.txt|sitemap\.xml)$/.test(x.msg);
    add(fragOnly ? 'INFO' : x.level === 'error' ? 'FAIL' : 'WARN', 'seo', 'seo-check', `${x.msg} (${x.page})`);
  }
}, seoOut);
try { fs.unlinkSync(seoOut); } catch {}
run('tier-check', 'skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs', [dir, ...(tier ? ['--tier', tier] : []), '--json'], (j) => {
  if (tier && j.meets && j.meets !== tier) add('FAIL', 'tier', 'tier-check', `site meets '${j.meets}', target tier '${tier}'`);
  for (const f of j.redFlags || []) add('WARN', 'tier', 'red-flag', f);
});
run('web-security', 'skills/web-security/check.mjs', [dir, '--json'], (j) => {
  for (const x of j.findings || []) add(x.sev === 'HIGH' ? 'FAIL' : 'WARN', 'security', x.rule, `${x.where}${x.fix ? ' - fix: ' + x.fix : ''}`);
});
// finish-check excludes tool-internal output by name (its EXCLUDE list) on tree walks; audit inherits that same list through this call.
run('finish-check', 'tools/finish-check.mjs', [dir, '--json'], (j) => {
  for (const x of j.results || []) add('WARN', 'finish', x.rule, x.detail);
});
const rank = { FAIL: 0, WARN: 1, INFO: 2 };
const seen = new Set();
const merged = findings
  .filter((f) => { const k = [f.sev, f.area, f.rule, f.detail].join('|'); return seen.has(k) ? false : seen.add(k); })
  .sort((x, y) => rank[x.sev] - rank[y.sev] || x.area.localeCompare(y.area) || x.rule.localeCompare(y.rule) || x.detail.localeCompare(y.detail));
const fails = merged.filter((f) => f.sev === 'FAIL').length, infos = merged.filter((f) => f.sev === 'INFO').length, warns = merged.length - fails - infos;
if (asJson) console.log(JSON.stringify({ dir, fails, warns, infos, fragment, browserChecks: 'separate: node tools/ship-gate.mjs runs a11y-check and the QA harness', checkers, findings: merged }, null, 1));
else {
  console.log(`AUDIT ${site}: ${fails} fail, ${warns} warn${infos ? `, ${infos} info` : ''} (${checkers.filter((c) => c.status === 'ok').length} of ${checkers.length} checkers ran) - browser checks (a11y, QA) are not included, run node tools/ship-gate.mjs${fragment ? ' - fragment: robots.txt and sitemap.xml not required' : ''}`);
  for (const f of merged) console.log(`${f.sev.padEnd(4)}  ${f.area.padEnd(8)}  ${f.rule.padEnd(22)}  ${f.detail}`);
}
process.exit(fails ? 1 : 0);
