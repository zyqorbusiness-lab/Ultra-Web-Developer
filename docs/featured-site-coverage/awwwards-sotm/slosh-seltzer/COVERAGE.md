# Slosh Seltzer — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/slosh-seltzer
- Live URL: https://sloshseltzer.com/
- Site of the Month: June 2024 (from the official Awwwards SOTM archive: https://www.awwwards.com/websites/sites_of_the_month/)
- Site of the Day: June 5, 2024 — score 7.69/10 (from the Awwwards page)
- Studio: Active Theory (from the Awwwards page credits)
- Category tags: Design Agencies, Food & Drink, Web & Interactive, Colorful, Graphic design, Transitions, Microinteractions
- Awwwards highlights: Mouse Fluid (Mouse Interaction), Landing and Carousel (Interaction)
- Awwwards color palette: `#ffc1ff` (1 color listed)
- Awwwards description: "Get the good times flowing with our newest brainchild Slosh Seltzer, an in house maximalist design exploration."
- Type: fictional-brand design exploration (the site itself states it is "not a real alcohol product")
- Captured: December 6, 2026, cloud browser (own screenshots). Site live but the age gate would not open in this renderer (see below). Both screenshot files are genuine PNG (8-bit RGB, 1920x993, `.png` extension matches content): verified by magic-byte check on the local files, on the committed git blobs, and on GitHub raw as served on Dec 6, 2026.

## Verified on the live site (own captures)

1. `loader-stamp.png` — loader: a pink field (`#ffc1ff` family) with a circular spinning stamp reading "PREPARING YOUR GOOD TIMES +" around a "100%" counter; header line "THE LIFE OF THE PARTY IN SELTZER FORM" with sparkle icons. The stamp rotated as it loaded.
2. `age-gate-big-kids-table.png` — age-gate landing: the same pink field with giant condensed red type "THIS IS THE BIG KIDS TABLE", sub-line "Ideally adult in drinking age and child in spirit", a red pill button "I'M READY TO PARTY", fine print "By entering our site, you agree to be amazed and amused by our seltzer brand. (this is not a real alcohol product)", and scattered red lightning-bolt / asterisk / smiley glyphs. A nav bar (SLOSH wordmark, FLAVORS / CHEERS) appeared briefly during the intro transition.

Entry blocker (this session): the "I'M READY TO PARTY" button never opened the site in this renderer — two trusted mouse clicks dead-center on the button's hit element, a scripted click sequence, `.click()` on the hit div, and both trusted and synthetic Enter keypresses all produced no transition, even after a 25-second wait. Behind the gate (checked by briefly hiding the overlay as a documented intervention) the loader stamp was still spinning at 100%, so the app likely never finished initializing here. DOM text carries the intended entry instructions: "Press 'Enter' or click the tab of the can to open the can and then begin scrolling down" (an instruction string, not verified behavior).

## Patterns worth borrowing (from verified states only)

- Age gate as brand theater: the legal gate is the loudest moment of the site — giant condensed type, a joke sub-line and a self-aware disclaimer, instead of a dull modal.
- Circular stamp loader with a percent counter: loading copy ("PREPARING YOUR GOOD TIMES") set on a rotating text ring doubles as a brand badge.
- Maximalist single-color commitment (observed in the loader and age-gate captures only): both verified states commit to one pink (`#ffc1ff`) with a single red accent. Awwwards lists a one-color palette (`#ffc1ff`) for this site; whether the rest of the site holds to it is unverified (nothing past the age gate was reachable in this session).

## Unverified / not covered

- Everything past the age gate: the can-opening entry, the Mouse Fluid highlight (mouse-interaction fluid effect), the Landing and Carousel highlight, FLAVORS and CHEERS sections, and the footer — none reachable in this renderer; all unverified, not captured.
- Whether the enter button works in a normal browser (loader stuck at 100% here suggests initialization never completed in this renderer).
- The "tab of the can" opening interaction and scroll-driven sequence (DOM instruction string only).
- Sound design (no sound tag listed; not tested).
- All motion timing (stills only; loader rotation observed but not timed).
- Mobile layout, reduced-motion fallbacks.
