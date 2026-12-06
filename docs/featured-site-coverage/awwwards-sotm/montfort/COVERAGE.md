# Montfort — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/montfort
- Live URL: https://mont-fort.com/
- Site of the Day: June 23, 2025 — score 7.62/10 (Developer Award 7.84/10) (from the Awwwards page)
- Studio: Immersive Garden (Awwwards INT) (from the Awwwards page credits)
- Category tags: Business & Corporate, Web & Interactive, Scrolling, Responsive, 3D, Gestures / Interaction, UI design
- Awwwards highlights: 3D, 3D transition
- Awwwards color palette: `#29648E` (petrol blue) + `#F4F6F8` (ice white)
- Type: corporate site for a global commodity trading and asset investment group
- Captured: December 6, 2026, cloud browser
- Tech claim on the Awwwards page: not listed. Not verified beyond that.

## Important capture limitation

Montfort renders its entire experience into full-screen WebGL canvases (2 canvas elements; the DOM is a text skeleton behind them). In this headless renderer the canvases paint blank white, and the renderer is the same one heavier Immersive Garden builds (e.g. Cartier Watches & Wonders) crashed outright. Only pure-DOM regions render. The footer (`footer-offices-contact.png`) is the one verified visual capture; everything visual above it is documented from the DOM text and the Awwwards listing, and is unverified as imagery.

## Verified (DOM text + footer capture)

1. `footer-offices-contact.png` — the footer: left column links the four divisions (Montfort Group / Trading / Capital / Maritime / Fort Energy) plus Contact, ESG, Privacy Policy, Terms of Use; three office contact cards (Geneva Switzerland, Dubai UAE, Singapore) with full addresses, phone numbers and reception emails; Montfort mark + wordmark bottom left, "© 2021 | Montfort - All rights reserved" bottom right.
2. Story structure from the DOM: hero claim "MONTFORT IS A GLOBAL COMMODITY TRADING AND ASSET INVESTMENT COMPANY." with the four division names stacked in the header and a "SCROLL DOWN TO DISCOVER" cue; intro paragraph ("We trade, refine, store, and transport energy and commodities..."); "WHO WE ARE" section; numbered division blocks with one-line claims (1 Montfort Trading "Operating efficiently by leading with innovation", 2 Montfort Capital "Identify and seize opportunities that maximise value", 3 Montfort Maritime "Powering progress, delivering energy", 4 Fort Energy "Advancing innovation in energy investments"); a global-footprint line ("over 8 global offices") listing Switzerland, Copenhagen, UAE, Nairobi, Dar es Salaam, Mumbai, Singapore; sustainability/ethics and compliance sections; news.

## Observed patterns (informational only; visuals unverified)

- Corporate 3D scroll-story: one continuous WebGL scene carries the whole page; the DOM only supplies text and the footer. Bold choice for a conservative sector (commodity trading), clearly what the jury rewarded — but nothing in it is verifiable here, so no borrowable pattern is recorded from this site beyond the structure below.
- Numbered division blocks with a one-line claim each: a clean way to present a group structure (1-4, name + claim).
- Footer as the trust anchor: full physical addresses, phones and emails for each global office — appropriate for a trading firm.

## Unverified / not covered

- All WebGL visuals: hero scene, 3D transitions between sections, any vessel/commodity 3D models, gesture interactions (an Awwwards tag).
- The MENU overlay (opens, but its visuals are canvas-driven and paint blank).
- Division sub-pages (Trading / Capital / Maritime / Fort Energy) and News.
- Hover effects, motion details, mobile layout.
- Whether a DOM/fallback experience exists for users without WebGL.
