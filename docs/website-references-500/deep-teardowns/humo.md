# Teardown: HUMO (https://drinkhumo.it/)

- **Tier (Top-30 list):** Simple
- **Studied:** 2026-12-04 — method: `teardown.mjs` test BLOCKED in this sandbox (see `index.md`); fallback = `browser.open` text fetch + judgment. One visit, polite. Screenshots: none committed (private study notes rule, SKILL §11); the single test run's offline-error screenshots stay in private storage only.
- **Fetch status:** text-fetch OK (129 lines, Italian)
- **Page title seen:** HUMO — la bevanda umami, salata e proteica
- **Credit line if a technique is used:** "Technique studied from https://drinkhumo.it/ (inspiration only, nothing copied)."

## Measured

**Unavailable in this pass.** `teardown.mjs` (Playwright + `/opt/hatch/bin/hatch-chromium-sandbox`) launched correctly but the sandbox browser has no internet route (`net::ERR_INTERNET_DISCONNECTED` on the test site https://www.superlist.com/; `curl` via the egress proxy returns 200, proving the block is browser-network, not site-down). Per Gravitas rule 4 (never exact-retry), strategy changed once to text fetch + judgment. Therefore: libraries, canvases, fonts, palette-by-area, page height, idle motion, reduced-motion CSS, requests/weight, LCP/CLS were **not measured** for this site in this pass. Anything numeric below is labelled *inference* or cited to the 30 Oct 2026 example cards (Lusion/Igloo only). fps / real-phone / real-GPU: **not verified** for every card in this set.

Reference-library note: CSV: product;single-page; FWA winner. 'Study single-page product storytelling with one light 3D accent.'

## Judgment

- **Idea:** A drink as the opposite of sweet: 'Le pause hanno quasi sempre lo stesso sapore. Dolce. HUMO no.' — negation as brand.
- **Structure / frames:** Single-page product story: negation hero → 'taste changed format' → ingredients (Datterino tomato water, chicken stock, saffron, Timut pepper) → badges (no sugar/protein/no preservatives/<50 cal) → heritage line → testimonials with star ratings → FAQ (10 Qs). Named structure: single-page product story + FAQ closer.
- **Palette + grading (approx hex, inference unless cited):** Warm food palette: tomato/saffron/cream (*inference* from sticker/badge asset names yellow/orange/cream; not measured). Sticker SVG system throughout.
- **Type:** Bold display statements + sticker badges as type-objects (*inference*); ring-text badge asset seen.
- **Motion (timing = inference unless stated; no frame-count timing in this pass):** Sticker/badge micro-motion + one light 3D accent (CSV 'one light 3D accent' — *inference*, not in text fetch). No frame timing.
- **3D / media:** SVG stickers (bottle/flower/badge/smile/bone/avatars/ratings) — vector system, very light. Possible light 3D bottle accent per CSV, unverified.
- **Phone (recomposed / shrunk / swapped):** Single page stacks; stickers scale (*inference*). SVG = phone-cheap.
- **Sound:** None detected.
- **Signature details:** Negation hero ('Dolce. HUMO no.'); ingredient-role copy ('Ogni ingrediente ha un ruolo. Niente è lì per caso.'); FAQ that teaches umami.
- **Take (technique/structure only):** Negation positioning hero; sticker/badge SVG system; ingredient-role storytelling; teach-the-category FAQ; testimonial star chips.
- **Never take:** Copy (Italian), stickers, brand, product photos. (plus, always: models, fonts without licence, copy, code, photos, screenshots — SKILL §6/§11.)
- **Where it goes (Beast skill / component):** unique-idea-and-concept (negation); colour-systems (warm food palette); copywriting-for-premium-sites (FAQ teaching); micro-interactions-and-cursor (sticker system); premium-tiers (Simple + one accent).
- **Against our rules:** Light SVG approach fits NORMAL budget beautifully. 3D accent + motion not verified.
