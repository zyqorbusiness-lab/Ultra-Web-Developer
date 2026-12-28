#!/usr/bin/env node
/* spacing-check.mjs (Zyqor Studio, MIT). Node 22, no dependencies. The measurable half of R-371.
   Usage: node spacing-check.mjs <folder> [--json]      Exit 1 on a FAIL. WARN never blocks.
   It reads HTML and CSS text and answers one question: are this page's spacing values drawn from one scale? Spacing is the
   property the premium bar rests on, and until this tool nothing in the repo measured it (R-371): the only mention of a
   spacing scale was guidance text in route.mjs, so a page could pass every gate with arbitrary pixel values between its
   sections.
   What it measures, and nothing else:
     - the spacing properties: margin, padding and gap, all sides and shorthands;
     - their px and rem values, rem at 16px, with percentages, calc(), clamp(), var(), em and `auto` ignored because their
       resolved size depends on something this tool cannot see;
     - the scale, derived as the greatest common divisor of the two smallest distinct values. A page drawing 4/8/12/16/24
       from a 4px grid has a base of 4; a page whose smallest values are 13px and 7px has a base of 1. Taking the two
       smallest rather than all of them is deliberate: the greatest common divisor of every value on a page is 1 as soon as
       one arbitrary value appears, which is exactly the page this tool exists to catch, so using all of them would make it
       unable to fail the case it was built for.
   A verdict needs the page to declare its scale, because whether an off-scale value is a mistake or an optical tweak is not
   something a text checker can see: a CSS comment reading "spacing-check: scale 4px" declares it. With a declared scale, a
   value that is not a multiple of it FAILs, naming the value, the property and the file. With no declared scale the tool
   reports WARN and lists what it would have failed against its own derived base - information without a verdict, because a
   checker that guesses at judgement is how a gate starts failing correct work. Measured on the repo's own pages before this
   rule existed: showcase/humdinger failed at 13px, 9px, 7px and 5px paddings and a -7px margin, every one of which is a
   plausible optical tweak on a real page.
   Documented exceptions, same shape as slop-check and harden-check: a CSS comment reading
   "spacing-check: allow <value> - <reason>" exempts that value, and the reason is required - a bare allow is ignored.
   The flat-page judgement - one spacing value used for every gap and section reads flat however correct each value is -
   is measured too, as a WARN and never a FAIL, because flatness is a judgement about rhythm rather than a wrong number
   (A855, rewritten in A857). A band is what sits in the page's own vertical flow: the direct children of body and main and
   their immediate children, read from the HTML rather than guessed from a selector name, so `.chapter`, `.band` and
   `section.sec` are all bands and `.hero__copy` is one too. A rule that targets a band contributes its vertical spacing -
   margin and padding top and bottom, and row-gap - and clamp() contributes the value it prefers rather than being skipped,
   var() its declared value. When at least six such declarations exist and one value accounts for 85% or more of them, the
   page is told it reads flat, with the value and the count.
   Why it was rewritten: the first version (A855) matched selector names (section, hero, band, block, panel, stage) and
   skipped every clamp()/var()/calc() value, and on this repository's own three showcase pages it found zero declarations -
   a check that fired on fixtures and found nothing on every page we own. Measured on those pages before the rewrite: the
   naming missed `.chapter`, `.lede` and `.foot`, `\bhero\b` does not match `.hero__copy` because the word boundary stops at
   the underscore, and of 44 vertical-spacing declarations on showcase/neel 22 were clamp()/var() and therefore skipped
   outright - on tidepool the naming already matched `.band`, `.hero` and `.foot` and every one of their paddings was clamp().
   A page with no HTML has no bands to read, so the judgement is reported as not made rather than passed. */
