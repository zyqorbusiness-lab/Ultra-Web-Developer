#!/usr/bin/env node
/* slop-check.mjs (Zyqor Studio, MIT). Node 22, no dependencies. Static check of HTML and CSS for 38 tells of generic, hurtful or lazy UI.
   Usage: node slop-check.mjs <folder-or-file> [--json] [--rules]     --rules lists every rule with its severity and threshold.
   Exit 1 on any FAIL, 0 otherwise (WARN never blocks), 2 on bad input.
   It reads declared CSS and markup only (hex and rgb colours, plain px/rem/em/ch values). Computed or script-set styles are invisible to it, and the
   copy rules (filler phrases, lorem) and accessibility rules (zoom, focus rings) stay in taste-skill copy-lint and a11y-check to avoid two sources of truth. */
import fs from 'node:fs'; import path from 'node:path';
import { RULES } from './slop-rules.mjs';
const args = process.argv.slice(2), JSON_OUT = args.includes('--json');
if (args.includes('--rules')) { if (JSON_OUT) console.log(JSON.stringify(RULES.map((r) => ({ id: r.id, sev: r.sev, ...(r.failAt ? { failAt: r.failAt } : {}), threshold: r.threshold })), null, 1)); else for (const r of RULES) console.log(`${r.sev.padEnd(4)} ${r.id.padEnd(22)} ${r.threshold}`); process.exit(0); }
const target = args.find((a) => !a.startsWith('--'));
if (!target || !fs.existsSync(target)) { console.error('usage: node slop-check.mjs <folder-or-file> [--json] [--rules]'); process.exit(2); }
// .build holds what the ship gate generates for a folder it is checking, including a report page nobody ships;
// reading it makes the checker judge its own output, which is how the favicon sweep failed in A120 (C283).
// `fixtures` is skipped for the same reason .build is: a fixture's job is to contain the defect it proves, so a scan
// of a whole tree must not judge them. A fixture is still read when it is named directly as the target.
const SKIP = new Set(['node_modules', '.git', 'vendor', '.build', 'fixtures']);
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.has(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.(html?|css)$/i.test(e.name)) o.push(p); } return o; };
const files = fs.statSync(target).isDirectory() ? walk(target) : [target];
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
let css = files.map((f) => (/\.css$/i.test(f) ? read(f) : [...stripHtmlComments(read(f)).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n'))).join('\n');
const seenCss = new Set(files.map((f) => path.resolve(f)));
for (const f of htmlFiles) for (const m of read(f).matchAll(/<link\b[^>]*>/gi)) {   // stylesheets linked from the pages count, even outside the folder; each resolved file counts once, at the first page that links it
  if (!/rel=["']?stylesheet/i.test(m[0])) continue; const h = (m[0].match(/href=["']?([^"'\s>]+)/i) || [])[1]; if (!h || /^([a-z]+:)?\/\//i.test(h)) continue;
  const p = path.resolve(path.dirname(f), h.split(/[?#]/)[0]); if (fs.existsSync(p) && fs.statSync(p).isFile() && !seenCss.has(p)) { seenCss.add(p); css += '\n' + read(p); }
}
// Documented exception: a CSS comment `/* slop-check: allow <rule-id> - <reason> */` silences that rule for the run. The reason is required (a bare allow is ignored).
const allowed = new Set([...css.matchAll(/\/\*\s*slop-check:\s*allow\s+([\w-]+)\s+-\s+(\S[^*]*)\*\//g)].map((m) => m[1]));
css = css.replace(/\/\*[\s\S]*?\*\//g, '');
// A `content:"..."` string can hold any text, including text that reads like a declaration: `.body::after{content:
// "font-size:8px;color:#ccc;background:#fff"}` made the contrast rule measure a colour written inside a string. No rule
// measures the words inside a generated-content string, so the string is emptied before any rule reads the sheet.
css = css.replace(/(^|[;{\s])content\s*:\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/gi, '$1content:""');
const blocks = [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim().replace(/\s+/g, ' '), body: m[2], index: m.index, end: m.index + m[0].length }));
const visible = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
// A rule that has to attribute markup to a page needs the pages, not one concatenated string: dead-control skips the
// vendored third-party demo pages by path and must not skip a first-party page that happens to sit in the same run.
const pages = htmlFiles.map((f) => ({ path: f, html: stripHtmlComments(read(f)) }));
const ctx = { css, blocks, html, visible, files, pages };
const res = [];
if (!files.length) res.push({ sev: 'FAIL', rule: 'no-input', detail: 'no .html or .css files found' });
for (const r of RULES) if (!allowed.has(r.id)) for (const hit of r.check(ctx)) res.push({ sev: hit.sev || r.sev, rule: r.id, detail: hit.detail });
const fails = res.filter((r) => r.sev === 'FAIL').length;
if (JSON_OUT) console.log(JSON.stringify({ files: files.length, results: res, fails }, null, 1));
else { for (const r of res) console.log(`${r.sev} ${r.rule}: ${r.detail}`); console.log(`slop-check: ${fails ? 'FAIL' : 'PASS'} (${fails} fail, ${res.length - fails} warn, ${files.length} files, ${RULES.length} rules)`); }
process.exit(fails ? 1 : 0);
