#!/usr/bin/env node
// palette-search.mjs: search the checked colour combinations in examples/combinations.json.
//   node palette-search.mjs bar night            words match name, feel and "suits"
//   node palette-search.mjs --mode deep          only deep or only light canvases
//   node palette-search.mjs --hue 170            nearest accent/canvas hue families first (degrees, 0-360)
//   add --json for machine output. Exit 0 with matches, 1 with none (then build one: palette.mjs --seed <hue> --mode <light|deep>).
// Every entry in the dataset passes palette.mjs --check (tests/palette-dataset.test.mjs enforces it).
// MIT, Zyqor Studio (Sujon Hoque) 2026.
import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hexToRgb, rgbToOklch } from './palette.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(here, '../examples/combinations.json'), 'utf8'));
const a = process.argv.slice(2);
const opt = (k) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : undefined; };
const words = []; for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) { if (!['--json'].includes(a[i])) i++; } else words.push(a[i].toLowerCase()); }
const mode = opt('mode'), hue = opt('hue') !== undefined ? Number(opt('hue')) : null;
const hueOf = (hex) => rgbToOklch(hexToRgb(hex))[2];
const dist = (x, y) => { const d = Math.abs(x - y) % 360; return d > 180 ? 360 - d : d; };
let res = data.filter((p) => !mode || p.mode === mode).map((p) => {
  const hay = [p.name, p.feel, ...p.suits].join(' ').toLowerCase();
  const hits = words.filter((w) => hay.includes(w)).length;
  return { ...p, hits, hueDist: hue === null ? null : Math.min(dist(hue, hueOf(p.canvas)), dist(hue, hueOf(p.accent))) };
}).filter((p) => !words.length || p.hits > 0);
res.sort((x, y) => (y.hits - x.hits) || (x.hueDist ?? 0) - (y.hueDist ?? 0) || x.id - y.id);
if (a.includes('--json')) console.log(JSON.stringify(res, null, 1));
else if (!res.length) console.log('no checked combination matches; build one: node skills/colour-systems/scripts/palette.mjs --seed <hue> --mode <light|deep>');
else for (const p of res) console.log(`#${p.id} ${p.name} [${p.mode}] canvas ${p.canvas} ink ${p.ink} accent ${p.accent}  suits: ${p.suits.join(', ')}`);
process.exit(res.length ? 0 : 1);
