# Teardown: Linear (https://linear.app)

- **Tier (taste round):** Taste-matched top 15 (clean product-hero reference)
- **Studied:** 2026-12-04 — method: `browser.open` text fetch + judgment (teardown.mjs blocked in sandbox: no internet route for sandbox Chromium). One visit, polite. Screenshots: none (private study notes rule).
- **Fetch status:** text-fetch OK (207 lines — unusually content-rich: mock UI text, issue lists, code diffs all extracted)
- **Page title seen:** Linear – The system for product development
- **Credit line if a technique is used:** "Technique studied from https://linear.app (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** No live browser measurement: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured**. Anything numeric below is labelled *inference*. fps / real-phone / real-GPU: **not verified**.

## Judgment

- **Idea:** The product demo is a fake-but-realistic workday: one issue travels from Slack complaint to merged PR down the page.
- **Structure / frames (from fetched text):** Claim hero ("The product development system for teams and agents") → live-feeling issue card (activity feed, labels, PR status) → three principles (Purpose-built / Powered by agents / Designed for speed, labelled Fig 0.1–0.3) → issue-list wall → team chat thread → agent workflow (issues → PRs) → before/after code diff → changelog. Named structure: narrative demo (one story, many UI states).
- **Palette + grading:** Not measured (no CSS text in fetch). *Inference:* near-black UI chrome, muted greys, small coloured label chips. Do not quote hex — **not measured**.
- **Type:** Observed: mono for code/IDs (ENG-2076), grotesk UI text, "Fig 0.1" technical labels. Sizes not measured.
- **Motion:** *Inference only:* UI states likely animate on scroll (activity feed ticking, diff reveal); no timing/fps — **not measured**.
- **Product / 3D technique:** Rebuilt UI mockups as imagery (Cloudflare image delivery, evidenced) — screenshots recreated as crisp components, not photos. Technique: show the workflow, not feature bullets; realistic fake data (names, timestamps, PR numbers).
- **Buttons / search / nav:** CTAs not prominent in fetch; conversion likely "start free" in nav (inference). No search evidenced.
- **Phone behaviour:** *Inference:* UI mockups scale/crop to single column; issue wall becomes vertical list. Not verified on device.
- **Sound:** None (inference).
- **Signature details:** "Fig 0.1" figure numbering (engineering-paper voice); before/after code diff as proof; changelog as a homepage chapter; chat thread showing the problem before the product solves it.
- **Take (technique/structure only):** Narrative demo structure (one story through the page); figure-numbered principles; before/after diff proof; realistic fake data in mockups; changelog-as-content.
- **Never take:** Copy, UI mockups, brand, fake-data names. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** motion-and-scroll-storytelling (narrative demo); copywriting-for-premium-sites (figure labels); `sticky-story` component candidate; typography-premium (mono/grotesk pairing).
- **Against our rules:** Dense mock UI can hurt readability/contrast — check a11y before borrowing. Fake data must stay obviously illustrative. Motion/weight not verified.
