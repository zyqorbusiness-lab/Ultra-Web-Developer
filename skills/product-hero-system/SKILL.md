---
name: product-hero-system
description: Build a product hero the ayzz way - one saturated colour per screen set by the product, giant heavy condensed type behind the object, pill buttons, and motion where the product travels while the layout rearranges around it. Distils the eleven patterns A-K (colourway morph, giant type, travelling product, physical reveals, orbit fans, exploded callouts, kinetic type, product in a world, micro UI, process as content, physics/3D scroll) into a build procedure with colour rules, type rules, motion tokens, phone parity, a checklist and sources. Technique only; nothing of the reference designer's is copied.
when_to_use: "make a product hero", "product landing page", a single physical product to sell (shoes, watch, bottle, gadget), variant/colourway selector on a hero, "make it look like the ayzz reels", before designing any product-led first screen
license: MIT (text and code). Sources credited in CREDITS.md.
version: 1.0.0
---

# Product hero system (one product, one colour, one word)

A product hero is not a page with a product on it. It is a **stage**: one object, lit and centred,
one saturated colour the object sets, one giant word behind it, and motion that keeps the object on
screen while everything else rearranges. That is the recognisable grammar of @ayzz.thedesigner
(Abdul Mutakabar Ayaz, zz.studio.design), studied in this repo from his public posts
(`docs/how-top-designers-build-unique-sites.md` section 9, Oct 27 2026, 499 posts; techniques
described, nothing copied). This skill turns that study into a build procedure.

```
pick the object + its colour -> giant word -> stage (browser card / world)
  -> choose 2-3 patterns A-K -> motion tokens -> phone recomposition -> QA
```

Recent reel themes (from social search 2026-12-04, labelled as such, profile not re-read): the same
grammar keeps recurring - colourway switching, 3D product rotation, giant type, pill CTAs. The
patterns below are stable; treat any single reel as an example, not a template to clone.

**Screen products (SaaS, apps):** when the product is software, not a physical object, the stage is
the app itself. Put the real UI in a clean browser-chrome mock and let it run a short scripted
scenario (a question typed, a "thinking" state, the product answering with real-looking data). This
is our extension from measured coverage, not an Ayaz reel: attio.com's hero does exactly this
(`docs/featured-site-coverage/attio-com/COVERAGE.md`), and the same page keeps one accent colour and
calm type around it. The grammar still applies - one subject, one loud colour, motion inside the
product, layout still.

---

## 0. Desktop first, no compromise

House rule (Sujon, 30 Oct 2026): *"PC me no compromise, ek dam best."*

1. **The stage is designed at 1440 first**: full-bleed word, product at hero scale, colour flood
   animating, 3D or video at full quality.
2. **Pointer gets physics** (drag, tilt, hover fan); the phone gets the touch equivalent, never a
   dead frame.
3. **Colour floods animate on desktop** (600-700ms); on phone they animate too, and switch instantly
   under `prefers-reduced-motion`.

### Phone parity

- Same product, same colour, same word - recomposed: word wraps to two lines or scales by `clamp()`,
  product stays centred, callouts become a swipeable row under the product.
- One screen = one idea on phone: hero, then stats, then detail. The travelling product (pattern C)
  still travels; it just travels vertically.
- Check 390 and 360 with the QA harness; the giant word must never cause horizontal overflow.

---

## 1. Colour rules

| # | Rule | Notes |
|---|---|---|
| C1 | **One saturated colour per screen, set by the product.** | The product's colourway floods background tint, headline and button (pattern A). Everything else is neutral (light grey or blurred-colour backdrop, per the section 9 study). |
| C2 | **Each variant is its own checked 3-colour palette.** | Canvas / ink / accent per colourway, generated and WCAG-checked with `colour-systems` (`palette.mjs --check`). A flood that breaks contrast is a bug, not a style. |
| C3 | **The flood animates the tokens, not the elements.** | `@property`-registered custom properties transition together; see `colour-systems` section 9 for the working code. |
| C4 | **Neutrals stay neutral.** | Backdrop is light grey or a blurred wash of the variant colour; cards are white/paper. No second hue sneaks in through shadows or gradients. |
| C5 | **House bans still apply.** | No black canvas, no purple, no neon, no decorative gradients (`colour-systems` R4-R7). A product whose real colour is purple keeps it on the product, not the page. |

