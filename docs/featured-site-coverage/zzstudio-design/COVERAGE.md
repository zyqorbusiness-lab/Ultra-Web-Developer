# Coverage: zzstudio.design (Ayaz's agency, ZzStudio)

Captured 2026-12-06, cloud Chrome at 1920x993 (viewport shots 1491x771 after
browser UI crop), signed out. Screenshots in [screenshots/](screenshots/),
top to bottom with overlap, files 01.jpg to 11.jpg. Creator credit: Abdul
Mutakabar Ayaz (@ayzz.thedesigner), studio @zz.studio.design. Site measured
before on 2026-12-05 (see the [site scroll study](../../../skills/designer-rules-ayzz-mahsa/references/site-scroll-study.md));
this pass adds the full visual set and animation observations. Sites change;
numbers are this day's.

## Page structure observed (top to bottom)

- Fixed left column the whole way: logo + vertical "ZzStudio" wordmark,
  HOME / CONTACT links, headline "Immersive design + development for
  future-proof brands.", one lime CTA "Book a 30-min call", "TRUSTED BY 70+
  COMPANIES" logo row, "WHAT WE ARE BEST AT" card deck, "02 SLOTS OPEN"
  badge at the bottom.
- Right side: full-viewport project images, one project per screen, each
  with a bottom-right chip (date + name + category). Observed in order:
  1. TWO26 STUDIO - DESIGN AGENCY (Sep 2026)
  2. EVERMARK GLOBAL - LOGISTICS (Aug 2026)
  3. RISEN SOCIAL - MEDIA AGENCY (Mar 2026)
  4. HOCL LABS - LUXURY SKINCARE (July 2025)
  5. TAURUS ARENA - TRADING PROP FIRM (May 2026)
  6. AESTHETIC ORIGINS - CLOTHING BRAND (Mar 2025)
  7. AESTHETIC ORIGINS - HEALTH CARE (April 2025; "Mohamed Gamal" personal
     site shown)
  8. TAFUTA - EVENT FINDER APP (Mar 2024; phone mockup, schedule UI)
  9. SUNNAKIDS - APP DESIGN (Feb 2025; three phone screens)
  10. WEB DESIGN - REAL ESTATE ("COMING SOON"; "Digital Adventures"
      real-estate marketing page with 50+ / 98% / 75% stat rows)
- Project imagery is 3D scene work: devices on black rock, striped colour
  fields, sky and cloud backdrops, red glow for the trading site.

## Animation and motion

Measured (Chrome computed styles, 2026-12-06):

| Element | Trigger | Delay | Duration | Movement / easing |
|---|---|---|---|---|
| CTA buttons ("Book a 30-min call" etc.) | hover/press (transition on `:hover` styles; the hover itself was not pointer-tested) | 0s | 0.12s | transform, cubic-bezier(0.6, 1.5, 0.5, 1) - a fast overshoot pop |
| Scroll-reveal blocks (several content DIVs) | scroll into view | 0s | transform 0.5s + opacity 0.4s | cubic-bezier(0.4, 2, 0.3, 1) (overshoot) on transform, ease on opacity - fade + rise |

Observed while scrolling (comparing the 11 section shots):

- The left column does not scroll with the page (fixed); the right side
  swaps one full-screen project image per scroll step. Exact transition
  style between project images: unverified (screenshots 850px apart, the
  swap happens between frames).
- The "WHAT WE ARE BEST AT" card in the left column cycles through Web
  development, Pitch decks, UI/UX design, Websites design, Brand identity
  as you scroll. Scroll-linked; per-card timing/easing unverified.
- The "TRUSTED BY 70+ COMPANIES" logo row shows different logos at
  different scroll positions, consistent with a continuous horizontal
  marquee. Mechanism (CSS keyframes vs JS) unverified: no running CSS
  animations were found in computed styles at capture time.
- Everything is Framer scroll effects; no GSAP, ScrollTrigger or THREE on
  the page (measured 2026-12-05, re-confirmed by script list this pass).

Unverified this pass:

- Hover visuals (no pointer hover performed; button numbers above are from
  declared transition styles).
- On-load intro animation: not captured (first screenshot was taken after
  the page had settled).
- Exact per-project swap transition, marquee speed, card-deck timing.
- Mobile layout and any subpages (CONTACT page not opened).
