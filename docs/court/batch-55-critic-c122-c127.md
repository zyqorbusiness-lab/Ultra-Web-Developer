# Court: batch 55, critic challenges C122-C127

FINAL RULING per challenge (defence, prosecution and judge are the critic's text and the answers below).

- C122 vendor/three: UPHELD. three r170 replaced by r187 (three.module.min.js plus three.core.min.js, minified with esbuild from the published build files, import repointed to the core file). RGBELoader renamed HDRLoader (deprecated in r187), PCFSoftShadowMap changed to PCFShadowMap. Pages re-run in headless Chromium (software GL) at 1440 and 390: threejs example and humdinger index give 0 console errors and warnings. model-optimisation-phone verify.mjs NOT run (needs sharp and npm three). The two copies (vendor/three and the threejs examples) stay: the example folder must run on its own.
- C123 Drive citations: UPHELD. Every "owner's Drive" and section citation removed or replaced by "owner rules (private notes, not in this repo)". Grep is empty outside court, CHANGELOG, awwwards-sotm and guidance.
- C124 P041/Hotcoal in playbook, brief example, credits-check: UPHELD. The example brief is now a fresh fictional one (Kettle & Co, concept). Judge note: it still uses a different shape than brief.mjs expects, so brief.mjs --check does not read it. Not fixed here. P041 remains inside interactive-product-configurator, which has its own court queued.
- C125 repo pointers: UPHELD. The old repo (best-website-designer) does exist, but this repo is the toolkit, so degit lines, credit.json files and User-Agent strings now point to Ultra-Web-Developer (skills/liquid-glass-ui and skills/qa-harness trees return 200). docs/owner-rules sections 10 and 11 rewritten as owner rules without the portfolio repo pointer. README and AGENTS keep the one line that says where the skills came from. The qa-harness fixtures and tests/component-links.test.mjs are left as they are (tests pass; fixtures are test data).
- C126 N0/A0 ids in liquid-glass-ui example: REJECTED as no finding. Grep for N0xx, A0xx, P0xx is empty.
- C127 fx-* parts at 390: see table. Two real a11y fails (no visible focus ring on fx-prompt and fx-search) fixed. fx-search overflowed 6 px at 390 (glow inset); fixed. fx-tabs contrast 1.00:1 is a checker false positive: text sits on a clip-path pill sibling that the checker cannot see; measured colours are rgb(10,13,20) on rgb(90,185,252). No part cut.

| part | console errors 1440/390 | overflow 390 | a11y-check (only lab-page "no h1" remains) | copy-lint |
|---|---|---|---|---|
| all 20 fx-* | 0 / 0 | 0 px (fx-search was 6, fixed) | pass after fixes; fx-tabs false positive | 0 FAIL; WARN on avatar 1, feature-card 2, globe 1, tabs 3 |
