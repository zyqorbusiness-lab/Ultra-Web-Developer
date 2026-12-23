#!/usr/bin/env node
// label-floor.mjs: the two floors the ship gate enforces over slop-check's WARNs.
// slop-check reports tiny-text and gradient-text as WARN, because it is one rule among many and its other callers read
// its verdict as a whole. A page we ship does not get to carry a label under the floor, or to fill its text with a
// gradient, quietly - docs/quality-gate.md asks for gradient-text = 0 and the gate has to be the thing that holds that,
// not a doc line the gate ignores (A642). So the gate promotes every tiny-text and every gradient-text finding on a
// showcase folder to a FAIL - unless a recorded acceptance names that selector. An acceptance lives with the page's own
// decisions: SPEC.md in the folder, or docs/critique-examples/<site>.json for a scored page. The form is
//   tiny-text accepted: <selector> - <reason>
//   gradient-text accepted: <selector> - <reason>
// and the reason is for the reader who audits it later, not for this script. The selector is read as written, so a
// descendant selector keeps its space and a shared block keeps its commas, and every selector in a block has to be
// named before the block is closed.
// Known limitation: the first-word reading is kept for every acceptance, not only for ones written before A601, so an
// acceptance naming `.hero .eyebrow` also closes a finding on `.hero`. That was true before A601 and is still true;
// narrowing it to old acceptances would break the backward-compatibility guarantee that change makes, so it is stated
// here instead of being left for the next auditor to prove.
// MIT, Zyqor Studio (Sujon Hoque) 2026.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
// The checker prints a bounce curve in one canonical spelling and this floor keys the acceptance on the same spelling, so the
// canonicaliser is imported rather than copied: two copies that agree today are two copies that can disagree later (A695).
import { canonicalCurve } from '../skills/anti-ui-slop/scripts/slop-rules.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SLOP = path.join(ROOT, 'skills', 'anti-ui-slop', 'scripts', 'slop-check.mjs');

export const acceptanceSources = (dir) => {
  const out = [];
  for (const f of fs.readdirSync(dir)) if (/^SPEC\.md$/i.test(f)) out.push(path.join(dir, f));
  const critique = path.join(ROOT, 'docs', 'critique-examples', path.basename(path.resolve(dir)) + '.json');
  if (fs.existsSync(critique)) out.push(critique);
  return out;
};

