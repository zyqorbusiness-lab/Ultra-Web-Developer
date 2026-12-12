# Neel: build spec

A concept page for a fictional ink house, built as a Zyqor Studio showcase. One blue-black fountain-pen ink, a drawn bottle, and two more inks in the family.

- Structure: **07, split-screen sticky narrative** (`skills/layout-grid-spacing` section 2). The bottle is pinned in the right column while four chapters scroll past it on the left.
- Tier: **NORMAL**, by the tier system's own rule. ADVANCED needs a scroll-driven 3D, shader, physics or GSAP device (`tier-check` reads the page for one) and this page has none: the bottle is drawn SVG, the chapters are CSS sticky and the flood is one custom property. The sticky narrative is structure 07 from the layout skill, which does not by itself buy a tier. Adding GSAP or a shader to reach ADVANCED would have been a device with no job on a page whose subject is a flat drawing.
- No photography, no video, no generated imagery, no third-party scripts. The bottle, the drop mark and the favicon are SVG drawn in this folder; the fonts are the repo's own OFL set, copied in with their credit files so the folder stands on its own.

## What the page does

| Chapter | What the stage shows | What the copy does |
|---|---|---|
| Hero | Bottle at rest, ink at 60% | The promise: a blue-black that stays readable at arm's length |
| The pigment | Ink level rises | Six design values in a mono ledger |
| The bottle | Level high, three callouts out | Glass, brass cap, nitrile washer, letterpress label |
| On paper | Level drops, page floods with the chosen ink | The other two inks; choosing one floods the page |
| The buy block | Bottle again | A real action: copy the spec sheet to the clipboard |

The stage follows the chapter through an `IntersectionObserver` and reads its state from `data-chapter`. The flood is a `data-flood` attribute on `<body>` driving one custom property; the stage turns into a paper card on a flood so the glass stays legible. Everything stops under `prefers-reduced-motion`, including the drop.

## Reference classification

The four references are the repo's own Site of the Day studies in `docs/featured-site-coverage/awwwards-sotd/`. Every salient element is taken, adapted with the reason, or dropped with the reason; a difference with no reason would be a defect.

### santioni-spirits

| Element | Call | Reason |
|---|---|---|
| Product on a flood of one saturated colour | taken | The taste profile's colour rule, and for ink the colour is the product truth |
| Product over giant type | adapted | The bottle sits beside the type, not behind it: the bottle is drawn SVG and the copy column needs the width at 1440 |
| One accent per world, carried full-bleed | taken | The flood changes with the ink and takes the whole page with it |
| A spec line under the product | adapted | Six values in a mono ledger instead of one line, because the layout skill asks for real specs and one line cannot hold them |
| Age gate | dropped | Nothing on an ink page needs gating |
| Audio toggle and sound design | dropped | House rule: sound is opt-in and only where it is the brand; an ink house has no sonic identity |
| Religious iconography, black-and-white versus colour moods | dropped | One mood, one colour: the taste profile asks for one saturated colour per screen, and the two-world device would double the palette |

### floema

| Element | Call | Reason |
|---|---|---|
| Numbered category rhythm (02, 03, 04) | dropped | `slop-check` warned on four standalone numerals as the stock section skeleton; the hairline rules keep the rhythm without them |
| Pill UI language with the icon inside the button | adapted | Pills kept, icons dropped: [the house avoid list](../../docs/avoid-list.md) bans decorative arrows and icon tiles, and the one acting pill does a real thing |
| Footer as the brand moment: colour flip and a giant logomark | taken | The NEEL wordmark is cropped by the page foot |
| A per-category lead magnet card | adapted | One button that copies the spec sheet: a concept page has no catalogue to download, and a dead download would be a lie |
| Warm off-white ground with one accent | taken | The paper and ink palette |
| Photography-led category panels | dropped | No photo assets in this repo, and the page is drawn |

### lama-lama

| Element | Call | Reason |
|---|---|---|
| One big grotesque, statements in caps | adapted | One display face kept, sentence case instead of caps: the taste profile asks for heavy headlines, not shouted ones |
| Small mono kickers as the second voice | adapted | The mono stays for labels and the spec ledger; the chapter kickers went after `copy-lint` counted five eyebrows, and only the hero kicker survives |
| Floating pill nav with a rotating motto | dropped | A motto would be decoration without a job; the nav is a plain row with one pill |
| Canvas spectacle as the hero | dropped | The page is drawn, not simulated, and the taste profile rules out heavy WebGL worlds |
| Meta footer as identity | taken | The footer states what the page is, which for a concept page is the honest version |

### two26-studio

| Element | Call | Reason |
|---|---|---|
| One-colour system: one accent, paper, ink | taken | Exactly the palette: one ink colour, warm paper, blue-black text |
| A drawn line as the layout grid | adapted | The wet-edge bleed on each chapter rule instead of a drawn path: the ink is the subject, and a second drawn idea would compete with the bottle |
| Marquee band, tilted pills, illustrated characters | dropped | [The house avoid list](../../docs/avoid-list.md) bans marquees, and a concept page with no brand characters would be inventing one |
| Heavy condensed uppercase headline | adapted | Instrument Serif at its one weight, sentence case: the editorial voice is kept, the shout is not |
| Footer wordmark cropped by the viewport | taken | The NEEL wordmark at the page foot |

## Honesty

- Neel is fictional. The page says so in the footer and in `CREDITS.md`.
- The spec figures (0.4 µm grind, 14 s dry time, pH 7.4, 4 s wet edge, 30 ml) are design values chosen for the concept. No ink was measured for them, and the page says that too.
- The "Copy the spec sheet" button copies the spec text to the clipboard. It is the page's one real action; there is no shop, no form and no email behind it.
- The drop that falls into the bottle on load is one CSS animation, once, and it is removed under reduced motion.

## Not verified

- The clipboard's success path was exercised only in a browser that denies clipboard writes, so the "Copied" label is unverified; the refusal path is what the screenshots show.
- No real phone was used. The page was checked at 1440, 390 and 360 in Chromium and with reduced motion.
- `og.png` is not in the folder yet; the `og:image` tags point at it.
