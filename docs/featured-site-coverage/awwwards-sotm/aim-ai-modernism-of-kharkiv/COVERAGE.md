# AIM — AI Modernism of Kharkiv — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/aim-ai-modernism-of-kharkiv
- Live URL: https://aim.obys.agency/
- Site of the Month: February 2024 (from the official Awwwards SOTM archive: https://www.awwwards.com/websites/sites_of_the_month/ — listed under "Site Of The Month Feb, 2024" on archive page 2)
- Site of the Day: January 29, 2024 — score 7.67/10 (from the Awwwards page; sub-scores listed there: 8 / 7.29 / 7.61 / 7.67)
- Studio: Obys PRO + Viacheslav Olianishyn (from the Awwwards page credits). The site's own /about credits: Agency Obys; Designers Viacheslav Olianishyn, Roman Salo; Manager Olha Olianishyna.
- Category tags: Art & Illustration, Culture & Education, Fashion, Animation, Big Background Images, Clean, Typography, Storytelling, Interaction Design
- Awwwards highlights: Hover (About Us), Gallery Mode (Gallery), Main page storytelling (Animation)
- Awwwards color palette: `#141414` + `#F5F2EE`
- Awwwards description: "AI Experiment that delves into a contemporary reimagining of the Kharkiv Modernism movement from 1910 to 1930."
- Type: AI art experiment / editorial microsite (Webflow + Lenis smooth scroll, per DOM classes `w-mod-js` / `lenis lenis-smooth` — a DOM observation, not a stack proof)
- Captured: December 6, 2026, cloud browser (own screenshots, own-session observation only; not an independent live verification). Site fully live and navigable: three routes (/, /experiment, /about) and a ~14.8k px homepage document. All screenshot files are genuine PNG (8-bit RGB, 1920x993, `.png` extension matches content; magic bytes verified locally on 6 Dec 2026).

## Verified on the live site (own captures)

1. `hero-aim-letterforms.png` — homepage hero: giant constructivist black "AIM" letterforms spanning the full viewport width on the off-white (`#F5F2EE`) ground; small AIM wordmark + "AI Modernism Of Kharkiv [Ukraine]" top left; a thick black bar carrying the nav row (AI Modernism of Kharkiv [Ukraine] / Index / Experiment / About / [Gallery] / Obys Agency ©2026); below it "AIM— / AI Modernism / Of Kharkiv" in huge grotesque type, the Modernists index list (E01: Anatol Petrytskiy, E02: Vasyl Ermilov, E03: Oleksandr Khvostenko-Khvostov, E04: Borys Kosarev, E05: Vadym Meller) bottom left, "Scroll to Explore" bottom right.
2. `home-text-reveal.png` — intro statement set at viewport width: "This AI experiment delves into a contemporary reimagining of the Kharkiv Modernism [*] movement from 1910 to 1930. Drawing inspiration from the avant-garde artists and intellectuals of that era, we employ cutting-edge artificial [**]..." — captured mid-reveal with black geometric blocks wiping across the text lines (one line appears duplicated during the transition — a capture-state observation).
3. `home-footnotes-media-panels.png` — the footnote row resolving the markers: "[*] — Collective name 1910-30 Kharkiv's artists", "[**] — Main visual AI tool is Midjourney" (link), "[***] — Experiment produced by Obys" (link), above three tall media panels. The panels stayed solid black this whole session: they sit inside a `load-hide` container whose reveal never lifted in this renderer, so their content is unverified (a renderer-state observation, not proof the site is broken).
4. `home-ai-artwork-triptych.png` — on the dark (`#141414`) section: a full-bleed three-column strip of AI-generated constructivist artworks — a fashion portrait before red/black vertical forms, a beige geometric architectural composition with a staircase, and a suprematist orange-circle composition on blue.
5. `home-explore-experiment-featured-list.png` — "Explore Experiment" section: giant two-line heading, a "1—6" counter, a "Learn More →" link, and a "[06] Featured:" name list — Suprematista dark/active, Buntesglas, Vierensee, Formen, Sesselbaa, Salzfeld greyed — beside a right preview panel holding the portrait artwork. Footer line: "Kharkiv Modernism × Obys × AI", ©2026.
6. `experiment-anatol-petrytskiy.png` — /experiment: inverted dark header with giant off-white "05" + "Experiment" and an "18 Artworks" count top right; below, a light band with the Modernists index (E01 active, E02-E05 greyed) and "Anatol Petrytskiy" in huge black type with a halftone AI portrait blending into the letterforms, dated "1895-1964".
7. `about-credits-page.png` — /about: dark page with giant off-white "About & Credits Page—AIM", "Kharkiv Modernism × Obys × AI" top right, a light divider bar, and a credits table in hairline rows: Agency Obys; Designers Viacheslav Olianishyn, Roman Salo; Manager Olha Olianishyna.

## Patterns worth borrowing

- Letterforms as the hero: the brand initials become giant constructivist shapes filling the viewport, with the real wordmark shrunk to a corner chip — the logo is the artwork.
- Palette inversion per zone: sections and pages flip between `#F5F2EE` and `#141414` while the same nav row persists, so color alone tells you where you are.
- Index list with one active item: a name list (Modernists E01-E05, Featured artworks) with the current item dark and the rest greyed, paired with a preview panel — wayfinding and teaser in one block.
- Footnotes as design: `[*]` markers inside hero-scale type resolve to a footnote row with real links (Midjourney, Obys) — attribution built into the layout instead of a hidden colophon.
- Names at architectural scale: artist names set at viewport width with halftone portraits dissolving into the letterforms.
- Credits as a hairline-row table on a quiet dark page — no cards, no boxes.
- Quiet counters as metadata: "1—6", "18 Artworks", "1895-1964".

## Unverified / not covered

- Hover highlight (Awwwards, from About Us): a synthetic `mouseover` on the featured list produced no visible change (active name and preview image unchanged). Synthetic events only — trusted hover was not available in this session — so the trigger is unverified/inconclusive, not confirmed broken.
- Gallery Mode highlight: the `[Gallery]` nav link (href `#`) stayed obscured in this renderer; two click attempts landed without opening any overlay. Unverified.
- Main page storytelling highlight: the scroll-driven text reveal is captured as stills only; full sequence and timing not measured.
- Content of the three homepage media panels (stayed black behind `load-hide`, see capture 3).
- All motion timing, sound, mobile layout, reduced-motion fallbacks.
- Independent live verification: not done — all captures are my own browser-session observations.
