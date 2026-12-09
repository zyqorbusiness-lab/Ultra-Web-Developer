# Lama Lama - coverage

**Awwwards:** https://www.awwwards.com/sites/lama-lama-2 - Site of the Day Jul 20, 2026, jury score 7.51/10 (verified 8 Dec 2026 with `award-refs.mjs verify`; award date read from its own Awwwards page on 8 Dec 2026)
**Note:** design notes by observation (screenshots and page reads in a cloud browser, 6 Dec 2026), not measured, except where a number is stated.
**Live site:** https://lamalama.com/ - the Amsterdam studio's own site ("A creative digital agency that goes all in or not at all")
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Designed and built by [Lama Lama](https://lamalama.com/) themselves (studio's own site; credited as studio on the Awwwards listing). Screenshots in `screenshots/` are of the live site, taken for study with credit.

## Views captured (canvas-driven site; the document itself never scrolls - body height stays one viewport on every page)

1. **Preloader** (`screenshots/preloader-dot-matrix.png`): black screen filled by a dot-matrix particle field - thousands of tiny dots forming organic blobs that slowly shift. Runs several seconds before the hero appears.
2. **Home hero** (`screenshots/hero-fluid.png`): full-bleed fluid-simulation visual (black ferrofluid-like shapes over a glittering blue-gold liquid, 3 `<canvas>` elements on the page). Giant grotesque headline "A CREATIVE DIGITAL AGENCY THAT GOES ALL IN OR NOT AT ALL." bottom-left, kicker "[ WE ARE LAMA LAMA ]", short intro paragraph bottom-right. A floating dark glass nav pill top-centre holds the pixel logomark, the rotating motto "LET'S DO DAMAGE" and the menu toggle. Right edge: a "THIS IS US" side panel that shows black-and-white portrait photos (the photo changed between two captures minutes apart - it cycles or is random per load). Bottom meta row: "20+ DIGITAL FREAKS", "AMSTERDAM BASED", a live clock, FOLLOW US + INSTAGRAM/LINKEDIN links, EN/NL language toggle.
3. **Menu overlay** (`screenshots/menu-overlay.png`): the nav pill expands downward into a dark panel: Work, What we do, About us, Careers, Contact, an OUR PITCHDECK row, and two big cream buttons SCHEDULE A CALL / START A PROJECT. The page behind blurs.
4. **Work index** (`screenshots/work-page.png`, lamalama.com/work/): same chrome, motto changes to "STUFF WE'RE PROUD OF". Centred statement headline "WORK THAT JUST WORKS" with kicker "[ NOTHING MORE, NOTHING LESS ]". Below, project rows (name left - "People for People", "VOOR ROOKVRIJ" - tag chips centre, thumbnail strip right). A floating filter bar: ALL / BRANDING / CORPORATE / CAMPAIGN / EXPERIENCE / PORTFOLIO / E-COMMERCE / [ 42 ] (42 projects).

## Animation / motion notes

- **Preloader -> hero**: the dot-matrix field gives way to the fluid hero; transition style not captured frame-by-frame (unverified).
- **Fluid hero**: the liquid visual looks like a real-time WebGL fluid sim; whether it reacts to the pointer was not tested (unverified). It animates continuously on its own (two captures differ).
- **No document scroll anywhere**: home and work pages both report body scrollHeight = one viewport. Navigation happens through overlays and page transitions, not scroll. How inner sections of the home page are reached (wheel, swipe, menu only) is unverified.
- **Menu open**: the pill expands into the panel with the backdrop blurring - state captured; duration/easing not measured.
- **THIS IS US panel**: portrait photo changed between loads ~40s apart - cycles or randomizes (unverified which).
- **Live clock** in the footer meta row ticks in real time.

## Design / UI / UX notes

- **One-font bravado**: everything is one big grotesque, all caps, tight leading - statements like "WORK THAT JUST WORKS", "LET'S DO DAMAGE". Small monospace bracketed kickers ("[ WE ARE LAMA LAMA ]") as the second voice.
- **Dark world, one spectacle**: near-black UI with a single full-bleed generative visual doing all the colour work - the "one big thing on screen" pattern.
- **Floating pill navigation** instead of a top bar; the motto text inside it swaps per page ("LET'S DO DAMAGE" vs "STUFF WE'RE PROUD OF").
- **Meta footer as identity**: team size, city, live time, socials, language - an agency "passport row" instead of a big footer.
- **Filter-as-UI**: the work filter bar is a floating pill too, with the project count in brackets.
- **Pitch deck as a menu item** (OUR PITCHDECK) - sales collateral treated as primary navigation.

## Unverified

- Pointer-reactivity of the fluid sim; preloader exit transition; all durations/easings.
- Inner page content beyond /work (About, Careers, case studies), mobile layout, hover states, reduced-motion behaviour.
- The contact/pitchdeck form flow (visible in the DOM as an overlay: project-type picker, name/email/company fields, SCHEDULE A CALL / START A PROJECT) was not submitted or walked through.