## 2. Type rules

| # | Rule | Notes |
|---|---|---|
| T1 | **One giant word behind the product.** | Viewport-wide, heavy condensed grotesk, set behind the object (z-index below product, above backdrop). The word is the product name or one attribute ("AERO", "RAW"). |
| T2 | **The word swaps per variant** when the variant has a name; otherwise it stays and only colour moves. | Pattern A + B combined. |
| T3 | **Two type voices maximum**: condensed display + clean grotesk body. A serif italic may appear as the single accent voice (pattern G), never a third family. | Pairing rules in `typography-premium`. |
| T4 | **Scale with `clamp()`**, floor at phone sizes so the word never overflows: `font-size: clamp(4rem, 18vw, 16rem)`. | Check 360px explicitly. |
| T5 | **Pill buttons, numbered dots.** | CTAs are pills; variant/step selectors are numbered dots or swatches with numbers. Square buttons break the grammar. |

## 3. Motion tokens

| Token | Value | Used for |
|---|---|---|
| `settle` | `cubic-bezier(.16,1,.3,1)`, 600-800ms | product travel, colour flood, word swap |
| `wipe` | `cubic-bezier(.76,0,.24,1)`, 500-700ms | section reveals, stepped block wipes (pattern D) |
| `snap` | `cubic-bezier(.34,1.56,.64,1)`, 300-400ms | dot/swatch selection, fan open (pattern E) |
| stagger | 40-80ms per item | kinetic type (G), callout labels (F) |

Rules: transform and opacity only (no layout animation); the product moves, the layout rearranges -
never both at full speed; every motion has a reduced-motion end state that is the finished frame,
not a blank one (`accessibility-and-reduced-motion`).

---

## 4. The eleven patterns (A-K) as build moves

From `docs/how-top-designers-build-unique-sites.md` section 9. Pick **2-3 per hero**; using all
eleven is a showreel, not a product page.

| | Pattern | Build move | Beast carrier |
|---|---|---|---|
| A | Colourway morph | Variant switch changes product image/model AND floods canvas, headline, button with the variant palette (C2/C3). | `colour-systems` s.9 code; `interactive-product-configurator`; colourway-morph component when present |
| B | Giant type behind product | One condensed word, `clamp()`-scaled, behind the object; swaps per variant (T1/T2). | `split-text` for letter reveals; giant-type-hero component when present |
| C | Travelling hero object | One product element persists across hero -> stats -> collection -> detail; sections change around it. His most-used device. | `sticky-story`, `scroll-3d-stage`; travelling-product component when present |
| D | Physical reveals | Paper tear, organic mask, stepped block wipe between sections - reveals that feel material, not digital. | `page-transition`; CSS masks + `wipe` token |
| E | Orbit and radial fans | Items on a ring rotate the active one to front; card stacks fan out and collapse. | orbit-fan component when present; else `sticky-story` variant |
| F | Callouts and exploded views | Thin leader lines + pill labels naming parts; product layers separate on scroll or tap. | exploded-callouts component when present; `interactive-product-configurator` layer order |
| G | Kinetic editorial type | Words land one by one; serif italic inside grotesk; giant footer wordmark rises letter by letter. | `split-text`, `footer-wordmark` |
| H | Product in a world | Floating island, podium, clouds, leaves front and back for depth - a small set, not a landscape. | Blender scene (`motion-graphics-blender`) or layered photos with credit |
| I | Micro UI | Accordion colour bars with rolling numbers, add-to-cart into a gift box, liquid-glass lens, bento assembling. | `pricing-table` odometer, `liquid-glass-card`, `magnetic-button` |
| J | Process as content | Brief, moodboard, type/colour card, wireframe, final on monitor, desktop + phone side by side. | Case-study section; `build-spec-and-storyboard` artefacts |
| K | Physics and 3D scroll | Draggable falling objects, product turning in 3D with scroll, pinned horizontal tracks. | `scroll-3d-stage`, `threejs-3d-premium`, `model-optimisation-phone` |

