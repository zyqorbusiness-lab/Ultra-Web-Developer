# Court: skill threejs-3d-premium

Status: proposed-keep-with-fixes (critic round pending)

## DEFENCE
Renderer defaults, HDRI plus rig lighting, PBR material recipes, contact shadow, portrait framing, scroll camera beats, finish studio, no-WebGL poster, budgets and a tiers table. The example runs on the vendored three.js r187 and passes its own self-tests.

## PROSECUTION
- Named-person and chat attributions ("Sujon's rule", a dated phone-parity message, "his rule", "owner rule" x8, a Sources list of dated WhatsApp messages and private notes).
- Seven worked builds tied to dated sessions and to deleted material (Tally Pad, Rootline Citrus, Longway/Plinth/Kilnfold, a pizza scene, Rise/Carmine, a Warby Parker concept under site/showcase/, the CONCEPTS_300 catalogue, a scroll-3d-stage component).
- Description and Sources claimed a "real CC0 scan" demo and a Ceramic Vase credit; the demo is a vase built in code. The HDRI credit file carried a private-path note.
- Rules text said "real models only, no code-made look" while section 2 allows generated and code-built models.

## JUDGE
Keep, rewritten. Chat and owner wording became "house rule"; dated and deleted-site material is cut. Reusable technique was kept and renumbered: section 18 (product modelled in code, camera keyframes, setViewOffset framing, phone distances, CLS trap, QA list), 19 (glass pitfalls table), 20 (scroll-scene review habits, including the DOM-anchored camera). Citrus/lathe/landscape recipes tied to deleted builds were cut; only claims that were generic and not already in sections 4 to 13 were ported. Rules now match section 2 (a real or cleaned-up model, never a generic placeholder). Description, Sources and CREDITS match what the demo contains. Private-path note removed from the HDRI credit file.

## CHALLENGES
- C168 upheld: the example carried a byte-identical 2.5 MB copy of three r187 (diff -rq against vendor/three: identical). Deleted it, import map now points at ../../../vendor/three/, new tests/single-three-copy.test.mjs fails on a second three.module*.js or an import map pointing elsewhere. studio_1k.hdr kept. Example re-run at 1440 and 390: 0 errors, self-test 5/0.
- C169 upheld: free-limit and reset columns cut from the generator table (they came from an owner note, never checked). Kept names and links with "limits change, read the site's page". Meshy kept: its pricing page https://www.meshy.ai/pricing was readable on 8 Dec 2026 (free plan 100 monthly credits, CC BY 4.0 with attribution listed). "owner decision" attribution rewritten as the repo's rule. grep "not verified" across skills/: what remains is the report-template feature of qa-harness, anti-ui-slop, gravitas, kit handoff, model-optimisation example, award-refs script, and a "Not verified here" section in motion-graphics-blender GLB-EXPORT.md; no leftover unverified claim.

- C172 upheld: added `<link rel="icon" href="data:,">` to the example and to all 94 full html pages that lacked one (examples, components, showcase, starters, demos; fragments without a head are untouched). New tests/favicon-sweep.test.mjs fails on any page with a <head> and no icon link (docs/court and generated qa-harness reports are excluded).
- C173 upheld: numbers now come from the READMEs read 8 Dec 2026. TRELLIS (microsoft/TRELLIS) asks for at least 16 GB GPU memory, not 24 as I had it. Hunyuan3D-2.1: 10 GB VRAM shape, 21 GB texture, 29 GB both.

## FINAL RULING
Pending critic round

## Live test (local, 8 Dec 2026)
Served the example from a plain static server, headless Chromium (software GL), no console errors, no failed requests, no 4xx at 1440x900 and 390x844; self-test 5 pass 0 fail, 102,402 triangles, 3 draw calls; screenshots read at both sizes. Note: the 1440 vase shows a long soft shadow to the left, which is the key-light direction, not a bug I found.

Critic round closed 9 Dec 2026 (accepted via main, batches A/B/C and C101): FINAL RULING: keep.
