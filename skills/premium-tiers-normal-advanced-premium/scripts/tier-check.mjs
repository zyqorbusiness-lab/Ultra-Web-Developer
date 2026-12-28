#!/usr/bin/env node
// tier-check.mjs: scan a site folder and say which tier it meets (NORMAL / ADVANCED / PREMIUM), with the red flags
// that block shipping. No dependencies. Node 18+.
//   node tier-check.mjs path/to/site [--tier normal|advanced|premium] [--with shared/kit,shared/fx] [--json]
//   --with: folders the page also loads (a shared kit); they count for feature detection, not for the weight budget
// Exit 1 when a red flag is found or the requested tier's budget/feature gate fails.
import fs from 'node:fs'; import path from 'node:path';
import { reportInputs } from '../../../tools/input-count.mjs';
const args = process.argv.slice(2); const dir = args.find((a, i) => !a.startsWith('--') && !['--tier', '--with'].includes(args[i - 1])) || '.';
const want = args.includes('--tier') ? (args[args.indexOf('--tier') + 1] || '').toLowerCase() : '';
const withDirs = args.includes('--with') ? args[args.indexOf('--with') + 1].split(',') : []; const asJson = args.includes('--json');
const SKIP = new Set(['node_modules', '.git', 'vendor', 'screens', 'screenshots', 'qa', '.cache']);
function walk(d, out = []) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.has(e.name) || e.name.startsWith('.')) continue; const p = path.join(d, e.name); e.isDirectory() ? walk(p, out) : out.push(p); } return out; }
const files = walk(dir); const ext = (f) => path.extname(f).toLowerCase();
const bytes = (fs_) => fs_.reduce((s, f) => s + fs.statSync(f).size, 0);
const text = files.filter((f) => ['.html', '.css', '.js', '.mjs'].includes(ext(f))).map((f) => [f, fs.readFileSync(f, 'utf8')]);
const shared = withDirs.flatMap((d) => walk(d)).filter((f) => ['.html', '.css', '.js', '.mjs'].includes(ext(f))).map((f) => fs.readFileSync(f, 'utf8'));
// A comment is not a declaration and not a feature. `<!-- old build used font-family: Inter -->` and `/* not lucide */`
// used to trip the banned-font and Lucide rules on a page that has neither, so comments are stripped before anything is
// scanned. File sizes for the budget still come from the files themselves, so stripping cannot change the byte count.
const stripComments = (t) => String(t).replace(/<!--[\s\S]*?-->/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ');
const all = text.map(([, t]) => stripComments(t)).join('\n') + '\n' + shared.map(stripComments).join('\n');   // shared kit folders count for features, not for the budget
// colour checks look at CSS only (stylesheets, <style> blocks, style="" attributes), so a script that NAMES a banned colour is not flagged
const cssText = text.filter(([f]) => ext(f) === '.css').map(([, t]) => stripComments(t)).join('\n') + [...text.filter(([f]) => ext(f) === '.html').map(([, t]) => stripComments(t)).join('\n').matchAll(/<style[^>]*>([\s\S]*?)<\/style>|style="([^"]*)"/g)].map((m) => m[1] || m[2]).join('\n');
const html = text.filter(([f]) => ext(f) === '.html').map(([, t]) => t).join('\n');
const visible = stripComments(html).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');
const kinds = { model: ['.glb', '.gltf', '.bin', '.ktx2'], hdri: ['.hdr', '.exr'], video: ['.mp4', '.webm'], image: ['.webp', '.avif', '.jpg', '.jpeg', '.png'], font: ['.woff2', '.woff', '.ttf', '.otf'], audio: ['.mp3', '.ogg', '.m4a', '.wav'] };
const inv = Object.fromEntries(Object.entries(kinds).map(([k, xs]) => [k, files.filter((f) => xs.includes(ext(f)))]));
const total = bytes(files);
const has = (re) => re.test(all);
const features = {
  three: has(/from ['"][^'"]*three[^'"]*['"]|THREE\.|WebGLRenderer/), gsap: has(/gsap|ScrollTrigger/), lenis: has(/Lenis/),
  scrollLinked: has(/addEventListener\(['"]scroll|ScrollTrigger|scroll-timeline|animation-timeline|IntersectionObserver/),
  hdri: inv.hdri.length > 0 || has(/RGBELoader|HDRLoader|PMREMGenerator/), pbr: has(/GLTFLoader|MeshStandardMaterial|MeshPhysicalMaterial|clearcoat|transmission|sheen|iridescence/)  /* glTF materials are metal/rough PBR */,
  toneMapping: has(/ACESFilmic|AgX|toneMapping/), shader: has(/ShaderMaterial|gl_FragColor|fragmentShader|#version 300 es/),
  physics: has(/matter-js|Matter\.Engine|cannon|rapier/), reducedMotion: has(/prefers-reduced-motion/), poster: inv.image.some((f) => /poster/i.test(f)) || has(/poster/),
  glass: has(/backdrop-filter/), focusVisible: has(/:focus-visible/), lazy: has(/loading=["']lazy|IntersectionObserver|import\(/),
  configurator: has(/data-variant|data-finish|swatch|colourway|colorway/i), sound: inv.audio.length > 0 || has(/AudioContext|new Audio\(/),
};
const fontFamilies = new Set([...all.matchAll(/font-family:\s*["']?([^;"',}]+)/g)].map((m) => m[1].trim()).filter((f) => !/^(var\(|inherit|ui-|system-ui|sans-serif|serif|monospace|-apple)/.test(f)));
// red flags: the house avoid list (docs/avoid-list.md), the parts a machine can see
const flags = [];
const flag = (cond, msg) => { if (cond) flags.push(msg); };
// A colour names the same RGB triple however it is written: hex with 3, 4, 6 or 8 digits (the last four carry an alpha
// byte), rgb()/rgba() and hsl()/hsla() in either the comma or the space-separated syntax, percentages, and a slash alpha.
// A rule that only reads one spelling is a spelling rule rather than a colour rule: color:rgb(99,102,241) is the banned
// indigo and background:rgba(0,0,0,.6) is pure black, and both used to pass.
const pctOrNum = (x, scale) => { const m = String(x).trim().match(/^(-?[\d.]+)(%?)$/); if (!m) return null; const v = parseFloat(m[1]); return m[2] === '%' ? (v / 100) * scale : v; };
const clamp255 = (n) => Math.max(0, Math.min(255, Math.round(n)));
const hue2rgb = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
const colourOf = (v) => {
  const s = String(v ?? '').trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) { const h = m[1]; if (h.length === 3 || h.length === 4) return [0, 1, 2].map((i) => parseInt(h[i] + h[i], 16)); if (h.length === 6 || h.length === 8) return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return null; }
  m = s.match(/^rgba?\(([^)]*)\)$/);
  if (m) { const parts = m[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean); if (parts.length < 3) return null; const rgb = parts.slice(0, 3).map((x) => pctOrNum(x, 255)); return rgb.some((x) => x === null) ? null : rgb.map(clamp255); }
  m = s.match(/^hsla?\(([^)]*)\)$/);
  if (m) { const parts = m[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean); if (parts.length < 3) return null; const h = parseFloat(parts[0]) / 360, sat = pctOrNum(parts[1], 1), l = pctOrNum(parts[2], 1); if ([h, sat, l].some((x) => x === null || Number.isNaN(x))) return null; const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat, p = 2 * l - q; return [hue2rgb(p, q, h + 1 / 3), hue2rgb(p, q, h), hue2rgb(p, q, h - 1 / 3)].map((x) => clamp255(x * 255)); }
  return null;
};
// A translucent colour is a scrim, not the page background: `rgba(255,255,255,.28)` over a photograph is glass, and
// calling it a pure white background is a false positive on a very common device. The background rule asks for an
// opaque colour; the neon rule still ignores alpha, because a translucent neon is still a neon.
const opaqueColour = (v) => {
  const str = String(v).trim().toLowerCase();
  const h = str.match(/^#([0-9a-f]{4}|[0-9a-f]{8})$/);
  if (h) return parseInt(h[1].length === 4 ? h[1][3] + h[1][3] : h[1].slice(6), 16) === 255;
  const f = str.match(/^(?:rgba?|hsla?)\(([^)]*)\)$/);
  if (f) { const parts = f[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean); const a = parts[3]; return a === undefined || (String(a).endsWith('%') ? parseFloat(a) >= 100 : parseFloat(a) >= 1); }
  return true;
};
const COLOUR_TOKEN = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;
const sameRgb = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const BANNED_RGB = [[99, 102, 241], [168, 85, 247], [112, 0, 255], [15, 23, 42], [226, 255, 50], [204, 255, 0], [212, 255, 0], [0, 240, 255]];
flag([...String(cssText).matchAll(COLOUR_TOKEN)].some((t) => BANNED_RGB.some((b) => sameRgb(colourOf(t[0]), b))), 'banned AI/neon hex colour (#6366F1, #A855F7, #0F172A, acid lime, cyber cyan...): this colour appears somewhere in the stylesheet, including in rules nothing uses - it is an occurrence rule, not a statement about what the page renders');
// A declaration is judged at the last value its selector declares, not at every block that mentions one: a reset
// `body{background:#fff}` followed by the real canvas `body{background:#f5f2eb}` renders warm paper, and a shadow or an
// animation cancelled in a later block is not on the page at all (A218 for slop-check, A221 here). A later declaration
// inside an at-rule only applies at that condition, so it is judged on its own rather than replacing the earlier one; an
// `@` in the gap marks it conditional, which errs towards reporting. An inline style attribute has no selector to share,
// so its own last declaration is what the element ships. The value has to start with the declaration, as before: a
// gradient's stops are not the page background.
const effectiveValues = (pattern) => {
  const last = new Map(), extra = [];
  for (const m of String(cssText).matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const sel = m[1].trim().replace(/\s+/g, ' '), all = [...String(m[2]).matchAll(pattern)];
    if (!all.length) continue;
    const value = all[all.length - 1][1], end = m.index + m[0].length, prev = last.get(sel);
    if (prev !== undefined && /@/.test(String(cssText).slice(prev.end, m.index))) extra.push(value); else last.set(sel, { value, end });
  }
  const inline = [...text.filter(([f]) => ext(f) === '.html').map(([, t]) => t).join('\n').matchAll(/style="([^"]*)"/g)]
    .map((m) => { const all = [...String(m[1]).matchAll(pattern)]; return all.length ? all[all.length - 1][1] : null; }).filter((v) => v !== null);
  return [...[...last.values()].map((x) => x.value), ...extra, ...inline];
};
const BG_DECL = /(?:^|[;\s])(?:background(?:-color)?|--[\w-]*bg[\w-]*)\s*:\s*(#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\))/g;
flag(effectiveValues(BG_DECL).some((v) => opaqueColour(v) && (sameRgb(colourOf(v), [0, 0, 0]) || sameRgb(colourOf(v), [255, 255, 255]))), 'pure black or pure white background');
flag(/lucide/i.test(all), 'Lucide icons (avoid list: docs/avoid-list.md)');
// The font shorthand sets the family too: `font: 400 16px/1.4 Inter, sans-serif` is the same page font as
// `font-family: Inter`, and reading only the longhand let it through.
flag(/(?:font-family|font)\s*:[^;}]*\b(?:Inter|Geist|Space Grotesk)\b(?! Tight)/i.test(all), 'Inter / Geist / Space Grotesk (avoid list: docs/avoid-list.md): this font is named somewhere in the stylesheet, including in rules nothing uses - an occurrence rule, not a statement about what the page renders');
flag(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(visible), 'emoji in visible text (avoid list: docs/avoid-list.md; use SVG icons)');
// The em dash rule is not repeated here: taste-skill copy-lint owns it (copy-em-dash, FAIL) and reads headings too (R-09).
flag(/lorem ipsum/i.test(visible), 'lorem ipsum');
flag(/trusted by|\b\d(?:\.\d)?\s*\/\s*5\b|★|\+\d{2,}%/i.test(visible), 'proof claim (trusted by / star rating / +NN%): only real, permitted proof');
flag(/hover:scale-105|:hover[^{]*\{[^}]*scale\(1\.0[5-9]\)/i.test(all), 'card bounce on hover (scale 1.05+): keep the frame still, move the image');
flag(effectiveValues(/(?:^|[;\s])box-shadow\s*:\s*([^;}]+)/g).some((v) => /\b0\s+\d+px\s+\d{2,}px(?!\s+-\d)/i.test(v)), 'large drop shadow (avoid list: docs/avoid-list.md): use hairlines and a top highlight');
flag(effectiveValues(/(?:^|[;\s])animation(?:-name)?\s*:\s*([^;}]+)/g).some((v) => /infinite/i.test(v)) && !/prefers-reduced-motion/.test(all), 'infinite animation without a reduced-motion stop');
flag(/cdn\.tailwindcss\.com|unpkg\.com\/[^"']*@latest/i.test(all), 'development CDN or @latest in production (pin and self-host)');
// tier gates
const MB = 1e6;                  // decimal megabyte: the house convention, set in performance-desktop-max-and-mobile §1 (1 KB = 1000 bytes, 1 MB = 1e6 bytes).
const gates = {
  normal: { budget: 1.5 * MB, need: ['reducedMotion', 'focusVisible'], label: 'NORMAL ($300): one premium section/page, one signature interaction' },
  advanced: { budget: 3 * MB, need: ['reducedMotion', 'focusVisible', 'scrollLinked', 'lazy'], anyOf: [['three', 'shader', 'physics', 'gsap']], label: 'ADVANCED ($1k): scroll-driven 3D / shaders / physics, 3-5 sections' },
  premium: { budget: 8 * MB, need: ['reducedMotion', 'focusVisible', 'scrollLinked', 'lazy', 'three', 'hdri', 'toneMapping', 'poster'], anyOf: [['pbr'], ['configurator', 'glass']], label: 'PREMIUM ($10k): real PBR model, HDRI, cinematic scroll, configurator, glass' },
};
function meets(k) { const g = gates[k]; const miss = g.need.filter((n) => !features[n]); for (const grp of g.anyOf || []) if (!grp.some((n) => features[n])) miss.push('one of ' + grp.join('/')); const over = total > g.budget; return { ok: !miss.length && !over, missing: miss, overBudget: over ? `${(total / MB).toFixed(2)} MB > ${(g.budget / MB).toFixed(1)} MB` : null }; }
const res = Object.fromEntries(Object.keys(gates).map((k) => [k, meets(k)]));
const best = ['premium', 'advanced', 'normal'].find((k) => res[k].ok) || 'below normal';
const out = { dir, totalMB: +(total / MB).toFixed(2), files: files.length, inventory: Object.fromEntries(Object.entries(inv).map(([k, v]) => [k, { count: v.length, MB: +(bytes(v) / MB).toFixed(2) }])), fontFamilies: [...fontFamilies], features, tiers: res, meets: best, redFlags: flags };
const fail = flags.length > 0 || (want && gates[want] && !res[want].ok);
if (asJson) console.log(JSON.stringify(out, null, 2));
else {
  reportInputs({ what: 'file', n: files.length, why: 'no files', log: asJson ? console.error : console.log }); console.log(`${dir}: ${out.totalMB} MB in ${files.length} files (vendor/ and screenshots excluded)`);
  console.log('assets   ' + Object.entries(out.inventory).map(([k, v]) => `${k} ${v.count} (${v.MB} MB)`).join(', '));
  console.log('fonts    ' + (out.fontFamilies.join(', ') || '-') + (out.fontFamilies.length > 3 ? '   <- more than 3 families' : ''));
  console.log('features ' + Object.entries(features).filter(([, v]) => v).map(([k]) => k).join(', '));
  for (const [k, r] of Object.entries(res)) console.log(`${r.ok ? 'MEETS ' : 'misses'} ${gates[k].label}${r.missing.length ? '  missing: ' + r.missing.join(', ') : ''}${r.overBudget ? '  over budget: ' + r.overBudget : ''}`);
  for (const f of flags) console.log('RED FLAG ' + f);
  console.log(`VERDICT meets ${best.toUpperCase()}${want ? ` (asked: ${want.toUpperCase()} -> ${res[want]?.ok ? 'PASS' : 'FAIL'})` : ''}${flags.length ? ', ' + flags.length + ' red flag(s): FAIL' : ''}`);
}
process.exit(fail ? 1 : 0);