Stage furniture from the same study: light grey or blurred-colour backdrop, **one big rounded
browser card** in the middle holding the hero, pill buttons, numbered dots. The card is the frame;
the product breaks out of it when it travels (C).

---

## 5. Procedure

1. **Write the one-sentence idea**: "[product] as [thing or place]" (`unique-idea-and-concept`).
   If the product has no single hero object, this skill does not apply - use `app-redesign-system`
   or a normal product page instead.
2. **Pick the colourway set.** For each variant: product shot/model + palette sentence. Generate and
   check every palette (`colour-systems` procedure). No palette, no flood.
3. **Choose the giant word** and the display face (heavy condensed, self-hosted, licence checked -
   `imagery-assets-licensing`). Test the word at 360px before anything is built.
4. **Pick 2-3 patterns** from section 4 and name the carrier for each. Write them into the storyboard
   (`build-spec-and-storyboard`): what stays on screen, what moves, what the phone does instead.
5. **Build the stage**: backdrop, browser card, word layer, product layer, UI layer (pills, dots).
   Product asset: real photo or credited model; 3D via `motion-graphics-blender` /
   `threejs-3d-premium`, same file on phone (`model-optimisation-phone`).
6. **Wire the motion** with the tokens in section 3. The variant switch is one function that swaps
   product + tokens + word together (A+B); test it with keyboard and touch.
7. **Phone recomposition** (section 0): word scales, callouts become a row, travel goes vertical.
8. **QA**: 1440 / 390 / 360, zero console errors, reduced-motion end states, contrast re-checked
   **per colourway**, Phase 6 battery (`WORKFLOW.md`).

---

## 6. Do and don't

| Do | Don't |
|---|---|
| Let the product set the colour | Pick a "brand gradient" and tint the product to match |
| One word, one object, one colour per screen | Add a second hero, a badge wall, or a feature grid above the fold |
| Animate tokens for the flood | Cross-fade screenshots of the whole page |
| Keep the product on screen while sections change (C) | Re-mount the product per section (it flickers and loses the story) |
| Credit the technique ("colourway morph studied from @ayzz.thedesigner") | Copy his layouts, words, products or screenshots |
| Design the reduced-motion frame as the finished frame | Leave reduced-motion users on frame 0 |

---

## 7. Pre-ship checklist

- [ ] One-sentence idea written; hero has exactly one object, one word, one saturated colour.
- [ ] Every colourway palette passes `palette.mjs --check`; flood animates tokens, not screenshots.
- [ ] Giant word fits 360px without overflow; display font self-hosted and licence-checked.
- [ ] 2-3 patterns chosen and named in the storyboard; carriers identified.
- [ ] Variant switch works by click, tap and keyboard; selected state is not colour-only.
- [ ] Product asset credited (`<file>.credit.json`); same model/photo on phone.
- [ ] Motion uses the section 3 tokens; reduced-motion shows finished frames.
- [ ] 1440 / 390 / 360 QA passed after the last edit; Phase 6 battery green.

---

## 8. Files in this skill

| File | What |
|---|---|
| `SKILL.md` | this method |
| `CREDITS.md` | sources |

## Sources

- @ayzz.thedesigner (Abdul Mutakabar Ayaz, zz.studio.design), public Instagram posts studied
  Oct 27 2026 (499 posts): patterns A-K, stage furniture, colour/type grammar. Summarised in
  `docs/how-top-designers-build-unique-sites.md` section 9. Techniques described, nothing copied.
- Recent @ayzz.thedesigner reel themes (colourway switching, 3D rotation, giant type, pill CTAs):
  from social search 2026-12-04, labelled as such; profile not re-read in this round.
- Sujon Hoque (Zyqor Studio), WhatsApp 30 Oct 2026: "PC me no compromise" (section 0).
- This repo: `colour-systems` (3-colour rule, section 9 colourway flood code, banned colours),
  `typography-premium`, `motion-and-scroll-storytelling`, `interactive-product-configurator`,
  `threejs-3d-premium`, `model-optimisation-phone`, `motion-graphics-blender`,
  `accessibility-and-reduced-motion`, `WORKFLOW.md` Phase 6 QA gates.
- W3C WCAG 2.2 (contrast per colourway): https://www.w3.org/TR/WCAG22/
