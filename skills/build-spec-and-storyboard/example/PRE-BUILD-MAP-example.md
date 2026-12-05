# Halyard Arc: pre-build map (filled example)

Filled example of [../PRE-BUILD-MAP.md](../PRE-BUILD-MAP.md), using the same
fictional product as the worked spec,
[SPEC-halyard-arc.md](SPEC-halyard-arc.md). Every number below comes from that
spec; this map is the one-page control sheet that would have been filled in
first, before the spec expanded it. Fictional product, real method.

## 1. Goal and story

Phase 0 gate fields:

- **Audience:** a home or studio desk buyer comparing task lamps, mostly on a
  phone in the evening, some on desktop at work.
- **The one big thing:** the visitor understands the lamp's one folding arm and
  presses "Order the Arc" ($289).
- **Tier:** PREMIUM (detailed built-in-code model, light-temperature state
  change, exploded knuckle view, six beats; see
  [../../premium-tiers-normal-advanced-premium/SKILL.md](../../premium-tiers-normal-advanced-premium/SKILL.md)
  section 2.3).
- **Out of scope:** checkout and payment (concept site: "Nothing is sent"),
  other products, accounts, a blog.

Phase 1 idea: "the lamp as a tool you unfold" — it starts folded flat, opens on
arrival, and each scroll chapter is one thing the arm can do: reach, warm,
hold. The light pool on the desk is the camera.

| # | Beat | Visitor sees | Visitor feels |
|---|---|---|---|
| 1 | Arrive | oat-paper page, the lamp lying folded on an oak desk edge, unlit | quiet, expensive, "what is that" |
| 2 | Wake | the arm lifts and unfolds in 1.6 s, the bulb warms on, a soft pool of light opens; headline sets in word by word | the object is alive |
| 3 | Reach | on scroll the arm swings across three working positions; a brass dimension line measures 610 mm reach | "it goes where I need it" |
| 4 | Warm | the visitor drags a dial from 2700 K to 4000 K; the pool's colour and the page's light change with it | control in my hand |
| 5 | Hold | camera pushes into the elbow knuckle; it separates into three parts and closes again | "it is built properly" |
| 6 | Decide | the lamp settles into its reading pose beside a spec ledger, the price, and one button | calm, no hard sell |

Copy (draft, real words): hero "Light that leans in." / "One arm. One knuckle.
Every angle your desk needs." Reach: "610 mm of reach, folded flat to 48 mm."
Warm: "From candle to daylight." Hold: "A knuckle you can rebuild." Decide:
"Halyard Arc, $289." Button: "Order the Arc". Note: "Concept site. Nothing is sent."

## 2. Stack and setup (sitemap)

**Sitemap:**

| Page | URL | Job (one line) | Notes |
|---|---|---|---|
| Product page | `/` | tell the six beats and take the order click | the whole build; desktop `index.html`, phone `m.html` |
| Privacy | `/privacy` | state that the concept collects nothing | from [../../../docs/website-references-500/legal-templates/privacy-template.md](../../../docs/website-references-500/legal-templates/privacy-template.md), brackets replaced |
| Terms | `/terms` | concept terms; no sale takes place | from [../../../docs/website-references-500/legal-templates/terms-template.md](../../../docs/website-references-500/legal-templates/terms-template.md) |
| Contact | `/contact` | how to reach the studio | from [../../../docs/website-references-500/legal-templates/contact-template.md](../../../docs/website-references-500/legal-templates/contact-template.md) |
| Credits | footer panel on `/` | list every asset and licence | fed by `credits.json` |

**Stack:** static site, no build step; `three` r170 and `gsap` 3.12 with
`ScrollTrigger`, vendored; fonts self-hosted subset WOFF2. Nothing else.
**Folder layout:** `site/library/p/P0xx/` with `index.html`, `m.html`,
`style.css`, `m.css`, `app.js`, `lamp.js`, `img/poster-d.webp`,
`img/poster-m.webp`, `tex/`, `fonts/`, `credits.json`, `qa.json` (full tree in
the spec, section 2).
**Page title / meta description:** set in the spec; title names the product,
description carries the one-sentence pitch.

## 3. Design tokens (colour / type lock)

**Lock line:** palette = the spec's oat / pine / brass (section 3 of
[SPEC-halyard-arc.md](SPEC-halyard-arc.md)), locked with the spec's review
gate. Palette check run 2026-12-04,
`node skills/colour-systems/scripts/palette.mjs --check "#F2ECE1,#1E3530,#A87A33"`:

