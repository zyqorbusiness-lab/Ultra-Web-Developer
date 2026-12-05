# GLB export notes — configurator-ready models from these Blender scripts

How to take a model built by `product_hero.py` (or any scene here) to a web-ready GLB
that the [model-optimisation-phone](../../model-optimisation-phone/SKILL.md) pipeline can
compress and verify. Everything here is original/primitive-built — no external models,
textures or HDRIs, so there is nothing to clear beyond our own credit file.

## 1. Export from Blender (what `product_hero.py --glb` already does)

1. **Product parts only.** Backdrop, floor, lights, camera and aim empties stay out:
   the script selects the product meshes and exports with `use_selection=True`.
2. **Transforms applied.** Scale and rotation are baked (`transform_apply(rotation=True, scale=True)`)
   before export, and modifiers are applied on export (`export_apply=True`, e.g. the cap bevel).
   Locations stay as authored, with the product root at the world origin — configurators
   orbit around the origin, so keep the model centred on it and sitting on Z=0.
3. **Format:** `export_format="GLB"`, Y-up (`export_yup=True`, the glTF default).
4. Check the result before optimising: file starts with the `glTF` magic, and the script
   prints byte size + part count. The 2026-12-04 verification export was 157,112 bytes, 8 parts.

Manual equivalent in Blender: select the product meshes → Ctrl+A → Apply Scale + Rotation →
File → Export → glTF 2.0 (.glb), tick *Selected Objects* and *Apply Modifiers*.

## 2. Optimise for phone (repo recipe — do not improvise)

Use the model-optimisation-phone starter, which encodes the measured safe settings
(meshopt `EXT_meshopt_compression` at 16-bit positions / 12-bit normals / 14-bit UVs,
no simplify, guarded texture rules):

```bash
cd skills/model-optimisation-phone && npm install   # once; needs network
node starter/optimise.mjs model.glb model-opt.glb --budget 4MB
node starter/verify.mjs model.glb model-opt.glb --out verify/   # must say IDENTICAL
```

- **Never run plain `gltf-transform optimize`** — its defaults simplify, join, flatten and
  lossy-compress normal maps (see that skill, §2 "Never run plain…").
- **Pass mark (verify):** every view ≥ 38 dB PSNR and ≤ 1% changed pixels, close-ups included.
  A VISIBLE CHANGE file never ships to the phone build.
- **Budgets (planning numbers, that skill §6):** NORMAL 1.5 MB · ADVANCED 4 MB · PREMIUM 12 MB
  per concept. Over budget → the optimiser exits 2 and lists options; the budget grows,
  the look does not shrink.
- **Textures:** start with WebP (download winner). Move to KTX2 (UASTC) only if the report's
  GPU-memory estimate exceeds ~200 MB or a phone tab reloads (that skill §5).

## 3. meshopt / KTX2 tools — availability on the build VM (checked 2026-12-04)

| Tool | Status here | Command when installed |
|---|---|---|
| `gltfpack` (meshoptimizer CLI) | **not installed** (`which gltfpack` → nothing) | `gltfpack -i model.glb -o model-packed.glb -cc` |
| `toktx` / `ktx` (KTX-Software 4.3+) | **not installed** (`which toktx ktx` → nothing) | `ktx create --format R8G8B8A8_SRGB --encode uastc --uastc-quality 2 in.png out.ktx2` |
| `@gltf-transform/cli` | not installed; `npx gltf-transform` failed (no registry access on this VM) | prefer `starter/optimise.mjs` above over the raw CLI |
| model-optimisation-phone deps | `node_modules` absent — run `npm install` in that skill folder first | see §2 |

Until those are installed, ship the Blender GLB as-is (primitive models are small) and
run §2 on a machine with network access. Do not hand-roll compression flags.

## 4. Credit file (required next to every shipped GLB)

The repo gate (`tools/credits-check.mjs`) requires `<model>.glb.credit.json` beside the GLB.
For an original primitive-built model from `product_hero.py`:

```json
{
  "title": "Product hero bottle (primitive-built)",
  "author": "Zyqor Studio",
  "author_url": "https://github.com/zyqorbusiness-lab/beast-website-builder",
  "source_url": "https://github.com/zyqorbusiness-lab/beast-website-builder/blob/main/skills/motion-graphics-blender/scripts/product_hero.py",
  "licence": "MIT",
  "licence_url": "https://opensource.org/license/mit",
  "attribution": "Product hero model by Zyqor Studio, primitive-built in Blender with product_hero.py, MIT",
  "changes": "exported from Blender 4.2 (transforms applied, modifiers applied); optimised with model-optimisation-phone starter (meshopt 16/12/14)",
  "downloaded": "2026-12-04"
}
```

Update `changes` whenever the optimiser touches the file (that skill §7, gotchas).
If a model ever uses an outside asset instead, follow
[imagery-assets-licensing](../../imagery-assets-licensing/SKILL.md): read the licence on the
owner's page first; unclear, paid or missing licence means skip.

## 6. product_podium.py + colourway_variants.py (added 2026-12-04)

`product_podium.py` (Template E, ayzz "product in a world": podium island + sun disc +
floating accents + saturated flood) exports with `--glb` exactly like §1 — product + podium
meshes only; backdrop, floor, sun disc, floaters, lights and camera stay out.
`colourway_variants.py` is a plain-python3 driver (like `softworld_variants.py`) that renders
the podium scene in 4 saturated colourways (coral · electric-blue · lime · violet), one still
per colourway, plus one GLB per colourway with `--glb`.

**Credits:** both scripts are pure Blender primitives — no external models, textures, HDRIs
or fonts are used, so there are no third-party assets to credit. A shipped GLB from either
script still needs the §4 `<model>.glb.credit.json` (author: Zyqor Studio, MIT), with
`source_url` pointing at `product_podium.py` and `changes` naming the colourway.

## 5. Not verified here

- EEVEE/GPU rendering (Cycles CPU only on this VM), turntable frame sequences at full
  resolution, and loading the exported GLB in a browser viewer/configurator.
- meshopt/KTX2 optimisation + `verify.mjs` IDENTICAL proof (tools not installed, see §3).
