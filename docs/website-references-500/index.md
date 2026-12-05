# Website references 500+ — breakdown library (2026-12-04)

The 552-site reference library (Simple 332 · Advanced 186 · Premium 3D 34),
measured once per homepage on 2026-12-04, plus deep teardowns of the Top 30
(10 per category). Techniques and structures only: no models, fonts, copy,
code or photos were taken from any site, and screenshots of other people's
sites are never committed here (private study notes only).

## Files

| File | What |
|---|---|
| [breakdowns.csv](breakdowns.csv) | All 552 structured breakdowns: fetch status, title, headings, fonts, approximate colours + harmony, tech signals (three/gsap/lenis/canvas/video), buttons/search/nav, privacy/terms/contact link presence (pattern only), reduced-motion CSS, HTML size. Every row labels measured vs inference; failures stay failures. |
| [pattern-synthesis.md](pattern-synthesis.md) | Recurring structures, colour families, animation/tech patterns, button/search patterns and 3D techniques per tier, with real counts from the CSV. |
| [deep-teardowns/index.md](deep-teardowns/index.md) | Top-30 deep teardown cards (judgment half complete; measured half unavailable in the sandbox — see the method note in the index). |
| [scripts/breakdown-fetch.mjs](scripts/breakdown-fetch.mjs) | The polite one-visit fetcher that produced the CSV (Node >= 22, no dependencies, resume-safe). |
| [legal-templates/privacy-template.md](legal-templates/privacy-template.md) | Original privacy-page template with placeholders (not legal advice). |
| [legal-templates/terms-template.md](legal-templates/terms-template.md) | Original terms template with placeholders (not legal advice). |
| [legal-templates/contact-template.md](legal-templates/contact-template.md) | Original contact-page template with placeholders. |

## Run counts (2026-12-04, single polite visit per homepage)

`ok 511 · fetch-error 27 · http-error 8 · blocked-429 3 · blocked-403 3 = 552`

Blocked, dead and timed-out sites were recorded, never retried or substituted.

## Taste-matched subset (2026-12-04)

The owner rejected this library's Top 30 as not his taste and gave
@ayzz.thedesigner + @uidesignmahsa instead. The taste-matched round —
114 live sites (36 filtered from this 552 + 78 new), 15 deep cards, app UI
patterns — lives in [../taste-profile/TASTE-PROFILE.md](../taste-profile/TASTE-PROFILE.md).
Start there for product-hero or app work; this library remains the wide pool.

## How to use

1. Pick 3-5 references per project with
   [award-winning-reference-research](../../skills/award-winning-reference-research/SKILL.md);
   this library is the pool, not the study.
2. Tear the picks down with
   [award-site-teardown-method](../../skills/award-site-teardown-method/SKILL.md)
   on a networked machine so the measured half (weight, fonts, palette by
   area, motion timing) is real.
3. Lock structure before building with the pre-build map in
   [build-spec-and-storyboard](../../skills/build-spec-and-storyboard/PRE-BUILD-MAP.md),
   colours with [colour-systems](../../skills/colour-systems/examples/combinations-30.md),
   and 3D moments with
   [motion-graphics-blender](../../skills/motion-graphics-blender/scripts/GLB-EXPORT.md).

## Not verified

JS-rendered content, rendered colours/layout, animation quality and fps,
WebGL scene content, phone rendering, performance and accessibility trees were
not measured by the static fetch. Per-site colour or award claims still need
the rendered teardown pass; the library's source verification limits
(Awwwards list-extracted, FWA listing-candidates) are recorded in the CSV's
`field_basis` column and in `pattern-synthesis.md`.