```
PASS   11.11:1  goal 7 floor 4.5  ink on canvas (body text)
PASS    4.69:1  goal 4.5 floor 4.5  muted on canvas (secondary text)
PASS    3.25:1  goal 3 floor 3  accent on canvas (non-text / large text)
FAIL    3.42:1  goal 4.5 floor 4.5  text on accent (button label)
FIX   nearest accent that passes, same hue and chroma: #8F6215 (or keep the accent for shapes only and set button labels in ink)
VERDICT FAIL
```

Resolution locked (the script's second option, already the spec's design):
brass is a **graphic-only accent** (dimension lines, dial thumb, focus ring,
lamp metal) and never carries a label; the primary CTA is an **ink fill**
(pine) with a canvas label at 11.11:1. If a future build wants a brass-filled
button, the accent must first move to the FIX value and be re-checked.
Method: [../../colour-systems/SKILL.md](../../colour-systems/SKILL.md).

**Scale unit.** Desktop 1440 x 900: `--u: min(100vw / 1440, 100svh / 900)`.
Phone 390 x 844: `--u: min(100vw / 390, 100svh / 844)`.

**Colours** (jobs: canvas about 60%, ink about 30%, accent rare):

| Name | Hex | Role | Contrast |
|---|---|---|---|
| oat | `#F2ECE1` | page background (canvas) | - |
| pine | `#1E3530` | all text, lamp shade, primary button (ink) | 11.11 : 1 on oat |
| fog | `#5F6B64` | secondary text, captions (muted) | 4.7 : 1 on oat |
| stone | `#D8CFC0` | hairlines, ledger rules, dial track | decorative |
| brass | `#A87A33` | dimension lines, dial thumb, focus ring, lamp metal (accent, graphic only) | 3.25 : 1 on oat |
| glow | `#FFD49A` | light pool / bulb at 2700 K (3D light only, never a UI fill) | decorative |
| daylight | `#F4F1EA` | light colour at 4000 K (3D light only) | decorative |

No black, no purple, no gradients in the UI; the only soft falloff is the real
light pool rendered in 3D.

**Typography** (Fraunces + Inter Tight, both SIL OFL 1.1):

| Style | Font | Size desktop / phone | Weight | Tracking | Line height |
|---|---|---|---|---|---|
| Display | Fraunces, opsz 144, SOFT 50 | 112 / 48 | 380 | -0.035em | 0.95 |
| Title | Fraunces, opsz 72 | 64 / 34 | 400 | -0.025em | 1.0 |
| Lead | Inter Tight | 22 / 18 | 400 | -0.01em | 1.35 |
| Body | Inter Tight | 17 / 16 | 400 | 0 | 1.5 |
| Label | Inter Tight | 13 / 12 | 560 | +0.08em, uppercase | 1.0 |
| Number | Inter Tight, `tnum` | 15 / 14 | 500 | +0.02em | 1.0 |
| Button | Inter Tight | 16 / 16 | 560 | 0 | 1.0 |

**Spacing** (desktop / phone, in `--u`): page edge 40 / 20; header height
64 / 56; title to body 24 / 16; body width 380 / 330; ledger row 48 / 44;
button height 52 / 48, padding 0 24, radius 26.

**Motion:**

| Token | Value | Use |
|---|---|---|
| `--ease-settle` | `cubic-bezier(0.22, 1, 0.36, 1)` | arrivals, text, arm settling |
| `--ease-lift` | `cubic-bezier(0.65, 0, 0.35, 1)` | arm between poses (scrubbed) |
| `--ease-press` | `cubic-bezier(0.3, 0, 0.5, 1)` | button press, dial snap |
| `--dur-fast` | 180ms | hover, focus, press |
| `--dur-reveal` | 700ms | text reveal, 60 ms word stagger |
| `--dur-wake` | 1600ms | intro unfold |

Reduced motion: no unfold (lamp starts in hero pose, lit), no scrubbing (each
section shows its end pose), text appears without movement, dial still works.

## 4. Assets

| Asset | URL | Use | Licence | Status |
|---|---|---|---|---|
| Studio Small 09 HDRI, 1k | https://polyhaven.com/a/studio_small_09 | reflections on brass and shade | CC0 1.0 (Poly Haven) | verified 2026-10-30 |
| Oak Veneer 01 texture, 1k | https://polyhaven.com/a/oak_veneer_01 | desk edge and lamp base cap | CC0 1.0 (Poly Haven) | verified 2026-10-30 |
| Metal 034 texture, 1k (roughness only) | https://ambientcg.com/view?id=Metal034 | brushed variation in brass roughness | CC0 1.0 (ambientCG) | verified 2026-10-30 |
| Fraunces variable font | https://fonts.google.com/specimen/Fraunces | display and titles | SIL OFL 1.1 | verified 2026-10-30 |
| Inter Tight variable font | https://fonts.google.com/specimen/Inter+Tight | text, labels, numbers | SIL OFL 1.1 | verified 2026-10-30 |
| The lamp | built in code (`lamp.js`), Zyqor Studio | hero and every section | MIT (own work) | - |
| Posters | rendered from `lamp.js`, Zyqor Studio | LCP image, no-WebGL fallback | MIT (own work) | - |

