#!/usr/bin/env node
/* slop-check.mjs (Zyqor Studio, MIT). Node 22, no dependencies. Static check of HTML and CSS for 38 tells of generic, hurtful or lazy UI.
   Usage: node slop-check.mjs <folder-or-file> [--json] [--rules]     --rules lists every rule with its severity and threshold.
   Exit 1 on any FAIL, 0 otherwise (WARN never blocks), 2 on bad input.
   It reads declared CSS and markup only (hex and rgb colours, plain px/rem/em/ch values). Computed or script-set styles are invisible to it, and the
   copy rules (filler phrases, lorem) and accessibility rules (zoom, focus rings) stay in taste-skill copy-lint and a11y-check to avoid two sources of truth. */
import fs from 'node:fs'; import path from 'node:path';
import { reportInputs } from '../../../tools/input-count.mjs';
import { RULES, ALLOW_COMMENT } from './slop-rules.mjs';
const args = process.argv.slice(2), JSON_OUT = args.includes('--json');
if (args.includes('--rules')) { if (JSON_OUT) console.log(JSON.stringify(RULES.map((r) => ({ id: r.id, sev: r.sev, ...(r.failAt ? { failAt: r.failAt } : {}), threshold: r.threshold })), null, 1)); else for (const r of RULES) console.log(`${r.sev.padEnd(4)} ${r.id.padEnd(22)} ${r.threshold}`); process.exit(0); }
const target = args.find((a) => !a.startsWith('--'));
if (!target || !fs.existsSync(target)) { console.error('usage: node slop-check.mjs <folder-or-file> [--json] [--rules]'); process.exit(2); }
// .build holds what the ship gate generates for a folder it is checking, including a report page nobody ships;
// reading it makes the checker judge its own output, which is how the favicon sweep failed in A120 (C283).
// Trees that are fixtures by design, skipped BY PATH rather than by directory name: a real page at components/fixtures/x.html
// is still read, which a name-based skip got wrong (C376). skills/anti-ui-slop/fixtures holds the bad/clean pair per rule,
// and skills/qa-harness/example/site-buggy is the repo's declared defect container (R-21). A file named directly as the
// target is always read, which is how the fixture tests still work.
const FIXTURE_TREES = [/(^|\/)skills\/anti-ui-slop\/fixtures\//, /(^|\/)skills\/qa-harness\/example\/site-buggy\//];
const SKIP = new Set(['node_modules', '.git', 'vendor', '.build']);
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.has(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.(html?|css)$/i.test(e.name)) o.push(p); } return o; };
// The fixture trees are skipped only when a DIRECTORY is scanned; a file named directly as the target is always read,
// which is how every bad/clean fixture pair is still judged.
const isDir = fs.statSync(target).isDirectory();
const files = isDir ? walk(target).filter((f) => !FIXTURE_TREES.some((re) => re.test(f))) : [target];
const read = (f) => fs.readFileSync(f, 'utf8');
const htmlFiles = files.filter((f) => /\.html?$/i.test(f));
// A comment is not markup: a whole <style> element wrapped in an HTML comment was read as live, so a page that retired an
// old label rule by commenting out its style block failed on rules it does not ship, while the same rules inside a CSS
// comment were silent (A224 stripped comments in seo-check for the same reason, A206 in tier-check). Comments are removed
// from the page source once, before the style blocks and the markup are read.
const stripHtmlComments = (t) => t.replace(/<!--[\s\S]*?-->/g, '');
const html = stripHtmlComments(htmlFiles.map(read).join('\n'));
// Every <style> block counts, including one inside an inert <template>. Template contents are cloned into the document
// when the template is instantiated and the style applies then, so the small label or the low-contrast pair it declares is
// what a real page renders the moment that template is used. Staying silent because the code path is lazy would be the
// same class of hole as a bound that cannot render above its first argument. A template that is never instantiated would
// be a false positive, and the source cannot tell us that, so the default is to measure it and let the
// `slop-check: allow <rule-id> - <reason>` line cover the rare template that genuinely never ships.
// The run is judged per page, not as one blob. Two reasons, both found by driving it (C376): an
// `/* slop-check: allow <rule-id> - <reason> */` comment used to be collected from the whole run, so a comment in one page
// silenced that rule on every page in the tree - a page with a dead link passed because a different page allowed the rule;
// and a rule that counts surfaces, radii or shadows was counting them across unrelated pages. Each page is one group: its
// own <style> blocks plus every stylesheet it links. A stylesheet no page links is a group of its own, so a bare CSS
// target still reads exactly as it did.
const ALLOW = ALLOW_COMMENT;
const stripCssComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
const groups = [];
const usedSheets = new Set();
for (const f of htmlFiles) {
  const raw = stripHtmlComments(read(f));
  const own = [...raw.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  let sheetCss = '';
  for (const m of raw.matchAll(/<link\b[^>]*>/gi)) {
    if (!/rel=["']?stylesheet/i.test(m[0])) continue;
    const h = (m[0].match(/href=["']?([^"'\s>]+)/i) || [])[1]; if (!h || /^([a-z]+:)?\/\//i.test(h)) continue;
    const p2 = path.resolve(path.dirname(f), h.split(/[?#]/)[0]);
    if (fs.existsSync(p2) && fs.statSync(p2).isFile()) { usedSheets.add(p2); sheetCss += '\n' + read(p2); }
  }
  groups.push({ path: f, html: raw, css: own + sheetCss });
}
for (const f of files) if (/\.css$/i.test(f) && !usedSheets.has(path.resolve(f))) groups.push({ path: f, html: '', css: read(f) });
// A stated acceptance, the same shape the floors use: `<rule-id> accepted: <selector> - <reason>` in a SPEC.md at the
// target root or beside the page. Read per page, so an acceptance in one folder cannot excuse another folder's page.
const ACCEPTANCE = /^\s*-?\s*([\w-]+) accepted:\s*(.+?)\s+-\s+(\S.*)$/;
const acceptancesIn = (dir) => {
  const out = [];
  const f = path.join(dir, 'SPEC.md');
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return out;
  for (const line of read(f).split('\n')) {
    const m = line.match(ACCEPTANCE);
    if (m) out.push({ rule: m[1], selectors: m[2].split(',').map((x) => x.trim()).filter(Boolean), reason: m[3].trim() });
  }
  return out;
};
const rootAcceptances = fs.statSync(target).isDirectory() ? acceptancesIn(target) : [];
const FAIL_IDS = new Set(RULES.filter((r) => r.sev === 'FAIL').map((r) => r.id));
const notices = [];
const res = [];
// The one finding with no page: there is no page to name when the target held no .html or .css at all, so its `page` is absent by design.
if (!files.length) res.push({ sev: 'FAIL', rule: 'no-input', detail: 'no .html or .css files found' });
for (const g of groups) {
  // Documented exception: `/* slop-check: allow <rule-id> - <reason> */` silences that rule for THIS page. The reason is
  // required (a bare allow is ignored), and an allow that names a FAIL rule is not an escape hatch: tests/slop-check.test.mjs
  // fails on one, so the gate's own rules cannot be switched off by a comment.
  // An allow is for a WARN. One that names a FAIL rule is refused here, by the severity the rule table already carries, so
  // the escape cannot switch off a gate rule wherever it is written; tests/slop-check.test.mjs holds the same line.
  const named = [...g.css.matchAll(ALLOW)].map((m) => m[1]);
  // A refused allow is said out loud: a reader who wrote one and then saw the FAILs had no way to tell the comment had been
  // refused rather than broken (C376 follow-up).
  const pageName = path.relative(process.cwd(), g.path) || g.path;
  for (const id of named) if (FAIL_IDS.has(id)) notices.push(`slop-check: ignored allow - ${id} is a FAIL rule and cannot be allowed [${pageName}]`);
  const allowed = new Set(named.filter((id) => !FAIL_IDS.has(id)));
  let css = stripCssComments(g.css);
  // A `content:"..."` string can hold text that reads like a declaration: `.body::after{content:"font-size:8px"}` made the
  // contrast rule measure a colour written inside a string. No rule measures words inside generated content, so the string
  // is emptied before any rule reads the sheet.
  css = css.replace(/(^|[;{\s])content\s*:\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/gi, '$1content:""');
  const blocks = [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim().replace(/\s+/g, ' '), body: m[2], index: m.index, end: m.index + m[0].length }));
  const html = g.html;
  const visible = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
  const pageAcceptances = [...rootAcceptances, ...acceptancesIn(path.dirname(g.path))];
  const acceptedFor = (id) => [...new Set(pageAcceptances.filter((a) => a.rule === id).flatMap((a) => a.selectors))];
  const ctx = { css, blocks, html, visible, files, pages: [{ path: g.path, html }], page: g.path, accepted: acceptedFor('touch-action-none') };
  // A finding says which page it is on. A stylesheet several pages share used to report the same finding N times with nothing
  // to tell the pages apart, so a reader could not act on it (C376).
  const pageLabel = path.relative(process.cwd(), g.path) || g.path;
  for (const r of RULES) if (!allowed.has(r.id)) for (const hit of r.check(ctx)) res.push({ sev: hit.sev || r.sev, rule: r.id, detail: `${hit.detail} [${pageLabel}]`, page: g.path });
}
const fails = res.filter((r) => r.sev === 'FAIL').length;
if (JSON_OUT) console.log(JSON.stringify({ files: files.length, results: res, fails, notices }, null, 1));
else { for (const n of notices) console.log(n); for (const r of res) console.log(`${r.sev} ${r.rule}: ${r.detail}`); reportInputs({ what: 'file', n: files.length, why: 'no html', log: JSON_OUT ? console.error : console.log }); console.log(`slop-check: ${fails ? 'FAIL' : 'PASS'} (${fails} fail, ${res.length - fails} warn, ${files.length} files, ${RULES.length} rules)`); }
process.exit(fails ? 1 : 0);
