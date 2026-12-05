# Changelog

## 2.0.0 — 2026-12-05 (branch `upgrade/merged-beast`)

Merged beast repo: this toolkit (A) + the owner's portfolio repo
`best-website-designer` (B) merged into one. B's skills were a strict older
subset of A's (verified skill-by-skill), so A stays the base; B contributes
the finished flagship, production assets and proven patterns. Every weak
point from the 2026-12-05 rated inventory was fixed; target was no item
below 8/10.

### Added
- `showcase/zyqor-portfolio/` — owner's flagship site ported byte-identical
  (880 files + 4 joined GLBs): three.js/GSAP/Lenis worlds, scrub-engine,
  13 Lab concepts, phone build. Lab kit gained a skip link. `vercel.json`
  at root (config only, no deploy per owner rule).
- 9 components (28 → 37) extracted from B patterns: `scrub-video`,
  `worlds-sequence`, `liquid-glass-refraction`, `horizontal-gallery`,
  `aurora`, `paper-tear`, `accordion-colour-bars`, `price-odometer`,
  `flavour-flood` — each with demo, Animation + Why-this-tech sections,
  tier-check and preview.
- `library/_assets/models/` — 64 production GLBs (Khronos LOD sets + Lab
  models, header-verified, credited) + models index.
- 9 fonts ported (Cormorant Garamond ×6, JetBrains Mono 400/500,
  Instrument Serif italic) with OFL credits.
- `examples/react-framer-motion/` — React starter (framer-motion 15.0.1,
  MIT, installed at root) mirroring colourway-morph, travelling-product
  and orbit-fan; `vanilla-route.js` documents the `motion` package route
  for static sites.
- `docs/how-the-best-start.md` — sourced playbook of how top premium/3D
  creators start (strategy → colour → structure → 3D → animation → QA)
  + ranked top-topics list.
- `docs/research-playbook.md` — one research route tying taste profile,
  552 breakdowns and teardown method.
- `docs/PROJECTS.md`, `docs/screens/`, `docs/scroll.gif` from B.
- `tools/serve.mjs` + `serve:showcase` script; `tools/parts.json` now
  covers the 5 showcase split GLBs.
- `tests/components-smoke.test.mjs` — Playwright smoke over every component
  demo (38 tests).
- Owner rule §14 "Best tool for each job" in `docs/owner-rules.md`.

### Fixed (weak points from the ratings)
- thinkui-references 3.6 → self-contained free-first research skill;
  anti-ui-slop-uizze 4.0 → 20-tell countable rule set; artcraft-tools 5.0
  → job column + date-stamped maturity; kit-packaging-and-handoff 5.0 →
  full handoff checklist + template; client-delivery-kit 6.8 → owner
  facts filled, unknowns marked OWNER TO CONFIRM.
- vercel-web-design-guidelines 6.6 → inlined top-20 checklist;
  gravitas-thinking 6.6 → one-page checklist + worked examples;
  reference-frame-breakdown 6.2 → working ffmpeg extraction script
  (tested); pinterest-reference-research 6.3 → query table + pin-log +
  ethics; scroll-video-hero 7.9 → two worked examples + phone fallback.
- Components footer-wordmark, cursor-follower, image-trail,
  bento-feature-grid, floating-glass-cards, stat-chips-row,
  liquid-glass-card polished (destroy-safe listeners, colour vars,
  keyboard parity, reduced-transparency fallbacks, CSS vars, refraction
  bug fix); 5 missing previews generated; aurora init-order bug fixed.
- Counts updated openly everywhere (28 → 37 components); skills/README
  now lists all 46 skills.

### Notes
- `library/_assets/models/lab/cadence/` (talus) is CC BY-SA 4.0 and
  flagged REVIEW in the source credits — owner decision pending.
- Showcase `/downloads/*.apk` links have no files in the copy (not in
  B's zip) — owner to supply or repoint.
- Reference photos stay local-only (unchanged rule); no deploy made.

## 1.1.0 — 2026-12-04 (branch `upgrade/552-breakdowns`, PR #1)

Taste round + big upgrade. The owner rejected the award-library Top 30 and
gave @ayzz.thedesigner (product-hero websites) and @uidesignmahsa (app
redesigns) as taste references; this release rebuilds around that taste.

### Added
- `docs/taste-profile/` — Zyqor Taste Profile, ayzz pattern notes, mahsa app
  pattern summary, 114 taste-matched live references
  (`matched-references.csv`), 15 deep teardown cards, 18 app UI pattern
  cards, 9 similar designers.
- 3 skills (43 → 46): `app-redesign-system`, `product-hero-system`,
  `figma-to-code-workflow`.
- 8 components (15 → 23): `colourway-morph`, `travelling-product`,
  `giant-type-hero`, `orbit-fan`, `exploded-callouts`, `app-product-page`,
  `info-cards`, `bottom-nav`. Gallery `components/index.html` now shows all
  23 (previews are screenshots of each demo, credited).
- Blender: `product_podium.py` (product-in-a-world podium scene) and
  `colourway_variants.py` (4 colourway renders/GLBs); renders stay out of
  git, scripts + credits in repo.
- `docs/README.md` index linking references, taste profile, teardowns,
  legal templates and the pre-build map.

### Earlier on this branch (same PR)
- 552-site breakdown library + Top-30 deep teardowns
  (`docs/website-references-500/`), 30 WCAG-checked palettes, pre-build map,
  original legal templates, Blender font fix + `product_hero.py`,
  `search-expand` component (15th).

### Removed
- `assets/font/instrumentserif-italic.woff2` — exact duplicate (md5) of
  `instrumentserif-400-italic.woff2`, zero references. Its credit file is
  kept for the owner to decide (credits are never removed silently).
  Everything else audited stays: see the faltu audit summary in the PR
  discussion (duplicate pool and the 14.4 MB GLB double-storage are
  owner-decision items, not deletions).

### Not verified
Browser QA of new components (1440/390/360 + reduced motion), real devices,
Safari/WebKit, screen readers, EEVEE/GPU renders, GLBs in a browser
configurator. Instagram profiles not directly read (not connected).
