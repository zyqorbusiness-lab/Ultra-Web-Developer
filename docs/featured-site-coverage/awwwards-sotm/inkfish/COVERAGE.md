# Inkfish — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/inkfish
- Live URL: https://inkfishnyc.com/
- Site of the Month: May 2024 (from the official Awwwards SOTM archive: https://www.awwwards.com/websites/sites_of_the_month/)
- Site of the Day: May 23, 2024 — score 7.53/10 (from the Awwwards page)
- Studio: DashDigital PRO (from the Awwwards page credits)
- Category tags: Design Agencies, Film & TV, Web & Interactive, Fullscreen, Parallax, Typography, Transitions, UI design, Microinteractions
- Awwwards highlights: Horizontal Scroll (Scroll), Work Hover (Interaction, listed twice), Home Page (Layout), Video Player (Video), Page Transition (Transition)
- Awwwards color palette: `#000000` + `#FFFFFF`
- Awwwards description: "A small, fast moving audacious production and advertising agency based in New York City."
- Type: production/advertising agency portfolio
- Captured: December 6, 2026, cloud browser (own screenshots). Site fully live and navigable: real routes (/, /work, /about, /contact, 17 project pages) and a scrollable document (~7.3k px on the homepage).

## Verified on the live site (own captures)

1. `home-work-hover-asics.png` — homepage: a fullscreen video background with a dense HUD overlay — inkfish. wordmark, menu (HOME / WORK [17] / ABOUT / CONTACT), a client column (TOYOTA, ASICS, NISSAN, PFIZER, LIDL, DAZN, VISTAPRINT, PETSAFE, LAND ROVER, MCDONALD'S, NISSAN X STAR WARS, THERABODY, SOWETO GOLD X JAMESON, IKEA), a numbered project index ([01] RAV4 THE WALL ... [17] TUNDRA SPACE SHUTTLE), a segmented progress bar, and the tagline "ONLY THE STRONG EVOLVE" top right. The bottom-left preview thumbnail reads "VIEW ASICS". This still captures only the ASICS-labeled end state; it does not show the hover trigger firing, so it is not evidence that hovering ASICS swaps the video and thumbnail.
2. `work-grid-horizontal.png` — the work grid: project cards in a horizontal strip with monospace metadata — title, client, category (DOCUMENTARY, CAMPAIGN, COLLABORATION, RE-BRAND) and duration (01:00, 00:30, 02:00) — over video stills; card widths vary. (The Awwwards Horizontal Scroll highlight; the strip itself is captured, its scroll direction in motion is not timed.)
3. `about-giant-wordmark.png` — /about: a giant "inkfish.®" wordmark bleeding off all edges, layered over a black-and-white double-exposure portrait with an ink-cloud head.
4. `project-rav4-video-player.png` — project page /work/toyota-rav4-the-wall: fullscreen video (climber on a wall above Times Square), large title "RAV4 THE WALL / TOYOTA" bottom left, and a "[00%]" readout top right (video progress at capture start — a capture-state value).

## Patterns worth borrowing

- Portfolio as instrument panel: client roster, numbered project index, segmented progress bar and menu all live on one HUD over fullscreen video — the whole site nav in a single screen.
- Work Hover as instant preview (Awwwards-listed Interaction highlight): hovering a client/project reportedly swaps the background video and thumbnail before any click. Trigger unverified/inconclusive: our captured still shows the ASICS-labeled state but not the swap firing, and a fresh re-check on Dec 6, 2026 saw the video stay black and the label stay "VIEW TOYOTA" on ASICS hover. That does not prove the site is broken — the effect may depend on renderer or session — so treat the trigger as unconfirmed.
- Numbered index ([01]-[17]) as both list and wayfinding, matching the [00%] progress readouts — one bracketed-number system across the site.
- Project metadata as monospace spec sheet: title / client / category / duration in a flat row, like a film slate.
- Giant wordmark as page hero: /about is nothing but the logo at overflowing scale over one double-exposure image.
- Tagline as persistent corner furniture ("ONLY THE STRONG EVOLVE"), not a hero headline.

## Unverified / not covered

- Page Transition highlight (transitions between routes not captured in motion).
- Video Player controls beyond the [00%] readout (play state, scrubber behavior).
- /work listing page itself, /contact, /legal/disclaimer, and 16 of the 17 project pages (only RAV4 THE WALL visited).
- The horizontal strip's actual scroll mechanics (captured as a still; direction/timing unverified).
- The homepage video content beyond the two observed states (Times Square climb, ASICS card player).
- Sound, mobile layout, reduced-motion fallbacks.
- All motion timing (stills only).
