# Taste-round deep cards — index (Worker K, 2026-12-04)

15 judgment-style teardown cards for the top taste-matched sites (Zyqor Beast round). Method for every card: `browser.open` text fetch + judgment. Measured halves (libraries, palette-by-area, fps, LCP/CLS, real-phone) are **not verified** in this pass — `teardown.mjs` cannot run here (sandbox Chromium has no internet route). Palette hex values were not invented; fields say "not measured" where unknown. Technique only — no copied copy/assets/screenshots. Nothing committed; files live in this hidden dir only.

| # | Site | Card | Fetch | Lines |
|---|------|------|-------|-------|
| 1 | Apple AirPods | [apple-airpods.md](apple-airpods.md) | OK | 142 |
| 2 | Nothing | [nothing.md](nothing.md) | OK (thin) | 42 |
| 3 | Teenage Engineering | [teenage-engineering.md](teenage-engineering.md) | OK (thin, seasonal takeover) | 18 |
| 4 | Rimac | [rimac.md](rimac.md) | OK (very thin, JS shell) | 8 |
| 5 | Polestar | [polestar.md](polestar.md) | OK | 57 |
| 6 | Tesla Model 3 | [tesla-model-3.md](tesla-model-3.md) | OK (thin, JS shell) | 19 |
| 7 | Framework | [framework.md](framework.md) | OK | 84 |
| 8 | Oura | [oura.md](oura.md) | OK | 51 |
| 9 | Rhode Skin | [rhode-skin.md](rhode-skin.md) | OK | 681/764 read |
| 10 | Linear | [linear.md](linear.md) | OK | 207 |
| 11 | PICO | [pico.md](pico.md) | OK | 48 |
| 12 | Burrow | [burrow.md](burrow.md) | OK | 75 |
| 13 | Copilot Money | [copilot-money.md](copilot-money.md) | OK | 342 |
| 14 | Bear | [bear.md](bear.md) | OK | 159 |
| 15 | 77 Diamonds | [77-diamonds.md](77-diamonds.md) | OK | 69 |

**Fetch failures:** none. All 15 URLs returned text. Thin fetches (Rimac, Tesla, Teenage Engineering, Nothing) are recorded in their cards with inference clearly labelled — no substitute sites used.

**Format reference:** `~/workspace/custom-skills/beast-website-builder/docs/website-references-500/deep-teardowns/` (77-diamonds.md, stripe.md read for format). House rules in that repo's AGENTS.md noted (no commits made here; hidden dir only, per task).

**Cross-card patterns worth building (technique only):**
- Hero-stack + aligned compare grid (Apple) — pricing-table / sticky-story.
- Editorial/stunt-first hero (Nothing) — unique-idea-and-concept.
- Single-mechanic takeover + countdown (Teenage Engineering) — preloader.
- Numbered chapter index (Rimac) — mega-menu.
- Identical-angle product photography (Polestar) — artcraft-tools.
- Dual-door conversion (Tesla) — interactive-product-configurator.
- Fixed CTA pair + teardown photography + methodology footnote (Framework) — scroll-video-hero.
- Stat-with-methodology + labelled story cards (Oura) — quote-carousel.
- Verb-taxonomy product grid + mobile crops (Rhode) — layout-grid-spacing, responsive-phone-pc-parity.
- Narrative demo with figure numbers + before/after diff (Linear) — sticky-story.
- Eyebrow-claim chapter rhythm (PICO) — copywriting-for-premium-sites.
- 4-icon benefit row before shop (Burrow) — layout-grid-spacing.
- Feature-as-conversation vignettes + privacy typography (Copilot) — copywriting, quote-carousel.
- One-colour-per-chapter + GIF demo (Bear) — colour-systems.
- Trust tiles + named signature product (77 Diamonds) — layout-grid-spacing.
