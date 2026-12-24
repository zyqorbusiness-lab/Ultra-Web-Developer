// The 38 rules of slop-check. Each rule: id, default severity, a one-line threshold (printed by --rules), check(ctx) -> [{detail, sev?}].
// ctx: css (comments stripped), blocks [{sel, body}], html, visible (page text without tags), files.
// Absolute units convert exactly, in either case (CSS units are case-insensitive, so 10PX is 10px): 1pt = 96/72 px,
// 1pc = 16px, 1in = 96px, 1cm = 96/2.54 px, 1mm = 1cm/10, 1q = 1mm/4. rem uses the caller's base. em, percentages
// and the keyword sizes are relative to the parent, so they return null and the rules skip them.
const ABS_PX = { px: 1, pt: 96 / 72, pc: 16, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, q: 96 / 101.6 };
const px = (v, base = 16) => {
  // A trailing !important is not part of the value, and calc() around a single length is resolvable, so both are
  // unwrapped before the unit match. calc(8px + 2px), clamp(), min(), max() and var() stay unresolved (null).
  let s = String(v ?? "").trim().replace(/\s*!\s*important$/i, "").trim();
  const calc = s.match(/^calc\(\s*([^()]+?)\s*\)$/i);
  if (calc) s = calc[1].trim();
  const m = s.match(/^(-?[\d.]+)(px|pt|pc|in|cm|mm|q|rem)$/i);
  if (!m) return null;
  const u = m[2].toLowerCase();
  return parseFloat(m[1]) * (u === "rem" ? base : ABS_PX[u]);
};
// A size can be a bound rather than a literal, and the question the floor asks is whether it can render under 12px.
// clamp(a, b, c) never renders below its first argument, so that argument is judged. min(a, b) renders at its smallest
// argument, so the smallest argument is the size to judge: a vw argument resolves against the 320px narrowest viewport
// the SVG branch already uses, and an argument that cannot be resolved at all (a percentage, an em, a var()) counts as
// 0, because the result cannot exceed it and a small parent takes the label under the floor. max(a, b) never renders
// below any of its arguments, so its largest resolvable argument is a real floor and an unresolved argument cannot
// lower it. calc() of two literal terms is arithmetic.
const calcPx = (expr, base) => {
  const t = expr.match(/^(-?[\d.]+(?:px|pt|pc|in|cm|mm|q|rem))\s*([+*/-])\s*(-?[\d.]+(?:px|pt|pc|in|cm|mm|q|rem)|-?[\d.]+)$/i);
  if (!t) return null;
  const a = px(t[1], base), b = /^[\d.]+$/.test(t[3]) ? parseFloat(t[3]) : px(t[3], base);
  if (a === null || b === null) return null;
  return t[2] === '+' ? a + b : t[2] === '-' ? a - b : t[2] === '*' ? a * b : b === 0 ? null : a / b;
};
// A vw argument resolves against the same narrowest viewport the SVG branch uses for a percentage width, so the
// estimate errs low: a bound that is only under the floor on the narrowest phone the repo supports is still caught.
// A comma inside a nested function is not an argument separator: min(14px, var(--fs, 14px)) has two arguments, not three.
const splitArgs = (str) => { const out = []; let d = 0, cur = ''; for (const ch of String(str)) { if (ch === '(') d++; else if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } out.push(cur.trim()); return out; };
const vwPx = (v) => { const m = String(v ?? '').trim().match(/^(-?[\d.]+)vw$/i); return m ? parseFloat(m[1]) * (NARROWEST / 100) : null; };
const lowerBoundPx = (v, base = 16) => {
  const s = String(v ?? '').trim().replace(/\s*!\s*important$/i, '').trim();
  const fn = s.match(/^(clamp|min|max)\(([\s\S]*)\)$/i);
  if (fn) {
    const name = fn[1].toLowerCase(), args = splitArgs(fn[2]);
    if (name === 'clamp') return lowerBoundPx(args[0], base);
    const vals = args.map((x) => { const r = lowerBoundPx(x, base); return r === null ? vwPx(x) : r; });
    // min() renders at its smallest argument, so an argument the rule cannot resolve can take the result to 0.
    if (name === 'min') return vals.some((x) => x === null) ? 0 : Math.min(...vals);
    // max() renders at or above every argument, so the largest resolvable argument is a floor that holds.
    const known = vals.filter((x) => x !== null);
    return known.length ? Math.max(...known) : null;
  }
  // var(--x, 14px) is read at its fallback: that is the value a browser uses when the custom property is undefined, so
  // the fallback is a size the page can render. A var() with no fallback stays unresolvable.
  const vf = s.match(/^var\(\s*--[\w-]+\s*,\s*([\s\S]+)\)$/i);
  if (vf) return lowerBoundPx(vf[1], base);
  const calc = s.match(/^calc\(\s*([\s\S]+?)\s*\)$/i);
  if (calc) return calcPx(calc[1], base) ?? px(calc[1].trim(), base);
  return px(s, base);
};
// The arguments of a min(), each resolved the way lowerBoundPx resolves them, with null for one that cannot be resolved.
const minArgs = (v, base = 16) => {
  const s = String(v ?? '').trim().replace(/\s*!\s*important$/i, '').trim();
  const fn = s.match(/^min\(([\s\S]*)\)$/i);
  if (!fn) return null;
  return splitArgs(fn[1]).map((x) => { const r = lowerBoundPx(x, base); return r === null ? vwPx(x) : r; });
};
const minUnresolved = (v, base = 16) => { const a = minArgs(v, base); return !!a && a.some((x) => x === null); };
// An unresolved argument alone is a warning, not a failure. min(1.5em,30px) on a 16px parent renders 24px, and a rule
// that fails it teaches people to route around the rule, which costs more than the case it catches. A resolvable
// argument under the floor is a real defect and still fails. em is not resolved against its ancestors here, because
// that needs the cascade; the warning says the argument could not be resolved rather than claiming a 0px size.
const minOnlyUnresolved = (v, base = 16) => { const a = minArgs(v, base); return !!a && a.some((x) => x === null) && a.every((x) => x === null || x >= LABEL_FLOOR); };
const sizeNote = (raw, v) => (minUnresolved(raw) ? 'min() with an argument that cannot be resolved, so it can render at any size' : `${Math.round(v * 10) / 10}px`);
// The last declaration in a block wins, as it does in CSS. Reading the first one let `font-size:8px;font:inherit` fail
// a page that renders at 16px, and hid a later override.
const lastDecl = (body, prop) => { const re = new RegExp("(?:^|[;\\s])" + prop + "\\s*:\\s*([^;]+)", "gi"); let out = null; for (const m of body.matchAll(re)) out = { value: m[1].trim(), index: m.index }; return out; };
const decl = (body, prop) => { const d = lastDecl(body, prop); return d ? d.value : null; };
// The last block that declares a property is the one a browser renders for that selector (A218 for font-size, A220 for
// the rest). A block that declares nothing for the property does not reset it, and a later declaration inside an at-rule
// only applies at that condition, so it is returned alongside the earlier one. The block reader drops the at-rule from
// the selector, so an `@` in the text between two blocks marks the later one conditional: a reading, not a parse, and
// the conservative direction - it can still report a value a conditional block raises, and it never passes a value a
// browser renders at every width.
const effective = (blocks, css, prop) => {
  const declares = typeof prop === 'function' ? prop : (body) => decl(body, prop) !== null;
  const last = new Map(), extra = [];
  for (const b of blocks) {
    if (!declares(b.body)) continue;
    const prev = last.get(b.sel);
    if (prev !== undefined && /@/.test(css.slice(prev.end, b.index))) extra.push(b); else last.set(b.sel, b);
  }
  const seen = new Set(), out = [];
  for (const b of [...last.values(), ...extra]) { const k = b.sel + '\u0000' + b.body; if (seen.has(k)) continue; seen.add(k); out.push(b); }
  return out;
};
// Glass is tint plus rim plus blur. This reads the two halves a stylesheet can show: a background with any alpha
// above zero is a tint, a border or an inset highlight is a rim. Returns '' when both are there.
// Glass is tint plus rim plus blur. Both halves are read the way CSS resolves them - the last declaration for a
// selector wins - because reading the first `background` or the first `border` in a block gets the answer backwards on
// the ordinary reset-then-override pattern (C328): a tint declared after `background:transparent` is a tint, and a
// `border:0` after a border is no rim at all.
const GLASS_PROPS = ['background', 'background-color', 'border', 'border-top', 'border-right', 'border-bottom', 'border-left', 'box-shadow'];
const lastGlassDecls = (blocks, css) => {
  const bySel = new Map();
  const prevEnd = new Map();
  for (const b of blocks) {
    // A block separated from the previous one for the same selector by an at-rule is conditional - the same reading
    // effective() uses. A @supports fallback must not answer for the unconditional surface: the page it describes is
    // the one without the filter, and judging that instead of the real surface is how the rule went silent on exactly
    // the pattern the kit mandates (C330).
    const conditional = prevEnd.has(b.sel) && /@/.test(css.slice(prevEnd.get(b.sel), b.index));
    prevEnd.set(b.sel, b.end);
    if (!bySel.has(b.sel)) bySel.set(b.sel, {});
    const rec = bySel.get(b.sel);
    for (const prop of GLASS_PROPS) {
      const v = decl(b.body, prop);
      if (v === null || v === undefined) continue;
      const prev = rec[prop];
      // an unconditional declaration always wins; between two of the same kind the last one wins
      if (!prev || !conditional) rec[prop] = { value: String(v).trim(), index: b.index, conditional };
    }
  }
  return bySel;
};
const laterOf = (...ds) => ds.filter(Boolean).sort((a, b) => a.index - b.index).pop() || null;
const visibleBorder = (v) => !!v && !/^(?:0|none|initial|unset|inherit)\b/i.test(v) && /\b(?:solid|dashed|dotted|double|groove|ridge|inset|outset)\b/i.test(v);
const glassDefect = (rec = {}) => {
  const bg = laterOf(rec.background, rec['background-color']);
  const v = bg ? bg.value : '';
  const tinted = !!v && !/^(?:transparent|none|inherit|unset|initial)$/i.test(v) && !/^rgba?\([^)]*,\s*0*(?:\.0+)?\s*\)$/i.test(v);
  const rimBorder = ['top', 'right', 'bottom', 'left'].some((side) => { const d = laterOf(rec.border, rec[`border-${side}`]); return d && visibleBorder(d.value); });
  const rimShadow = !!(rec['box-shadow'] && /\binset\b/i.test(rec['box-shadow'].value));
  const rim = rimBorder || rimShadow;
  if (tinted && rim) return '';
  if (!tinted && !rim) return 'blur with neither tint nor rim';
  return tinted ? 'blur with no rim' : 'blur with no tint';
};
// A colour is read in every spelling that names the same RGB triple: hex with 3, 4, 6 or 8 digits (4 and 8 carry an alpha
// byte), rgb()/rgba() and hsl()/hsla(), comma or space separated, with percentages and a slash alpha. A translucent colour
// returns null, because contrast against it depends on what shows through, which is the same skip rgba() always had.
// An rgb() channel is a number or a percentage - CSS Color 4 allows both and design tools emit both - so `60%` is read as
// 153. The pattern used to take digits only, which skipped a pair written that way instead of measuring it (A216).
const ch = (t) => { const v = parseFloat(String(t)); return Number.isNaN(v) ? null : Math.max(0, Math.min(255, Math.round(String(t).endsWith('%') ? (v * 255) / 100 : v))); };
const hue2rgb = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
const hslRgb = (body) => {
  const parts = String(body).replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const a = parts[3];
  if (a !== undefined && (String(a).endsWith('%') ? parseFloat(a) < 100 : parseFloat(a) < 1)) return null;
  const h = parseFloat(parts[0]) / 360, sat = parseFloat(parts[1]) / 100, l = parseFloat(parts[2]) / 100;
  if ([h, sat, l].some((x) => Number.isNaN(x))) return null;
  const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat, p = 2 * l - q;
  return [hue2rgb(p, q, h + 1 / 3), hue2rgb(p, q, h), hue2rgb(p, q, h - 1 / 3)].map((x) => Math.max(0, Math.min(255, Math.round(x * 255))));
};
const hex = (s) => { const str = String(s); const m = str.match(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})\b/i); if (m) { const h = m[1]; if (h.length === 4 || h.length === 8) { if (parseInt(h.length === 4 ? h[3] + h[3] : h.slice(6), 16) < 255) return null; } if (h.length === 3 || h.length === 4) { const b = h.slice(0, 3); return [0, 1, 2].map((i) => parseInt(b[i] + b[i], 16)); } return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); } const hsl = str.match(/hsla?\(([^)]*)\)/i); if (hsl) return hslRgb(hsl[1]); const r = str.match(/rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)/i); return r ? [ch(r[1]), ch(r[2]), ch(r[3])] : null; };
const solid = (s) => { s = String(s ?? ''); if (/var\(|color-mix\(|gradient\(|url\(/i.test(s)) return null; const r = s.match(/rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/i); if (r) { const a = r[4]; if (a !== undefined && (String(a).endsWith('%') ? parseFloat(a) < 100 : parseFloat(a) < 1)) return null; return [ch(r[1]), ch(r[2]), ch(r[3])]; } return hex(s); };
/** @type {(c: number[]) => number} */
const hue = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return -1; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h; };
/** @type {(c: number[]) => number} */
const sat = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx ? (mx - mn) / mx : 0; };
const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// A selector can be declared more than once, in one block or across several style blocks, and the last declaration wins
// in the browser. Reading the first block's pair flagged a page whose colour is overridden later: `.body{color:#ccc;
// background:#fff}` followed by `.body{color:#222}` renders at 222 on white and was reported at 1.61:1.
const lastPairBySel = (blocks) => {
  const by = new Map();
  for (const b of blocks) {
    const e = by.get(b.sel) || {};
    const c = decl(b.body, 'color'), g = decl(b.body, 'background(?:-color)?');
    if (c) e.color = c;
    if (g) e.bg = g;
    by.set(b.sel, e);
  }
  return by;
};
const READING = /(^|[\s,>+~])(p|li|article|blockquote|\.lead|\.copy|\.text|\.body)(?![\w-])/i;
const isLabel = (body) => { const fs = decl(body, 'font-size'), f = px(fs), em = String(fs || '').trim().match(/^([\d.]+)em$/), ls = decl(body, 'letter-spacing'); return (f !== null && f <= 14) || (em && parseFloat(em[1]) <= 0.9) || (ls && parseFloat(ls) >= 0.04 && /em$/.test(ls.trim())); };
// The exclusion is a value test, not a prefix test: `0`, `0px` and `0 0 0 0` are a radius of zero and are dropped, but
// `0.5rem` is a radius and used to be dropped too, because a `^0\b` prefix test matches between the 0 and the dot. The
// pill and circle exclusion reads whole components for the same reason, so `0.999rem` is not mistaken for `999px`.
const zeroOrPill = (x) => {
  const parts = x.split('/').flatMap((p) => p.trim().split(/\s+/)).filter(Boolean);
  if (!parts.length) return false;
  if (parts.some((t) => /^50%$/.test(t) || /^9{3,}(?:\.\d+)?px$/.test(t))) return true;
  return parts.every((t) => /^0(?:[a-z%]*)$/i.test(t));
};
// A radius is read as the four corners it paints, so the one-value and four-value spellings of the same radius are
// one value. A two-value form sets top-left/bottom-right and top-right/bottom-left; a three-value form sets the
// bottom-left from the top-right. An elliptical `h / v` radius expands both lists the same way, so `12px / 8px` and
// `12px 12px 12px 12px / 8px 8px 8px 8px` are one value. Anything longer than four values is left as written.
const corners = (v) => {
  const s = v.trim().toLowerCase().replace(/\s+/g, ' ');
  const four = (part) => {
    const p = part.split(' ').filter(Boolean);
    if (!p.length || p.length > 4) return part;
    return (p.length === 1 ? [p[0], p[0], p[0], p[0]]
      : p.length === 2 ? [p[0], p[1], p[0], p[1]]
      : p.length === 3 ? [p[0], p[1], p[2], p[1]] : p).join(' ');
  };
  const [hz, vz = hz] = s.split('/').map((x) => x.trim());
  return `${four(hz)}/${four(vz)}`;
};
// A shadow is counted by its value, not by how it was typed: spacing, a zero unit, a leading or trailing zero, and
// the colour notation itself (`#00000033`, `rgba(0,0,0,.2)`, `rgb(0 0 0 / 20%)`, `black`) all describe the same
// shadow, and a raw-string comparison told them apart.
const COLOUR_NAME = { black: '#000000', white: '#ffffff', red: '#ff0000', lime: '#00ff00', blue: '#0000ff', yellow: '#ffff00', aqua: '#00ffff', cyan: '#00ffff', fuchsia: '#ff00ff', magenta: '#ff00ff', silver: '#c0c0c0', gray: '#808080', grey: '#808080', maroon: '#800000', olive: '#808000', green: '#008000', purple: '#800080', teal: '#008080', navy: '#000080', orange: '#ffa500' };
const round3 = (n) => String(Math.round(n * 1000) / 1000);
const colourKey = (token) => {
  let s = token.trim().toLowerCase();
  if (COLOUR_NAME[s]) s = COLOUR_NAME[s];
  const hx = s.match(/^#([0-9a-f]{3,8})$/);
  if (hx) {
    let h = hx[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (h.length === 6) h += 'ff';
    if (h.length !== 8) return null;
    const n = [0, 2, 4, 6].map((i) => parseInt(h.slice(i, i + 2), 16));
    return `rgba(${n[0]},${n[1]},${n[2]},${round3(n[3] / 255)})`;
  }
  const fn = s.match(/^rgba?\(([^)]*)\)$/);
  if (!fn) return null;
  const parts = fn[1].replace(/[,/]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (parts.length < 3 || parts.length > 4) return null;
  if ([...parts.slice(0, 3), parts[3] ?? '1'].some((v) => Number.isNaN(parseFloat(v)))) return null;
  const ch = (v) => (v.endsWith('%') ? Math.round(parseFloat(v) * 2.55) : Math.round(parseFloat(v)));
  const al = (v) => (v === undefined ? 1 : v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v));
  return `rgba(${ch(parts[0])},${ch(parts[1])},${ch(parts[2])},${round3(al(parts[3]))})`;
};
const sameShadow = (x) => x.toLowerCase().replace(/\s+/g, ' ').replace(/\s*([(),/])\s*/g, '$1')
  .replace(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\b[a-z]+\b/g, (t) => colourKey(t) ?? t)
  .replace(/(^|[\s,])0[a-z%]+/g, '$10')
  .replace(/(^|[\s,(])\.(\d)/g, '$10.$2')
  .replace(/(\.\d*?)0+(?=[^\d]|$)/g, '$1')
  .replace(/\.(?=[^\d]|$)/g, '')
  .trim();
// The same three identical columns get written two ways in real CSS: repeat(3, 1fr) and a plain list of three equal
// tracks. They render the same row, so both count, in whatever unit the tracks are written. The token is read as a
// number with a unit rather than as a list of known units, so em, ch, vw and the rest are the same case as px.
// A mixed row (1fr 2fr 1fr) and a two-track row are not this tell, and neither is `auto auto auto`, because auto
// tracks size to their content and are not equal columns.
const TRACK = /^(?:[+-]?[\d.]+(?:[a-z]+|%)|minmax\([^)]*\))$/i;
const threeEqualTracks = (body) => {
  const m = body.match(/grid-template-columns\s*:\s*([^;}]+)/i);
  if (!m) return false;
  const v = m[1].trim().toLowerCase();
  // repeat(3, X) is three identical tracks by construction, whatever X resolves to, so a custom property needs no
  // resolving here. repeat(3, auto) is the one exception: auto tracks size to their content.
  const rep = v.match(/^repeat\(\s*3\s*,\s*(.+)\)$/);
  if (rep) return rep[1].trim() !== 'auto';
  const tracks = v.replace(/\([^)]*\)/g, (x) => x.replace(/\s+/g, '')).split(/\s+/).filter(Boolean);
  return tracks.length === 3 && tracks.every((t) => TRACK.test(t)) && tracks[0] === tracks[1] && tracks[1] === tracks[2];
};
// The `font` shorthand carries the size too: `font:600 11px/1 Inter` and `font:italic 8pt serif` are normal CSS and put a
// sub-floor label past a rule that only reads a font-size declaration. The size is the first length or keyword size after
// any style, variant, weight or stretch, and the line-height follows a slash, so the part before the slash is enough.
// A font size can come from `font-size` or from the `font` shorthand, and whichever is written last wins.
const fontSizeOf = (body) => {
  const fs = lastDecl(body, "font-size"), f = lastDecl(body, "font");
  if (f && (!fs || f.index > fs.index)) return fontShorthandSize(f.value);
  return fs ? fs.value : null;
};
const SIZE_WORD = /^(?:xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large|smaller|larger)$/i;
const SIZE_TOKEN = /^[+-]?[\d.]+(?:px|pt|pc|in|cm|mm|q|rem|em|%)$/i;
const fontShorthandSize = (v) => {
  if (!v) return null;
  const head = String(v).split('/')[0].trim();
  for (const t of head.split(/\s+/)) if (SIZE_TOKEN.test(t) || SIZE_WORD.test(t)) return t;
  // A size written as a function is a size: `font:700 clamp(56px,6vw,96px)/.95 Inter` sets a monumental headline, and
  // reading only literal lengths left the rule blind to exactly the shape the showcases use.
  return head.split(/\s+/).find((t) => /^(?:clamp|min|max|calc|var)\(/i.test(t)) || null;
};
const all = (css, re) => [...css.matchAll(re)];
const gradients = (css) => all(css, /(?:linear|radial|conic)-gradient\(([^;]*)/gi).map((m) => m[1]);
const FAMILIES = (css) => all(css, /font-family\s*:\s*([^;}]+)/gi).map((m) => m[1].split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase());
// Classes set on SVG <text>/<tspan>: their font-size is in user units, which scale with the viewBox, so the rendered size is not the declared number.
const SVG_TEXT = (html) => new Set([...String(html ?? '').matchAll(/<(?:text|tspan)\b[^>]*\bclass\s*=\s*["']([^"']+)["']/gi)].flatMap((m) => m[1].split(/\s+/).filter(Boolean)));
// An <svg> whose text carries classes, with the viewBox width and any width the markup or CSS gives it. A viewBox makes user units scale:
// 9.5 units in a 340-wide box drawn 355px wide renders at 9.92px, not 9.5px. The rendered width is exact when the markup or a CSS rule
// states it in px, and otherwise assumed to be the 320px narrowest viewport for a percentage width (the smallest phone the repo supports,
// so the estimate errs low and never invents a warning a wider screen would not deserve). No width declared: the scale is unknown, skip.
const SVG_ELS = (html) => {
  const h = String(html ?? '');
  return [...h.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi)].map((m) => {
    const vb = (m[1].match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)/i) || [])[1];
    const w = (m[1].match(/\swidth\s*=\s*["']([\d.]+)(?:px)?["']/i) || [])[1];
    const cls = [...m[2].matchAll(/<(?:text|tspan)\b[^>]*\bclass\s*=\s*["']([^"']+)["']/gi)].flatMap((x) => x[1].split(/\s+/).filter(Boolean));
    const own = ((m[1].match(/\bclass\s*=\s*["']([^"']+)["']/i) || [])[1] || '').split(/\s+/).filter(Boolean);
    const id = (m[1].match(/\bid\s*=\s*["']([^"']+)["']/i) || [])[1] || '';
    const parent = [...h.slice(0, m.index).matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)].pop() || [null, '', ''];
    const pcls = ((parent[2].match(/\bclass\s*=\s*["']([^"']+)["']/i) || [])[1] || '').split(/\s+/).filter(Boolean);
    return { vbw: vb ? parseFloat(vb) : null, w: w ? parseFloat(w) : null, cls, own, id, ptag: parent[1].toLowerCase(), pcls };
  });
};
const NARROWEST = 320; // the smallest supported viewport, used only to scale a percentage-width svg
// The width this svg is drawn at, from the last CSS rule that names it: a bare `svg`, or a compound naming the svg's own class or id,
// or the class or tag of the element it sits in. A rule for a different svg on the page is not this svg's width (a 26px logo mark must
// not scale a 340-wide figure), so an unmatched rule leaves the width unknown and the class unmeasured.
const svgWidth = (blocks, el) => {
  const names = (p) => p.split(/(?=[.#])/).filter(Boolean);
  const fits = (p) => names(p).every((t) => t[0] === '.' ? (el.own.includes(t.slice(1)) || el.pcls.includes(t.slice(1))) : t[0] === '#' ? el.id === t.slice(1) : t.toLowerCase() === el.ptag || t.toLowerCase() === 'svg');
  let out = null;
  for (const b of blocks) {
    const ok = b.sel.split(',').some((p) => { const segs = p.trim().split(/[\s>+~]+/).filter(Boolean); const last = segs.pop() || ''; if (!/^svg([.#][\w-]+)*$/.test(last)) return false; return fits(last) && segs.every((x, i) => i === segs.length - 1 ? fits(x) : true); });
    if (!ok) continue;
    const v = (decl(b.body, 'width') || '').trim(), m = v.match(/^([\d.]+)(px|%)$/);
    if (m) out = m[2] === 'px' ? parseFloat(m[1]) : NARROWEST;
  }
  return out;
};
const GENERIC = new Set(['inter', 'roboto', 'open sans', 'arial', 'helvetica', 'helvetica neue', 'system-ui', '-apple-system', 'segoe ui', 'sans-serif', 'poppins', 'lato', 'montserrat']);

// The label floor: one number, owned by skills/responsive-phone-pc-parity/SKILL.md and pinned to it by
// tests/parity-check.test.mjs. The rule text and both comparisons read this constant, so the message cannot drift
// from the number the check uses.
// One way to write a cubic-bezier, so a curve has one name. The same curve can be written `cubic-bezier(.68,-.55,.27,1.55)`,
// `cubic-bezier(0.68, -0.55, 0.27, 1.55)` or in capitals, and a finding that printed the spelling it happened to read gave an
// acceptance nothing stable to name - the A601 defect one layer down (A695, C366). The four numbers are parsed and re-emitted
// with no spaces, no leading zeros, no trailing zeros and lowercase, and the finding prints this form so what an author
// copies out of the gate output is already the string that closes it. tools/label-floor.mjs imports this, so the finding and
// the acceptance canonicalise with one implementation rather than two that agree today.
export const canonicalCurve = (v) => {
  const m = /cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/i.exec(String(v ?? ""));
  if (!m) return String(v ?? "").trim();
  return `cubic-bezier(${m.slice(1, 5).map((n) => String(Number(n))).join(",")})`;
};

export const LABEL_FLOOR = 12;

// The documented exception, in one place: `/* slop-check: allow <rule-id> - <reason> */` silences a rule for the page it is
// written on. The reason is required (a bare allow is ignored). slop-check refuses an allow that names a FAIL rule, because
// the escape hatch is for a WARN a brand has decided to live with, never for a rule the gate blocks on (C376).
export const ALLOW_COMMENT = /\/\*\s*slop-check:\s*allow\s+([\w-]+)\s+-\s+(\S[^*]*)\*\//g;

// A class names a control only at a token boundary: `btn`, `btn-primary`, `ctaButton` and `tabs` are controls;
// `table`, `portable`, `stable`, `notable`, `spectacular`, `switchboard` and `tabpanel` are not, and a bare substring
// test failed every one of them (C375).
const CONTROL_WORD = /^(?:btn|button|cta|toggle|tab|switch)(?:s|es)?$/i;
const CONTROL_CAMEL = /^(?:btn|button|cta|toggle|tab|switch)[A-Z]|[a-z](?:Btn|Button|Cta|Toggle|Tab|Switch)/;
const isControlClass = (cls) => cls.split(/\s+/).filter(Boolean)
  .some((tok) => tok.split(/[-_]+/).some((seg) => CONTROL_WORD.test(seg) || CONTROL_CAMEL.test(seg)));

// The one path dead-control does not read: vendored third-party demo pages this repo does not edit (R-56). It is a
// path, not a shape, so the same dead link on a page this repo ships still fails.
const DEAD_CONTROL_EXCLUDED = /(?:^|\/)skills\/taste-skill\/assets\//;

// The subject of a selector is its last compound: the element the declaration lands on. Everything before it is a
// condition on the ancestors, and a condition on the ancestors does not change where the declaration applies - `body
// canvas` and `body>canvas` both land on the canvas, which is a surface, while `body` lands on the page itself. Judging
// the first compound instead made `body>canvas` pass and `body canvas` fail, which is the same declaration twice.
// The compound is read with its decorations stripped - pseudo-classes with their argument lists, classes, attributes and
// ids - which leaves the base element, or nothing when the compound is scoped by a class, id or attribute alone.
const topSplit = (s, isSep) => {
  const out = [];
  let depth = 0, quote = null, cur = '';
  for (const ch of String(s)) {
    if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    if (depth === 0 && isSep(ch)) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
};
// The last compound of one selector member: the element a declaration lands on. A rule that reads a declaration the
// same way touch-action-none reads its lock, and the type rule below reads its display line, shares this one split.
const lastCompound = (member) => topSplit(member, (ch) => /[\s>+~]/.test(ch)).pop() || '';
// A class names a display line when one of its words is display, hero, headline or title: hero-title, heroTitle,
// hero-heading, display-lg, headline-xl and title-2 all count, and the word boundary is the one the control test uses -
// hyphens, underscores and a capital after a lowercase letter - so a class like .titleship does not (C377).
const DISPLAY_WORD = /^(?:display|hero|headline|title|h[1-6])$/i;
const isDisplayLine = (sel) => topSplit(sel, (ch) => ch === ',').some((member) => {
  const c = lastCompound(member);
  const base = (c.match(/^([a-z][\w-]*|\*)/i) || [])[1] || '';
  // A display class is a display line on any element, h3 included; h1 and h2 are display lines on their own.
  if (/^h[12]$/i.test(base)) return true;
  return (c.match(/\.[\w-]+/g) || []).some((tok) => tok.slice(1).split(/[-_]+/)
    .some((seg) => DISPLAY_WORD.test(seg) || seg.split(/(?=[A-Z])/).some((w) => DISPLAY_WORD.test(w))));
});
const subjectLocks = (sel) => topSplit(sel, (ch) => ch === ',').some((member) => {
  const compound = lastCompound(member);
  // A pseudo-element is a generated box, not a panning surface: `*::before` and `body::after` say nothing about where a
  // finger goes, so they are left alone rather than read as the page.
  if (/::/.test(compound) || /:(?:before|after|first-line|first-letter)\b/i.test(compound)) return false;
  const m = compound.match(/^([a-z][\w-]*|\*)/i);
  const base = m ? m[1].toLowerCase() : '';
  const rest = m ? compound.slice(m[0].length) : compound;
  if (base === 'html' || base === 'body' || base === '*') return true;
  // `:root` is the html element, and the modern spelling of it.
  if (!base && /:root\b/i.test(rest)) return true;
  // `:where(html, body)` has the same subjects as the list it wraps, so its argument is read as one.
  if (!base && !/[.#\[]/.test(rest)) {
    for (const fn of rest.matchAll(/:(?:is|where|matches)\(([^()]*)\)/gi)) if (subjectLocks(fn[1])) return true;
  }
  return false;
});
// letter-spacing in em, the unit the kit states its display rule in: px divides by the size the block declares and rem
// by the root size, a bare 0 or `normal` is zero tracking, and anything the rule cannot resolve (var(), calc(), a
// percentage) returns null so the rule skips it rather than guessing at the rendered value.
const trackingEm = (v, size) => {
  const s = String(v ?? '').trim().replace(/\s*!\s*important$/i, '').trim().toLowerCase();
  if (s === 'normal' || s === '0') return 0;
  const m = s.match(/^(-?[\d.]+)(em|rem|px)$/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  if (m[2] === 'em') return n;
  return m[2] === 'rem' ? (n * 16) / size : n / size;
};
export const RULES = [
  { id: 'bounce-easing', sev: 'WARN', threshold: 'cubic-bezier y outside -0.2..1.2, or a declaration whose animation or transition is named bounce, elastic, wobble, jello or rubber; the finding prints the curve in one canonical spelling so an acceptance can name it (A695)',
    check: ({ css, blocks }) => { const o = []; const used = new Set([...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]));
      // a curve declared in a custom property nothing references is a token in a drawer, not motion on the page
      const owner = (i) => { const seg = css.slice(Math.max(css.lastIndexOf('{', i), css.lastIndexOf(';', i)), i); const m = seg.match(/(--[\w-]+)\s*:/); return m ? m[1] : null; };
      for (const m of css.matchAll(/cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/g)) { const name = owner(m.index); if (name && !used.has(name)) continue; const a = +m[2], b = +m[4]; if (a > 1.2 || a < -0.2 || b > 1.2 || b < -0.2) o.push({ detail: `${canonicalCurve(m[0])}: the curve overshoots; bouncy motion on ordinary UI reads as a template` }); }
      // A bounce-family name is read from the declaration that sets it, and the finding names the selector and the name. The
      // detail used to be one sentence about the whole stylesheet with no selector and no colon in it, so keyOf() found no key
      // and no acceptance could close it: a page that means to wobble could not ship (A695, C367).
      for (const b of blocks || []) for (const d of String(b.body || '').matchAll(/(?:^|;)\s*(animation(?:-name)?|transition)\s*:\s*([^;}]+)/gi)) { const word = /\b(bounce|elastic|wobble|jello|rubber)\b/i.exec(d[2]); if (word) o.push({ detail: `"${b.sel}": ${d[1].toLowerCase()} names "${word[1].toLowerCase()}"; bouncy motion on ordinary UI reads as a template` }); }
      return o; } },
  { id: 'all-caps-body', sev: 'FAIL', threshold: 'uppercase on p, li, article, blockquote, .lead, .copy, .text, .body unless font-size <= 14px or letter-spacing >= .04em',
    check: ({ blocks, css }) => effective(blocks, css, 'text-transform').filter((b) => /text-transform\s*:\s*uppercase/i.test(b.body) && !isLabel(b.body) && /(^|[\s,>+~])(p|li|article|blockquote|body|\.lead|\.body|\.copy|\.text)(?![\w-])/i.test(b.sel)).map((b) => ({ detail: `"${b.sel}": uppercase on reading text (capitals only for short labels)` })) },
  { id: 'blinking', sev: 'FAIL', threshold: '<blink>, or a *blink* keyframes that really flashes (steps or an opacity drop to 0) at 1s or faster; a slow pulse named blink is not blinking; caret/cursor animations are exempt; WARN for an infinite step animation that is not a caret',
    check: ({ html, css, blocks }) => { const o = []; if (/<blink\b/i.test(html)) o.push({ detail: 'a <blink> element' }); for (const m of css.matchAll(/@keyframes\s+([\w-]*blink[\w-]*)/gi)) { const name = m[1]; let depth = 0, end = -1; const start = css.indexOf('{', m.index); for (let k = start; k >= 0 && k < css.length; k++) { if (css[k] === '{') depth++; else if (css[k] === '}' && --depth === 0) { end = k; break; } } const body = end > start ? css.slice(start + 1, end) : ''; const flips = /opacity\s*:\s*0(?:\.0+)?(?![\d.])/.test(body); let dur = null, stepped = /steps\s*\(|step-(?:start|end)/.test(body), caret = /caret|cursor|typing/i.test(name); for (const b of blocks) { const a = decl(b.body, 'animation'), an = decl(b.body, 'animation-name'), ad = decl(b.body, 'animation-duration'); if (a && new RegExp('\\b' + name + '\\b').test(a)) { const t = a.match(/([\d.]+)\s*(m?s)\b/); if (t) dur = parseFloat(t[1]) * (t[2] === 'ms' ? 0.001 : 1); if (/steps\s*\(|step-(?:start|end)/.test(a)) stepped = true; if (/caret|cursor|typing/i.test(b.sel)) caret = true; } if (an && ad && new RegExp('\\b' + name + '\\b').test(an)) { const t = ad.match(/([\d.]+)\s*(m?s)\b/); if (t) dur = parseFloat(t[1]) * (t[2] === 'ms' ? 0.001 : 1); } } if (dur !== null && dur <= 1 && (flips || stepped) && !caret) o.push({ detail: `@keyframes ${name}: hard on/off flashing every ${dur}s (1s or faster)` }); } for (const b of blocks) { const a = decl(b.body, 'animation'); if (a && /\bstep-(end|start)\b|steps\(\s*1/i.test(a) && /\binfinite\b/i.test(a) && !/caret|cursor|typing/i.test(b.sel + a)) o.push({ sev: 'WARN', detail: `"${b.sel}": infinite step animation; above 3 flashes a second it fails WCAG 2.3.1` }); } return o; } },
  { id: 'tiny-text', sev: 'WARN', failAt: '<9px', threshold: `font-size under ${LABEL_FLOOR}px WARN, under 9px FAIL (sup, sub, kbd exempt); the size in the font shorthand is read too, and absolute units (px, pt, pc, in, cm, mm, q, rem) are converted, so 6pt is 8px and fails; calc() of literal terms is arithmetic; a clamp() is judged by its first argument, a min() by its smallest argument (a vw argument is resolved at the 320px narrowest viewport, and an argument that cannot be resolved at all counts as 0, since the result cannot exceed it, but a min() whose only reason to warn is such an argument warns rather than fails, because an em is not resolved against its ancestors), and a max() by its largest resolvable argument, since it cannot render below that; a var() is read at its fallback, the value a browser uses when the custom property is undefined, and a var() without one is skipped, as are a bare em, a percentage and the keyword size (smaller, x-small and the rest), because they cannot be resolved without a layout engine; a class set on an SVG text or tspan element is measured in user units against the svg viewBox and any width the markup or CSS gives it (a percentage width is scaled at the 320px narrowest viewport), and is skipped when no width is declared because the scale is then unknown - an estimated size warns and never fails`,
    check: ({ blocks, html, css }) => { const svg = SVG_TEXT(html); const inSvg = (sel) => [...sel.matchAll(/\.([\w-]+)/g)].some((m) => svg.has(m[1]));
      // A selector can be declared more than once and the last declaration wins in the browser, so the size to judge is
      // the last one in source order: `p{font-size:8px}p{font-size:16px}` renders at 16px and used to FAIL anyway (A218).
      // A later declaration inside an at-rule only applies at that condition, so it does not cancel the one before it;
      // the block reader drops the at-rule from the selector, and the raw text between two blocks is what says whether
      // one sits between them. That is a reading, not a parse: an `@` anywhere in the gap keeps the earlier size, which
      // is the conservative direction - it can still warn about a size that a conditional block raises, never pass a
      // size a browser renders at every width.
      const out = effective(blocks, css, (body) => fontSizeOf(body) !== null).flatMap((b) => { const raw = fontSizeOf(b.body); const v = lowerBoundPx(raw); return v !== null && v < LABEL_FLOOR && !/(^|[\s,.#])(sup|sub|kbd)\b/.test(b.sel) && !inSvg(b.sel) ? [{ sev: v < 9 && !minOnlyUnresolved(raw) ? 'FAIL' : 'WARN', detail: `"${b.sel}": font-size ${sizeNote(raw, v)} (body 16px or more, labels ${LABEL_FLOOR}px or more)` }] : []; });
      for (const el of SVG_ELS(html)) {
        const w = el.w ?? svgWidth(blocks, el); if (!el.vbw || !w) continue;   // no declared width: the scale is unknown
        const scale = w / el.vbw;
        for (const c of new Set(el.cls)) {
          const own = blocks.filter((b) => new RegExp('\\.' + c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])').test(b.sel)).map((b) => px(decl(b.body, 'font-size'))).filter((v) => v !== null);
          if (!own.length) continue;
          const units = Math.min(...own), rendered = units * scale;
          // The SVG branch reports without a sev on purpose: the caller treats a missing sev as a warning, and the
          // rule's own FAIL threshold applies to CSS text, not to a size inferred from a viewBox. The cast keeps that
          // runtime shape while the list is typed from the CSS branch above.
          if (rendered < LABEL_FLOOR) /** @type {any[]} */ (out).push({ detail: `".${c}": ${units} user units in a ${el.vbw}-wide viewBox drawn ${Math.round(w)}px wide renders at about ${rendered.toFixed(1)}px (labels ${LABEL_FLOOR}px or more)` });
        }
      }
      return out; } },
  { id: 'flat-hierarchy', sev: 'WARN', threshold: 'declared h1 size under 1.8x declared body size',
    check: ({ blocks }) => { const body = blocks.filter((b) => /^(html|body|html,\s*body|:root)$/i.test(b.sel)).map((b) => px(decl(b.body, 'font-size'))).find((v) => v !== null); const h1 = blocks.filter((b) => /(^|,\s*)h1$/i.test(b.sel)).map((b) => px(decl(b.body, 'font-size'))).find((v) => v !== null); return body && h1 && h1 / body < 1.8 ? [{ detail: `h1 ${h1}px, body ${body}px (ratio ${(h1 / body).toFixed(2)}): the headline barely stands out; aim for 2x or more` }] : []; } },
  { id: 'long-lines', sev: 'WARN', threshold: 'max-width over 75ch on reading text',
    check: ({ blocks, css }) => effective(blocks, css, 'max-width').flatMap((b) => { const m = (decl(b.body, 'max-width') || '').match(/^([\d.]+)ch$/); return m && +m[1] > 75 && READING.test(b.sel) ? [{ detail: `"${b.sel}": max-width ${m[1]}ch; lines above about 75 characters tire the eye` }] : []; }) },
  { id: 'purple-blue-gradient', sev: 'WARN', threshold: 'a gradient with two or more stops of hue 230-300 and saturation over 0.35 (the violet-to-blue default), reported against the block that declares it so a page can accept it by selector (A696); a gradient outside any block the reader parses is not read',
    // The finding names the block it read. It used to be one sentence about the whole stylesheet with no selector and no colon,
    // so the ship gate could promote the rule but no page could accept a deliberate violet-to-blue gradient - an escape that
    // cannot be used is the defect A601 fixed one layer up. One shape only: no second, older finding text is kept beside it.
    check: ({ blocks }) => (blocks || []).flatMap((b) => gradients(b.body || '').flatMap((g) => {
      const hs = [...g.matchAll(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/gi)].map((m) => hex(m[0])).filter(Boolean).filter((c) => sat(c) > 0.35).map(hue).filter((h) => h >= 230 && h <= 300);
      return hs.length >= 2 ? [{ detail: `"${b.sel}": gradient with ${hs.length} violet/blue stops: the default AI-template gradient` }] : [];
    })) },
  { id: 'gradient-text', sev: 'WARN', threshold: 'background-clip:text (or -webkit-) together with a gradient',
    check: ({ blocks, css }) => effective(blocks, css, (body) => /(-webkit-)?background-clip\s*:/i.test(body)).filter((b) => /(-webkit-)?background-clip\s*:\s*text/i.test(b.body) && /gradient\(/i.test(b.body)).map((b) => ({ detail: `"${b.sel}": gradient-filled text` })) },
  { id: 'glass-overuse', sev: 'WARN', threshold: 'more than 3 backdrop-filter rules, one rule being one glass surface (a rule with its -webkit- prefix is still one surface)',
    check: ({ blocks }) => { const n = blocks.filter((b) => /(?:^|[;\s])-?(?:webkit-)?backdrop-filter\s*:\s*(?!none)/i.test(b.body)).length; return n > 3 ? [{ detail: `${n} rules with a backdrop-filter: glass on everything stops meaning anything; keep it to nav and one sheet` }] : []; } },
  { id: 'emoji-icons', sev: 'WARN', threshold: '3 or more emoji characters in the page text',
    check: ({ visible }) => { const n = (visible.match(/\p{Extended_Pictographic}/gu) || []).filter((c) => !/[\u00a9\u00ae\u2122\u2190-\u21ff\u2600-\u2612\u2713\u2714]/.test(c)).length; return n >= 3 ? [{ detail: `${n} emoji in the text: emoji used as icons look unfinished; draw or pick a real icon set` }] : []; } },
  { id: 'three-equal-cards', sev: 'WARN', threshold: 'grid-template-columns of three equal tracks, written as repeat(3, <track>) for any track except auto, or as three identical track values in any length unit or percent, on a selector containing card, feature or tile; auto tracks are not equal columns',
    check: ({ blocks, css }) => effective(blocks, css, 'grid-template-columns').filter((b) => /card|feature|tile/i.test(b.sel) && threeEqualTracks(b.body)).map((b) => ({ detail: `"${b.sel}": three identical columns of cards, the default feature row; vary size or rhythm` })) },
  { id: 'muddy-glass', sev: 'WARN', threshold: 'a backdrop-filter on a surface with no tint (no background, or a fully transparent one) or no rim (no border and no inset highlight). The kit defines glass by tint, specular rim, depth and a fallback (docs/liquid-2027/reference/02-ai-skills/liquid-glass-ui-system/SKILL.md); blur with either half missing is the "muddy glass" the guardrail names, and the text over it has no edge to sit on. A scoped surface that is deliberately blurred with nothing behind it, such as a mask, is out of scope: this rule reads a backdrop-filter and asks for the two things that make it glass. WARN, not FAIL, because it fires on three surfaces in the vendored taste-skill assets (R-56): the inventory ships a FAIL only where the corpus is clean, and a vendored file is not a file this repo fixes. Promotion needs those three gone, either fixed upstream or recorded as deliberate',
    check: ({ blocks, css }) => { const decls = lastGlassDecls(blocks, css); return effective(blocks, css, 'backdrop-filter').map((b) => ({ b, defect: glassDefect(decls.get(b.sel) || {}) })).filter((x) => x.defect).map(({ b, defect }) => ({ detail: `"${b.sel}": ${defect} - blur alone is not glass; give it a tint and a rim` })); } },
  { id: 'default-font', sev: 'WARN', threshold: 'every declared first font family is a default (Inter, Roboto, Open Sans, Arial, Helvetica, system-ui, Segoe UI, Poppins, Lato, Montserrat) and there is no @font-face',
    check: ({ css }) => { const f = FAMILIES(css); return f.length && f.every((x) => GENERIC.has(x)) && !/@font-face/i.test(css) ? [{ detail: `only default fonts (${[...new Set(f)].join(', ')}): the page has no typographic voice of its own` }] : []; } },
  { id: 'too-many-fonts', sev: 'WARN', threshold: 'more than 3 distinct first font families (monospace and generic keywords excluded)',
    check: ({ css }) => { const f = [...new Set(FAMILIES(css).filter((x) => !/mono|^serif$|^sans-serif$|^system-ui$|^inherit$/.test(x) && !/^var\(/.test(x)))]; return f.length > 3 ? [{ detail: `${f.length} font families (${f.join(', ')}): one display and one body, plus an optional mono` }] : []; } },
  { id: 'italic-serif', sev: 'WARN', threshold: 'font-style:italic on h1-h4, or on an em, i or accent class inside one (the italic display keyword); a sans family named in the same rule exempts it; blockquote, cite and body emphasis are not read',
    check: ({ blocks }) => blocks.flatMap((b) => {
      if (!/font-style\s*:\s*italic/i.test(b.body)) return [];
      const hit = b.sel.split(',').some((p) => { const segs = p.trim().split(/[\s>+~]+/).filter(Boolean); const last = segs[segs.length - 1] || ''; const before = segs.slice(0, -1).join(' '); const head = /^h[1-4]$/i.test(last) || /\.(display|headline|display-title|hero-title)$/i.test(last); const em = /(^|\.|#)(em|i|accent|italic)$/i.test(last) && /h[1-4](?![\w-])/i.test(before); return head || em; });
      if (!hit) return [];
      const fam = decl(b.body, 'font-family');
      if (fam && !/serif|var\(/i.test(fam)) return []; // an explicit sans face is deliberate italic emphasis, not the serif keyword
      return [{ detail: `"${b.sel}": italic display type${fam ? ' (' + fam.split(',')[0].trim() + ')' : ''}: the italic serif keyword headline is the default editorial flourish; a brand either commits to it across the page or sets emphasis another way` }];
    }) },
  { id: 'centered-everything', sev: 'WARN', threshold: '6 or more text-align:center declarations and none left, start or right',
    check: ({ css }) => { const c = all(css, /text-align\s*:\s*center/gi).length; return c >= 6 && !/text-align\s*:\s*(left|start|right|end)/i.test(css) ? [{ detail: `${c} centred blocks and no left-aligned text: a whole page centred has no edge to read along` }] : []; } },
  { id: 'pure-black-on-white', sev: 'WARN', threshold: 'the last color and last background declared for one selector, written the same way, resolving to #000 and #fff (or the reverse); a more specific selector that overrides either value is not followed',
    check: ({ blocks }) => [...lastPairBySel(blocks)].filter(([, e]) => { const c = solid(e.color), g = solid(e.bg); return c && g && ((!c[0] && !c[1] && !c[2] && g.every((v) => v === 255)) || (c.every((v) => v === 255) && !g[0] && !g[1] && !g[2])); }).map(([sel]) => ({ detail: `"${sel}": pure black on pure white; tint both a little` })) },
  { id: 'low-contrast', sev: 'WARN', failAt: '<3:1', threshold: 'the last color and the last background declared for one selector, written the same way (hex, or a fully opaque rgb): ratio under 4.5 WARN, under 3 FAIL; a more specific selector that overrides either value is not followed, so a pair split across two selectors is not judged; var(), color-mix(), gradients and translucent rgba are skipped, not failed',
    check: ({ blocks }) => [...lastPairBySel(blocks)].flatMap(([sel, e]) => { const c = solid(e.color), g = solid(e.bg); if (!c || !g) return []; const r = ratio(c, g); return r < 4.5 ? [{ sev: r < 3 ? 'FAIL' : 'WARN', detail: `"${sel}": contrast ${r.toFixed(2)}:1 (needs 4.5:1)` }] : []; }) },
  { id: 'uniform-radius', sev: 'WARN', threshold: '6 or more border-radius declarations all with the same value, read as four corners and, for an elliptical radius, as the horizontal and vertical lists too, so 12px and 12px 12px 12px 12px and 12px / 8px and 12px 12px 12px 12px / 8px 8px 8px 8px are one radius each (pills and circles excluded)',
    check: ({ css }) => { const v = all(css, /border-radius\s*:\s*([^;}]+)/gi).map((m) => m[1].trim()).filter((x) => !/inherit|var\(/i.test(x) && !zeroOrPill(x)); const keys = v.map(corners); return v.length >= 6 && new Set(keys).size === 1 ? [{ detail: `${v.length} uses of border-radius ${v[0]} and no other: one radius for everything hides hierarchy` }] : []; } },
  { id: 'uniform-shadow', sev: 'WARN', threshold: '5 or more identical box-shadow declarations, compared by value so spacing, number format and colour notation do not split them; inset hairline rings and 1px inset top highlights (blur 0, spread 1px or less, inset written before or after the lengths) are depth marks, exempt',
    check: ({ css }) => { const hairline = (x) => { if (!/(^|\s)inset(\s|$)/i.test(x)) return false; const t = x.replace(/^\s*inset\s+/i, '').replace(/\s+inset\s*$/i, '').trim(); const m2 = t.match(/^(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)(?:px)?(?:\s+([\d.]+)(?:px)?)?/i); return !!m2 && +m2[3] === 0 && +(m2[4] || 0) <= 1; }; const m = new Map(); for (const x of all(css, /box-shadow\s*:\s*([^;}]+)/gi).map((y) => y[1].trim())) if (x !== 'none' && !/^var\(/.test(x) && !hairline(x)) m.set(sameShadow(x), (m.get(sameShadow(x)) || 0) + 1); return [...m].filter(([, n]) => n >= 5).map(([x, n]) => ({ detail: `the same shadow "${x.slice(0, 40)}" used ${n} times: depth should differ by layer` })); } },
  { id: 'glow-shadow', sev: 'WARN', threshold: 'box-shadow with no offset, blur 40px or more and a saturated violet/blue/cyan colour',
    check: ({ css }) => all(css, /box-shadow\s*:\s*([^;}]+)/gi).filter((m) => { const s = m[1]; const g = s.match(/(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)px/); const c = hex(s); return g && +g[1] === 0 && +g[2] === 0 && +g[3] >= 40 && c && sat(c) > 0.4 && hue(c) >= 170 && hue(c) <= 300; }).map((m) => ({ detail: `box-shadow "${m[1].trim().slice(0, 40)}": a neon glow; use it once, on purpose, or not at all` })) },
  { id: 'marquee', sev: 'WARN', failAt: 'the marquee element', threshold: 'a <marquee> element (FAIL), or keyframes translating to plus or minus 50 or 100 percent on x used in an infinite linear animation (WARN); spinners and one-shot slides are exempt',
    check: ({ html, css, blocks }) => { const o = []; if (/<marquee\b/i.test(html)) o.push({ sev: 'FAIL', detail: 'a <marquee> element: obsolete, unreadable motion; if a ticker is truly the idea it needs intent - speed, direction and drag under the visitor\'s control' }); for (const m of css.matchAll(/@keyframes\s+([\w-]+)/gi)) { const name = m[1]; let depth = 0, end = -1; const start = css.indexOf('{', m.index); for (let k = start; k >= 0 && k < css.length; k++) { if (css[k] === '{') depth++; else if (css[k] === '}' && --depth === 0) { end = k; break; } } const body = end > start ? css.slice(start + 1, end) : ''; if (!/translate(?:X|3d)?\(\s*-?(?:50|100)%/.test(body)) continue; for (const b of blocks) { const a = `${decl(b.body, 'animation') || ''} ${decl(b.body, 'animation-name') || ''}`; if (!new RegExp('\\b' + name + '\\b').test(a)) continue; const inf = /\binfinite\b/i.test(a) || /animation-iteration-count\s*:\s*infinite/i.test(b.body); const lin = /\blinear\b/i.test(a) || /animation-timing-function\s*:\s*linear/i.test(b.body); if (inf && lin) { o.push({ detail: `"${b.sel}": an infinite linear ticker loop (@keyframes ${name}): repeated content sliding forever is the stock logo strip; if a marquee is the idea it needs intent - speed, direction and drag under the visitor\'s control` }); break; } } } return o; } },
  { id: 'buried-raster', sev: 'WARN', threshold: 'an img element or image-named selector with opacity above 0 and at most 0.15; exactly 0 is treated as a hover-reveal start and not read',
    check: ({ blocks, css }) => effective(blocks, css, 'opacity').filter((b) => /(^|[\s,.#>])img(?![\w-])|image|photo|picture|poster/i.test(b.sel)).flatMap((b) => { const raw = (decl(b.body, 'opacity') || '').trim(); const v = parseFloat(raw); return /^0?\.\d+$/.test(raw) && v > 0 && v <= 0.15 ? [{ detail: `"${b.sel}": an image at opacity ${v}: a shipped asset nobody can see is a compliance token, not a material` }] : []; }) },
  { id: 'organic-clip-path', sev: 'WARN', threshold: 'clip-path: path(), or a clip-path polygon with more than 8 vertices - a blob imitating organic media; basic shapes (circle, ellipse, inset) are not read',
    check: ({ blocks, css }) => effective(blocks, css, 'clip-path').flatMap((b) => { const v = decl(b.body, 'clip-path'); if (!v) return []; if (/^\s*path\(/i.test(v)) return [{ detail: `"${b.sel}": a clip-path blob imitating organic media; produce a real asset or own a simple shape` }]; const p = v.match(/^\s*polygon\(([^)]*)\)/i); if (p && p[1].split(',').length > 8) return [{ detail: `"${b.sel}": a ${p[1].split(',').length}-point clip-path polygon imitating an organic edge; produce a real asset or own a simple shape` }]; return []; }) },
  { id: 'placeholder-colors', sev: 'WARN', threshold: 'a flat light-gray background (saturation under 0.08, channels 170-245) on a selector named img, image, photo, media, thumb, placeholder, cover, poster, avatar or video; unresolvable colours skipped',
    check: ({ blocks, css }) => effective(blocks, css, 'background').filter((b) => /img|image|photo|media|thumb|placeholder|cover|poster|avatar|video/i.test(b.sel)).flatMap((b) => { const g = solid(decl(b.body, 'background(?:-color)?')); if (!g) return []; const mx = Math.max(...g), mn = Math.min(...g); return sat(g) < 0.08 && mn >= 170 && mx <= 245 ? [{ detail: `"${b.sel}": a flat gray box where an image should be; ship the real asset or a real colour, not the placeholder look` }] : []; }) },
  { id: 'gray-on-color', sev: 'WARN', threshold: 'mid-gray text (saturation under 0.15, every channel 60-200) on a saturated background (over 0.25); near-white and near-black text are palette choices, not this tell; unresolvable colours skipped',
    check: ({ blocks, css }) => { const colorOf = new Map(effective(blocks, css, 'color').map((b) => [b.sel, b])); return effective(blocks, css, 'background(?:-color)?').flatMap((b) => { const c = solid(decl((colorOf.get(b.sel) || {}).body || '', 'color')), g = solid(decl(b.body, 'background(?:-color)?')); if (!c || !g) return []; if (sat(c) < 0.15 && Math.max(...c) <= 200 && Math.min(...c) >= 60 && sat(g) > 0.25) return [{ detail: `"${b.sel}": mid-gray text on a saturated background, the default muted-on-brand look; use a tint of the background or near-white` }]; return []; }); } },
  { id: 'white-on-pastel', sev: 'WARN', threshold: 'near-white ink (every channel above 220) on a pastel background - high lightness, real chroma, and a warm hue: yellow 40-100, which covers yellow and lime, or pink 320-360. The kit names the three worlds this goes wrong in: yellow, lime and pastel pink, where white body text disappears into the colour. The last color and the last background declared for one selector are read, written the same way; a pair split across two selectors is not judged, and var(), color-mix(), gradients and translucent colours are skipped, not failed',
    // The kit's colour rule (docs/liquid-2027/reference/02-ai-skills/colour-systems): never pure white body text on yellow,
    // lime or pastel pink. It is a second reading of the pair the contrast rule already reads, because the pair can pass a
    // ratio and still read as a mistake - a mid-pastel yellow behind white is the stock warm-look page - and because the
    // worlds it names are worth naming. WARN: a brand can do this on purpose, and the ratio rule is the one that blocks.
    check: ({ blocks }) => [...lastPairBySel(blocks)].flatMap(([sel, e]) => {
      const c = solid(e.color), g = solid(e.bg);
      if (!c || !g) return [];
      if (Math.min(...c) <= 220) return [];
      const bg = /** @type {[number, number, number]} */ (g);
      const h = hue(bg);
      // A pastel pink is a pale colour by definition, so the chroma floor is low: it separates a tinted pastel from a grey,
      // which has none at all.
      const pastel = lum(bg) > 0.55 && sat(bg) > 0.12 && ((h >= 40 && h <= 100) || (h >= 320 && h <= 360));
      return pastel ? [{ detail: `"${sel}": near-white text on a pastel background (${String(e.bg).trim()}): the ink disappears into the colour; use a deep tint of the background or a dark neutral` }] : [];
    }) },
  { id: 'icon-tile', sev: 'WARN', threshold: 'a square box 28-72px on a side with a background, a non-pill border-radius and centred content; pill/circle shapes and button, avatar, input, switch, toggle or checkbox selectors are exempt',
    check: ({ blocks }) => blocks.flatMap((b) => { if (/button|btn|avatar|input|switch|toggle|checkbox/i.test(b.sel)) return []; if (/border-radius\s*:\s*(50%|99\d{2,3}px)/i.test(b.body) || !/border-radius\s*:/i.test(b.body)) return []; const w = px(decl(b.body, 'width')), h = px(decl(b.body, 'height')); if (w === null || h === null || Math.abs(w - h) > 1 || w < 28 || w > 72) return []; if (!/(place-items|place-content|align-items)\s*:\s*center/i.test(b.body)) return []; if (!/background(-color)?\s*:/i.test(b.body)) return []; return [{ detail: `"${b.sel}": a small rounded square centring content, the stock feature tile; let the icon sit on the page or give the tile a reason` }]; }) },
  { id: 'pulsing-dot', sev: 'WARN', threshold: 'an infinite pulse/ping/beacon/heartbeat animation on a round element (border-radius 50% or 999px+), or the class pair animate-ping|animate-pulse + rounded-full in the markup',
    check: ({ blocks, html }) => { const o = []; for (const b of blocks) { if (!/border-radius\s*:\s*(50%|99\d{2,3}px)/i.test(b.body)) continue; const a = `${decl(b.body, 'animation') || ''} ${decl(b.body, 'animation-name') || ''}`; if (/pulse|ping|beacon|heartbeat/i.test(a) && (/\binfinite\b/i.test(a) || /animation-iteration-count\s*:\s*infinite/i.test(b.body))) o.push({ detail: `"${b.sel}": a pulsing beacon dot, the stock live indicator; if something is truly live, say it in words` }); } for (const m of html.matchAll(/class=["']([^"']*)["']/gi)) if (/animate-(ping|pulse)/.test(m[1]) && /\brounded-full\b/.test(m[1])) { o.push({ detail: 'an element with animate-ping/animate-pulse on a rounded-full dot: the stock live indicator' }); break; } return o; } },
  { id: 'grid-background', sev: 'WARN', threshold: 'a block tiling a linear-gradient at a small square background-size (both sides equal, 160px or less); radial dot grids and percentage sizes are not read',
    check: ({ blocks, css }) => { const sizeOf = new Map(effective(blocks, css, 'background-size').map((b) => [b.sel, b])); return effective(blocks, css, (body) => /background(-image)?\s*:[^;}]*linear-gradient/i.test(body)).flatMap((b) => { const m = ((sizeOf.get(b.sel) || {}).body || '').match(/background-size\s*:\s*([\d.]+)px\s+([\d.]+)px/i); return m && m[1] === m[2] && +m[1] <= 160 ? [{ detail: `"${b.sel}": a tiled linear-gradient at ${m[1]}px squares: the graph-paper backdrop; texture should come from the world, not a default grid` }] : []; }); } },
  { id: 'radial-halo', sev: 'WARN', threshold: 'a radial-gradient that fades a saturated blue, violet or cyan stop (hue 170-300, saturation over 0.4) to transparent; hard-stop dot patterns and unresolvable var() colours are skipped',
    check: ({ css }) => all(css, /radial-gradient\(([^;]*)/gi).flatMap((m) => { const g = m[1]; if (!/transparent|rgba?\([^)]*[,/]\s*0(?:\.0+)?\s*\)/i.test(g)) return []; const hit = [...g.matchAll(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/gi)].map((x) => hex(x[0])).filter(Boolean).find((c) => sat(c) > 0.4 && hue(c) >= 170 && hue(c) <= 300); return hit ? [{ detail: `radial-gradient fading a saturated cool colour to transparent: the stock glow blob behind a hero; light the scene or leave it flat` }] : []; }) },
  { id: 'numbered-section-labels', sev: 'WARN', threshold: '3 or more elements whose whole text is a zero-padded numeral 01-09 (span, div, p, small, em, strong); table cells, options and inputs are not read, and neither is a numeral inside a short list item with no heading in it',
    // the tell is a run of 01/02/03 labels dressing up ordinary sections; a true index or catalog earns it, which is why this is WARN
    check: ({ html }) => {
    // A numeral inside a short list row with no heading is list numbering (an index or a catalog). A list row that holds a
    // heading, or runs long, is a section wearing list markup, and stays counted (N23).
    const liRows = (i) => { const s = Math.max(html.lastIndexOf('<li ', i), html.lastIndexOf('<li>', i)); if (s <= html.lastIndexOf('</li', i)) return null; const e = html.indexOf('</li', s); return html.slice(s, e < 0 ? html.length : e); };
    const isListNumber = (i) => { const row = liRows(i); if (row === null) return false; return !/<h[1-3]\b/i.test(row) && row.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().length <= 120; };
    const n = [...html.matchAll(/<(?:span|div|p|small|em|strong)\b[^>]*>\s*0[1-9]\s*<\//gi)].filter((m) => !isListNumber(m.index)).length; return n >= 3 ? [{ detail: `${n} standalone zero-padded numerals (01-09): numbered labels earn their place in an index or catalog; on ordinary sections they are the stock section skeleton` }] : []; } },
  { id: 'hard-offset-shadow', sev: 'WARN', threshold: 'a box-shadow layer with an offset of 3px or more on either axis and zero blur; inset layers, zero-offset rings and none/var() values are exempt',
    // lengths are positional (x y blur spread) once the colour is stripped; a bare 0 is a valid length
    check: ({ blocks, css }) => effective(blocks, css, 'box-shadow').flatMap((b) => { const o = []; for (const m of b.body.matchAll(/box-shadow\s*:\s*([^;}]+)/gi)) { const v = m[1].trim(); if (/^none$|^var\(/i.test(v)) continue; const layers = []; { let d = 0, c = ''; for (const ch of v) { if (ch === '(') d++; else if (ch === ')') d--; if (ch === ',' && !d) { layers.push(c); c = ''; } else c += ch; } layers.push(c); } for (const L of layers) { if (/^\s*inset\b/i.test(L)) continue; const bare = L.replace(/#[0-9a-f]{3,8}\b/gi, ' ').replace(/[a-z-]+\([^)]*\)/gi, ' '); const nums = [...bare.matchAll(/-?[\d.]+/g)].map((x) => parseFloat(x[0])).filter((n) => !Number.isNaN(n)); if (nums.length >= 3 && nums[2] === 0 && (Math.abs(nums[0]) >= 3 || Math.abs(nums[1]) >= 3)) { o.push({ detail: `"${b.sel}": box-shadow "${L.trim().slice(0, 40)}": a hard offset shadow with no blur is a deliberate brutalist mark; anywhere else it reads as a sticker gimmick` }); break; } } } return o; }) },
  { id: 'side-stripe-border', sev: 'WARN', threshold: 'a single-side border (left, right, top, bottom, inline-start or inline-end) of 3px or more on a card, alert, callout, note, quote, tip or box selector',
    check: ({ blocks }) => blocks.filter((b) => /card|alert|callout|note|quote|tip|box/i.test(b.sel)).filter((b) => ['border-left', 'border-right', 'border-top', 'border-bottom', 'border-inline-start', 'border-inline-end'].some((p) => { const m = (decl(b.body, p) || '').match(/^([\d.]+)px/); return m && +m[1] >= 3; })).map((b) => ({ detail: `"${b.sel}": a thick one-sided border, the stock callout or tab look` })) },
  { id: 'transition-all', sev: 'WARN', threshold: 'transition: all',
    check: ({ blocks, css }) => effective(blocks, css, 'transition').filter((b) => /transition\s*:\s*all\b/i.test(b.body)).map((b) => ({ detail: `"${b.sel}": transition all animates properties nobody chose (and costs layout); list the properties` })) },
  { id: 'linear-easing', sev: 'WARN', threshold: 'linear easing where the motion is not continuous: a one-shot transition is a finding, and so is a finite animation; an animation that runs forever is exempt, because linear is the correct curve for a marquee, a spinner, an indeterminate bar - and a continuous linear pulse or glow is exempt with them, because this rule cannot tell "continuous, so linear is right" from "continuous, so linear is cheap", which is the trade taken here rather than left to be found. Visibility switches and zero-duration motion are exempt; a progress, scrub, marquee, ticker, loader, spinner or meter selector is exempt as a net, but the declaration is what decides (A697, A698)',
    // The declaration decides, not the class name, and the LAST declaration that applies decides what the declaration says -
    // the same reading sizeOf had to learn: `.rot{animation-iteration-count:infinite;animation:a 2s linear}` runs `a` once,
    // because the shorthand resets the count it does not state, so the longhand before it is not what the page does (A698,
    // C368). Count and timing are tracked per animation, a shorthand replaces the list it sets, and a longhand after it
    // applies to the animations it names, one value meaning all of them - which is what a browser does.
    check: ({ blocks }) => blocks.filter((b) => !/bar|progress|scrub|marquee|ticker|loader|spin|meter/i.test(b.sel)).flatMap((b) => { const top = (v) => { const o = []; let d = 0, c = ''; for (const ch of v) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { o.push(c); c = ''; } else c += ch; } o.push(c); return o; }; const still = (part) => !/\bvisibility\b/i.test(part) && !/(^|\s)0m?s(\s|$)/i.test(part.trim()); const out = [];
      // transitions: one shot, so linear on one reads mechanical
      const badTransition = [...b.body.matchAll(/transition\s*:\s*([^;}]+)/gi)].flatMap((m) => top(m[1])).filter((part) => /\blinear\b/i.test(part) && still(part));
      if (badTransition.length > 0 || /transition-timing-function\s*:\s*linear/i.test(b.body)) out.push({ detail: `"${b.sel}": a one-shot transition with linear easing feels mechanical; use an ease-out curve` });
      // animations: a running animation that never ends is continuous motion, and linear is right there
      const anims = [];
      for (const m of b.body.matchAll(/(?:^|;)\s*(animation(?:-name|-iteration-count|-timing-function)?)\s*:\s*([^;}]+)/gi)) {
        const prop = m[1].toLowerCase(), value = m[2];
        if (prop === 'animation') { anims.length = 0; for (const part of top(value)) { if (!still(part)) continue; anims.push({ timing: /\blinear\b/i.test(part) ? 'linear' : 'other', count: /\binfinite\b/i.test(part) ? 'infinite' : '1' }); } }
        else if (prop === 'animation-iteration-count') { const vals = top(value).map((v) => v.trim()); if (vals.length === 1) anims.forEach((a) => { a.count = /infinite/i.test(vals[0]) ? 'infinite' : '1'; }); else vals.forEach((v, i) => { if (anims[i]) anims[i].count = /infinite/i.test(v) ? 'infinite' : '1'; }); }
        else if (prop === 'animation-timing-function') { const vals = top(value).map((v) => v.trim()); if (vals.length === 1) anims.forEach((a) => { a.timing = /linear/i.test(vals[0]) ? 'linear' : 'other'; }); else vals.forEach((v, i) => { if (anims[i]) anims[i].timing = /linear/i.test(v) ? 'linear' : 'other'; }); }
      }
      if (anims.some((a) => a.timing === 'linear' && a.count !== 'infinite')) out.push({ detail: `"${b.sel}": a finite animation with linear easing stops mechanically; use an ease-out curve or make it continuous` });
      return out; }) },
  { id: 'justified-text', sev: 'WARN', threshold: 'text-align: justify without hyphens: auto',
    check: ({ blocks, css }) => effective(blocks, css, 'text-align').filter((b) => /text-align\s*:\s*justify/i.test(b.body) && !/hyphens\s*:\s*auto/i.test(b.body)).map((b) => ({ detail: `"${b.sel}": justified text without hyphenation makes rivers of white space` })) },
  { id: 'tight-line-height', sev: 'WARN', threshold: 'unitless line-height under 1.2 on reading text; h1-h4 and display/headline/hero/title classes are headlines and exempt',
    // .mo-wh-* is the word-highlight display moment (display face at h2 size), not reading text
    check: ({ blocks, css }) => effective(blocks, css, 'line-height').filter((b) => READING.test(b.sel)).filter((b) => !/(^|[\s,>+~])h[1-4](?![\w-])/i.test(b.sel) && !/\.(display|headline|hero|title|h[1-6])(?![\w-])/i.test(b.sel) && !/\.mo-wh(__|-)/i.test(b.sel)).flatMap((b) => { const v = parseFloat(decl(b.body, 'line-height')); return /^[\d.]+$/.test(decl(b.body, 'line-height') || '') && v < 1.2 ? [{ detail: `"${b.sel}": line-height ${v} on reading text (use 1.4 to 1.7)` }] : []; }) },
  { id: 'display-tracking', sev: 'WARN', threshold: 'zero or positive letter-spacing on a monumental display line: an h1 or h2, or any element carrying a display class - display, hero, headline or title as one of its words, so hero-title, heroTitle, hero-heading, display-lg, headline-xl and title-2 all count - at 40px or more. No declaration means normal, which is zero tracking, and a monumental headline left at default tracking is the case this rule exists for; the size is read from font-size or the font shorthand, whichever is written last. Monumental type wants negative tracking - the kit asks for about -0.03em to -0.045em - and positive tracking at that size reads as a title typed into a form. Tracking is read by selector member, so a list such as `h1,h2{letter-spacing:-.012em}` and a separate `h1{font-size:...}` are the same line. Negative tracking declared anywhere on the page is treated as possibly inherited by a display line with no declaration of its own, and the rule stays quiet: it reads declarations, not the document tree, and a false positive on a page that already renders tight costs more than a miss. An inherited zero or positive value on html, body, :root or `*` is reported, and the finding says where it came from. This rule reads declarations, not the computed style, so it fires only when a page declares no negative tracking anywhere; a display line that inherits tracking from an ancestor it cannot see is exempt. A true inheritance check needs the rendered computed letter-spacing, which is a browser check rather than a stylesheet read, and that is where it belongs if it is ever worth doing properly. Where a clamp() has an absolute length as its preferred value - clamp(32px,48px,64px) - the rendered size is that value, which is what the tiny-text floor reads; this rule keeps the smallest bound, a reading that errs toward silence on a shape this repo does not write. The size is read the way the tiny-text floor reads one - a clamp() held at its smallest bound, a min() at its smallest argument, a max() at its largest resolvable one, a var() at its fallback, a bare vw at the 320px narrowest viewport - so a display line is judged by the smallest size it can render at, and only a size with no resolution at all (em, a percentage, var() with no fallback) is skipped',
    // The kit's type rule (docs/liquid-2027/reference/02-ai-skills/typography-premium) leaves one number in the
    // stylesheet, and this reads it - including the number it leaves out: CSS's default letter-spacing is normal, which is
    // zero, so a monumental headline that declares no tracking at all is the failure, not a page to skip. It is a WARN
    // because a brand can set tracking on purpose - a wide-tracked all-caps display line is a real style - and because the
    // rule cannot see the rendered size: a fluid size is unresolved and skipped, which is stated rather than papered over.
    //
    // The declaration is read the way a browser resolves it: the last block for a selector wins, and the size comes from
    // font-size or the font shorthand (fontSizeOf), because `font:700 64px/1.05 Inter` is a normal way to set a headline.
    // A bounded size is not a reason to skip the rule: the repo's own showcases set their monumental type in clamp(), and
    // skipping it made the rule silent on exactly the lines it is for. lowerBoundPx is the reading the tiny-text floor
    // already uses (A693), so a clamp() is held at its smallest bound and the question becomes whether the line can ever
    // render under the floor.
    check: ({ blocks }) => {
      // Keyed by selector member, not by the block's selector string: `h1,h2{letter-spacing:-.012em}` and a separate
      // `h1{font-size:clamp(...)}` are the same element, and keying on the whole string kept them from ever meeting, which
      // is how eight of nine findings in the first real run were false positives (A721).
      const bySel = new Map();
      for (const b of blocks) for (const member of topSplit(b.sel, (ch) => ch === ',')) {
        const rec = bySel.get(member) || { ls: null, size: null, raw: null };
        const ls = decl(b.body, 'letter-spacing');
        if (ls !== null) rec.ls = ls;
        // The size is read the way the tiny-text floor reads one: a clamp() held at its smallest bound, a min() at its
        // smallest argument, a max() at its largest resolvable one, a var() at its fallback, and a bare vw at the 320px
        // narrowest viewport - the smallest rendering, so a line is only called monumental when it cannot render smaller.
        const raw = fontSizeOf(b.body);
        const size = raw === null ? null : (lowerBoundPx(raw) ?? vwPx(raw));
        if (raw !== null) rec.raw = raw;
        if (size !== null) rec.size = size;
        bySel.set(member, rec);
      }
      // Tracking is inherited, and the inherited value is a computed length: `body{letter-spacing:-0.03em}` at 16px hands
      // the h1 -0.48px, which at 64px is still negative. A page that sets its tracking once on html, body, :root or `*`
      // and lets headings inherit is ordinary CSS, so a display line with no declaration of its own is judged by what it
      // inherits before it is judged by the default (A720).
      let inherited = null;
      // Any negative tracking on a selector that is not this line is treated as possibly inherited: a wrapper such as
      // `main{letter-spacing:-.03em}` hands it to the h1 inside, and this rule reads declarations, not the document tree.
      // A WARN that costs a false positive is worse than one that misses, so the rule stays quiet rather than sending
      // anyone to edit a page that already renders tight (A721).
      let negativeSomewhere = false;
      for (const [sel, rec] of bySel) {
        if (rec.ls === null) continue;
        const base = rec.size ?? 16;
        const em = trackingEm(rec.ls, base);
        if (em === null) continue;
        if (em < 0) negativeSomewhere = true;
        if (subjectLocks(sel)) inherited = { value: String(rec.ls).trim(), sel, px: em * base };
      }
      const o = [];
      for (const [sel, rec] of bySel) {
        if (rec.size === null || rec.size < 40) continue;
        if (!isDisplayLine(sel)) continue;
        // The value judged is the one the line renders at: its own declaration, or the inherited length read at this
        // line's size, or zero. An inherited negative value is the page's tracking and the line renders tight, so there is
        // nothing to report; an inherited zero or positive value is reported and the finding names where it came from.
        if (rec.ls === null && negativeSomewhere) continue;
        const own = rec.ls === null ? null : trackingEm(rec.ls, rec.size);
        // A declared value the rule cannot resolve (var(), calc(), a percentage) is skipped, not read as zero: it is a
        // declaration, so the default does not apply, and guessing its value would invent a finding.
        if (rec.ls !== null && own === null) continue;
        const em = own !== null ? own : inherited ? inherited.px / rec.size : 0;
        if (em === null || em < 0) continue;
        const bounded = /^(?:clamp|min|max)\(/i.test(String(rec.raw ?? '').trim());
        const sizeText = `${Math.round(rec.size * 10) / 10}px${bounded ? ' (its smallest bound)' : ''}`;
        const source = rec.ls !== null ? `letter-spacing ${String(rec.ls).trim()}`
          : inherited ? `tracking inherited from ${inherited.sel} (${inherited.value}), which is not negative`
          : 'no letter-spacing, and none inherited';
        o.push({ detail: `"${sel}": ${source}; a display line at ${sizeText} wants negative tracking, about -0.03em to -0.045em, or the headline reads as a title typed into a form` });
      }
      return o;
    } },
  { id: 'autoplay-media', sev: 'FAIL', threshold: '<audio autoplay>, or <video autoplay> without muted',
    check: ({ html }) => { const o = []; if (/<audio\b[^>]*\bautoplay\b/i.test(html)) o.push({ detail: 'audio that autoplays' }); for (const m of html.matchAll(/<video\b[^>]*>/gi)) if (/\bautoplay\b/i.test(m[0]) && !/\bmuted\b/i.test(m[0])) o.push({ detail: 'video that autoplays with sound' }); return o; } },
  { id: 'touch-action-none', sev: 'FAIL', threshold: 'touch-action:none that locks the whole page: the declaration lands on html, body, `*` or `:root` (which is the html element), read from the subject of the selector - its last compound with classes, attributes and pseudo-classes stripped, so `body.dark`, `html[data-app]`, `body:where(.game)`, `body>*` and `html *` lock with the plain spellings, a selector list locks when any member does, and the same declaration inline on the <html> or <body> tag locks too. A scoped surface passes, because its subject is a real element other than html or body: `canvas`, `.stage`, `#map`, `body canvas` and `body>canvas` are all silent, and a pseudo-element such as `*::before` is a generated box, not a panning surface, so it is left alone. A page that IS the surface - a full-viewport canvas game that does its own panning - records `touch-action-none accepted: html, body - <reason>` in its SPEC.md and is believed, because a FAIL rule with no escape fails compliant work',
    // The kit's rule, and the same shape as cursor-none below: the declaration is the evidence, and the selector says
    // whether the surface is scoped. A whole-page lock traps a phone visitor - it takes scrolling and pinch-zoom from the
    // browser and gives nothing back unless the page implements both itself.
    //
    // The selector is judged by its subject, not member by member: the last compound is the element the declaration lands
    // on, so `html,body,.stage` locks the page because two of its members land on the page, and a descendant form locks
    // only when its own subject does (`html body` locks, `body canvas` does not). The compound is read with its
    // decorations stripped, which closes the compound and attribute bypasses in one step - `body.dark`,
    // `html[data-app]` and `body:where(.game)` are the body whatever is attached to it - and the match is
    // case-insensitive because a stylesheet may write BODY. The declaration can also be inline on the html or body tag,
    // which no CSS block sees, so the markup is read too.
    //
    // The escape is stated and keyed on the selector, the shape the floors use: a full-viewport canvas game writes
    // `touch-action-none accepted: html, body - the app does its own panning` in its SPEC.md. Guessing "there is a canvas"
    // would be a rule that reads intent, and a FAIL rule with no acceptance fails compliant work.
    check: ({ blocks, css, html, accepted }) => {
      const norm = (s) => s.replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',').trim().toLowerCase();
      const acceptedSel = new Set((accepted || []).flatMap((s) => norm(s).split(',')).filter(Boolean));
      const isAccepted = (sel) => norm(sel).split(',').every((member) => acceptedSel.has(member));
      const o = [];
      for (const b of effective(blocks, css, 'touch-action')) {
        if (!/touch-action\s*:\s*none/i.test(b.body)) continue;
        if (!subjectLocks(b.sel)) continue;
        if (isAccepted(b.sel)) continue;
        o.push({ detail: `"${b.sel}": touch-action:none on the whole page takes scrolling and pinch-zoom away from the browser; scope it to the surface that handles the gesture itself, or record "touch-action-none accepted: ${b.sel} - <reason>" in SPEC.md if the page is the surface` });
      }
      for (const m of String(html || '').matchAll(/<(html|body)\b([^>]*)>/gi)) {
        const style = (m[2].match(/\bstyle\s*=\s*["']([^"']*)["']/i) || [])[1] || '';
        if (!/touch-action\s*:\s*none/i.test(style)) continue;
        const tag = m[1].toLowerCase();
        if (isAccepted(tag)) continue;
        o.push({ detail: `an inline style on <${tag}>: touch-action:none on the whole page takes scrolling and pinch-zoom away from the browser; scope it to the surface that handles the gesture itself, or record "touch-action-none accepted: ${tag} - <reason>" in SPEC.md if the page is the surface` });
      }
      return o;
    } },
  { id: 'cursor-none', sev: 'WARN', threshold: 'cursor:none on html, body or *',
    check: ({ blocks, css }) => effective(blocks, css, 'cursor').filter((b) => /^(html|body|\*)(\s*,\s*(html|body|\*))*$/.test(b.sel) && /cursor\s*:\s*none/i.test(b.body)).map((b) => ({ detail: `"${b.sel}": hides the system cursor for everyone; scope a custom cursor to fine pointers and keep the real one as the fallback` })) },
  { id: 'glass-without-fallback', sev: 'FAIL', threshold: 'a backdrop-filter anywhere in the stylesheet with no @supports not (backdrop-filter ...) rule giving a solid or tinted surface, on shipped pages and vendored assets. This rule still reports on skills/qa-harness/example/site-buggy if you run it there by hand, and that is intended: the ship gate never runs on that folder, a fixture whose job is to contain defects (R-21 in docs/ISSUE-REGISTER.md)',
    // Blur alone is not glass, and a browser without backdrop-filter gets nothing at all: the surface goes transparent and
    // the text over it becomes unreadable. The kit these rules come from states the fallback as its own pattern
    // (docs/liquid-2027/reference/02-ai-skills/liquid-glass-ui-system/SKILL.md). The test is the presence of a negation
    // block, not its quality: a checker can see that a fallback exists and cannot see whether it looks made.
    check: ({ css }) => {
      const uses = /(?:^|[;{\s])-?(?:webkit-)?backdrop-filter\s*:\s*(?!none)/i.test(css);
      if (!uses) return [];
      const fallback = /@supports\s+not\s*\([^)]*backdrop-filter/i.test(css);
      return fallback ? [] : [{ detail: 'backdrop-filter with no @supports not (backdrop-filter ...) fallback: without the filter the surface is transparent and the text over it unreadable; add a solid or tinted background in that block' }];
    } },
  { id: 'canvas-without-fallback', sev: 'WARN', threshold: 'a <canvas> whose element carries no fallback content and no accessible answer at all: no text between the tags, no aria-label, no role="img" and no aria-hidden="true"',
    // A canvas draws pixels the DOM cannot see: with no fallback text and no name it is blank to a screen reader, to a
    // browser without WebGL, and to a crawler. The kit these rules come from asks for a considered fallback that keeps the
    // composition (docs/liquid-2027/reference/02-ai-skills/kinetic-physics-and-shaders/SKILL.md); this rule can see that
    // one exists, not whether it is good, so it warns.
    check: ({ html }) => {
      const o = [];
      for (const m of html.matchAll(/<canvas\b([^>]*)>([\s\S]*?)<\/canvas>/gi)) {
        const attrs = m[1], inner = m[2].replace(/<[^>]*>/g, ' ').trim();
        if (inner) continue;
        // aria-hidden="true" is a valid answer, not a miss: a decorative canvas that a screen reader should skip is
        // exactly what a canvas behind a labelled description should be. Only a canvas with no answer at all warns.
        if (/\baria-hidden\s*=\s*["']true["']/i.test(attrs)) continue;
        if (/\baria-label\s*=\s*["'][^"']+["']/i.test(attrs) || /\brole\s*=\s*["']img["']/i.test(attrs)) continue;
        o.push({ detail: 'a <canvas> with no fallback content and no accessible name: put a sentence of fallback text inside the element or give it aria-label, so the surface is not simply blank without WebGL or to a screen reader' });
      }
      return o;
    } },
  { id: 'dead-control', sev: 'FAIL', threshold: 'a link that pretends to be a control and goes nowhere: href="#", href="", href="javascript:void(0)", href="javascript:;" or a bare href="javascript:", or an <a> with no href that declares itself a control (role="button"/"tab"/"switch"/"option"/"menuitem"/"checkbox", an onclick, or a class whose whitespace token, split on hyphens and underscores, is one of btn/button/cta/toggle/tab/switch (plural allowed) or starts with one of them followed by a capital, or carries one of them as a capitalised word after a lowercase letter, which is what catches btn-primary, ctaButton, tabs, myBtn, navButton and menuButton and leaves table, portable, stable, notable, spectacular, switchboard and tabpanel alone; the accepted cost is that a wrapper named dataTable, tabPanel, ctaPanel or btnGroup also counts, because tabPanel is not distinguishable from ctaButton by any rule a reader can check, and a rule that catches myBtn is worth more than one that guesses which camelCase word is a wrapper). FAIL on every page this repo ships, with one stated exclusion by path: the vendored third-party demo pages under skills/taste-skill/assets/, which this repo does not edit (R-56). A <button> with no type is NOT this rule: it is the correct HTML default and a working submit button (docs/liquid-2027/RULE-INVENTORY.md)',
    // Guardrail 9 of the kit: no fake controls. consistency.mjs already reads href="#" and empty hrefs, but it is
    // report-only and not in the ship gate, which is why this rule exists for the gate half. It reads the markup
    // declaration - href, role, class, onclick - and never infers a control from where a link sits on the page.
    //
    // The exclusion is by path, not by shape, and that distinction is the point: going quiet on href="#" because the
    // vendored demos are full of it would be a rule that never fires on the shape that actually occurs. The three
    // href="#" tiles this rule found in components/cursor-follower are first-party, and they were fixed rather than
    // excused. skills/taste-skill/assets/ is vendored third-party demo markup this repo does not edit (R-56).
    check: ({ pages, html }) => {
      const dead = (src) => {
        const hits = [];
        for (const m of src.matchAll(/<a\b([^>]*)>/gi)) {
          const a = m[1];
          const href = (a.match(/\bhref\s*=\s*["']([^"']*)["']/i) || [])[1];
          if (href !== undefined) {
            const h = href.trim();
            if (h === '') hits.push({ detail: 'an <a href="">: an empty href reloads the page it is on and goes nowhere; a real destination, or a <button> if it is an action' });
            else if (h === '#') hits.push({ detail: 'an <a href="#">: the stock placeholder link, dead on every page it ships on; point it at a real destination or make the action a <button>' });
            else if (/^javascript:\s*(?:;|void\s*\(?\s*0\s*\)?\s*;?)?$/i.test(h)) hits.push({ detail: 'an <a href="javascript:..."> with no code in it: a link that runs nothing and goes nowhere; a <button> carries an action and a real href carries a destination' });
            continue;
          }
          const cls = (a.match(/\bclass\s*=\s*["']([^"']*)["']/i) || [])[1] || '';
          if (/\brole\s*=\s*["'](?:button|tab|switch|option|menuitem|checkbox)["']/i.test(a) || /\bonclick\s*=/i.test(a) || isControlClass(cls)) {
            hits.push({ detail: 'an <a> with no href used as a control: nothing happens on click or Enter; a <button> carries the keyboard and the semantics, and a link needs a destination' });
          }
        }
        return hits;
      };
      if (!Array.isArray(pages)) return dead(html);
      const o = [];
      for (const p of pages) { if (DEAD_CONTROL_EXCLUDED.test(p.path)) continue; o.push(...dead(p.html)); }
      return o;
    } },
];
