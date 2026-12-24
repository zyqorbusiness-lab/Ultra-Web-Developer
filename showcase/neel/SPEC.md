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

The reference classification for this build lives in `REFERENCE-CLASSIFICATION.md` in this folder: every salient
element of the four references, taken, adapted with the reason, or dropped with the reason.

## Honesty

- Neel is fictional. The page says so in the footer and in `CREDITS.md`.
- The spec figures (0.4 µm grind, 14 s dry time, pH 7.4, 4 s wet edge, 30 ml) are design values chosen for the concept. No ink was measured for them, and the page says that too.
- The "Copy the spec sheet" button copies the spec text to the clipboard. It is the page's one real action; there is no shop, no form and no email behind it.
- The drop that falls into the bottle on load is one CSS animation, once, and it is removed under reduced motion.

## Not verified

- The clipboard's success path was exercised only in a browser that denies clipboard writes, so the "Copied" label is unverified; the refusal path is what the screenshots show.
- No real phone was used. The page was checked at 1440, 390 and 360 in Chromium and with reduced motion.
- `og.png` is not in the folder yet; the `og:image` tags point at it.