import fs from 'node:fs'; import path from 'node:path';
import { reportInputs } from '../../../tools/input-count.mjs';
const args = process.argv.slice(2), JSON_OUT = args.includes('--json'), dir = args.find((a) => !a.startsWith('-'));
if (!dir || !fs.existsSync(dir)) { console.error('usage: node spacing-check.mjs <folder> [--json]'); process.exit(2); }
const SKIP = new Set(['node_modules', '.git', 'vendor', '.build']);
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.has(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else o.push(p); } return o; };
const files = walk(dir);
const read = (f) => fs.readFileSync(f, 'utf8');
const html = files.filter((f) => /\.html?$/i.test(f));
const linked = new Set();
for (const f of html) for (const m of read(f).matchAll(/<link\b[^>]*>/gi)) { if (!/rel=["']?stylesheet/i.test(m[0])) continue; const h = /href=["']([^"']+)["']/i.exec(m[0]); if (!h) continue; const p = path.resolve(path.dirname(f), h[1]); if (fs.existsSync(p)) linked.add(p); }
const own = new Set(files.map((f) => path.resolve(f)));
const sheets = [...files.filter((f) => /\.css$/i.test(f)).map((f) => ({ file: f, text: read(f) })), ...html.map((f) => ({ file: f, text: [...read(f).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n') })), ...[...linked].filter((p) => !own.has(p)).map((p) => ({ file: p, text: read(p) }))].filter((s) => s.text.trim());

// Documented exceptions: the value in px or rem as written, and a reason a reader can judge. A bare allow is not an exception.
const allowed = new Map();
const css = sheets.map((s) => s.text).join('\n');
// The declared scale, in px. Without one the tool reports and does not judge.
const declared = (() => { const m = /spacing-check:\s*scale\s+(\d+)(px)?/i.exec(css); return m ? Number(m[1]) : 0; })();
for (const m of css.matchAll(/spacing-check:\s*allow\s+([\d.]+)(px|rem)\s*-\s*([^*>]{10,}?)\s*(?:\*\/|-->)/g)) allowed.set(Number(m[1]) * (m[2] === 'rem' ? 16 : 1), m[3]);
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
const PROP = /(^|;|\{)\s*(margin|padding)(-(top|right|bottom|left))?|(^|;|\{)\s*(row-|column-)?gap\b/;
const found = [];
for (const { file, text } of sheets) {
  const body = strip(text);
  for (const m of body.matchAll(/([a-z-]+)\s*:\s*([^;{}]+)/gi)) {
    const prop = m[1].toLowerCase();
    if (!/^(margin|padding)(-(top|right|bottom|left))?$|^(row-|column-)?gap$/.test(prop)) continue;
    // A value built from calc(), clamp(), var() or min/max resolves to something this tool cannot see, so it is not measured
    // at all: reading the 1rem inside `calc(1rem + 2px)` as a 16px declaration is a number that was never on the page.
    if (/\b(calc|clamp|var|min|max|env)\s*\(/i.test(m[2])) continue;
    for (const v of m[2].matchAll(/(-?[\d.]+)(px|rem)\b/gi)) {
      const px = Math.abs(Number(v[1]) * (v[2].toLowerCase() === 'rem' ? 16 : 1));
      if (!Number.isFinite(px) || px === 0) continue;
      found.push({ file, prop, value: v[0], px });
    }
  }
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const values = [...new Set(found.map((f) => f.px))].sort((a, b) => a - b);
const base = values.length >= 2 ? gcd(Math.round(values[0]), Math.round(values[1])) : Math.round(values[0] || 0);
const res = { tool: 'spacing-check', dir, declarations: found.length, distinct: values.length, base, declared, fail: [], warn: [], allow: [...allowed].map(([px, reason]) => ({ px, reason })) };
const scale = declared || base;
if (!found.length) {
  res.warn.push('no spacing values in px or rem were found, so nothing here was measured');
} else if (scale < 2) {
  // No scale to judge against: the values share no common unit, which is a design question rather than a measurement.
  res.warn.push(`no consistent scale: the two smallest values (${values.slice(0, 2).join(', ')}px) share no common base above 1px, so no value can be called off-scale. This is a WARN because "no scale" is a judgement about the design, not a measurement`);
} else {
  const off = found.filter((f) => Math.round(f.px) % scale !== 0);
  const seen = new Set();
  const lines = [];
  for (const f of off) {
    if (allowed.has(Math.round(f.px))) continue;
    const key = `${f.px}|${f.prop}`;
    if (seen.has(key)) continue; seen.add(key);
    lines.push(`${f.value} on ${f.prop} is off the ${scale}px scale (${path.relative(dir, f.file)})`);
  }
  lines.sort();
  if (declared) res.fail = lines;
  else if (lines.length) res.warn.push(`no scale declared, so nothing is failed; against the derived ${base}px base these would be off it: ${lines.join('; ')}`);
}
// The flat-page judgement (A855, rewritten A857). A band is read from the HTML: the direct children of body and main and
// their immediate children, collected as tag names, .classes and #ids. A rule qualifies when the last compound of one of its
// selectors targets a band element, so naming does not decide anything: .chapter, .band, section.sec and .hero__copy all
// count, and a component padding on a button does not, because a button is not in the page's vertical flow.
// Values: var() resolves against :root (five levels deep), clamp() contributes its preferred middle value, and calc/min/max/env
// stay unmeasured - their size depends on something this tool cannot see, which is a different thing from being invisible.
const rootVars = new Map();
for (const { text } of sheets) for (const m of strip(text).matchAll(/:root\s*\{([^}]*)\}/gi)) for (const d of m[1].split(';')) { const i = d.indexOf(':'); if (i > 0 && /^--/.test(d.slice(0, i).trim())) rootVars.set(d.slice(0, i).trim(), d.slice(i + 1).trim()); }
const unvar = (v, depth = 0) => (depth > 5 ? '' : v.replace(/var\(\s*(--[\w-]+)\s*(?:,([^()]*))?\)/g, (_, k, fb) => (rootVars.has(k) ? unvar(rootVars.get(k), depth + 1) : (fb || ''))));
const clampPref = (v) => v.replace(/clamp\(([^()]*)\)/gi, (all, inner) => { const p = inner.split(','); return p.length === 3 ? p[1].trim() : all; });
const bands = new Set();
const VOIDTAG = /^(br|img|meta|link|input|source|area|hr|col|embed|track|wbr)$/i;
for (const f of html) {
  const m = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(read(f).replace(/<!--[\s\S]*?-->/g, ''));
  if (!m) continue;
  const stack = [];
  for (const tag of m[1].matchAll(/<(\/?)([a-z][\w-]*)([^>]*?)(\/?)>/gi)) {
    const [, close, name, attrs, selfc] = tag;
    if (close) { stack.pop(); continue; }
    if (selfc || VOIDTAG.test(name)) continue;
    const parent = stack[stack.length - 1] || 'body', grand = stack[stack.length - 2] || '';
    if (parent === 'body' || parent === 'main' || grand === 'main') {
      bands.add(name.toLowerCase());
      for (const c of (/(?:^|\s)class=["']([^"']*)["']/i.exec(attrs) || [null, ''])[1].split(/\s+/).filter(Boolean)) bands.add('.' + c);
      const id = (/(?:^|\s)id=["']([^"']*)["']/i.exec(attrs) || [null, ''])[1];
      if (id) bands.add('#' + id);
    }
    stack.push(name.toLowerCase());
  }
}
const VERT = /^(margin|padding)(-top|-bottom)?$|^(row-)?gap$/;
const sect = [];
for (const { file, text } of sheets) {
  const body = strip(text);
  for (const m of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const isBand = m[1].split(',').some((part) => {
      const p = part.trim();
      const comp = (p.split(/\s*[>+~]\s*|\s+/).pop() || '').trim();
      // `body > *` and `main > *` are the bands themselves, written without naming any of them
      if (comp === '*') return /(^|[\s>+~])(body|main)\s*>\s*\*$/.test(p);
      return (comp.match(/[.#][\w-]+|[a-z][\w-]*/gi) || []).some((t) => bands.has(t));
    });
    if (!isBand) continue;
    for (const d of m[2].split(';')) {
      const i = d.indexOf(':'); if (i < 0) continue;
      const prop = d.slice(0, i).trim().toLowerCase();
      if (!VERT.test(prop)) continue;
      const val = clampPref(unvar(d.slice(i + 1).replace(/!important/i, '').trim()));
      if (/\b(calc|min|max|env)\s*\(/i.test(val)) continue;
      const toks = val.split(/\s+/).filter(Boolean);
      const picks = /gap$|-top$|-bottom$/.test(prop) ? toks.slice(0, 1) : toks.length >= 3 ? [toks[0], toks[2]] : toks.slice(0, 1);
      for (const t of picks) {
        const mm = /^(-?[\d.]+)(px|rem)$/i.exec(t); if (!mm) continue;
        const px = Math.abs(Number(mm[1]) * (mm[2].toLowerCase() === 'rem' ? 16 : 1));
        if (!Number.isFinite(px) || px === 0) continue;
        sect.push({ file, prop, value: t, px: Math.round(px) });
      }
    }
  }
}
const sectCounts = new Map();
for (const d of sect) sectCounts.set(d.px, (sectCounts.get(d.px) || 0) + 1);
const top = [...sectCounts].sort((a, b) => b[1] - a[1])[0];
res.sectionSpacing = { declarations: sect.length, distinct: sectCounts.size, bandElements: bands.size, values: [...sectCounts].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([px, n]) => ({ px, n })) };
if (!bands.size) {
  res.sectionSpacing.unmeasured = true;
  res.warn.push('no HTML was found, so the page has no bands this tool can read and the flat judgement was not made - that is not a pass');
} else if (sect.length >= 6 && top && top[1] / sect.length >= 0.85 && sectCounts.size <= 2) {
  res.warn.push(`the page reads flat: ${top[1]} of ${sect.length} band-level spacing declarations use ${top[0]}px, so every gap and section is set to one value. Flatness is a judgement, not a wrong number, so this is a WARN: give the rhythm two or three sizes (a tight gap, a section gap, a large one) and let the sections differ`);
}
if (JSON_OUT) { console.log(JSON.stringify(res, null, 2)); }
else {
  reportInputs({ what: 'file', n: sheets.length, why: 'no html', log: JSON_OUT ? console.error : console.log });
  console.log(`spacing-check: ${res.fail.length ? 'FAIL' : res.warn.length ? 'WARN' : 'PASS'} (${res.declarations} declarations, ${res.distinct} distinct values, ${declared ? `declared scale ${declared}px` : `derived base ${base}px, none declared`})`);
  for (const l of res.allow) console.log(`  ALLOWED ${l.px}px: ${l.reason}`);
  for (const l of res.warn) console.log(`  WARN ${l}`);
  for (const l of res.fail) console.log(`  FAIL ${l}`);
}
process.exit(res.fail.length ? 1 : 0);
