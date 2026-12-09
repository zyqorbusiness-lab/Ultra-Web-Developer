# ERA Residence - coverage

**Awwwards:** https://www.awwwards.com/sites/era-residence - Site of the Day Aug 31, 2026, jury score 7.61/10 (verified 8 Dec 2026 with `award-refs.mjs verify`; award date read from its own Awwwards page on 8 Dec 2026)
**Note:** design notes by observation (screenshots and page reads in a cloud browser, 6 Dec 2026), not measured, except where a number is stated.
**Live site:** https://www.era-residence.com/ - boutique gated community of 25 residences in Estepona, Costa del Sol
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Site by [The First The Last](https://www.awwwards.com/thefirstthelast/) (studio credited on the Awwwards listing). On-site footer credits: developer Swiss Technology S.L., sales & marketing Unreal Estate Group, architects OCWA Architects. Screenshots in `screenshots/` are of the live site, taken for study with credit.

## Views captured (long scroll-story page, ~30,500 px tall, 14 sections)

1. **Intro title card** (first visit, captured inline): dark burgundy full screen, small floral logomark top centre, giant condensed display serif "ERA RESIDENCE" with a script italic "Estepona" overlapping it, "COSTA" and "DEL SOL" letterspaced wide at mid-left and mid-right, thin vertical rule, "ERA RESIDENCE / A PLACE TO RETURN TO." at the bottom. A thin framed inset border runs around the whole viewport.
2. **Hero - arch reveal** (`screenshots/hero-arch-reveal.png`): the title card animates into an arched window (a Moorish-style round arch mask) that opens onto the pool/garden render, the burgundy field and flanking "COSTA / DEL SOL" labels staying in place.
3. **Hero - day mode** (`screenshots/hero-day-night-toggle.png`): on reload the hero sits over a bright daytime sky render: giant white condensed serif "ERA RESIDENCE" + script "Estepona", "A PLACE" / "TO RETURN TO" flanking mid-left/right, and a "BY DAY / BY NIGHT" toggle under the wordmark (day/night theme switch for the hero imagery). Circular logomark badge top-left, "SELECT AN APARTMENT / BOOK A CALL / CONTACT" top-right.
4. **Hero - full-bleed pool** (`screenshots/hero-pool-full-bleed.png`): scrolled state where the photo fills the viewport: resort render (pool, palms, white architecture), circular ERA RESIDENCE badge top-left, vertical "SCROLL" hint bottom-left, "VIEW AVAILABLE APARTMENTS" CTA bottom centre. The branded cookie-consent card (huge script "Cookie" wordmark) overlays bottom-right on every view until dismissed - our JS dismiss attempt did not find its button, so it appears in all captures.
5. **Iris-wipe chapter break** (`screenshots/iris-wipe-three-reasons.png`): a giant circular wipe opens over the photo to a light-blue chapter screen with "THREE REASONS TO CHOOSE ERA" set on a curved arc (rotated words following the circle), small centred logo and "A PLACE TO LIVE - TO RETURN YEAR AFTER YEAR".
6. **The Concept** (`screenshots/concept-statement.png`): cream background, bougainvillea photo sprigs pinned to the corners, kicker "THE CONCEPT", then a huge centred condensed-serif statement headline: "ERA RESIDENCES IS A BOUTIQUE GATED COMMUNITY OF ONLY 25 RESIDENCES, DESIGNED AROUND PRIVACY, WELLBEING AND TIMELESS MEDITERRANEAN LIVING". Small centred body copy beneath, logomark below. A scroll-progress counter (small numerals, e.g. 27/44/68/91) sits on the left edge.
7. **Location route timeline** (`screenshots/location-route-timeline.png`): a hand-drawn wavy route line across the section with drive-time stops as dots: GIBRALTAR 50 MIN - ESTEPONA 10 MIN - KEMPINSKI 5 MIN - (logomark = the site) - PUERTO BANUS 20 MIN - MARBELLA 25 MIN - MALAGA AIRPORT 45 MIN, over a mountain-and-clouds photo.
8. **Homes detail split** (`screenshots/homes-detail-split.png`): split composition - burgundy panel left with bougainvillea + terrace photos stacked, cream right with the statement headline "EVERY DETAIL WAS SELECTED TO CREATE HOMES THAT FEEL ELEGANT, INTUITIVE AND EFFORTLESS TO LIVE IN", a small spec list (underfloor heating, climate automation, access systems, aluminium shutters...), and a large circular outlined "VIEW AVAILABLE APARTMENTS" CTA.
9. **Footer credits** (`screenshots/footer-credits.png`): giant condensed-serif stacked labels "DEVELOPER / SALES & MARKETING / LICENSE OBTAINED / 2026" with "+" expanders; expanding shows Swiss Technology S.L., Unreal Estate Group, and the license/construction-status copy.

## Animation / motion notes

- **Intro sequence**: burgundy title card -> arch-mask reveal of the hero photo (trigger: on load; timing not measured - unverified). On later loads the hero appears already revealed over the day photo.
- **Circular iris wipe** between the hero chapter and the "THREE REASONS" chapter: the wipe is scroll-linked (it was mid-open at scrollY ~4000 and fully open deeper). Easing/duration: scroll-driven, not time-based - easing unverified.
- **Scroll-driven reveals throughout**: section content (headlines, images) settles into place as you scroll; direct jumps via scrollTo rendered sections in their settled state, so per-element triggers/delays/durations were not measured (unverified).
- **Scroll progress counter** on the left edge (00 at top, ~91 near the footer) - appears to count scroll percent.
- **Day/night toggle** in the hero switches the hero imagery theme (BY DAY shown active; BY NIGHT state not captured - unverified).
- The page is a standard vertical scroll (no horizontal paging, no WebGL canvas takeover observed in the captures).

## Design / UI / UX notes

- **Palette as brand**: deep burgundy + cream + light blue chapters, with the vivid pink bougainvillea photography as the only strong accent - the flower is the brand device, repeated at section corners.
- **Type system**: one condensed display serif for everything large (statements, footer labels), one script italic used sparingly ("Estepona", the Cookie card), and a small letterspaced sans for labels/kickers. Statements are set centred, all caps, huge - the "statement headline" pattern.
- **Composition devices**: arch-shaped image masks (Moorish reference, fits Estepona), circular badge/logomark, circular outlined CTA buttons, curved-on-an-arc headline, hand-drawn route line - several circle/curve motifs that rhyme.
- **Content structure**: hero -> reasons chapter -> concept statement -> location -> homes/specs -> apartments CTA -> footer credits - a real-estate trust build: place, product, proof, then the sales CTA.
- **Cookie consent is branded**, not a generic bar: a cream card with a huge script "Cookie" logotype.

## Unverified

- All animation durations, delays and easings; whether GSAP/ScrollTrigger or another scroll library drives the reveals.
- The BY NIGHT hero state, hover states, mobile layout, and inner pages (apartment selector, contact).
- Whether the left-edge counter is a percentage or a section index.
