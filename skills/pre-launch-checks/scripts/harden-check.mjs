#!/usr/bin/env node
/* harden-check.mjs (Zyqor Studio, MIT). Node 22, no dependencies. Static check of a site folder for the "hardening" gaps no other
   checker in this repo covers: long text, forms in a bad state, empty states, right-to-left readiness, and content that only a script reveals.
   Usage: node harden-check.mjs <folder> [--json]     Exit 1 when any FAIL is found. WARN never blocks.
   It reads HTML and CSS text only. It cannot prove a page survives 200-character names or a Hebrew translation; it catches the cases
   where the code gives no protection at all. Run the real long-text and RTL passes in the browser as the skill says.
   Documented exception: a CSS comment reading "harden-check: allow <rule> - <reason>" (or the same inside an HTML comment) waives that
   WARN for the run, the way slop-check does. The reason is required: a bare allow is ignored. A FAIL can never be waived - a FAIL means
   the code offers no protection at all, not protection we chose not to take. */
import fs from 'node:fs'; import path from 'node:path';
const args = process.argv.slice(2), JSON_OUT = args.includes('--json'), dir = args.find((a) => !a.startsWith('--'));
if (!dir || !fs.existsSync(dir)) { console.error('usage: node harden-check.mjs <folder> [--json]'); process.exit(2); }
const SKIP = new Set(['node_modules', '.git', 'vendor']);
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.has(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.(html?|css)$/i.test(e.name)) o.push(p); } return o; };
const files = walk(dir), html = files.filter((f) => /\.html?$/i.test(f)), read = (f) => fs.readFileSync(f, 'utf8');
// Stylesheets linked from the pages count too, even when they live outside the folder (shared CSS). Local hrefs only.
const linked = new Set();
for (const f of html) for (const m of read(f).matchAll(/<link\b[^>]*>/gi)) { if (!/rel=["']?stylesheet/i.test(m[0])) continue; const h = (m[0].match(/href=["']?([^"'\s>]+)/i) || [])[1]; if (!h || /^([a-z]+:)?\/\//i.test(h)) continue; const p = path.resolve(path.dirname(f), h.split(/[?#]/)[0]); if (fs.existsSync(p) && fs.statSync(p).isFile()) linked.add(p); }
const css = [...files.map(read), ...[...linked].filter((p) => !files.includes(p)).map(read)].join('\n');   // inline <style> blocks are part of the html text
const res = [];
// Documented exceptions, WARN only. Same shape as slop-check's: the rule id, a dash, and a reason a reader can weigh.
const allowed = new Map();
for (const m of css.matchAll(/harden-check:\s*allow\s+([\w-]+)\s+-\s+([^*>]{10,}?)\s*(?:\*\/|-->)/g)) allowed.set(m[1], m[2].replace(/\s+/g, ' ').trim());
const add = (sev, rule, detail) => {
  if (sev === 'WARN' && allowed.has(rule)) { res.push({ sev: 'NOTE', rule: `${rule}-allowed`, detail: allowed.get(rule) }); return; }
  res.push({ sev, rule, detail });
};
if (!files.length) add('FAIL', 'no-input', 'no .html or .css files found');
// 1. Long text: some wrapping rule must exist.
if (files.length && !/overflow-wrap\s*:\s*(anywhere|break-word)|word-break\s*:\s*break-word|text-wrap\s*:\s*(balance|pretty)|hyphens\s*:\s*auto/.test(css)) add('FAIL', 'long-text', 'no overflow-wrap/word-break/hyphens rule anywhere: a long name or URL will overflow its box');
// 2. Flex/grid children that hold text need min-width:0 somewhere when flex or grid is used.
if (/display\s*:\s*(inline-)?(flex|grid)/.test(css) && !/min-(width|inline-size)\s*:\s*0|minmax\(\s*0/.test(css)) add('WARN', 'flex-min-width', 'flex/grid is used but no min-width:0 or minmax(0,...) appears: long text can push columns out');
// 3. Forms: error feedback must be announced and tied to a field.
for (const f of html) {
  const t = read(f);
  // Only forms a visitor can fill in: a method=dialog form with just a close button cannot produce an error.
  const forms = [...t.matchAll(/<form\b[\s\S]*?<\/form>/gi)].map((m) => m[0]).filter((x) => /<(input|select|textarea)\b/i.test(x));
  if (forms.length) {
    if (!/role=["']?(alert|status)|aria-live=|aria-errormessage=|aria-describedby=/i.test(t)) add('FAIL', 'form-errors', `${path.relative(dir, f) || f}: a form with no role=alert, aria-live, aria-errormessage or aria-describedby: errors would be silent to a screen reader`);
    if (/<input\b[^>]*\brequired\b/i.test(t) && !/aria-invalid|:invalid|:user-invalid|setCustomValidity/i.test(t + css)) add('WARN', 'invalid-state', `${path.relative(dir, f) || f}: required inputs but no invalid state is styled or set`);
  }
}
// 4. Empty / loading / failure states for data that arrives later.
for (const f of html) {
  const t = read(f);
  if (/\bfetch\(|XMLHttpRequest/.test(t) && !/empty|no results|nothing|error|failed|try again/i.test(t)) add('WARN', 'async-states', `${path.relative(dir, f) || f}: loads data but has no visible empty or error wording`);
}
// 5. Right-to-left readiness: physical left/right dominate logical properties.
const phys = (css.match(/\b(margin|padding)-(left|right)\s*:|\b(left|right)\s*:\s*-?\d/g) || []).length, logical = (css.match(/\b(margin|padding)-(inline|block)|inset-inline|inline-size|text-align\s*:\s*(start|end)/g) || []).length;
if (phys >= 20 && logical === 0) add('WARN', 'rtl', `${phys} physical left/right declarations and no logical ones: a right-to-left language would need a rewrite`);
// 6. Fixed pixel widths on content boxes.
const fixed = (css.match(/(^|[;{\s])width\s*:\s*\d{3,}px/g) || []).length;
if (fixed >= 8) add('WARN', 'fixed-widths', `${fixed} fixed pixel widths of 100px or more: check zoom 200% and 320px width`);
// 7. Content that starts hidden and is only revealed by script: with scripting off the page is blank.
// A hide scoped to .js (or a page with a <noscript> story) is the correct pattern and is not flagged.
const hideRules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)]
  .filter(([, , body]) => /(^|[;\s])opacity\s*:\s*0(?:\.0+)?\s*(?:;|$)|visibility\s*:\s*hidden/i.test(body))
  .map(([, sel]) => sel.trim())
  .filter((sel) => sel && !/(^|[\s,>+~])\.js(?![\w-])|no-js|data-js|\[hidden\]|:not\(|@media\s+print|prefers-reduced-motion|\.sr-only|\.skip|\.visually-hidden/i.test(sel));
if (hideRules.length) {
  for (const f of html) {
    const t = read(f);
    if (/<noscript\b/i.test(t)) continue;                       // a no-script story exists
    for (const sel of hideRules) {
      for (const m of sel.matchAll(/\.([\w-]+)/g)) {
        const cls = m[1];
        // the class must sit on a structural container that holds a heading: that is page content, not a menu or a modal
        const re = new RegExp(`<(section|main|article|div)\\b[^>]*class=["'][^"']*\\b${cls}\\b[^"']*["'][^>]*>([\\s\\S]{0,2500})`, 'i');
        const hit = t.match(re);
        if (hit && /<h[1-3]\b/i.test(hit[2])) { add('WARN', 'script-gated-content', `${path.relative(dir, f) || f}: "${sel}" starts hidden (opacity 0 or visibility hidden) around a heading, and nothing here proves a no-script reader ever sees it; hide only under a .js class, or add a <noscript> story`); break; }
      }
    }
  }
}
const fails = res.filter((r) => r.sev === 'FAIL').length;
if (JSON_OUT) console.log(JSON.stringify({ files: files.length, results: res, fails }, null, 1));
else { for (const r of res) console.log(`${r.sev} ${r.rule}: ${r.detail}`); const warns = res.filter((r) => r.sev === 'WARN').length, notes = res.filter((r) => r.sev === 'NOTE').length; console.log(`harden-check: ${fails ? 'FAIL' : 'PASS'} (${fails} fail, ${warns} warn, ${notes} allowed, ${files.length} files)`); }
process.exit(fails ? 1 : 0);
