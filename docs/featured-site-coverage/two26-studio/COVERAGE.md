# two26.studio - full-page coverage

**Site:** https://two26.studio/ (Two26 Studio, branding & design studio, Bucharest, Romania - run by Bogdan and Diana)
**Where it appears:** Instagram reel by Ayaz (@ayzz.thedesigner), reel ID `DgHRucQC3SQ`. The reel's frames show this exact site (peach background, red-orange TWO26 brand, hand-drawn characters, cats).
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser).
**Credits:** Site and brand by Two26 Studio. The site carries an Awwwards "Site of the Day" badge. Featured in Ayaz's reel as reference material. Screenshots in `screenshots/` are of Two26's own site, taken for study with credit.

## Section-by-section (scroll order)

1. **Loader**: peach screen, red-orange "TWO 26" wordmark, big "26" numeral. Gate: the page locks scroll (body overflow hidden) until the intro finishes.
2. **Hero** (`cloud-browser-20261206-023324.png`): giant condensed uppercase headline "LOOKING SUSPICIOUSLY GOOD" in saturated orange-red on peach. Three tilted black pill labels sit on top of the type ("Independent studio", "Branding & design", "No funny business"). Two illustrated characters carry "TWO" and "26" placards. Top bar: Work / About us pills (left), TWO26 logo (centre), opening hours "Monday-Friday 10:00-17:00" (right), black "Let's Talk" pill button. Decorative giant orange circles cropped at the edges. Awwwards SOTD ribbon pinned on the right edge.
3. **Hero illustration strip + marquee** (`cloud-browser-20261206-023348.png`): the characters continue below the fold with two hand-drawn cats walking across the section. A tilted full-width orange band marquees "LET'S MAKE IT MAKE SENSE - GOOD LOOKS INCLUDED" in white caps.
4. **About statement** (`cloud-browser-20261206-023354.png`): "A BIT ABOUT US" label, then a large centred black statement ("We believe creative work needs focus..."). Two orange pill tags overlap the words ("Professional overthinkers", "Nerding out on design"). The closing line "scratch or make them better." runs in an orange-to-peach gradient fade.
5. **Featured projects** (`cloud-browser-20261206-023401.png`): "FEATURED PROJECTS / SELECTED WORKS", then three-per-row project cards: HEYGLUCO (health & wellness), THE BAGEL BAR (food & beverage), TANTI MARIA (food & retail), then MUNCHIES AND CREAM, MVP, YUM YUM. Each card: rounded-corner image, circular brand avatar, project name in black caps, category in orange caps, orange arrow chip. Cards sit inside clip-mask wrappers (see animation notes). A "WE COULD KEEP GOING, BUT THERE'S A WHOLE PAGE FOR THAT." bridge with three orange pill links ("The plot thickens", "Very convenient", "There's more") and a "See all projects" chip.
6. **Services** (`cloud-browser-20261206-023410.png`): "OUR SERVICES / THIS IS OUR THING". Six services (BRAND STRATEGY, BRAND IDENTITY, WEB DESIGN, ILLUSTRATION, MOTION DESIGN, PACKAGING DESIGN, ART DIRECTION) placed one after another ALONG a single winding hand-drawn orange line that snakes down the page. Each service name is giant orange caps with a small icon chip and a thin outlined pill holding the one-line description.
7. **Testimonials**: "TESTIMONIALS / APPARENTLY, THEY LIKE US". Cards for Ruxandra Florescu (COO, Dare Digital), Luiza Zamfirescu (Co-Founder, HeyGluco) and Vlad Belcin (Sr. Copywriter, Dare Digital) - this is the testimonial text visible in Ayaz's reel frames ("Bogdan and Diana truly brought HeyGluco to life").
8. **Footer** (`cloud-browser-20261206-023420.png`): full-bleed orange block, "Okay, that's enough website" in white, black "Let's Talk" pill, contact email bogdan@two26.studio, menu + social links (Instagram, Behance, LinkedIn), "Handmade by humans. Well, digitally", Bucharest Romania, and a giant cropped white TWO26 wordmark across the bottom. Copyright "2026 - Two26 Studio".

## Animation / motion notes (measured from the live page)

- **Smooth scroll: Lenis.** The document never scrolls (body and html are `overflow: hidden`); a `div.page.lenis` container holds the full page (scrollHeight 16429px vs 993px viewport). All scrolling runs through Lenis. Practical note for teardowns: automated scrolling must set the container's scrollTop, window scrolling does nothing.
- **Hero illustration style-morph loop**: the two placard characters cycle between rendering styles (clean line-art with flat orange fills <-> painted/watercolour texture versions) on a timed loop, giving a hand-made "redrawn" feel. Trigger: on-load, continuous. Duration/easing per cycle: not measured (needs frame timing).
- **Tilted pill labels**: the three black hero pills and the two orange about-section pills sit at slight rotations, overlapping the headline, a deliberate anti-grid move.
- **Marquee band**: the orange "LET'S MAKE IT MAKE SENSE" band is tilted a few degrees and scrolls horizontally on a loop. Speed not measured.
- **Project card clip reveals**: each project card lives in a `project-card-clip-mask` wrapper whose inner content is ~3.5x taller than the mask, consistent with a scroll-linked clip/parallax reveal of the card image. Exact trigger offsets not measured.
- **Winding services path**: the services follow one continuous orange SVG-style line that curves down the section; services alternate left/right along it. Reading the page top to bottom, the line itself is the layout grid.
- **Footer**: static orange block; the giant TWO26 wordmark is cropped by the viewport bottom edge.

## Design / UI / UX notes

- **One-colour system**: the entire site runs on ONE saturated orange-red plus peach, black and white. Every accent, illustration fill, pill, card chip and the footer is the same orange. This is Ayaz's "one saturated colour" rule from his product-hero teaching, applied site-wide.
- **Personality through copy**: pill labels ("No funny business", "Professional overthinkers", "Allergic to generic", "Okay, that's enough website") do the brand voice work that a second colour or fancy imagery would do elsewhere.
- **Illustration as identity**: the hand-drawn characters and cats, plus the style-morph loop, make the site feel made by a specific studio, not a template. Matches Ayaz's "does not look AI-made" bar.
- **Typography**: one heavy condensed sans, uppercase, used giant for headlines and small caps for labels. Hierarchy comes from size and colour only.
- **Trust order**: studio pitch -> about -> selected work -> services -> testimonials -> contact. Same trust-building order Ayaz teaches for landing pages.

## Unverified

- Exact animation durations, delays and easing curves (needs frame-accurate timing; not measured).
- Hover states on cards and buttons (not pointer-tested).
- The on-load intro animation sequence (only the end state was captured).
- Project detail pages and the Work index page (not opened).
- Mobile layout (not checked).
- Whether Ayaz/zzstudio built this site for Two26 or featured it as reference: the reel shows the site, and the testimonials credit Bogdan and Diana of Two26. The build credit is not stated in the reel. Treated as Two26's own site, featured by Ayaz.
