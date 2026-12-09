# Court: tools/, vendor/, examples/ (batch 87)

## DEFENCE
validate.mjs, credits-check/build, guidance wrapper and update-guidance are used by `npm run validate`, the tests and the docs. vendor/ holds the libraries the skill examples and showcase load (gsap 3.15.0, ScrollTrigger, Lenis 1.3.27, three). examples/react-framer-motion is the one React route; `vite build` on a fresh `npm install` of a copy on 8 Dec 2026 succeeded, and the built page rendered at 1440 and 390 with 0 console errors and no horizontal overflow (229 characters of text).

## PROSECUTION
- tools/join-parts.mjs and tools/parts.json: the manifest lists zero files (`"files": []`); the tool rebuilds split 3D parts that no longer exist (all bundled models were removed) and the package.json script, README, skills/README and model-optimisation-phone pointed at it. Dead machinery.
- tools/serve.mjs: no script, doc or test calls it.
- vendor/matter.min.js (84 KB, matter-js 0.20.0): no file references it.
- examples/react-framer-motion: "Beast" product name in the page title, h1 and package name, and "owner-taste" wording.

## JUDGE
DELETE join-parts.mjs, parts.json, serve.mjs, matter.min.js and the package.json script; fix the four pointers (README tools line, skills/README, model-optimisation-phone SKILL and checklist). KEEP the rest. React example: renamed to "react-framer-motion-example", title and h1 "React + framer-motion", wording "product-hero patterns".

## CHALLENGES
(none yet)

## FINAL RULING
Pending critic round

## Round 2 (batch 88): C184-C186
- C184 upheld, fixed by updating, not pinning: gsap and ScrollTrigger 3.15.0 to 3.15.1, Lenis 1.3.27 to 1.3.30, copied from the npm packages (`npm pack`, byte-identical to the copies already in skills/motion-and-scroll-storytelling/examples/vendor). three stays r187 (npm 0.187.0). vendor/README.md now holds a version table; tests/vendor-versions.test.mjs fails when a banner stops matching it (both the vendor/ copy and the skill example copy; three checked by revision). Re-rendered after the update at 1440 and 390: humdinger (index and m.html) and the motion-and-scroll example, 0 console errors, no horizontal overflow, gsap reports 3.15.1 in the example.
- C185 upheld. I read https://gsap.com/standard-license on 8 Dec 2026 (effective 30 Apr 2025, last modified 30 May 2025). vendor/README.md, NOTICE and CREDITS.md now name it as the GreenSock Standard "No Charge" Licence, not MIT, with the prohibited-use limit (no visual animation builder competing with Webflow) and a statement that this repo is a code kit. The README line that listed Matter.js (deleted file) is fixed. NOTICE paths that pointed at a removed folder (`components/_shared/vendor/three/`) now point at vendor/.
- C186: updated first. `npm run update-guidance` took modern-web-guidance from 1.0.0 to 1.0.4 (content build 2026_12_03-43a3eefc, upstream npm latest on 8 Dec). Counts re-taken: 215 raw files, 214 unique (one alias), up from 209/208; categories that changed: performance 29, ui-behaviors 39, ui-components 25, js 6. Updated in README (2), docs/INTEGRATION.md, validate.mjs message, premium-website-playbook SKILL (its "38 skills and 203 guides" was already stale, now 43 and 214) and route.mjs comment, CREDITS, NOTICE. Two guides that were replaced upstream (interest-triggered-tooltips, soft-edge-content-fade) are not referenced anywhere in the repo. Greps over guidance/skills after the update: "Inter" 0 files, "Space Grotesk" 0, "Roboto" 0, "Poppins" 0. "2024": 92 files, 170 hits; "2025": 113 files, 234 hits. I sampled the hits: all are browser-support release dates in upstream's baseline lines (for example "Chrome 129 (Sep 2024)"), which are facts about when features shipped, not dated advice; I did not delete any guide. I did not read all 214 guides in full, so a guide that conflicts with a skill rule in prose is not ruled out.
