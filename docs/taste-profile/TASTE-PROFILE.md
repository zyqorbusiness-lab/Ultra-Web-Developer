# Zyqor Taste Profile (2026-12-04)

Why this exists: the 552-site award library's Top 30 were rejected by the
owner ("mujhe website pasand nahi aya ak vi"). His taste references are two
Instagram designers, given 2026-12-04:

- [@ayzz.thedesigner](https://www.instagram.com/ayzz.thedesigner) — website
  design/redesign (ZZ Studio). Studied in
  [how-top-designers-build-unique-sites.md](../how-top-designers-build-unique-sites.md)
  §9 from his 499 public posts (Oct 27 2026).
- [@uidesignmahsa](https://www.instagram.com/uidesignmahsa) — app redesigns
  (Starbucks, Google Maps, Amazon, Spotify, Audible, Gmail, Monzo), from
  post summaries via social search 2026-12-04; profile not directly read
  (Instagram not connected to Muse).

Combined taste, one line: **clean, product-focused, animated hero/product,
clear hierarchy, minimal clutter — not heavy award WebGL worlds.**

On 2026-12-04 the owner sent 14 more design reference images (Orizon Design,
by.shivaa, ARINS, hamida_jannat x2, Tenista, Milkios, a digital-marketing
agency, Bluebird, UIxShuvo, Artify, Mindly, WizardZ, Aeline). They confirm
the profile above and sharpen it: photo/product heroes with giant type
behind the subject, floating glass cards, stat chips, bento sections.
Full per-image analysis: [taste-board-2.md](taste-board-2.md) (technique
only; the images themselves are in
[reference-photos/](reference-photos/README.md) at the owner's explicit
instruction, private study only).

## The profile

| Dimension | Rule | Source |
|---|---|---|
| Layout | One big rounded browser/app card or full-bleed product stage; one idea per screen; numbered dots/rail for chapters | §9 (ayzz signature) |
| Colour | One saturated colour per screen, set by the product/variant; background, headline and buttons flood with it on variant switch (colourway morph) | §9 pattern A |
| Type | Very heavy condensed headlines, viewport-wide word behind the product; word swaps per variant | §9 pattern B |
| Buttons | Pill buttons everywhere; one primary action per screen; visible press/focus states | §9; mahsa post summaries |
| Motion | Product travels across chapters while layout rearranges (smart-animate feel); 3D product rotation on scroll; physical reveals (tear/mask/wipes) | §9 patterns C, D, K |
| Product | Product is the hero and stays on screen; callouts/exploded views explain parts; product sits in a simple world (podium/island) | §9 patterns F, H |
| App UI | Hierarchy first: title → price/key fact → one CTA; card discipline (one idea per card); delivery/info as 3-card row; clean bottom nav | mahsa post summaries; [app-ui-patterns.md](app-ui-patterns.md) |
| Clean rule | "Clean website = good website": animated yet responsive and practical; nothing decorative without a job | ayzz reel themes, social search 2026-12-04 |
| Hero subject | A real subject fills the hero — photo of person/product/place, a 3D render, or (fallback) a line illustration; UI floats over it. No abstract worlds | taste-board-2 cards 1, 5, 6, 9, 10, 13, 14 |
| Floating cards | Frosted glass cards (blur, hairline border, soft shadow, top highlight) float over the hero, one stat/feature/action each; they stack into flow on a phone | taste-board-2 cards 1, 5, 9, 11, 13 |
| Stat chips | Big number + small label + optional avatar cluster as the proof device, in the hero and as a stats row; only real, sourced numbers | taste-board-2 cards 1, 3, 6, 8, 10, 12 |
| Bento | Features/services/steps as an asymmetric bento grid with one accent-filled card; checkerboard dark/light rhythm allowed | taste-board-2 cards 4, 5, 14, 15 |
| Side icon nav | Slim vertical icon rail on the left edge of a rounded browser card (labels on hover/focus, aria-current); becomes a bar on a phone | taste-board-2 card 1 |
| Trust strips | Partner-logo row under the hero and/or a marquee strip as a section divider; logos only with the right to show them | taste-board-2 cards 4, 8, 11, 14, 15 |
| Framing | The whole page presented as one big rounded browser card on a backdrop; large corner radius everywhere | taste-board-2 cards 1, 5, 9, 14 |

## What this taste is NOT

- Not heavy WebGL worlds or one-screen "app" demos that hide content
  (the rejected Top 30 style).
- Not cluttered dashboards, dense grids without hierarchy, or experimental
  art portfolios.
- Not AI-slop defaults: purple gradients, neon on black, pure-white canvas
  (see [colour-systems](../../skills/colour-systems/SKILL.md) R4–R8).

## Where each piece lives in Beast

| Taste element | Carrier |
|---|---|
| Colourway morph | [colourway-morph](../../components/colourway-morph/) component + [product-hero-system](../../skills/product-hero-system/SKILL.md) |
| Travelling product | [travelling-product](../../components/travelling-product/) component |
| Giant type behind product | [giant-type-hero](../../components/giant-type-hero/) component |
| Orbit/radial fan | [orbit-fan](../../components/orbit-fan/) component |
| Exploded callouts | [exploded-callouts](../../components/exploded-callouts/) component |
| Product in a world (3D) | [motion-graphics-blender](../../skills/motion-graphics-blender/scripts/product_podium.py) `product_podium.py` + `colourway_variants.py` |
| App product hierarchy | [app-product-page](../../components/app-product-page/) + [app-redesign-system](../../skills/app-redesign-system/SKILL.md) |
| Delivery/info cards | [info-cards](../../components/info-cards/) |
| Bottom navigation | [bottom-nav](../../components/bottom-nav/) |
| Floating glass cards over hero | [floating-glass-cards](../../components/floating-glass-cards/) |
| Side icon nav rail | [side-icon-nav](../../components/side-icon-nav/) |
| Bento feature grid | [bento-feature-grid](../../components/bento-feature-grid/) |
| Stat chips / social proof row | [stat-chips-row](../../components/stat-chips-row/) |
| Floating dashboard-card carousel | [floating-ui-carousel](../../components/floating-ui-carousel/) |
| Marquee strip | [marquee](../../components/marquee/) (existing) |
| Taste board 2 analysis | [taste-board-2.md](taste-board-2.md) (15 cards, 14 images) |
| Figma → code → motion-fix loop | [figma-to-code-workflow](../../skills/figma-to-code-workflow/SKILL.md) |
| References | [MATCHED-REFERENCES.md](MATCHED-REFERENCES.md) + [matched-references.csv](matched-references.csv) (148 live sites; +34 taste-board-2 verticals) |
| Deep cards | [deep-cards/index.md](deep-cards/index.md) (15 sites) |
| Similar designers | [similar-designers.md](similar-designers.md) (9 verified) |

## Honesty labels

- ayzz patterns: repo §9 study (Oct 27 2026, 499 posts) + recent reel themes
  from social search 2026-12-04. Instagram profile not directly read in this
  round (not connected).
- mahsa patterns: post summaries via social search 2026-12-04 only.
- Matched references: every URL opened 2026-12-04 (text fetch); visual
  cleanliness/motion judged from structure, not measured fps. No awards
  claimed anywhere in this folder.
- Techniques and structures only: no designs, assets, copy or screenshots
  from ayzz, mahsa or any reference site are reproduced here.
- Taste board 2 (2026-12-04): 14 owner-sent images viewed as study
  copies; [taste-board-2.md](taste-board-2.md) records technique only,
  with designer credits transcribed from text visible in the images
  (Orizon Design, @by.shivaa, @hamida_jannat, UIxShuvo, @smart_girl1).
  The images are kept in [reference-photos/](reference-photos/README.md)
  at the owner's explicit instruction (2026-12-04 15:30 IST, after a
  public-repo copyright warning), private study only, never to be reused
  in builds. Motion/responsiveness of the pictured designs not verified
  (static screenshots, mostly Figma concept shots). The owner judged the
  first portfolio v2 hero built from this taste "beker" (poor) against
  these references on 2026-12-04, so the v2 hero was rebuilt to this
  standard in the same round; see the goal report for what still falls
  short (no real photography).
