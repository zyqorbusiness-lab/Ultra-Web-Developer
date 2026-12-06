# Taste board 2: 14 reference images analysed (2026-12-04)

Why this exists: after the ayzz + mahsa taste round, the owner sent 14 more
design reference images (WhatsApp, 2026-12-04 15:25 IST). At the owner's
explicit instruction (2026-12-04 15:30 IST, after a public-repo copyright
warning), the images themselves are kept in
[reference-photos/](reference-photos/README.md) with credits, for the
owner's private study, at his explicit instruction (2026-12-06). They
are other designers' work: do not redistribute or reuse them. **This analysis file still reproduces no
design, copy or asset from any of them** — technique only: layout, type,
colour, hero device, cards/chips, buttons, sections, and what to take /
never take.

Designer credits are recorded where visible in the image itself. Where no
credit is visible, the card says so; nothing is guessed.

## Pattern summary (what all 14 agree on)

1. **Photo or product hero, subject centre stage.** A person, product, animal
   or place fills the hero; UI floats over it. No abstract 3D worlds.
2. **Giant type behind the subject.** A viewport-wide word sits behind the
   cut-out subject (botany, GUARDENT, BLUEBIRD, MOVE FASTER, NUVICA,
   Plant Milks, ZYQOR-style). The subject overlaps the letters.
3. **Floating glass cards.** Small frosted cards with hairline borders and
   soft shadows float over the hero carrying one stat, one feature or one
   mini-action each (Orizon property card, Guardent stat chip, Bluebird
   42% card, Mindly feature cards).
4. **Stat chips and social proof.** Big number + small label, often with an
   avatar cluster (10K+ Properties, 18K+, 250K+ collectors, $250M / 20M+ /
   95% / 200+, 3k+ / 200+ / 350+ / 16+).
5. **Bento sections.** Asymmetric card grids for features/services/steps,
   usually with one accent-filled card (ARINS, WizardZ, Aeline, Nuvica).
6. **One saturated colour per screen.** Lime, blue, sky, terracotta — one
   accent floods buttons, chips and one bento card; everything else neutral.
7. **Pill buttons, rounded everything.** Corner radius is large everywhere:
   buttons, cards, the whole browser frame itself.
8. **Partner-logo rows and marquee strips** as trust devices (ARINS,
   WizardZ, UIxShuvo, Aeline, digital-marketing agency).
9. **Rounded browser card framing.** The whole page is presented as one big
   rounded card on a backdrop (Orizon, Guardent, Bluebird, WizardZ).

Gaps these exposed in Beast (now components): floating glass cards over a
hero, a vertical side icon nav rail, a bento feature grid, a stat chips row,
and a floating UI-card carousel. See
[TASTE-PROFILE.md](TASTE-PROFILE.md) for the refined profile.

**About the Animation notes in each card:** the owner asked "animation ke
sath kya animation tha kaisa laga" (what animation did each design have, how
did it look). These are static screenshots, so motion cannot be measured
from them. Every Animation note below is therefore labelled
**inferred-from-design** (read from layout cues: orbit rings, motion blur,
tilted cards, marquee strips) or grounded in the §9 reel study of
@ayzz.thedesigner's actual animated work where the genre matches. Inferred
motion is never presented as measured. Where a Beast component implements
the motion, the component demo animates for real (reduced-motion safe), so
the owner can see the movement instead of imagining it.

---

## 1. Orizon Design — real-estate hero

Credit visible in image: "ORIZON DESIGN" / "BEST SHOTS".

- **Layout:** one giant rounded browser card centred on a textured backdrop;
  inside, a full-bleed photo hero (futuristic curved villa at dusk).
- **Type:** large soft sans headline "New Way Of Living" over the photo;
  small caps labels on filter controls.
- **Colour:** photo-led (dusk blue + warm interior light); UI stays white/
  translucent so the photo carries the colour.
- **Hero device:** the villa photo itself; a glass property card
  ("Lunar Oasis Villa", specs, like/save/share chips) floats bottom-right;
  a white "Find The Perfect Place / 10K+ Properties" card floats bottom-left.
- **Cards/chips:** glassmorphism property card; filter bar across the top
  (Buy/Rent pills, Location, Property Type, Max Price dropdowns).
