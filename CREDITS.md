# Credits

## Upstream projects

| What | Who | Licence | Where in this repo |
|---|---|---|---|
| Modern Web Guidance | Google LLC + Chrome / Edge / Firefox / MDN stewards | Apache-2.0 | `guidance/` (vendored npm 1.0.0, unmodified; `guidance/VENDORED.json`, `guidance/THIRD_PARTY_NOTICES`) |
| Design skills, components, docs | Sujon Hoque (Zyqor Studio) | MIT | `skills/`, `components/`, `docs/`, `tools/`, `tests/` |
| scroll-world (engine rules adapted) | cyw | MIT | mapped in `docs/beast/SKILLS_SOURCE_MAP.md` |
| three.js | three.js authors | MIT | `components/_shared/vendor/three/` |
| Gravitas (six invariants adapted) | udaysharmadev | MIT | `skills/gravitas-thinking/` (model-neutral skill + per-model adapters; runtime not vendored), referenced in `WORKFLOW.md` and `AGENTS.md` |
| Taste Skill (design-taste-frontend) | Leonxlnx | MIT | `skills/taste-skill/` (vendored from github.com/Leonxlnx/taste-skill) |
| Emil Design Engineering pack | Emil Kowalski | MIT | `skills/emil-design-engineering/` (vendored from github.com/emilkowalski/skills) |
| Web Design Guidelines | Vercel | MIT (per upstream README) | `skills/vercel-web-design-guidelines/` (from github.com/vercel-labs/agent-skills) |
| Uizze, ThinkUI | their owners | n/a | pointer skills only, nothing vendored |

## Bundled assets (components/_shared/assets/)

Each file has a machine-readable `<file>.credit.json` next to it.

| Asset | Author | Licence |
|---|---|---|
| Bricolage Grotesque, Archivo, Instrument Serif, JetBrains Mono (woff2) | Mathieu Triay / Omnibus-Type / R. Fuenzalida & J. Egstad / JetBrains | SIL OFL 1.1 |
| Studio Small 09 HDRI | Sergej Majboroda (Poly Haven) | CC0 1.0 |
| Binoculars model | Derek Wight (Poly Haven) | CC0 1.0 |
| Component demo thumbnails (12 concept stills) | Zyqor Studio (own renders) | MIT |
| Component preview images | Zyqor Studio (own work) | MIT |

## Skill-level and component-level credits

Every skill folder and every component folder carries its own README and, where
applicable, its own CREDITS.md / credit files listing the specific sources,
inspirations and licences for that piece. The per-file credit JSONs are the
source of truth; this file is the summary.

## Licence review status

The source portfolio repo ran a credit audit (519 credit files in the
component/asset audit scope, 2026-10-28 → resolved 2026-10-31; a later audit
counted 713 credit files across the full deployed site tree): Fontshare fonts
were replaced with OFL
alternatives and all Mixkit footage removed. This repo inherits only the
already-cleaned component + skill assets. 101 of the portfolio's other asset
records remain "licence under review" in the source repo; none of those files
are included here.

## Provenance decision (6 Dec 2026)

`*.credit.json` `source_url` fields stay. They are internal provenance records
used by the credit gate (`tools/credits-check.mjs`) and by agents, not
reader-facing links. Owner's call: keep whatever stops agents getting
confused.
