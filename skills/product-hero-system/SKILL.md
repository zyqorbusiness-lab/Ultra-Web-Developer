---
name: product-hero-system
description: Build a hero for one physical product (shoes, watch, bottle, gadget) as a stage where the product sets the colour and stays on screen while the layout rearranges around it. Five patterns, each with a runnable component in this repo - colourway morph, giant type behind the product, travelling product, orbit fan, exploded callouts - plus a build procedure, phone recomposition and a checklist.
when_to_use: "make a product hero", "product landing page", a single physical product to sell, a variant or colourway selector on a hero, before designing any product-led first screen
license: MIT (text and code). Sources credited in CREDITS.md.
version: 2.0.0
---

# Product hero system

A product hero is a **stage**: one object, one saturated colour the object sets, and motion that keeps the object on screen while everything else rearranges. If there is no single hero object, this skill does not apply; use a normal product page or `anti-ui-slop` section 5a.

Scope: only the five patterns below, because each has a runnable component here that was run at 1440 and 390 (8 Dec 2026). Other hero ideas (paper tears, product worlds, process cards, physics scroll) are not covered; build them from `motion-and-scroll-storytelling`, `threejs-3d-premium` or `build-spec-and-storyboard`.

```
object + colour -> pick 2 patterns -> stage -> motion -> phone recomposition -> QA
```

## 1. Desktop quality bar

Design the stage at 1440 first: product at hero scale, colour flood animating, 3D or video at full quality. The pointer gets physics (drag, tilt, hover); the phone gets the touch equivalent, never a dead frame. Phone keeps the same product, colour and headline, recomposed: headline wraps or scales with `clamp()`, product stays centred, callouts become a swipeable row, travel goes vertical.

## 2. The five patterns

Pick **two per hero**. All five together is a showreel.

| | Pattern | Build move | Where to build it |
|---|---|---|---|
| A | Colourway morph | The variant switch changes the product AND floods canvas, headline and button with that variant's palette. | `components/colourway-morph`; flood code in `colour-systems` section 9 |
| B | Giant type behind the product | One heavy word, `clamp()`-scaled, behind the object; swaps per variant. | `components/giant-type-hero` |
| C | Travelling product | One product element persists across hero, stats, collection and detail while sections change around it. | `components/travelling-product`, `components/sticky-story` |
| D | Orbit fan | Items on a ring rotate the active one to the front; drag, keys and dots. | `components/orbit-fan` |
| E | Callouts and exploded view | Thin leader lines and pill labels name the parts; layers separate on scroll or tap. | `components/exploded-callouts`; layer order in `interactive-product-configurator` |

Pattern B is one option, not the default. Use a plain headline instead when the product name is long (it will not fit at 360 px without shrinking to nothing) or when the colourway is too low in contrast for a large tinted word.

## 3. One owner for each rule

| Topic | Owner |
|---|---|
| Palettes per variant, contrast check, the colour flood with `@property`, banned colours | `colour-systems` (procedure and section 9) |
| Type pairing, display face, licence check | `typography-premium`, `imagery-assets-licensing` |
| Easing, durations, reduced-motion end states | `motion-and-scroll-storytelling` section 2 (`settle` for travel and flood, `wipe` for section reveals, the spring token for selector dots) |
| Phone parity, 390 / 360 checks | `responsive-phone-pc-parity` |

Local rules only: each variant is its own checked palette, no flood without a passing palette; the flood animates tokens, not screenshots; the headline word must not cause horizontal overflow at 360 px.

## 4. Procedure

1. Write the one-sentence idea: "[product] as [thing or place]" (`unique-idea-and-concept`).
2. Pick the colourway set: product shot or model plus a palette per variant; check every palette.
3. Pick two patterns and write them into the storyboard (`build-spec-and-storyboard`): what stays on screen, what moves, what the phone does instead.
4. Build the stage: backdrop, product layer, headline layer, UI layer. Product asset is a real photo or a credited model, the same file on phone (`model-optimisation-phone`).
5. Wire the variant switch as one function that swaps product, tokens and headline together; test it with keyboard and touch.
6. QA at 1440 / 390 / 360: zero console errors, reduced-motion end states are the finished frame, contrast re-checked per colourway, `WORKFLOW.md` Phase 9.

## 5. Do and don't

| Do | Don't |
|---|---|
| Let the product set the colour | Pick a brand gradient and tint the product to match |
| One object, one colour per screen | Add a second hero or a badge wall above the fold |
| Keep the product on screen while sections change | Re-mount the product per section |
| Write the technique in your own words | Copy another designer's layouts, words or screenshots |
| Make the reduced-motion frame the finished frame | Leave reduced-motion users on frame 0 |

## 6. Pre-ship checklist

- [ ] One-sentence idea written; one object, one saturated colour per screen.
- [ ] Every colourway palette passes `palette.mjs --check`.
- [ ] Headline fits 360 px without overflow.
- [ ] Two patterns chosen and named in the storyboard.
- [ ] Variant switch works by click, tap and keyboard; selected state is not colour-only.
- [ ] Product asset credited (`<file>.credit.json`); same model or photo on phone.
- [ ] 1440 / 390 / 360 QA passed after the last edit.

## 7. Files and sources

| File | What |
|---|---|
| `SKILL.md` | this method |
| `CREDITS.md` | sources |

Lineage, unverified: the five patterns were chosen from the owner's taste reference (a designer's public posts, technique only). No live-site examples were verified for this rewrite, so none are claimed. Repo skills named above; W3C WCAG 2.2 for contrast: https://www.w3.org/TR/WCAG22/