- **Buttons:** pill toggles (Buy / Rent), circular icon buttons.
- **Nav:** vertical side icon rail on the left edge (home, search, grid,
  chat, avatar, bell, settings, theme) — the side-icon-nav pattern.
- **Take:** rounded browser card, side icon rail, glass property card with
  specs + actions, filter pill bar, 10K+ stat card with avatar cluster.
- **Animation (inferred-from-design):** headline likely mask-rises on load,
  then the two floating cards stagger in (rise + fade, ~80ms apart); the
  side rail's active icon gets a sliding indicator on tap; Buy/Rent pill
  toggle slides its thumb; glass card lifts slightly on hover. Triggers:
  load (entrance), tap (rail/toggle), hover (card). Implemented by
  [side-icon-nav](../../components/side-icon-nav/) (sliding indicator) and
  [floating-glass-cards](../../components/floating-glass-cards/)
  (staggered entrance + float).
- **Never take:** the villa render itself, the property copy, the exact
  filter labels; do not ship a photo hero without a real, licensed photo.

## 2. by.shivaa — "botany" editorial hero

Credit visible in image: "@by.shivaa" (Instagram, Ukrainian flag).

- **Layout:** two stacked rounded cards. Top card: giant word "botany"
  cropped by the frame, a mossy log photo crossing the middle, black panel
  below with "Green matter" headline and a selected-work card.
- **Type:** enormous lowercase sans, letters cropped at frame edges; white
  type over photo, black panel with white type.
- **Colour:** photo greens/browns on black and light grey; type is white.
- **Hero device:** the log photo as a horizontal band the type sits behind
  and in front of (layered depth); circular play button centred on the photo.
- **Cards/chips:** one dark selected-work card bottom-right with two small
  pill tags.
- **Buttons:** pill "EXPLORE PRODUCTS" with grid icon.
- **Take:** giant cropped word + photo band layering, play button as hero
  focal point, dark panel under a photo hero for contrast rhythm.
- **Animation (inferred-from-design; genre grounded in §9 pattern G,
  kinetic editorial type, studied from ayzz reels):** the giant word
  likely slides in letter by letter or mask-rises on load while the photo
  band parallaxes slower on scroll, so type and photo separate in depth;
  the play button pulses gently to invite the tap. Triggers: load,
  scroll, hover/tap. Implemented by
  [giant-type-hero](../../components/giant-type-hero/) and
  [split-text](../../components/split-text/).
- **Never take:** the photo, the word, the brand. Giant-type-behind-subject
  already exists as [giant-type-hero](../../components/giant-type-hero/).

## 3. by.shivaa — Pro Spray product hero

Credit visible in image: "@by.shivaa" (same image as card 2, lower half).

- **Layout:** light grey rounded card; product bottle centre-right on a black
  semicircle plinth; headline left, spec cards right.
- **Type:** heavy condensed uppercase "PRO SPRAY TECHNOLOGY & SYSTEM",
  the product overlaps the type ("TECHNOLOG…" hidden behind the bottle).
- **Colour:** white/grey stage, one yellow accent (trigger, 99% stat,
  Shop Now dot).
- **Hero device:** the product itself, large, cropped at the bottom edge.
- **Cards/chips:** spec stat cards bottom-right (Capacity 2.5L, Spray Range
  1.2M); "99%" stat with avatar cluster mid-right; breadcrumb pills
  (Home / Office) top-left; cart pill top-right.
- **Buttons:** pill "Shop Now" with accent dot.
- **Take:** product overlapping giant type, spec stat cards stacked at the
  product's side, one accent colour taken from the product, plinth shape
  grounding the product.
- **Animation (inferred-from-design; genre grounded in §9 patterns B + K,
  giant type and 3D product rotation on scroll, studied from ayzz reels):**
  headline lines mask-rise on load; the product likely scales/rotates in
  and turns slightly with scroll; the spec numbers (99%, 2.5L, 1.2M) count
  up when the hero settles. Triggers: load, scroll. Implemented by
  [giant-type-hero](../../components/giant-type-hero/),
  [stat-chips-row](../../components/stat-chips-row/) (count-up) and
  [travelling-product](../../components/travelling-product/).
