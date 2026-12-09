---
name: model-optimisation-phone
description: Turn one glTF/GLB into ONE optimised GLB that desktop and phone both load and that looks identical, then prove it with pixel-measured side-by-side renders. Use it before any 3D model goes on a website, especially when the phone build must keep the desktop quality.
when_to_use: "a 3D model is too heavy for the web or for phones", "the phone build should show the same model", "compress this GLB without losing quality", before shipping any three.js / model-viewer page
license: MIT (code and text). The example model is not bundled; see example/CREDITS.md for the source of the recorded results.
version: 1.0.0
---

# Model optimisation for phone

**The rule this skill exists for** (house rule, Oct 2026): mobile gets the same premium model as desktop. Size is negotiable, looks are not. Compress it so nobody can see a difference.

So the job is never "make it small". The job is: **make it as small as it can be while a pixel comparison still says IDENTICAL**, and ship that one file to both builds.

```
in.glb / in.gltf ──► optimise.mjs ──► out.glb ──► verify.mjs ──► IDENTICAL? ──► ship the same file to index.html and m.html
                     (guards, report,              (desktop + 390 px renders,
                      budget, validator)            close-ups, PSNR, crops)
```

## 1. Install (once)

```bash
npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
npm i -D playwright-core three gltf-validator && npx playwright install chromium-headless-shell   # for verify.mjs
# optional, only for --textures ktx2: KTX-Software 4.3+ (the `ktx` command) from github.com/KhronosGroup/KTX-Software/releases
# optional, only for --geometry draco: npm i draco3dgltf
```
Or run `npm install` inside this folder (package.json lists them).

## 2. Optimise

```bash
node starter/optimise.mjs model.gltf model.glb --budget 14MB
```
What it does, in this order (every step is lossless unless named):
1. `dedup`, `prune`, `instance`, `resample`, `weld` (exact duplicates only). **No simplify.**
2. Textures: resized only if bigger than `--max` (2048), Lanczos3, never upscaled. `--max-for "<regex>=1024"` lowers parts that are small on screen.
3. Texture encoding by what the map *is*:

| map | `--textures webp` (default) | `--textures ktx2` | never |
|---|---|---|---|
| base colour, emissive (sRGB) | WebP q92 | UASTC (RDO 1) + zstd | quality < 85; ETC1S unless `--allow-etc1s` |
| ORM / roughness / metal / AO (data) | WebP q92 | UASTC (RDO 1) + zstd | quality < 88 |
| **normal maps** | **WebP near-lossless (40)** | **UASTC, no RDO** | **lossy WebP, ETC1S, JPEG 4:2:0** |

4. Geometry: meshopt (`EXT_meshopt_compression`) with **16-bit positions, 12-bit normals, 14-bit UVs**. `--geometry draco` uses the same bits.
5. Writes `out.glb`, a `out.report.json`, prints before/after size, triangles, draw calls, every texture, estimated GPU texture memory, glTF validator result, budget PASS/OVER.

Exit codes: 0 ok, 2 over budget (nothing lowered automatically), 3 refused settings, 4 validator errors.

### Guards (why it refuses things)
The script stops with `REFUSED (nothing written)` when you ask for a setting we have watched break a model:

- `--simplify` → refused unless `--i-accept-shape-change`. In an earlier project (round 1) the car body got wrinkles from simplify + weld.
- normal bits < 10, position bits < 14, UV bits < 12 → refused. Round 1 used 8-bit normals: soft, blotchy knit on the shoe.
- lossy WebP on normal maps → refused unless `--allow-lossy-normals`. Measured on the Flight Helmet leather normal map (2048 px): lossy WebP has a **mean error of 3.1-3.4 degrees and a 99th percentile of 17 degrees at q90, q95 and even q100**, because WebP lossy always stores colour at half resolution (4:2:0) and a normal map keeps X and Y in colour channels. Near-lossless 60: mean 0.55, p99 1.3 degrees. UASTC: mean 1.3, p99 6.5. ETC1S: mean 4.6, p99 23.5.
- texture `--max` below 1024 → refused unless `--allow-small-textures`. A hero model on a 390 px phone at DPR 2-3 covers 780-1170 device pixels.
- colour quality < 85 / data quality < 88 → refused unless `--allow-low-quality`.
- `--unsafe-demo` writes the file anyway with a warning (only for before/after demos like the table below).

