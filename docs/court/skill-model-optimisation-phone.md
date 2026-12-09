---
type: court-verdict
status: proposed-keep
---
# model-optimisation-phone

## DEFENCE
One working pipeline (optimise.mjs, verify.mjs, recipe.sh, loader.js) with guards (no simplify/join, normal maps near-lossless) plus a measured example. Nothing else in the repo covers shipping a GLB to phones without a visible change.

## PROSECUTION
3.5 MB (1.9 MB example screenshots, 1.7 MB starter incl. a 1k HDR); example needs a downloaded Khronos model; a chat attribution in the opening line.

## JUDGE
Keep, with a size review pending. Chat attribution replaced by "the owner". Ran starter/optimise.mjs on 8 Dec 2026 after `npm i` in a copy: on a synthetic 2-triangle GLB with one 2048 px texture it produced a valid output (validator 0 errors, 0 warnings, budget PASS, triangles unchanged). That proves the script runs, not that real models look identical; verify.mjs (pixel compare, needs a browser and a real model) was not rerun here. Example screenshots may be trimmed in the size pass.

## CHALLENGES
C49 (critic): UPHELD. example/CREDITS.md no longer claims vendor/three r170; three is a devDependency, bumped to ^0.187.0 in package.json, and verify.mjs with loader.js ran against r187 with 0 console errors. Fonts/img/models lines that implied files not shipped removed. SKILL decoders path in the loader snippet now points to node_modules.
C50 (critic): UPHELD. Section 7 is now a short "what we measured, Oct 2026, not reproducible here" note; the per-model tables are gone; the close-ups finding and the data-maps recipe stay. KTX2 numbers (68 MB, 35.7 MB) are marked not re-run.
C51 (critic): DONE. Downloaded Flight Helmet (CC0) from Khronos on 8 Dec 2026, ran optimise.mjs: 13.76 MB from 46 MB, 94,722 tris unchanged, GPU memory about 272 MB, validator 0 errors, budget PASS. verify.mjs (views full + goggles, three r187, desktop and phone): IDENTICAL, worst 43.6 dB and 0.235% changed, 0 console errors. Saved as example/verify-2026-12-08.json. Only 2 of 4 views were run because the sandbox has 1 CPU and software GL; the Oct verify.json (4 views) stays.
C52: handled in motion-graphics-blender verdict.

## FINAL RULING
proposed-keep
