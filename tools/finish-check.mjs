#!/usr/bin/env node
// finish-check.mjs: the machine-checkable part of the finish playbooks (docs/harden.md, docs/polish.md).
//   node tools/finish-check.mjs <folder-or-file> [--json] [--rules]
// Rules (all WARN: edge risks to review by eye, not hard errors, so this never gates a site):
//   finish-img-dimensions  <img src> without width/height; skips script-filled imgs (no src attribute),
//                          [bracketed placeholder] and ${template} srcs, and imgs inside a stage sized by aspect-ratio
//                          or a fixed height (class resolved against the page's CSS)
//   finish-clipped-text    fixed height + overflow hidden + font metrics in one block (selector printed)
//   finish-truncated-text  text-overflow: ellipsis (selector printed); keep the full text reachable
//   finish-vh-fallback     100vh sizing with no svh/dvh/lvh fallback in the same page; full-viewport
//                          fixed layers (position:fixed + inset:0) and an m.html twin's CSS count
// Judgement items (empty and error states, i18n wording, hover quality) are read by a person from the
// playbooks, not by this lint. Exit 0; these are review prompts. --json prints {results: [{sev, rule, detail}]}.
// Tool-internal output under skills/ (audit fragments, qa report pages, generator pages) is excluded from
// tree walks by name (EXCLUDE below) and never silently: an eligible run prints the skipped count and the
// patterns. A single file, and a site folder passed on the command line (one with its own index.html),
// are never subject to the exclusion. audit.mjs inherits this list by running this script.
// MIT, Zyqor Studio (Sujon Hoque) 2026.
import fs from 'node:fs'; import path from 'node:path';
const args = process.argv.slice(2), JSON_OUT = args.includes('--json');
const RULES = [
  { id: 'finish-img-dimensions', sev: 'WARN', threshold: 'every <img src> carries width and height; skips imgs with no src, [placeholder] and ${template} srcs, and imgs inside aspect-ratio or fixed-height stages' },
  { id: 'finish-clipped-text', sev: 'WARN', threshold: 'fixed height + overflow hidden + font metrics in one block' },
  { id: 'finish-truncated-text', sev: 'WARN', threshold: 'any text-overflow: ellipsis' },
  { id: 'finish-vh-fallback', sev: 'WARN', threshold: '100vh present, no svh/dvh/lvh in the page; CSS units and keywords are read case-insensitively, so 100VH counts; position:fixed + inset:0 layers and m.html twins are honoured' },
];
if (args.includes('--rules')) { for (const r of RULES) console.log(`${r.sev.padEnd(4)} ${r.id.padEnd(24)} ${r.threshold}`); process.exit(0); }
const target = args.find((x) => !x.startsWith('--'));
if (!target || !fs.existsSync(target)) { console.error('usage: node tools/finish-check.mjs <folder-or-file> [--json] [--rules]'); process.exit(2); }
const files = [];
const walk = (p) => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { if (e.isSymbolicLink()) continue; const f = path.join(p, e.name); if (e.isDirectory() && e.name !== 'node_modules' && !e.name.startsWith('.')) walk(f); else if (e.isFile() && /\.(html?|css)$/.test(e.name)) files.push(f); } }; // symlinks never followed; hidden dirs skipped by design
const targetAbs = path.resolve(target);
const IS_DIR = fs.statSync(targetAbs).isDirectory();
IS_DIR ? walk(targetAbs) : files.push(targetAbs);
files.sort();
// name-based exclusion for tool-internal output; only inside a skills/ tree and only on tree walks
const EXCLUDE = ['fragment.*', 'report.html', 'lab.html', '*.template.html', 'make-fallbacks.html'];
const excludeRes = EXCLUDE.map((p) => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$', 'i'));
const SITE_FOLDER = IS_DIR && fs.existsSync(path.join(targetAbs, 'index.html'));
const skipped = [];
let checkFiles = files;
if (IS_DIR && !SITE_FOLDER) {
  checkFiles = files.filter((f) => {
    if (f.includes(`${path.sep}skills${path.sep}`) && excludeRes.some((re) => re.test(path.basename(f)))) { skipped.push(f); return false; }
    return true;
  });
  console.error(`finish-check: skipped ${skipped.length} tool-internal files (${EXCLUDE.join(', ')})`);
}
const res = [];
const add = (rule, detail) => res.push({ sev: 'WARN', rule, detail });
const lineOf = (text, off) => text.slice(0, off).split('\n').length;
const blocksOf = (cssText) => [...cssText.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => { const raw = m[1].replace(/\/\*[\s\S]*?\*\//g, ''); const lead = raw.match(/^\s*/)[0].length; return { sel: raw.replace(/\s+/g, ' ').trim(), body: m[2], off: m.index + (m[1].length - raw.length) + lead }; });
const readCss = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };
const claimedCss = new Set();
// css context for one html page: inline <style> blocks + linked stylesheets (+ the m.html twin's, for the vh fallback)
function pageCss(htmlFile, htmlText) {
  const out = []; // {text, full, file, base} - base: offset of text inside full (0 for real css files)
  for (const m of htmlText.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) out.push({ text: m[1], full: htmlText, file: htmlFile, base: m.index + m[0].indexOf(m[1]) });
  for (const m of htmlText.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi)) {
    const href = (m[0].match(/\bhref\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (!href || /^https?:/i.test(href)) continue;
    const f = path.join(path.dirname(htmlFile), href);
    const t = readCss(f);
    if (t !== null) { out.push({ text: t, full: t, file: f, base: 0 }); claimedCss.add(path.resolve(f)); }
  }
  return out;
}
function twinOf(htmlFile) {
  const dir = path.dirname(htmlFile), base = path.basename(htmlFile);
  if (base === 'index.html' && fs.existsSync(path.join(dir, 'm.html'))) return path.join(dir, 'm.html');
  if (base === 'm.html' && fs.existsSync(path.join(dir, 'index.html'))) return path.join(dir, 'index.html');
  return null;
}
const SIZED = /aspect-ratio\s*:|(?<![\w-])height\s*:\s*[\d.]+(px|rem|em)\b/;
function scanHtml(f) {
  const t = readCss(f); if (t === null) return;
  const rel = path.basename(f);
  const ctx = pageCss(f, t);
  const twin = twinOf(f);
  const twinCss = twin ? pageCss(twin, readCss(twin) || '') : [];
  // class -> css bodies, for resolving ancestor stages
  const classRules = new Map();
  for (const src of ctx) for (const b of blocksOf(src.text)) for (const c of b.sel.match(/\.[\w-]+/g) || []) {
    if (!classRules.has(c)) classRules.set(c, []);
    classRules.get(c).push(b.body);
  }
  // imgs (with an ancestor stack, so a script-filled or stage-wrapped img is not flagged)
  const stack = [];
  for (const m of t.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
    const [, close, tag, attrText] = m;
    if (close) { const i = stack.map((s) => s.tag).lastIndexOf(tag.toLowerCase()); if (i >= 0) stack.length = i; continue; }
    const attrs = (name) => { const mm = attrText.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')); return mm ? (mm[2] ?? mm[3] ?? mm[4]) : null; };
    if (tag.toLowerCase() === 'img') {
      const src = attrs('src'), w = attrs('width'), h = attrs('height');
      if (src !== null && !src.trim().startsWith('[') && !src.trim().startsWith('${') && !(w !== null && h !== null)) {
        const staged = stack.some((s) => {
          const st = s.attrs('style'); if (st && SIZED.test(st)) return true;
          return (s.attrs('class') || '').split(/\s+/).some((c) => (classRules.get('.' + c) || []).some((b) => SIZED.test(b)));
        }) || (attrs('style') && SIZED.test(attrs('style')))
          // the image's own class can size it: `.pic{width:100%;aspect-ratio:16/9}` reserves the box before the file
          // loads, so it does not jump, and only the ancestors' classes were being read.
          || (attrs('class') || '').split(/\s+/).filter(Boolean).some((c) => (classRules.get('.' + c) || []).some((b) => SIZED.test(b)));
        if (!staged) add('finish-img-dimensions', `${rel}:${lineOf(t, m.index)} ${m[0].slice(0, 60)} has no width/height; the layout jumps when it loads`);
      }
    }
    if (!/^(img|br|hr|input|meta|link|source|wbr)$/i.test(tag)) stack.push({ tag: tag.toLowerCase(), attrs });
  }
  scanCss(ctx, rel, twinCss);
}
function scanCss(ctx, rel, extraForVh = []) {
  const vhCandidates = [];
  for (const src of ctx) {
    // A declaration is judged at its last value per selector: `p{height:40px;overflow:hidden;line-height:20px}p{height:auto}`
    // renders unclipped, and `p{text-overflow:ellipsis}p{text-overflow:clip}` renders no ellipsis, so the earlier block is
    // not a fault (A223). The files are read in cascade order, so a later stylesheet overrides an earlier one. A later
    // declaration inside an at-rule only applies at that condition, so it is judged on its own and does not cancel the
    // one before it; an `@` in the text between two blocks marks it conditional - a reading, not a parse, erring towards
    // reporting.
    const lastVal = { height: new Map(), overflow: new Map(), textOverflow: new Map() };
    const take = (map, sel, value, gap, end) => { const prev = map.get(sel); if (prev !== undefined && /@/.test(gap)) return; map.set(sel, { value, end }); };
    const blocks = [];
    for (const src of ctx) { let prevEnd = 0; for (const b of blocksOf(src.text)) { const end = b.off + b.sel.length + b.body.length + 2; blocks.push({ src, b, end, gap: src.text.slice(prevEnd, b.off) }); prevEnd = end; } }
    for (const { b, end, gap } of blocks) {
      const h = (b.body.match(/(?:^|[;\s])height\s*:\s*([^;}]+)/i) || [])[1];
      const o = (b.body.match(/(?:^|[;\s])overflow(?:-[xy])?\s*:\s*([^;}]+)/i) || [])[1];
      const t = (b.body.match(/(?:^|[;\s])text-overflow\s*:\s*([^;}]+)/i) || [])[1];
      if (h) take(lastVal.height, b.sel, h.trim(), gap, end);
      if (o) take(lastVal.overflow, b.sel, o.trim(), gap, end);
      if (t) take(lastVal.textOverflow, b.sel, t.trim(), gap, end);
    }
    // Judged in a second pass: only the block holding the effective value can be a fault, and a later block is only
    // known once every block has been read.
    for (const { src, b, end } of blocks) {
      const where = `${path.basename(src.file)}:${lineOf(src.full, src.base + b.off)}`;
      const effH = lastVal.height.get(b.sel), effO = lastVal.overflow.get(b.sel), effT = lastVal.textOverflow.get(b.sel);
      if (effH && effH.end === end && /^[\d.]+(px|rem|em)$/i.test(effH.value) && effO && effO.end === end && /^hidden$/i.test(effO.value) && /font-size|line-height/.test(b.body)) {
        add('finish-clipped-text', `${where} ${b.sel}: fixed height + overflow hidden on a text block; long text is cut off`);
      }
      if (effT && effT.end === end && /^ellipsis$/i.test(effT.value)) {
        add('finish-truncated-text', `${where} ${b.sel}: text-overflow ellipsis; keep the full text reachable (title or aria-label)`);
      }
      if (/(?<![\w-])100vh\b/i.test(b.body) && !(/position\s*:\s*fixed/i.test(b.body) && /inset\s*:\s*0/i.test(b.body))) vhCandidates.push(`${where} ${b.sel}`);
    }
  }
  if (vhCandidates.length) {
    const all = [...ctx, ...extraForVh].map((s) => s.text).join('\n');
    if (!/\d(svh|dvh|lvh)\b/i.test(all)) add('finish-vh-fallback', `${vhCandidates[0]}: 100vh with no svh/dvh/lvh fallback; the mobile URL bar resizes it`);
  }
}
// html pages first: they claim their linked css, so a stylesheet is judged with its page's context
for (const f of checkFiles) if (/\.html?$/i.test(f)) scanHtml(f);
for (const f of checkFiles) {
  if (/\.html?$/i.test(f)) continue;
  if (!claimedCss.has(path.resolve(f))) scanCss([{ text: readCss(f) || '', full: readCss(f) || '', file: f, base: 0 }], path.basename(f));
}
const seen = new Set();
const deduped = res.filter((r) => { const k = r.rule + '|' + r.detail; return seen.has(k) ? false : seen.add(k); });
res.length = 0; res.push(...deduped);
if (JSON_OUT) console.log(JSON.stringify({ results: res, skipped: { count: skipped.length, patterns: EXCLUDE, files: skipped } }, null, 1));
else {
  for (const r of res) console.log(`${r.sev} ${r.rule}: ${r.detail}`);
  console.log(`finish-check: ${res.length} warn (${checkFiles.length} files, ${RULES.length} rules, review prompts only)`);
}
process.exit(0);
