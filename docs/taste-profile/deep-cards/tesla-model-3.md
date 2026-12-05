# Teardown: Tesla Model 3 (https://www.tesla.com/model3)

- **Tier (taste round):** Taste-matched top 15 (clean product-hero reference)
- **Studied:** 2026-12-04 — method: `browser.open` text fetch + judgment (teardown.mjs blocked in sandbox: no internet route for sandbox Chromium). One visit, polite. Screenshots: none (private study notes rule).
- **Fetch status:** text-fetch OK but thin (19 lines — JS app shell; banners + CTAs only, plus a browser-upgrade notice). Structure below is banner-evidenced + labelled inference.
- **Page title seen:** Model 3 – Sports Electric Sedan | Tesla
- **Credit line if a technique is used:** "Technique studied from https://www.tesla.com/model3 (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** No live browser measurement: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured**. Anything numeric below is labelled *inference*. fps / real-phone / real-GPU: **not verified**.

## Judgment

- **Idea:** The car page as a checkout funnel: financing offer, order button, trade-in — persuasion compressed into banners.
- **Structure / frames (from fetched text):** Promo banner (APR offer, duplicated for desktop/mobile in fetch) → "Order Now" → trade-in banner (free Supercharging miles) → "Get a Trade-In Estimate" → browser-upgrade notice. *Inference:* full-bleed car hero + spec chapters below the shell. Named structure: offer-banner → dual-CTA funnel.
- **Palette + grading:** Not measured (no CSS text in fetch). *Inference:* white/black UI, car photography carries colour. Do not quote hex — **not measured**.
- **Type:** *Inference:* plain grotesk, short banner lines, no display flourishes. Sizes not measured.
- **Motion:** *Inference only:* hero video/scroll chapters typical of the template; no timing/fps — **not measured**.
- **Product / 3D technique:** No media evidenced in fetch. *Inference:* photographic hero + configurator downstream; technique = two conversion doors (buy new / trade in) presented before any storytelling.
- **Buttons / search / nav:** "Order Now" + "Get a Trade-In Estimate" as the only CTAs in fetch; no search. Nav not evidenced.
- **Phone behaviour:** Duplicated banner lines in fetch suggest separate mobile banner copy (evidenced). Rest *inference:* sticky order CTA.
- **Sound:** None (inference).
- **Signature details:** Financing terms as the headline; trade-in incentive quantified in miles, not money; browser-upgrade notice shipped to production.
- **Take (technique/structure only):** Dual-door conversion (new vs trade-in); quantified incentive in product units; offer banner discipline (one offer, one button).
- **Never take:** Copy, car imagery, brand, offer terms. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** copywriting-for-premium-sites (quantified incentive); interactive-product-configurator (order flow); `magnetic-button` candidate for primary CTA.
- **Against our rules:** Empty-shell fetch = poor text/SEO posture; financing-first heroes are anti-premium for most clients. Borrow the dual-door structure only. Everything visual is inference — verify in a real browser first.
