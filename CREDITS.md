# Credits

## Upstream projects

| What | Who | Licence | Where in this repo |
|---|---|---|---|
| Modern Web Guidance | Google LLC + Chrome / Edge / Firefox / MDN stewards | Apache-2.0 | `guidance/` (vendored npm 1.0.4, unmodified; `guidance/VENDORED.json`, `guidance/THIRD_PARTY_NOTICES`) |
| Design skills, components, docs | Sujon Hoque (Zyqor Studio) | MIT | `skills/`, `components/`, `docs/`, `tools/`, `tests/` |
| GSAP + ScrollTrigger | GreenSock / Webflow | GreenSock Standard "No Charge" Licence (not MIT), https://gsap.com/standard-license, read 8 Dec 2026 | `vendor/gsap.min.js`, `vendor/ScrollTrigger.min.js`, a copy in `skills/motion-and-scroll-storytelling/examples/vendor/` |
| Lenis, three.js | darkroom.engineering, three.js authors | MIT | `vendor/lenis.min.js`, `vendor/three/` |
| scroll-world (engine rules adapted) | cyw | MIT | named in the skills that adapt it |
| Gravitas (six invariants adapted) | udaysharmadev | MIT | `skills/gravitas-thinking/` (the agreements and verification order; runtime not vendored), referenced in `WORKFLOW.md` and `AGENTS.md` |
| Taste Skill (design-taste-frontend) | Leonxlnx | MIT | `skills/taste-skill/` (vendored from github.com/Leonxlnx/taste-skill) |
| Emil Design Engineering (3 of 21 sub-skills) | Emil Kowalski | MIT | `skills/emil-design-engineering/` (vendored from github.com/emilkowalski/skills, commit f2a50de, trimmed 8 Dec 2026) |
| Web Design Guidelines | Vercel | MIT (per upstream README) | `skills/accessibility-and-reduced-motion/` appendix + `references/command.md` (from github.com/vercel-labs/agent-skills; merged A594) |
| Uizze | its owner | n/a | pointer skill only, nothing vendored |

## Bundled assets (components/_shared/assets/)

Each file has a machine-readable `<file>.credit.json` next to it.

| Asset | Author | Licence |
|---|---|---|
| Bricolage Grotesque, Archivo, Instrument Serif, JetBrains Mono (woff2) | Mathieu Triay / Omnibus-Type / R. Fuenzalida & J. Egstad / JetBrains | SIL OFL 1.1 |
| Component demo thumbnails (12 concept stills) | Zyqor Studio (own renders) | MIT |
| Component preview images | Zyqor Studio (own work) | MIT |

## Skill-level and component-level credits

Every skill folder and every component folder carries its own README and, where
applicable, its own CREDITS.md / credit files listing the specific sources,
inspirations and licences for that piece. The per-file credit JSONs are the
source of truth; this file is the summary.

## Licence review status

Every third-party file shipped here carries a `*.credit.json` checked by `tools/credits-check.mjs`. Fonts are OFL or similar; no stock footage is included.

## Provenance decision (6 Dec 2026)

`*.credit.json` `source_url` fields stay. They are internal provenance records
used by the credit gate (`tools/credits-check.mjs`) and by agents, not
reader-facing links. Owner's call: keep whatever stops agents getting
confused.