No photos of people, no stock lifestyle shots, no AI images. Every file gets a
`.credit.json`.

## 5. Layout, section by section (section / frame map)

### 0. Structure and layering

Header fixed, z-index 4 (logo left, "Order the Arc" right). 3D canvas fixed,
inset 0, z-index 1, pointer-events none. Section copy z-index 2; the Warm dial
and the Decide section's opaque oat background z-index 3; footer credits
z-index 3. Sections: hero 100svh, reach 300svh with a pinned 100svh stage,
warm 100svh, hold 250svh pinned, decide 100svh.

**Frame map:**

| Frame | Section | Job | Layout name | Content | CTA |
|---|---|---|---|---|---|
| F1 | Hero | arrive + wake | full-screen stage, copy left | folded lamp, then hero pose; title + sub | header button only |
| F2 | Reach | prove the arm goes anywhere | pinned stage, copy left, lamp right | three poses + dimension line + live mm number | none (proof first) |
| F3 | Warm | hand over control | copy + dial under it | kelvin dial 2700-4000 K, light follows | the dial itself |
| F4 | Hold | prove build quality | camera push-in, copy right | knuckle explodes into 3 parts with callouts | none |
| F5 | Decide | convert | lamp left, ledger right | price, 4-row spec ledger, button, concept note | "Order the Arc" |

### 1. Hero

- Desktop: title block left, cap-top y 300, left 120, width 620; lamp base
  centre (980, 760), hero pose lower arm 62 deg, upper arm 28 deg below
  horizontal; light pool ellipse 520 x 150 at (760, 800).
- Phone: title centred, cap-top y 120, width 330; lamp base (250, 700), pool
  300 x 90. Same lamp, same copy, recomposed.

### 2. Reach

- Desktop: pinned stage; copy column left (x 120, cap-top y 260); poses A
  keyboard (shade x 760), B sketchbook (x 1040), C wall (x 1240); brass 1px
  dimension line with live number 24 above it.
- Phone: copy on top (cap-top y 96), lamp lower half, shade kept inside x 40-350.

### 3. Warm

- Desktop: dial under the copy at (120, 560), 280 wide; stone track 2px, brass
  thumb 20px, ticks at 2700 / 3000 / 3500 / 4000 K.
- Phone: dial full width (20 to 370) at y 560, thumb 28px for touch; arrow
  keys step 100 K on keyboard.

### 4. Hold

- Desktop: camera dolly to the knuckle (centre 900, 450); at 40-70% the cheeks
  part 18 mm each way with three Label callouts; copy column right (x 1000).
- Phone: knuckle centre (195, 470), copy below.

### 5. Decide

- Desktop: reading pose left (base 360, 780); right column x 820: price in
  Title style, ledger (Reach 610 mm, Folded 48 mm, Light 2700-4000 K, Weight
  2.1 kg), button, concept note in fog.
- Phone: lamp poster image (no canvas below this point, saves battery), ledger
  and button full width.

### Button map (every CTA, search and nav element)

| Element | Where | Label | Action | Hover | Press | Focus | Disabled | Touch equivalent |
|---|---|---|---|---|---|---|---|---|
| Primary CTA | header (fixed) + Decide section | "Order the Arc" | concept: shows the "Nothing is sent" note (no checkout) | ink fill lifts to a lighter pine step, 180ms `--ease-press` | scale/translate press, 180ms | 2px brass ring, offset 3px (brass is graphic-only, so the ring is a shape at 3.25:1) | never disabled; concept state is explained in text, not greyed out | tap; 52/48px tall pill, full-width column on phone |
| Logo / home link | header left | "HALYARD" (Label style) | back to top of `/` | underline offset animates in | press state as CTA | same brass ring | n/a | tap; 44px+ target via header padding |
| Kelvin dial | Warm section | "2700 K - 4000 K" with live number | drag lerps light colour glow to daylight; sets `--page-warm` | thumb ring thickens | thumb snaps to nearest 100 K tick | brass ring on thumb; arrow keys step 100 K | n/a (always live) | drag with 28px thumb on phone; ticks labelled in Number style |
| Credits toggle | footer | "Credits" | opens the credits panel (HDRI, textures, fonts) | underline | press state | brass ring | n/a | tap; panel stacks full width |
| Legal links | footer | "Privacy" / "Terms" / "Contact" | go to `/privacy`, `/terms`, `/contact` | underline | press state | brass ring | n/a | tap; 44px rows |