export const acceptedSelectors = (dir, marker = 'tiny-text') => {
  const set = new Set();
  const line = new RegExp(marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' accepted:\\s*([^\\n]+)', 'g');
  for (const f of acceptanceSources(dir)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(line)) {
      // The form is `tiny-text accepted: <selector> - <reason>`, and a selector is not always one word: a descendant
      // selector carries a space and one block can carry a comma list, so reading to the first whitespace recorded
      // `.hero` for `.hero .eyebrow` and `.a` for `.a, .b` - an acceptance that was written down and still failed the
      // gate (A601). The whole selector before the reason is read now, split on the commas a block shares, and the old
      // first-word reading is kept beside it so every acceptance written before this change closes what it closed.
      // A curve is one key, not a list: its commas are its arguments, and the same curve written any other way is the same
      // key (A695, C366).
      const head = m[1].split(' - ')[0].trim();
      if (/cubic-bezier/i.test(head)) { set.add(canonicalCurve(head)); continue; }
      const first = m[1].match(/^[^\s,;]+/);
      if (first) set.add(first[0].replace(/[.`'"]+$/, ''));
      for (const one of m[1].split(' - ')[0].split(',')) {
        const sel = one.replace(/\s+/g, ' ').trim().replace(/[.`'"]+$/, '');
        if (sel) set.add(sel);
      }
    }
  }
  return set;
};

// returns { findings, accepted, open } where open is what the gate must fail on
export const floorFor = (dir, rule, marker = rule) => {
  const r = spawnSync(process.execPath, [SLOP, dir, '--json'], { encoding: 'utf8', maxBuffer: 64e6, timeout: 180000 });
  let j = null;
  try { j = JSON.parse(r.stdout || 'null'); } catch { /* a checker that cannot answer is the caller's problem */ }
  if (!j) return { error: (r.stderr || r.stdout || 'slop-check gave no JSON').trim().split('\n').pop() };
  const findings = (j.results || []).filter((x) => x.rule === rule);
  const accepted = new Set([...acceptedSelectors(dir, marker)].map((a) => (/cubic-bezier/i.test(a) ? canonicalCurve(a) : a)));
  // A finding names the selector as the stylesheet writes it, so the same space and comma reach this side. The reading
  // is normalised, and every selector in a shared block has to be named: accepting one of two selectors must not
  // silence the other (A601).
  const names = (sel) => String(sel || '').replace(/\s+/g, ' ').split(',').map((x) => x.trim()).filter(Boolean);
  // A finding names a selector in quotes, or - when the rule reads a literal rather than a block - the literal itself
  // (`cubic-bezier(.68,-.55,.27,1.55): the curve overshoots`). The literal is the stable key an acceptance can name, so a
  // deliberate exception is writable for those rules too instead of the finding being impossible to accept (A694).
  const keyOf = (detail) => {
    const quoted = (/"([^"]+)"/.exec(detail || '') || [])[1];
    const literal = quoted || ((/^([^:]+):/.exec(detail || '') || [])[1] || '').trim();
    // A curve is keyed by its canonical spelling, the same one the finding prints, so any way an author writes the same
    // curve closes it: `.68` and `0.68`, spaces or none, capitals or not (A695, C366). One implementation, imported from
    // the checker that prints it, so the two sides cannot drift.
    return /cubic-bezier/i.test(literal) ? canonicalCurve(literal) : literal;
  };
  // A selector list is split on its commas; a curve is not, because its commas are its arguments (A695).
  const keysOf = (detail) => {
    const key = keyOf(detail);
    return /cubic-bezier/i.test(key) ? [canonicalCurve(key)] : names(key);
  };
  const open = findings.filter((x) => {
    const parts = keysOf(x.detail);
    return !parts.length || !parts.every((p) => accepted.has(p));
  });
  return { findings, accepted: [...accepted], open };
};

