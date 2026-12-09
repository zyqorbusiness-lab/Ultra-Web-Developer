# vendor/

Third-party browser libraries used by the skill examples, components and showcase. Each is loaded from here so builds and demos work offline. Versions were compared with npm latest on 8 Dec 2026 and updated to match.

| File | Library | Version | Licence |
|---|---|---|---|
| `gsap.min.js` | GSAP | 3.15.1 | GreenSock Standard "No Charge" Licence |
| `ScrollTrigger.min.js` | GSAP ScrollTrigger | 3.15.1 | GreenSock Standard "No Charge" Licence |
| `lenis.min.js` | Lenis | 1.3.30 | MIT |
| `three/` | three.js (module, core, addons; `addons/utils/SkeletonUtils.js` copied from three@0.187.0 because GLTFLoader imports it) | r187 | MIT |

`tests/vendor-versions.test.mjs` fails if the version banner inside any of these files stops matching this table (it also checks the copy under `skills/motion-and-scroll-storytelling/examples/vendor/`). To update: replace the file from the npm package's `dist/`, change the table, run the tests.

## GSAP licence

GSAP and ScrollTrigger are **not MIT**. They are under the GreenSock Standard "No Charge" Licence, https://gsap.com/standard-license (effective 30 April 2025, last modified 30 May 2025; read 8 Dec 2026). In short: free for use on any website or web app, commercial use included, with no fee. The licence prohibits use in tools that let people build visual animations without code and compete with Webflow's visual animation builder, and forbids removing the notices in the files. This repository is a code kit and must stay that way: it must not turn into a visual animation builder. The notice at the top of each file stays as shipped. If you are unsure whether your own product is a prohibited use, read the licence and ask GreenSock.