### Never run plain `gltf-transform optimize`
Its defaults (glTF Transform 4.5) are `--simplify true`, `--join true`, `--flatten true`, `--palette true` (merges materials) and lossy texture compression on every slot, normal maps included. Fine for a game prop at a distance, wrong for a premium close-up. `starter/recipe.sh` is the same safe recipe as plain CLI commands, with those switched off.

## 3. Verify (the proof)

```bash
node starter/verify.mjs model.gltf model.glb --views views.json --out verify/
```
It serves both files on a local port, opens one headless Chromium, and renders **both files with the same viewer (`loader.js`), camera, HDRI and tone mapping**:
- desktop 1440x900 at DPR 1, phone 390x844 at DPR 3 (capped to 2 by the loader, like the real page);
- a full view plus close-ups (three automatic ones on the biggest meshes, or your own `views.json`);
- per view: PSNR and the % of pixels whose colour moved by more than 12/255, plus a x8 difference image.

**Pass mark: every view >= 38 dB PSNR and <= 1% changed pixels.** Output: `verify.json` (verdict IDENTICAL / VISIBLE CHANGE, exit code 0 / 5), `compare_closeups.jpg` (original | optimised | difference), `compare_desktop_phone.jpg`, `compare_closeup_desktop_phone.jpg`.

On a shared machine run one browser at a time: `flock -w 1200 /tmp/chrome.lock node starter/verify.mjs ...` (the script also waits up to `--wait` seconds for other headless Chromes).

If the verdict is VISIBLE CHANGE: look at the difference image, find the part, raise that part (`--max-for` back up, near-lossless normals, higher quality), run again. Never ship a VISIBLE CHANGE file to the phone build.

## 4. Load it (desktop and phone, same file)

`starter/loader.js` (`createViewer`) is the three.js viewer both builds use:
- `GLTFLoader` + `MeshoptDecoder` + `DRACOLoader` + `KTX2Loader` (transcoder paths are options; copy `three/examples/jsm/libs/basis/` and `libs/draco/gltf/` next to your page);
- HDRI through PMREM, ACES filmic, sRGB output, a soft contact shadow from one 128 px canvas (no shadow maps);
- **lazy**: loads when the stage comes within 300 px of the viewport; **pauses** off-screen and in hidden tabs; renders **only when something moves** (idle = zero frames = cool phone);
- **DPR capped at 2** (the only difference between phone and desktop), `antialias: true` on both;
- portrait screens fit the model by width, landscape by height;
- drag to turn with `touch-action: pan-y` (the page still scrolls on phones); named views with an expo-out tween (520 ms), instant with `prefers-reduced-motion`; a short idle spin that stops after 8 s or on first touch;
- poster image fallback when WebGL is missing or the context is lost.

```js
import { createViewer } from './loader.js';
const v = createViewer({ el: document.querySelector('.stage'), model: 'models/helmet.glb', hdr: 'studio_1k.hdr',
  decoders: { draco: '/node_modules/three/examples/jsm/libs/draco/gltf/', basis: '/node_modules/three/examples/jsm/libs/basis/' },
  poster: 'img/poster.webp', views: { detail: { at: [0.03, 0.27, 0.13], theta: 0.3, phi: 1.4, r: 0.27 } } });
v.ready.then(() => v.goTo('detail'));
```

## 5. Choosing WebP or KTX2
- **WebP** is the download winner: on the Flight Helmet (CC0, Khronos) `optimise.mjs` gave 13.76 MB from 46 MB, validator 0 errors, and `verify.mjs` said IDENTICAL (worst view 43.6 dB, 0.235% changed; run again 8 Dec 2026 with three r187). The browser decodes WebP to full RGBA: the helmet's 15 maps (12 at 2048 px, 3 at 1024) add up to about **272 MB of GPU memory** (the report's estimate, reproduced on 8 Dec).
- **KTX2 (UASTC)** keeps textures compressed on the GPU (about 68 MB for the same maps) but the download grew to 35.7 MB, and ETC1S on colour failed the check. These two KTX2 figures are from an Oct 2026 run and were not re-run on 8 Dec 2026.
- Rule of thumb: start with WebP. If the report's GPU estimate is over ~200 MB, or a phone tab reloads or crashes, first lower parts that are small on screen with `--max-for` (check with verify), then consider `--textures ktx2` and accept the bigger download.