- **Never take:** the product photo/render, the brand, the exact specs.
  This is the ayzz product-hero pattern again (see
  [product-hero-system](../../skills/product-hero-system/SKILL.md)).

## 4. ARINS — finance SaaS landing

Credit: no designer credit visible in image (brand shown: "ARINS").

- **Layout:** classic SaaS landing: hero left-copy/right-visual, partner
  logos, feature bento, 3-step section on a lime band, pricing teaser.
- **Type:** bold sans headline with green highlighted words ("Financial",
  "money management"); small pill section labels ("Features", "Pricing").
- **Colour:** white canvas, one lime/green accent family; cards in two
  greens (deep + pale lime) with giant ghost "$" glyphs.
- **Hero device:** two floating payment cards (Visa-style) with a small
  statistics card and orbit ring behind them.
- **Cards/chips:** 4-card feature bento (one photo card + three green
  cards); dark app-balance card ("$47,586.32") in the steps section;
  feature tag pills under the hero CTA (Market Insights, Invest, Grow…).
- **Buttons:** lime pill "Talk to an Expert", circular play button
  "Watch Video", outlined "Get Started" in nav.
- **Take:** floating product cards with orbit ring, ghost-glyph bento cards,
  tag-pill cluster under CTA, partner logo row, dark UI card on a saturated
  band for the steps section.
- **Animation (inferred-from-design):** the two payment cards likely bob
  gently on offset loops while the orbit ring rotates slowly behind them;
  the statistics card's bars grow on load; bento cards reveal with a
  stagger on scroll; the dark app card slides in from the left in the
  steps section. Triggers: load, scroll. Implemented by
  [floating-glass-cards](../../components/floating-glass-cards/) (float
  loop), [orbit-fan](../../components/orbit-fan/) (orbit motif) and
  [bento-feature-grid](../../components/bento-feature-grid/) (staggered
  reveal).
- **Never take:** the card artwork/numbers, partner logos (only use logos
  you have the right to show), the balance figure as a real claim.

## 5. hamida_jannat — Guardent security landing

Credit visible in image: "@hamida_jannat — Landing Page UI Designer"
(watermarked throughout).

- **Layout:** page presented as a tilted stack of rounded cards on a blue
  backdrop; hero card with giant "GUARDENT" type, phone-in-hand centre.
- **Type:** giant outlined/white uppercase brand word behind the phone;
  small caps section labels.
- **Colour:** ice blue gradient world; white cards; one blue CTA.
- **Hero device:** hand holding a phone (app UI visible), security guard
  cut-out right, small 3D house card left with a fear stat
  ("140+ Melbourne Homes Broken Into Every Night").
- **Cards/chips:** floating stat chip with avatar cluster ("300+ users on
  waiting list"); pill tag row (Fast Response, Visible Patrols, 24/7
  Patrols…); bento steps below (01 Subscribe, 02 Nightly Patrols,
  03 Get Updates) with vertical text on one card.
- **Buttons:** blue pill "Contact", white pill "Pre-Subscribe Now".
- **Take:** phone-in-hand hero, giant type behind device, floating stat
  chips with avatars, pill tag row as a feature strip, numbered bento
  steps with one vertical-text card.
- **Animation (inferred-from-design):** the phone likely floats in with a
  slight tilt on load and idles with a slow bob; stat chips pop in one by
  one (scale + fade, staggered); the giant type parallaxes behind the
  phone on scroll; the bento steps reveal in number order. Triggers:
  load, scroll. Implemented by
  [floating-glass-cards](../../components/floating-glass-cards/),
  [giant-type-hero](../../components/giant-type-hero/),
  [stat-chips-row](../../components/stat-chips-row/) and
  [bento-feature-grid](../../components/bento-feature-grid/).
- **Never take:** the photos, the fear-stat copy (only use real, sourced
  statistics), the watermark presentation style.

## 6. Tenista — tennis club

Credit: no designer credit visible in image (brand shown: "TENISTA").

- **Layout:** full-bleed blue hero card, then white sections; tilted photo
  cards overlapping giant type in section two.
