#!/usr/bin/env node
// product-check.mjs: checks a filled PRODUCT.md (the brief, docs/templates/PRODUCT.md) is complete
// before design or copy starts. The required sections, the template's sentences and its fill-in
// tokens all come from the template itself, so the template and this lint can never drift.
//   node tools/product-check.mjs <PRODUCT.md-or-site-folder> [--json] [--rules]
//   product-missing-section   FAIL  a template "## " heading is absent
//   product-empty-section     FAIL  after stripping the template's own sentences, under 3 words remain
//   product-placeholder       FAIL  one of the template's [fill-in] strings, TODO, [NEED ...] or lorem is left
//   product-thin-section      WARN  a section answers in three to five words
//   product-unsourced-figure  WARN  a Facts line holds a digit but no source marker (source, per, a URL, from)
// A markdown link ([text](url)) or "[sic]" is not a fill-in token. Exit 0 clean or WARN only,
// 1 on any FAIL, 2 on a usage error or a missing file. MIT, Zyqor Studio (Sujon Hoque) 2026.
import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE = path.join(ROOT, 'docs', 'templates', 'PRODUCT.md');
const RULES = [
  { id: 'product-missing-section', sev: 'FAIL', threshold: 'every "## " heading in docs/templates/PRODUCT.md is present' },
  { id: 'product-empty-section', sev: 'FAIL', threshold: 'under 3 words remain once the template’s own sentences are stripped' },
  { id: 'product-placeholder', sev: 'FAIL', threshold: 'a template [fill-in] string, TODO, [NEED ...] or lorem is left' },
  { id: 'product-thin-section', sev: 'WARN', threshold: 'a section answers in three to five words' },
  { id: 'product-unsourced-figure', sev: 'WARN', threshold: 'a Facts line with a digit and no source marker' },
];
const args = process.argv.slice(2), JSON_OUT = args.includes('--json');
if (args.includes('--rules')) { for (const r of RULES) console.log(`${r.sev.padEnd(4)} ${r.id.padEnd(26)} ${r.threshold}`); process.exit(0); }
let target = args.find((x) => !x.startsWith('--'));
if (!target) { console.error('usage: node tools/product-check.mjs <PRODUCT.md-or-site-folder> [--json] [--rules]'); process.exit(2); }
if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'PRODUCT.md');
if (!fs.existsSync(target)) { console.error('no PRODUCT.md at: ' + target); process.exit(2); }
const text = fs.readFileSync(target, 'utf8');
const template = fs.readFileSync(TEMPLATE, 'utf8');
const required = [...template.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
// the template's own fill-in tokens and prose sentences (brackets removed), for stripping
const templateTokens = [...template.matchAll(/\[[^\]\n]{2,}\]/g)].map((m) => m[0]);
const templateSentences = new Set(
  template.replace(/\[[^\]\n]{2,}\]/g, ' ').replace(/^#+ .*$/gm, ' ').split(/(?<=[.!?])\s+|[\n;]/)
    .map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s.split(' ').length >= 3)
);
const sections = new Map(); // heading -> body text
let cur = null;
for (const line of text.split('\n')) {
  const h = line.match(/^## (.+)$/);
  if (h) { cur = h[1].trim(); sections.set(cur, ''); }
  else if (cur) sections.set(cur, (sections.get(cur) + '\n' + line).trim());
}
const res = [];
const add = (rule, detail) => res.push({ sev: RULES.find((r) => r.id === rule).sev, rule, detail });
const realWords = (body) => {
  let rest = body;
  for (const t of templateTokens) rest = rest.split(t).join(' ');
  const sentences = rest.split(/(?<=[.!?])\s+|[\n;]/).map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s && !templateSentences.has(s));
  return sentences.join(' ').split(/\s+/).filter(Boolean).length;
};
for (const h of required) {
  if (!sections.has(h)) { add('product-missing-section', `section "${h}" is missing`); continue; }
  const n = realWords(sections.get(h).trim());
  if (n < 3) add('product-empty-section', `section "${h}" has no answer beyond the template's own words`);
  else if (n < 6) add('product-thin-section', `section "${h}" answers in ${n} words`);
}
const lines = text.split('\n');
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (templateTokens.some((t) => line.includes(t)) || /\bTODO\b/.test(line) || /\[NEED\b/i.test(line) || /lorem/i.test(line)) {
    add('product-placeholder', `line ${i + 1}: ${line.trim().slice(0, 60)}`);
  }
}
// Facts: a figure needs its source
const facts = sections.get('Facts');
if (facts) {
  const bodyLines = facts.split('\n');
  for (const l of bodyLines) {
    if (/\d/.test(l) && !/\b(source|per|from)\b|https?:\/\//i.test(l)) {
      const at = lines.findIndex((x) => x.includes(l.trim().slice(0, 24)) && l.trim().length > 0);
      add('product-unsourced-figure', `Facts line${at >= 0 ? ' ' + (at + 1) : ''}: a figure with no source marker (${l.trim().slice(0, 50)})`);
    }
  }
}
const fails = res.filter((r) => r.sev === 'FAIL').length;
if (JSON_OUT) console.log(JSON.stringify({ results: res }, null, 1));
else {
  for (const r of res) console.log(`${r.sev} ${r.rule}: ${r.detail}`);
  console.log(`product-check: ${fails} FAIL, ${res.length - fails} warn (${required.length} sections required by the template)`);
}
process.exit(fails ? 1 : 0);