/** The label floor: a label under 12px on a shipped page, unless SPEC.md accepts that selector. */
export const labelFloor = (dir) => floorFor(dir, 'tiny-text', 'tiny-text');
// The gradient floor: text filled by a gradient on a shipped page, unless SPEC.md accepts that selector.
export const gradientFloor = (dir) => floorFor(dir, 'gradient-text', 'gradient-text');
// The three taste floors: docs/quality-gate.md names a violet-to-blue gradient, linear easing on a state change and a bounce
// curve on card frames as banned, and slop-check reports each as a WARN, so the gate passed them and the doc and the gate
// disagreed (A694). Same mechanism as the label and gradient floors, so the acceptance is the same form in the same two
// places: `<rule> accepted: <key> - <reason>`. purple-blue-gradient waited one change longer than the other two, because its
// finding named the gradient rather than the selector, so no page could write an acceptance that closed it - a floor whose
// escape does not work is the A601 defect. It names the block now (A696), so it is promoted here.
export const purpleGradientFloor = (dir) => floorFor(dir, 'purple-blue-gradient', 'purple-blue-gradient');
export const linearEasingFloor = (dir) => floorFor(dir, 'linear-easing', 'linear-easing');
export const bounceEasingFloor = (dir) => floorFor(dir, 'bounce-easing', 'bounce-easing');
// The contrast floor: slop-check asks one threshold of every pair (4.5:1, or 3:1 for the FAIL under it), and the gate used
// to pass the warning above 3:1. Promoting it as-is made the floor size-blind, so a 40px heading at 3.44:1 failed while
// a11y-check passed it and WCAG calls it compliant - which punishes exactly the light display type this repo is built
// around and pushes people to write acceptance lines for work that is already correct (A682). The floor reads the
// selector's own font-size and asks what WCAG asks of it: 3:1 for large text (24px and up, or 18.66px and up when bold),
// 4.5:1 otherwise. A pair under 3:1 still fails at slop-check itself before this floor is reached, so no acceptance can
// waive a genuinely failing pair.
// The size reading has to read type the way this repo's own pages write it (A692), because a reading that misses the
// usual way of writing a size gives back the false positive it was built to remove: the `font` shorthand states the size
// and the weight in one declaration (`font:700 clamp(56px,6vw,96px)/.95 var(--f-d)`), a fluid size is stated as clamp(),
// min() or max(), and the weight the text actually gets is the one a declaration states. So the shorthand is read for
// both, a clamp() resolves to its middle value, which is what the design intends, and min()/max() resolve only when every
// argument resolves. When a clamp()'s middle value is a viewport length - which is how every clamp() in this repo is
// written - the stylesheet alone cannot resolve it, so the reading takes the lower end: the smallest size the design
// permits, and therefore the strictest threshold. A heading tag is read as bold only when no declaration states a weight,
// which is what a browser does too. What is still not read, stated rather than left to be found: a size set inside a media
// query is read as the declaration it is, with the last one in the file winning rather than the one the viewport picks, the
// sheets are read in the folder's own order rather than the order the document links them, so where two sheets set the same
// selector the reading can take the earlier one, a class the element gets from script is not followed, and a size stated
// only in viewport units is unreadable - all of those fall back to body text, the conservative direction.
const cssFiles = (dir) => {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...cssFiles(p));
    else if (/\.(css|html?)$/i.test(e.name)) out.push(p);
  }
  return out;
};
const cssText = (dir) => cssFiles(dir).map((f) => {
  const s = fs.readFileSync(f, 'utf8');
  if (!/\.html?$/i.test(f)) return s;
  return [...s.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
}).join('\n');

// The units a stylesheet read can pin down on its own. em, %, ch and the viewport units are relative to something the
// text does not carry, so a size stated in one of them is unreadable rather than guessed.
const PX_PER = { px: 1, pt: 4 / 3, pc: 16, rem: 16 };
const lengthPx = (v) => {
  const m = /^([+-]?[\d.]+)(px|pt|pc|rem)$/i.exec(String(v).trim());
  if (!m) return null;
  const unit = /** @type {'px'|'pt'|'pc'|'rem'} */ (m[2].toLowerCase());
  return parseFloat(m[1]) * PX_PER[unit];
};
// Split on a separator that is not inside brackets or a quoted string, so the comma in clamp() and the slash in a `font`
// shorthand are read where they belong and not as declaration or argument breaks.
const splitTop = (s, sep) => {
  const out = [];
  let depth = 0, quote = '', cur = '';
  for (const ch of String(s)) {
    if (quote) { cur += ch; if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    if (depth === 0 && (sep === ' ' ? /\s/.test(ch) : ch === sep)) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
};
const declValue = (v) => String(v).replace(/!important\s*$/i, '').trim();

/** The size a declaration states in px, or null when the stylesheet text alone cannot pin it down. */
export const sizePx = (value) => {
  const v = declValue(value);
  const direct = lengthPx(v);
  if (direct !== null) return direct;
  const f = /^(clamp|min|max)\(([\s\S]*)\)$/i.exec(v);
  if (!f) return null;
  const args = splitTop(f[2], ',').map((x) => x.trim()).filter(Boolean).map(lengthPx);
  const fn = f[1].toLowerCase();
  if (fn === 'clamp') {
    if (args.length === 3 && args[1] !== null) return args[1];   // the middle is what the design intends
    return args[0] ?? null;                                      // a viewport middle: the lower end, the strictest reading
  }
  if (args.some((x) => x === null)) return null;                 // min/max over a viewport argument cannot be pinned
  return fn === 'min' ? Math.min(...args) : Math.max(...args);
};

/** True when a weight value is bold, false when it is not, null when the value states no weight this reading knows. */
export const weightBold = (value) => {
  const v = declValue(value).toLowerCase();
  if (/^(bold|bolder)$/.test(v)) return true;
  if (/^(normal|lighter)$/.test(v)) return false;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n >= 700 : null;
};

// `font: 700 clamp(56px,6vw,96px)/.95 var(--f-d)` sets the size and the weight in one declaration, so both are read out
// of it: the first token that resolves as a length is the size, because the grammar puts the size after style, variant,
// weight and stretch, and a weight token before it is the weight. A shorthand that states no size (`font:inherit`) states
// nothing here; one that states a size this reading cannot resolve makes the size unreadable, which is the safe direction.
const fontShorthand = (value) => {
  const tokens = splitTop(splitTop(declValue(value), '/')[0], ' ').map((x) => x.trim()).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const px = sizePx(tokens[i]);
    if (px === null) continue;
    let bold = null;
    for (const w of tokens.slice(0, i)) { const b = weightBold(w); if (b !== null) bold = b; }
    return { stated: true, px, bold };
  }
  return { stated: false, px: null, bold: null };
};

/** The size and weight a selector declares, read the way the stylesheet applies it: the last declaration wins. */
export const sizeOf = (dir, selector) => {
  const css = cssText(dir).replace(/\/\*[\s\S]*?\*\//g, ' ');
  let px = null, weight = null;
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sels = m[1].split(',').map((x) => x.replace(/\s+/g, ' ').trim());
    if (!sels.includes(selector)) continue;
    for (const decl of splitTop(m[2], ';')) {
      const i = decl.indexOf(':');
      if (i < 0) continue;
      const prop = decl.slice(0, i).trim().toLowerCase();
      const value = decl.slice(i + 1);
      if (prop === 'font-size') px = sizePx(value);
      else if (prop === 'font') {
        const s = fontShorthand(value);
        if (s.stated) px = s.px;
        if (s.bold !== null) weight = s.bold;
      } else if (prop === 'font-weight') {
        const b = weightBold(value);
        if (b !== null) weight = b;
      }
    }
  }
  // A weight no declaration states falls back to what the element itself gets: a heading is bold by default, body text is
  // not. That is the only place a tag is read as bold now - a heading that states its weight is read from the declaration.
  const bold = weight === null ? /^(h[1-6])(\s|$|[.:#>[])/i.test(selector) : weight;
  return { px, bold };
};

/** True when a pair at this ratio meets the threshold WCAG sets for text of this size. */
export const meetsSizeThreshold = (ratio, size) => {
  const large = size && (size.px >= 24 || (size.bold && size.px >= 18.66));
  return ratio + 0.005 >= (large ? 3 : 4.5);
};

export const contrastFloor = (dir) => {
  const base = floorFor(dir, 'low-contrast', 'contrast');
  if (base.error) return base;
  const open = base.open.filter((x) => {
    const ratio = parseFloat((/([\d.]+):1/.exec(x.detail || '') || [])[1]);
    if (!Number.isFinite(ratio)) return true;   // a ratio this reading cannot parse is open, the conservative direction
    const sel = (/"([^"]+)"/.exec(x.detail || '') || [])[1];
    const size = sel ? sizeOf(dir, sel.replace(/\s+/g, ' ').trim()) : null;
    return !meetsSizeThreshold(ratio, size);
  });
  return { ...base, open, sizeAware: base.findings.length - open.length };
};

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const ruleArg = args.includes('--rule') ? args[args.indexOf('--rule') + 1] : 'tiny-text';
  const dir = args.find((x) => !x.startsWith('--') && x !== ruleArg);
  if (!dir || !fs.existsSync(dir)) { console.error('usage: node tools/label-floor.mjs <site-folder> [--rule tiny-text|gradient-text]'); process.exit(2); }
  const out = floorFor(dir, ruleArg, ruleArg);
  if (out.error) { console.error(`${ruleArg}-floor: ERROR ` + out.error); process.exit(2); }
  for (const o of out.open) console.error(`over the floor, not accepted: ${o.detail}`);
  for (const a of out.accepted) console.log('accepted: ' + a);
  console.log(out.open.length ? `${ruleArg}-floor: FAIL (${out.open.length} open)` : `${ruleArg}-floor: PASS (${out.findings.length} finding(s), all accepted)`);
  process.exit(out.open.length ? 1 : 0);
}