There is no search on this one-product page; the map records that as a decision,
not an omission.

## 6. The hero element (3D moment map)

The lamp is built in code (`lamp.js`): base r70 h16 brass, oak cap, lower arm
320 mm, knuckle (2 brass cheeks + pine washer), upper arm 290 mm, lathe shade
rim r62, bulb disc, SpotLight (angle 0.62 rad, penumbra 0.8, decay 2,
intensity 9, 1024 shadow map), oak desk plane. Renderer: ACES Filmic, exposure
0.95, sRGB, pixel ratio min(DPR, 2), studio_small_09 via PMREM at 0.6,
render-on-demand. Full part table: spec section 6.

| Moment | Where | Trigger | What happens | Poster / reduced-motion fallback | Weight budget |
|---|---|---|---|---|---|
| Wake | hero | page load (time-based) | pose folded to hero over 1600ms; bulb 0 to 1 from 0.9 s; title words in, 60 ms stagger | reduced motion: starts in hero pose, lit; no-WebGL: `poster-d.webp` / `poster-m.webp` in the same place | lamp code + 1k HDRI + 2 textures inside the page budget below |
| Reach swings | Reach (pinned 300svh) | scroll 0-100% | hero to keyboard to sketchbook to wall; dimension line draws; number counts 430 to 610 to 180 mm | reduced motion: each pose shown as a stepped end state | no extra assets (poses are angles) |
| Warm light | Warm | dial drag / arrow keys | SpotLight colour lerps `#FFD49A` to `#F4F1EA`; page tint at most 2% via `--page-warm` | dial still works under reduced motion; poster shows the 2700 K state | none |
| Knuckle explode | Hold (pinned 250svh) | scroll 40-70% | cheeks part 18 mm, callouts draw in; closes 70-90%; camera pulls back 90-100% | reduced motion: exploded end state shown statically with callouts | none |
| Reading pose | Decide | scroll 0-40% | pose to reading; ledger rows in, 80 ms stagger | phone uses the poster image here (no canvas) by design | poster counts in the phone budget |

Page weight budget (from the spec QA): initial weight desktop under 6 MB,
phone under 3 MB — inside the PREMIUM ceiling (desktop at most 8 MB,
[../../premium-tiers-normal-advanced-premium/SKILL.md](../../premium-tiers-normal-advanced-premium/SKILL.md)).

## 7. Scroll timeline (motion timeline)

| Section | Progress | What moves | Ease |
|---|---|---|---|
| Intro (time, not scroll) | 0-1.6 s | pose folded to hero; bulb 0 to 1 from 0.9 s; title words in, 60 ms stagger | settle |
| Hero | 0-100 % | pose holds; title drifts up 40 px, fades out from 60 % | linear (scrub) |
| Reach | 0-30 % | hero to keyboard; dimension line draws 0 to 100 % | lift |
| Reach | 30-65 % | keyboard to sketchbook; number 430 to 610 mm | lift |
| Reach | 65-100 % | sketchbook to wall; number 610 to 180 mm | lift |
| Warm | on enter | dial fades in, 700ms; light keeps last value | settle |
| Hold | 0-40 % | camera dolly to the knuckle | lift |
| Hold | 40-70 % | cheeks part 18 mm; callouts draw in | settle |
| Hold | 70-90 % | parts close; callouts out | settle |
| Hold | 90-100 % | camera pulls back to the full lamp | lift |
| Decide | 0-40 % | pose to reading; ledger rows in, 80 ms stagger | settle |

## 8. Storyboard (frames)

Six stills rendered from the real `lamp.js` scene and fonts before page code:

| Frame | File | Shows |
|---|---|---|
| 1 | `sb_01.png` | arrival: folded lamp on the desk, unlit, title not yet in |
| 2 | `sb_02.png` | end of wake: hero pose, pool lit, title set |
| 3 | `sb_03.png` | reach at sketchbook pose, dimension line reading 610 mm |
| 4 | `sb_04.png` | warm at 2700 K and 4000 K, split down the middle |
| 5 | `sb_05.png` | knuckle exploded with three callouts |
| 6 | `sb_06.png` | decide: reading pose, ledger, button; plus phone version |