- **Type:** giant "MOVE FASTER" across the hero, athlete motion-blur photo
  in front; second section mixes grey + black giant words
  ("Skilled… Focus… Quality Instructor") behind a tilted card.
- **Colour:** court blue hero; white/grey sections; black type.
- **Hero device:** motion-blurred athlete photo (speed as the visual idea).
- **Cards/chips:** glass stat card bottom-right ("18K+", avatar cluster,
  "12k+ Membership"); small video thumb card; circular "100%" badge;
  "#01 It Is Also Highly Trusted" card.
- **Buttons:** pill "LET'S TALK", circular prev/next arrows.
- **Take:** motion-blur photo hero, tilted overlapping photo cards over
  giant type, glass stat card on photo, circular percentage badge.
- **Animation (inferred-from-design):** the motion-blurred athlete implies
  a fast slide-in on load (the blur is the speed cue); the tilted cards in
  section two likely fan in with rotation on scroll and rotate through
  with the circular arrows (carousel); the glass stat card counts up.
  Triggers: load, scroll, tap (arrows). Implemented by
  [floating-ui-carousel](../../components/floating-ui-carousel/) (tilted
  card row), [orbit-fan](../../components/orbit-fan/) and
  [split-text](../../components/split-text/).
- **Never take:** the athlete photos, membership numbers as real claims,
  "#01 trusted" style superlatives without proof.

## 7. Milkios — plant milks product page

Credit: no designer credit visible in image (brand shown: "Milkios").

- **Layout:** bold blue hero, product bottle centre, category cards along
  the bottom edge.
- **Type:** playful hand-drawn display type "Plant Milks" at giant size,
  bottle in front of the letters.
- **Colour:** one saturated blue flood; yellow pill CTA; white type.
- **Hero device:** the bottle, tilted, with a "Vegan" badge bubble.
- **Cards/chips:** three category cards (Yogurts / Plant milks / Ice cream)
  with "from $8/$12/$10" price lines.
- **Buttons:** yellow pill "Shop now", outlined pill "Order Now!".
- **Take:** saturated single-colour flood hero, playful display type as the
  brand voice, badge bubble on product, category cards with from-prices.
- **Animation (inferred-from-design):** playful genre: the hand-drawn
  letters likely pop in one by one with a slight overshoot, the bottle
  drops in with a soft bounce and settles at its tilt, the Vegan badge
  scales in last; category cards rise in a row. Flavour switching in this
  genre usually recolours the whole stage (see §9 pattern A). Triggers:
  load, tap (flavour). Implemented by
  [giant-type-hero](../../components/giant-type-hero/),
  [split-text](../../components/split-text/) and
  [colourway-morph](../../components/colourway-morph/).
- **Never take:** the bottle artwork, the hand-drawn lettering (commission
  or license display type; do not trace), prices as real offers.

## 8. Digital Marketing agency (dark green + lime)

