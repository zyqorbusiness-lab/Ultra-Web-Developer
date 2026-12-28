#!/usr/bin/env node
// reference-classification.mjs - checks that a build accounts for every salient element of its references (R-04).
//
// The rule is docs/quality-gate.md step 5: for each reference, classify its salient elements as taken, adapted with the
// reason named, or dropped with the reason named, and treat a difference with no cited reason as a defect. Until now no
// artifact carried that table and no command read one, so the rule was prose a builder could skip silently.
//
// Usage: node tools/reference-classification.mjs <site-folder | file.md> [--json]
// Exit 0 = classified, or a named WARN when a build has none; 1 = a defect a reader can fix.
//
// Accepted shapes, because the one compliant build in this repo uses the first:
//   A. a `## Reference classification` heading, one `### <reference>` subsection per reference, each a table
//      `| Element | Call | Reason |`
//   B. one table carrying a `Reference` column beside `Element | Call | Reason`
// A build with no classification at all gets a named WARN rather than a FAIL: only one of the three showcases has one,
// and a FAIL would red work that shipped before the rule existed. The same reasoning kept the rendered-eye sweep out of
// the verdict (R-12) and the security headers at WARN (R-07).
import { readFileSync, existsSync, statSync } from 'node:fs';
import { reportInputs } from './input-count.mjs';
import { join, relative, dirname as dirOf, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMainModule } from './cross-platform.mjs';

const ROOT = resolve(dirOf(fileURLToPath(import.meta.url)), '..');
// The gate prints a 120-character slice of the last line, so the identifier has to come before the explanation: an
// absolute path pushed the ".md" past the cut and a reader went looking for a file that was not there (R-04).
const display = (file) => {
  const rel = relative(ROOT, resolve(file));
  return rel && !rel.startsWith('..') ? rel : file;
};

export const CALLS = ['taken', 'adapted', 'dropped'];
export const FILENAME = 'REFERENCE-CLASSIFICATION.md';
const HEADING = /^#{1,3}\s*reference classification\b/i;

// The classification section of a document, or null. It runs to the next heading of the same or a higher level.
export function sectionOf(md) {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => HEADING.test(l));
  if (start < 0) return null;
  const level = (lines[start].match(/^#+/) || ['#'])[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i += 1) {
    const m = lines[i].match(/^(#+)\s/);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start + 1, end).join('\n');
}

const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
const isTableLine = (line) => /^\s*\|/.test(line);
const isDivider = (line) => /^\s*\|[\s:|-]+\|?\s*$/.test(line) && line.includes('-');

// Rows of every table in the section, with the column meaning taken from each table's own header row.
export function rowsOf(section) {
  const lines = section.split('\n');
  const out = [];
  let current = null;
  let cols = null;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const sub = line.match(/^###\s+(.+)$/);
    if (sub) { current = sub[1].trim(); cols = null; continue; }
    if (!isTableLine(line)) { if (!line.trim()) cols = null; continue; }
    if (isDivider(line)) continue;
    const head = cells(line).map((c) => c.toLowerCase());
    if (head.includes('call') && head.includes('reason')) { cols = head; continue; }
    if (!cols) continue;
    const get = (name) => { const k = cols.indexOf(name); return k < 0 ? '' : (cells(line)[k] || ''); };
    out.push({
      reference: get('reference') || current || '',
      element: get('element'),
      call: get('call').toLowerCase().replace(/[.*_`]/g, ''),
      reason: get('reason'),
    });
  }
  return out;
}

// The check itself, as data: every FAIL and WARN a reader can act on.
export function check(doc, { file = FILENAME } = {}) {
  const fails = [];
  const warns = [];
  const section = sectionOf(doc);
  if (section === null) {
    warns.push(`no classification in ${display(file)}: looked for a "## Reference classification" section`);
    return { fails, warns, rows: [], references: [] };
  }
  const rows = rowsOf(section);
  if (!rows.length) fails.push(`the reference classification in ${file} has a heading and no table rows: classify at least one element of each reference`);
  const unnamed = rows.filter((r) => !r.reference);
  if (unnamed.length) fails.push(`${unnamed.length} row(s) in ${file} name no reference: put them under a "### <reference>" heading or add a Reference column`);
  for (const r of rows) {
    if (!CALLS.includes(r.call)) fails.push(`${file}: "${r.element || '(no element)'}" calls it "${r.call || '(nothing)'}" - a call is taken, adapted or dropped`);
    else if (r.call !== 'taken' && !r.reason) fails.push(`${file}: "${r.element || '(no element)'}" is ${r.call} with no reason - an uncited difference is a defect, not a choice`);
  }
  const refs = [...new Set(rows.map((r) => r.reference).filter(Boolean))];
  const declared = declaredReferences(doc);
  const missing = declared.filter((d) => !refs.some((r) => r.toLowerCase() === d.toLowerCase()));
  if (missing.length) fails.push(`${file}: ${missing.join(', ')} named as a reference with no classified row`);
  return { fails, warns, rows, references: refs };
}

// References the document declares in its own "## References" list, so one listed and then never classified is caught.
export function declaredReferences(md) {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => /^#{1,3}\s*references\b/i.test(l));
  if (start < 0) return [];
  const out = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^#+\s/.test(lines[i])) break;
    const m = lines[i].match(/^\s*[-*]\s+(.+)$/);
    if (m) out.push(m[1].replace(/[`*_]/g, '').split(/[—–(:]/)[0].trim());
  }
  return out.filter(Boolean);
}

export function checkPath(target) {
  const file = statSync(target).isDirectory() ? join(target, FILENAME) : target;
  if (!existsSync(file)) {
    return { fails: [], warns: [`no classification in ${display(file)}: file not found`], rows: [], references: [], file };
  }
  return { ...check(readFileSync(file, 'utf8'), { file }), file };
}

if (isMainModule(import.meta.url)) {
  const target = process.argv.slice(2).find((a) => !a.startsWith('--'));
  if (!target) { console.error('usage: node tools/reference-classification.mjs <site-folder | file.md>'); process.exit(1); }
  const out = checkPath(target);
  if (process.argv.includes('--json')) { console.log(JSON.stringify(out, null, 2)); process.exit(out.fails.length ? 1 : 0); }
  for (const f of out.fails) console.log(`[FAIL] ${f}`);
  // The gate keeps only the last line of a passing checker, so the warning and the path it looked for have to be in
  // that line: "PASS ... warning named above" printed nothing above it once ship-gate had taken its slice (R-04).
  // The reason has to be true of this zero, not merely available: no classification file is nothing to read (`no files`,
  // which exits 2 and makes the gate say so), while a file that exists and has no rows already fails on its own line below.
  // The reason has to be true of this zero rather than merely available. A site with no classification file is `no files`
  // and exits 2, so the gate says it read nothing; only a caller that states the expectation for a named site - R-04's
  // grandfathering of the two showcases that shipped before the rule existed - may pass a zero, and it has to say so on
  // the command line with --no-classification-expected.
  const expectedNone = process.argv.includes('--no-classification-expected');
  reportInputs({ what: 'row', n: out.rows.length, why: out.file && existsSync(out.file) ? 'none by design' : expectedNone ? 'none by design' : 'no files' });
  if (out.fails.length) console.log(`reference-classification: FAIL ${out.fails.length}`);
  else if (out.warns.length) console.log(`reference-classification: WARN: ${out.warns.join('; ')}`);
  else console.log(`reference-classification: PASS ${out.rows.length} row(s), ${out.references.length} reference(s)`);
  process.exit(out.fails.length ? 1 : 0);
}