## 6. Budgets
A budget is a guard, not a target. When `--budget` is exceeded the script lists the biggest textures and the safe options, and exits 2 without touching quality. Per-tier own-file budgets are in [premium-tiers-normal-advanced-premium](../premium-tiers-normal-advanced-premium/); a hero model that cannot pass verify under its budget gets a bigger budget, not a softer texture.

## 7. What we measured, Oct 2026 (not reproducible here)
A home page with six desktop models was made lighter in three passes on models that are not in this repo. Halving every map to 1024 px, or lossy normals, gave VISIBLE CHANGE on close-ups (about 30 to 33 dB, 2.6 to 4.5% of pixels moved) even though full views scored 45 to 48 dB. Resizing **only the roughness / metal / occlusion maps** to 1024 px WebP q92 and leaving colour and normals untouched passed on four of six models and saved 10 to 45% each; it failed on one model whose occlusion map carries painted detail, so check each model. The finding to keep: **close-ups are the test, a full view alone will call a bad change fine.** The per-model numbers are not republished because the files are not here.

### The recipe (data maps only)
`starter/data-maps-1024.mjs`:
```js
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { textureCompress } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
const [src, out] = process.argv.slice(2);
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(src);
await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 92,
  resize: [1024, 1024], slots: /^(metallicRoughness|occlusion)/ }));
await io.write(out, doc);
```
Then, for every file: `node starter/verify.mjs original.glb out.glb --out verify/<name>`. Ship only the IDENTICAL ones.

### Order of moves when a page is too heavy
1. Is the model loaded before anyone can see it? Lazy-load first (zero quality cost).
2. Data maps (roughness, metal, occlusion) to 1024: usually IDENTICAL, saves 10-45 % per model.
3. A part that is small on screen (`--max-for "<regex>=1024"`), verified.
4. Only then colour or normal maps, and expect VISIBLE CHANGE.
5. If nothing passes, the budget grows. The look does not shrink.

### Gotchas met on the day
- `gltf-transform resize` has no `--slots` (it has `--pattern` on texture names, and names differ per model). Use `textureCompress({ slots })` in a script, as above.
- Re-encoding an already-lossy WebP adds a second generation of loss. Only touch the maps you mean to change; pass C leaves colour and normal bytes untouched.
- `--allow-flagged` credits check still has to pass: add one line to the model's `.credit.json` `changes` saying what was resized and when.

## Files
- `starter/optimise.mjs`: the optimiser (guards, report, budget, validator).
- `starter/verify.mjs`: the proof renders and metrics.
- `starter/loader.js`: the three.js viewer for desktop and phone.
- `starter/recipe.sh`: the same recipe as glTF Transform CLI commands.
- `starter/data-maps-1024.mjs`: the data-maps-only pass from section 7.
- `starter/studio_1k.hdr`: the studio HDRI the checker lights with (Poly Haven, CC0).
- `example/`: recorded results of the Flight Helmet (CC0) run: `report.json`, `verify.json`, `screens/`. The model and the demo page are not bundled; download the model from Khronos to reproduce.
- `checklist.md`: what "done" means.

## Lessons this is built on
From an earlier 14-model project, round 1 to round 2: round 1 simplified meshes, halved textures to 1024 at low WebP quality and used 8-bit normals, and the phone got a cheaper `-m` file. It looked soft and jaggy on close-ups. Round 2 rebuilt every model from full-resolution sources (no simplify, 2048 px WebP q90-92, meshopt 16/12/14) and the phone loaded the same file with the same HDRI, DPR 2 and antialiasing. This skill keeps round 2 and fixes the one thing round 2 still did wrong: lossy WebP on normal maps (measured: VISIBLE CHANGE, 36.2 dB on the leather close-up).