Credit: no designer credit visible in image (brand shown: "Digital
Marketing"). Note: body copy in the image is lorem ipsum — a mockup, not a
live site.

- **Layout:** top utility bar, hero with B/W photo collage right, marquee
  strip, about section with skill bars, stats row, dark services section.
- **Type:** standard bold sans headlines; small eyebrow labels with a
  two-dot icon.
- **Colour:** dark green + lime accent; photos desaturated to B/W so the
  lime pops.
- **Hero device:** stacked B/W team photos with a circular rotating badge.
- **Cards/chips:** stats row (3k+ Successful Projects, 200+ Expert Team,
  350+ Happy Customers, 16+ Years) with dot dividers; service cards with
  one lime-highlighted card; skill bars (85/80/95%).
- **Buttons:** dark pill "Explore More", lime pill in top bar, "Get A Quote".
- **Take:** marquee strip as section divider, stats row with dot dividers,
  B/W photos + one accent colour, one highlighted card in a dark section,
  skill bars.
- **Animation (marquee motion inherent to the pattern; rest
  inferred-from-design):** the marquee strip scrolls continuously
  (seamless loop, direction may flip with scroll); skill bars fill left
  to right when scrolled into view; the four stats count up; the circular
  badge rotates slowly. Triggers: always-on (marquee), scroll (bars,
  stats). Implemented by [marquee](../../components/marquee/) (existing)
  and [stat-chips-row](../../components/stat-chips-row/) (count-up).
- **Never take:** lorem-ipsum copy (write real copy), the stats as real
  claims, the photos. Marquee already exists as
  [marquee](../../components/marquee/).

## 9. Bluebird — security/AI hero

Credit: no designer credit visible in image (brand shown: "BLUEBIRD").

- **Layout:** one rounded hero card on a pale blue backdrop; bird photo
  centre, headline bottom-left, glass cards bottom-right.
- **Type:** giant serif "BLUEBIRD" behind the bird, letters cropped;
  elegant serif is the brand voice here (contrast with the condensed-sans
  boards).
- **Colour:** pale blue world taken from the bird photo; white glass cards.
- **Hero device:** the bird photo as a cut-out subject over the giant word.
- **Cards/chips:** three glass cards (lock icon "AI ensures total
  protection", "Integrated AI Agent", giant "42%" stat); avatar cluster
  with "+323" chip.
- **Buttons:** blue pill "Our Solutions" with arrow circle, white pill
  "Contact us".
- **Take:** serif giant type behind a photo subject, glass cards row over
  a photo hero, big-percentage stat card, avatar + count chip.
- **Animation (inferred-from-design):** the bird likely scales in slowly
  on load and parallaxes a few pixels against the giant serif word on
  scroll; the three glass cards rise in staggered; the 42% counts up when
  its card lands. Triggers: load, scroll. Implemented by
  [floating-glass-cards](../../components/floating-glass-cards/),
  [stat-chips-row](../../components/stat-chips-row/) and
  [giant-type-hero](../../components/giant-type-hero/).
- **Never take:** the bird photo, the 42% figure as a real claim, serif
  wordmark styling copied from the image.

## 10. hamida_jannat — Nuvica medical

Credit visible in image: "@hamida_jannat — Landing Page UI Designer".

- **Layout:** hero card with doctor cut-out centre, 3D organ renders right,
  headline left; organ service cards; about section; stats row.
- **Type:** giant "NUVICA" cropped at top; bold "QUICK SMART MEDIC"
  headline with a small 3D icon inline.
- **Colour:** clinical light blue/white; green accent arrows.
- **Hero device:** doctor photo cut-out + glossy 3D organ models (lungs,
  brain, liver, kidney) as the visual system.
- **Cards/chips:** floating stat chips on the organs (490, 6700);
  "22 Years Medical Excellence" chip; three organ cards with green arrow
  buttons; stats row ($250M, 20M+, 95%, 200+).
- **Buttons:** dark blue pill "Explore More", green circular arrows,
  "Contact Us" pill with green arrow.
- **Take:** 3D-rendered subject matter as hero (Blender organs are buildable
  here), stat chips pinned to the visual, organ/service card trio,
  stats row under the fold.
- **Animation (inferred-from-design; genre grounded in §9 pattern K, 3D
  product rotation on scroll, studied from ayzz reels):** the glossy
  organ renders likely rotate slowly (turntable) or turn with scroll;
  stat chips pop in pinned to each organ; the three service cards reveal
  staggered; the stats row counts up. Triggers: load, scroll.
  Implemented by [scroll-3d-stage](../../components/scroll-3d-stage/)
  (existing), [floating-glass-cards](../../components/floating-glass-cards/)
  and [stat-chips-row](../../components/stat-chips-row/).
- **Never take:** the doctor photo, organ renders, medical claims or
  statistics without a real source; medical content needs real credentials.

## 11. UIxShuvo — travel booking

Credit visible in image: "UIXSHUVO" logo top-left.

- **Layout:** clean white page; rounded hero card with plane photo;
  partner row; destination cards; 3-step booking cards; offer section.
- **Type:** bold sans headline "Experience The Magic Of Flight!"; giant
  "UNLEASH WANDERLUST WITH SKYWINGS" in the offer section.
- **Colour:** sky blue + white; one blue accent.
- **Hero device:** plane photo breaking out of the rounded hero card;
  "Know More" glass card bottom-right with destination thumbs.
- **Cards/chips:** destination cards with rating chips; 3-step cards with
  the middle card highlighted blue and taller; "20% OFF" offer card.
- **Buttons:** blue pill "Book A Trip Now", black pill "Book Trip",
  circular carousel arrows.
- **Take:** photo breaking the card edge, highlighted middle step card,
  rating chips on destination cards, partner row under hero, offer band.
- **Animation (inferred-from-design):** the plane likely flies/slides in
  across the hero on load, breaking the card edge as it settles;
  destination cards slide with the carousel arrows; the three step cards
  reveal with the middle (highlighted) card rising last and highest.
  Triggers: load, scroll, tap. Implemented by
  [floating-ui-carousel](../../components/floating-ui-carousel/),
  [quote-carousel](../../components/quote-carousel/) (existing snap
  carousel) and [bento-feature-grid](../../components/bento-feature-grid/).
- **Never take:** the photos, partner logos without rights, discount
  claims without a real offer.

## 12. Artify — digital art marketplace

Credit visible in image: "tg: @smart_girl1" (Telegram handle on the frame).

- **Layout:** marketplace home: hero with portrait + lilies, featured
  artists row, trending collections with list, dark community band,
  trending items grid.
- **Type:** clean grotesque headlines; small caps section eyebrows
  ("FEATURED ARTISTS", "TRENDING COLLECTIONS").
- **Colour:** warm off-white canvas, one lime accent (statue card, CTA
  highlights), black band for contrast.
- **Hero device:** fashion portrait with oversized lilies; "250K+ active
  collectors" avatar chip floating on the photo.
- **Cards/chips:** artist cards with avatar + follower counts + arrow
  buttons; collection list rows with thumb + item counts; item cards with
  price in ETH; dark band with glowing flower render.
- **Buttons:** black pill "Explore collection", "Connect wallet" pill,
  circular arrow buttons on every card.
- **Take:** marketplace card system (media, avatar, count, arrow), list
  rows beside a feature card, dark band as rhythm break, avatar stat chip
  on hero photo.
- **Animation (inferred-from-design):** artist and item cards likely
  reveal with a stagger on scroll; the dark band's glowing flower pulses
  subtly (glow breathing); collection list rows slide their arrow on
  hover; the hero portrait parallaxes slightly against the headline.
  Triggers: load, scroll, hover. Implemented by
  [bento-feature-grid](../../components/bento-feature-grid/) (staggered
  reveal) and [image-trail](../../components/image-trail/) (existing
  hover reveal).
- **Never take:** the artwork/portraits, prices, follower counts; crypto
  framing only if the product is really that.

## 13. Mindly — minimal SaaS hero

Credit: no designer credit visible in image (brand shown: "Mindly").

- **Layout:** near-empty white hero: centred serif headline, B/W portrait
  bottom-centre, floating UI cards around the head, two feature cards at
  the edges.
- **Type:** elegant serif headline ("A clearer mind for a brighter you.")
  mixing roman + italic; tiny sans body.
- **Colour:** white/grey/black only; tiny coloured app-icon dots inside
  the floating cards.
- **Hero device:** the portrait with app UI cards (Focus, Ideas, Plan)
  floating around it on a thin orbit line.
- **Cards/chips:** two tilted feature cards ("Turn thoughts into progress",
  "Ideas, anytime, anywhere" with avatar cluster); "Trusted by 50,000+
  creators" avatar row bottom-left; rotating circular text badge.
- **Buttons:** black pill "Get started free", ghost "Watch video".
- **Take:** restraint as the design (one portrait, orbit of UI cards),
  serif italic mixed headline, tilted floating cards, circular text badge.
- **Animation (inferred-from-design):** the drawn orbit line implies the
  UI cards drift slowly around the head on that orbit; the two tilted
  feature cards float with a gentle bob; the circular text badge rotates
  continuously; everything else stays still (restraint is the motion
  design). Triggers: load, always-on idle. Implemented by
  [orbit-fan](../../components/orbit-fan/) (existing) and
  [floating-glass-cards](../../components/floating-glass-cards/) (float
  loop).
- **Never take:** the portrait, the "50,000+" claim without proof, serif
  headline copy. Note: Beast tier-check flags "trusted by" copy; only use
  with real, permitted proof.

## 14. WizardZ — agency bento services

Credit: no designer credit visible in image (brand shown: "WizardZ").

- **Layout:** white page in a rounded frame; hero with megaphone
  illustration, logo row, 2x2 bento services, CTA band, case-study band.
- **Type:** grotesque headlines; lime highlight-marker effect on section
  labels and card titles.
- **Colour:** black/white with one lime accent; cards alternate white and
  black in a checker rhythm.
- **Hero device:** line illustration (megaphone with orbit rings and
  social icons) instead of a photo — the illustration-led variant.
- **Cards/chips:** bento service cards each with a small line illustration
  and "Learn more" arrow link; dark case-study band with three columns.
- **Buttons:** black pill "Book a consultation", outlined "Request a quote".
- **Take:** checkerboard bento (alternate dark/light cards), highlight-
  marker labels, illustration-led hero when no photo exists, logo row,
  dark proof band.
- **Animation (inferred-from-design):** the megaphone's orbit rings likely
  rotate slowly with the social icons riding them; bento cards reveal in
  checkerboard order on scroll; the lime highlight marker sweeps across
  labels when they enter view; the CTA band's smiley orbits its rings.
  Triggers: load, scroll. Implemented by
  [bento-feature-grid](../../components/bento-feature-grid/),
  [orbit-fan](../../components/orbit-fan/) and
  [split-text](../../components/split-text/) (highlight sweep).
- **Never take:** the illustrations, client logos without rights,
  case-study numbers without real cases.

## 15. Aeline — AI consulting template

Credit: no designer credit visible in image (brand shown: "Aeline";
"BUY TEMPLATE" button suggests a template product shot).

- **Layout:** sky-photo hero with a 3D row of floating dashboard cards;
  logo row; about section with bento stat cards.
- **Type:** clean sans headline "Building the future with AI and
  strategy"; inline icon chips inside the about headline ("smarter",
  "more adaptive").
- **Colour:** sky blue hero; white sections; lime stat card + black stat
  card in the bento.
- **Hero device:** the floating UI-card carousel — dashboard cards in a
  perspective row over clouds, centre card flat.
- **Cards/chips:** bento stats (120+ providers photo card, 100% with
  testimonial, 520k+ data points lime card, 20+ continents black card);
  "Rated 4.9/5 by 4,900+ clients" star row under the carousel.
- **Buttons:** lime pill "GET STARTED" with black arrow circle, ghost
  "VIEW DEMO", lime "BUY TEMPLATE".
- **Take:** floating dashboard-card carousel over a photo hero, bento stat
  cards with one lime + one black, inline icon chips in headlines.
- **Animation (inferred-from-design):** the perspective card row implies
  carousel motion: cards drift or respond to drag, rotating through 3D
  space with the centre card flattening as it arrives; bento stat numbers
  count up on scroll; the lime/black stat cards reveal last for emphasis.
  Triggers: load, scroll, drag/tap. Implemented by
  [floating-ui-carousel](../../components/floating-ui-carousel/),
  [stat-chips-row](../../components/stat-chips-row/) and
  [bento-feature-grid](../../components/bento-feature-grid/).
- **Never take:** the sky photo, dashboard contents, ratings/client counts
  without proof. This is a template shot: treat every number as fake
  until a real product supplies real ones.

---

## Honesty labels

- All 14 cards above were written by viewing the owner's image copies on
  2026-12-04 (now kept in [reference-photos/](reference-photos/README.md)
  at the owner's instruction, private study only). Layout/type/colour
  judgements are visual readings of static screenshots; motion,
  responsiveness and real build quality of the pictured designs are
  **not verified** (most appear to be Figma concept shots, not live sites).
- Two images (by.shivaa) are one file with two designs; they are carded
  separately (cards 2 and 3), so this file has 15 cards for 14 images.
- Designer credits are transcribed from text visible in the images only:
  Orizon Design, @by.shivaa, @hamida_jannat (x2), UIxShuvo (logo),
  @smart_girl1 (Telegram, Artify frame). ARINS, Tenista, Milkios, the
  digital-marketing agency, Bluebird, Mindly, WizardZ and Aeline show
  brand names but no designer credit.
- Techniques and structures only: no designs, assets, copy, photos or
  screenshots from any pictured designer are reproduced in this repo.