Contact sheet: `storyboard.jpg` (3 x 2, frame number and section name under each).

## 9. QA checklist (evidence slots)

Base list: [../../../docs/QA_CHECKLIST.md](../../../docs/QA_CHECKLIST.md).
This map is pre-build, so evidence slots are intentionally empty until the
build exists; each slot names the exact check that will fill it.

| Check | Command / method | Evidence (paste output or file path) | Pass? |
|---|---|---|---|
| This map lints clean | `node skills/build-spec-and-storyboard/scripts/spec-lint.mjs <this file>` | see appendix below | see appendix |
| Spec lints clean | `node skills/build-spec-and-storyboard/scripts/spec-lint.mjs SPEC-halyard-arc.md` | `SPEC-halyard-arc.md: READY for the review gate` (run 2026-12-04) | yes |
| Palette check | `node skills/colour-systems/scripts/palette.mjs --check "#F2ECE1,#1E3530,#A87A33"` | recorded in section 3 (label FAIL resolved by ink CTA) | with resolution |
| Rendered QA 1440 / 390 / 360 + reduced motion, 0 console errors | `node skills/qa-harness/qa.mjs <folder>` | TODO after build | TODO |
| CLS under 0.1, LCP under 2.5 s (poster is LCP), INP under 200 ms on the dial | QA harness + budget check | TODO after build | TODO |
| Weight: desktop under 6 MB, phone under 3 MB | budget check | TODO after build | TODO |
| Dial by mouse, touch and arrow keys; brass focus ring visible | manual + a11y check | TODO after build | TODO |
| Credits panel complete; credits gate | `node tools/credits-check.mjs` | TODO after build | TODO |
| Storyboard moments vs live page, side by side | screenshots of all six moments | TODO after build | TODO |

### Content and legal checklist

- [x] Privacy page planned: concept collects nothing; template brackets to be replaced before any live use
- [x] Terms page planned: concept terms, no sale; same replacement rule
- [x] Contact page planned: studio contact route; form states (empty, error, sent) to design if a form is added
- [x] Real copy in every beat (section 1); no placeholder text; no invented proof
- [x] Every asset credited in section 4 with a verified licence
- [x] Concept label: "Concept site. Nothing is sent." under the CTA

### Tier gates (NORMAL / ADVANCED / PREMIUM)

Chosen tier: **PREMIUM**. Gates from
[../../premium-tiers-normal-advanced-premium/SKILL.md](../../premium-tiers-normal-advanced-premium/SKILL.md)
section 2.3, status at map stage:

- [x] Hero holds a close-up crop: the Hold chapter fills the screen with the knuckle (built-in-code detail, brass PBR + roughness map)
- [x] Lighting: 1k HDRI (same file on phone), ACES Filmic, soft contact shadow via SpotLight shadow map, exposure 0.95
- [x] Cinematic scroll: five beats with eased camera/pose transitions (section 7)
- [x] State change: kelvin dial (2700-4000 K) + exploded view; micro-interactions: dial snap, ledger stagger, press states
- [x] Same live model on phone, compressed and paused off-screen (render-on-demand); Decide uses the poster on phone by design, recorded in section 6
- [x] Desktop budget under 6 MB (PREMIUM ceiling 8 MB); poster is the LCP element, model loads behind it
- [ ] 0 console errors at 1440/390/360, reduced motion clean, posters saved — to prove in QA evidence slots above
- [x] Copy written for every beat; Privacy/Terms/Contact planned as real pages (concept wording)

NORMAL/ADVANCED gates are not ticked: the tier decision tree (needs several
sides of an object + a state change + exploded view) puts this build in
PREMIUM; a cheaper cut would drop the Hold chapter, not the finish.

## 10. Review gate

- Sent to the owner: storyboard contact sheet, palette + type card, 6-line beat summary.
- Owner's answer (fictional, as in the spec): "ok, warm section dial bigger on phone" -> dial thumb raised to 28px on phone in section 5 above.
- Any change after this point is written into the spec first, then built.

## Appendix: lint evidence

Command: `node skills/build-spec-and-storyboard/scripts/spec-lint.mjs skills/build-spec-and-storyboard/example/PRE-BUILD-MAP-example.md`
Output (run 2026-12-04, after the final edit to this file):

```
skills/build-spec-and-storyboard/example/PRE-BUILD-MAP-example.md: READY for the review gate
```

The template lints clean too:
`skills/build-spec-and-storyboard/PRE-BUILD-MAP.md: READY for the review gate`.
Re-run either command to reproduce.
