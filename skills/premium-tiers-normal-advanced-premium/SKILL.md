---
name: premium-tiers-normal-advanced-premium
description: Exactly what separates a NORMAL, an ADVANCED and a PREMIUM website (Zyqor Studio's $300 / $1k / $10k tiers) - features, techniques, weight budgets, frame-rate targets, asset rules, time, and the review that decides. Includes scripts/tier-check.mjs (scans a site folder, reports which tier's gates it meets, the weight budget and the red flags from the house avoid list (docs/avoid-list.md)), an 8-dimension scorecard, a tier-picking decision tree, and the "Desktop quality bar / phone parity" rules per tier.
when_to_use: "what's the difference between premium and advanced", "is this good enough for the $1k package", "make this premium", "what should a $300 site have", scoping a client brief, reviewing a build before it ships, deciding how much 3D a site needs
license: MIT (text and code). Sources in CREDITS.md.
version: 1.0.0
---

# Premium vs advanced vs normal

"Premium" is not a number of effects. The gap between tiers is not tools, it is selection, execution and checking. A NORMAL site can
look more premium than a PREMIUM one if it is better chosen and better finished. The tiers below separate **scope
and technique**; the scorecard (section 6) separates **quality**, and every tier must pass it.

```
client brief -> pick the tier by what the idea NEEDS (section 3) -> build to that tier's spec (section 2)
   -> tier-check.mjs (budget + gates + red flags) -> 8-dimension scorecard >= 4.0 avg, no 1s -> ship
```

```bash
node scripts/tier-check.mjs path/to/site                       # which tier's gates it meets, budget, red flags
node scripts/tier-check.mjs path/to/site --tier advanced       # exit 1 if it does not meet ADVANCED or has a red flag
node scripts/tier-check.mjs <site folder> --with <shared kit folder>         # count a shared kit for features (not for weight)
```

---

## 0. Desktop quality bar (every tier)

A tier decides **how much** is built, never how well the
desktop shows it:

- A NORMAL site on desktop still gets full-resolution images (2x for retina), the real fonts, every hover/press state,
  grain, and its signature interaction at full quality.
- ADVANCED and PREMIUM on desktop run at **DPR up to 2**, full post-processing, the highest texture set, antialiasing
  on, 60 fps target. Nothing is turned down on desktop to save bytes; heavy files load **after** first paint instead.
- Weight budgets below are about the first load staying fast; they are never a reason to ship a blurrier desktop.
  If quality needs more bytes, load them lazily behind a poster that already looks finished.

### Phone parity (every tier)

House rule: the phone gets **the same models, website and effects**, made lighter only by
compression (meshopt/Draco geometry, WebP/KTX2 textures), lazy-loaded and paused off-screen. Never a cheaper mesh,
never "static image on mobile" unless WebGL fails or the visitor asked for reduced motion. DPR capped at 1.5-2 on
phones is compression, not a downgrade.

---

## 1. The three tiers at a glance

| | NORMAL | ADVANCED | PREMIUM |
|---|---|---|---|
| Client price (Zyqor) | **$300**: "simple but premium website" | **$1,000**: "scroll-based 3D + premium" | **$10,000**: "everything: content, top quality, fast delivery, the full package" |
| What it is | one strong page (or one section per page) with one signature interaction | a 3-5 section landing page where scroll drives 3D, shaders, physics or video | a flagship: detailed real model, PBR + HDRI, cinematic scroll, configurator, glass UI, sound if it is the idea |
| Technique (house rule: simplest that works) | CSS / SVG / canvas, or one light three.js object | scroll scenes, custom GLSL, physics, frame-sequence or video scrub, instancing, post-processing | everything in ADVANCED + detailed scans, clearcoat/transmission/sheen, exploded views, day/night, multi-scene |
| Structure (layout skill §2) | 02, 07, 10, 12, 13 | 03, 05, 07, 10, 11 | 03, 09, 14 or custom |
| 3D | optional; one model or none | yes, tied to scroll or touch | yes, real detailed model, holds a close-up crop |
| Motion | masked reveals, one signature interaction, 1+ micro-interaction | scroll-linked scenes, pinned chapters, smooth scroll | 4-6 camera beats, page transitions, every state animated |
| Own-file weight (first load, excl. shared runtime) | **<= 1.5 MB** | **<= 3 MB** | **<= 8 MB desktop**, phone same assets compressed |
| Frame rate | 60 fps (nothing heavy) | 60 desktop, >= 45 mid phone | 60 desktop, >= 45 mid phone, DPR 2 desktop |
| Sections | 1-3 | 3-5 | 5+ chapters, multiple pages possible |
| Content | client's text, polished | + spec/detail section and CTA | written for them: copy, photography direction, all states, legal pages |
| Build time (one agent) | 20-40 min from a kit, 1-3 h custom | 45-90 min from a kit, 1-2 days custom | 2+ h per page from a kit (iterate 60+ min), 1-3 weeks custom |
| Proof shipped | screenshots 1440/390/360, QA report | + video capture of the scroll | + side-by-side desktop/phone, close-up crops, performance numbers, licence file |

Times for "from a kit" and for custom work are planning estimates, not benchmarks.

---

## 2. Tier specs (build to these)

### 2.1 NORMAL: one clean page, still premium

Ships only if:
- [ ] The first screen is a finished composition: heavy display type, the object or photo, refined UI. Nothing looks like a tutorial.
- [ ] One signature interaction, polished: custom easing (`cubic-bezier(.16,1,.3,1)`), staggered, interruptible, with a touch equivalent.
- [ ] At least one micro-interaction beyond it (magnetic CTA, number roll, cursor label, press state).
- [ ] Palette discipline: warm paper canvas, ink type, accent about 1% (colour-systems skill).
- [ ] One display + one text face, tight tracking on display (typography skill).
- [ ] Own files <= 1.5 MB (one model <= 400 KB compressed, photos WebP <= 200 KB each); first paint < 1.5 s on a mid phone.
- [ ] Reduced motion shows the final state; keyboard works; 0 console errors; no overflow at 360px.
- [ ] Credits filled; if it is a concept, the "Concept" label is visible.

Good NORMAL signatures: a before/after slider, an inertia gallery, a ledger with image previews, a word-lit manifesto,
a colour flood on variant switch, a single rotating product, a circular page-reveal from the click point.

### 2.2 ADVANCED: scroll-driven 3D, shaders, physics

Ships only if:
- [ ] The technique is visibly the star (a reviewer names it in one look) and is tied to **scroll or direct manipulation**, never a looping background.
- [ ] 60 fps desktop, >= 45 fps mid phone: instancing for repeats, one renderer per page, DPR capped (desktop 2, phone 1.5), paused off-screen and when the tab is hidden.
- [ ] Physics stable (fixed timestep, sleeping bodies, bounded count); same body count on phone unless the phone frame budget fails, and then it is written in the notes.
- [ ] Shaders have a fallback (no WebGL2 -> static poster with the same composition) and no compile warnings.
- [ ] Frame sequences / video scrub use real footage or our own renders of credited models; desktop 1920px and phone 1080px at the same visual quality (scroll-video-hero skill).
- [ ] Reduced motion: scroll scenes become stepped states with a play control; physics starts settled.
- [ ] Own files <= 3 MB; 0 console errors at 1440/390/360.
- [ ] Includes a details/spec section and a CTA, so it reads as a landing page, not a tech demo.

### 2.3 PREMIUM: the flagship

Ships only if:
- [ ] The hero holds a **close-up crop**: real scanned/authored detail, correct material response, no stretched textures, no low-poly silhouettes.
- [ ] Lighting: HDRI (1k .hdr, same file on phone), ACES Filmic (or AgX), a soft contact shadow, exposure tuned; day/night states both art-directed if present.
- [ ] Cinematic scroll: 4-6 camera beats with eased transitions; the product reacts (rotates, separates, changes finish or light); type and UI follow.
- [ ] At least one configurator or state change (finish, variant, light mode, exploded view) and 2-3 micro-interactions.
- [ ] Liquid-glass UI with a non-glass fallback: glass on chrome and controls only, never on reading text; `slop-check` warns above 3 `backdrop-filter` declarations. (Owner decision 9 Dec 2026: he was shown both wordings and said to pick the better one; the `liquid-glass-ui` advice won over the older every-screen wording, which is dropped.)
- [ ] Phone runs the **same** live model, textures and HDRI (compressed), lazy and paused off-screen; a 1440 vs 390 side-by-side and a close-up crop prove it.
- [ ] Desktop <= 8 MB own files; the model starts loading after first paint with a finished poster in place.
- [ ] Maker logos/text on scans painted out; CC-BY attributions exact.
- [ ] 0 console errors/warnings at 1440/390/360; no overflow; reduced motion clean; posters saved.
- [ ] Copy written, every state designed (loading, empty, error, success), Privacy/Terms/Contact pages real.

---

### 2.4 One business, three tiers (worked example)

The same brief at each price, so the difference is concrete. Client: *Hearth & Grain*, a neighbourhood sourdough
bakery (fictional). Primary action: order a loaf for pickup.

| | NORMAL ($300) | ADVANCED ($1k) | PREMIUM ($10k) |
|---|---|---|---|
| Idea sentence | "The loaf, and when it comes out of the oven." | "48 hours of a loaf, told as you scroll." | "Walk into the bakery at 5 a.m." |
| Pages | 1 page + privacy | home, menu, story, order, privacy | + journal, wholesale, a page per loaf |
| Hero | one real photo of the loaf, display headline at 120-160 px desktop, bake times as a live "next loaf out at 11:40" line | pinned chapter: flour -> water -> salt -> 48 h -> oven, five real photo layers assembled by scroll | a scanned loaf (photogrammetry, PBR) on the counter under an HDRI of morning light, cut open by scroll; same model on phone |
| Signature interaction | the menu as a ledger with image previews on hover / tap | scroll-assembled loaf (technique studied from igloo.inc, see `award-site-teardown-method` §9) | a configurator: pick loaf, slice, pickup time; the 3D loaf updates |
| Micro-interactions | magnetic order button, number roll on the timer | + cursor label over loaves, page transition from the clicked loaf | + sound of the crust crackling, opt-in at the door |
| Assets | 8-10 own photos shot in daylight on a phone, credited | + a 6 s macro video of dough (own footage), poster frame | + photogrammetry scan (or licensed model), HDRI (Poly Haven CC0), 2 short films |
| JS | none or < 30 KB own | GSAP + ScrollTrigger + Lenis (~53 KB gzip) | three.js + loaders + GSAP (~300-400 KB gzip) |
| Own files | ~1.1 MB | ~2.6 MB | ~7 MB with poster first |
| QA | 1440/390/360 + reduced motion | + 375x667, 1920, real phone | + slow 4G, screen reader, second reviewer, real low-end Android |
| Copy | 150-250 words, from the facts sheet | 500-800 words, chapter captions | full voice guide, microcopy for every state |
| Planning time | 2-4 days | 1-2 weeks | 4-8 weeks |

(Planning times are Zyqor's own defaults, not measured; agree real dates per quote.) Notice what does **not** change
across tiers: real photos, the warm palette discipline, one display + one text face, reduced motion, the CTA in the
first screen at 360 px, 0 console errors. The tier buys more *technique and story*, never permission to drop quality.

### 2.5 Why the JS budgets decide which technique fits (measured)

Unit, stated once: **gzip level 6, 1 KB = 1000 bytes, whole files as served.** Compute it with `skills/performance-desktop-max-and-mobile/scripts/vendor-size.mjs --tier advanced <files>` (exit 1 when over budget), never by hand. Rows without a star were measured on 9 Dec 2026 (the Draco row from the npm three@0.187.0 copy) with that script on the files in `vendor/`. Starred rows are an earlier measurement in another unit and were not re-run (those files are not in this repo).

| Library | Minified | Gzip |
|---|---|---|
| `three.module.min.js` + `three.core.min.js` (r187, 9 Dec 2026) | 772 KB | 199 KB |
| GLTFLoader | 107 KB | 26 KB |
| Draco decoder (`draco_decoder.js` JS build + `draco_wasm_wrapper.js`, three.js 0.187.0 from npm) | 571 KB | 120 KB |
| meshopt decoder | 24 KB | 8 KB |
| KTX2Loader* + Basis transcoder (JS part) | 82 KB | 20 KB |
| GSAP core (3.15.1) | 72 KB | 29 KB |
| ScrollTrigger (3.15.1) | 44 KB | 18 KB |
| Lenis (1.3.30) | 22 KB | 6 KB |
| matter.js* (2D physics) | 81 KB | 25 KB |

What follows from the JS budgets in `performance-desktop-max-and-mobile` §1:

- **NORMAL (80 KB)**: three.js alone is 199 KB, about 2.5 times the budget, so the 80 KB figure assumes **no WebGL**. GSAP +
  ScrollTrigger + Lenis (53 KB) fit; most NORMAL signatures need only CSS and a few KB of own JS. The one exception is
  section 2.1's "single rotating product": a NORMAL page whose one signature is a 3D model takes the ADVANCED JS
  budget (250 KB) for that page, keeps the NORMAL weight budget (model <= 400 KB), and the notes say so. (This
  reconciles the two numbers; it is Zyqor's planning rule.)
- **ADVANCED (250 KB)**: three.js + GLTFLoader + meshopt + GSAP + ScrollTrigger + Lenis = 286 KB with the full modules, 36 KB over the budget.
  **The full-module stack is over the ADVANCED budget; only a tree-shaken or split bundle is allowed.** The budget does not move. Plainly: an ADVANCED flagship does not fit 250 KB with untreeshaken vendor files (Lenis is only 6 KB, so dropping it does not help). Owner's decision: the budget stays at 250 KB and only a tree-shaken bundle may ship. One measured build (9 Dec 2026): `showcase/humdinger/js/scene.js` + `GLTFLoader` + the meshopt decoder + GSAP + ScrollTrigger + Lenis, bundled with esbuild (minified, tree-shaking on, three.js 0.187.0 unminified source from npm) is 570,829 B raw and **156,761 B gzip-6 (156.8 KB), within 250 KB**, reproduced from the repo root with `npm i --no-save esbuild three@0.187.0` then `node tools/measure-bundle.mjs` (pinned to 0.187.0, matches vendor/three r187; the tool prints raw and gzip-6 size and exits 1 when over 250 KB). It includes the scene's own code; GLTFLoader and meshopt are bundled but this scene does not load a GLB, so a real GLB scene will be a little larger. Choose meshopt over Draco here (Draco's JS decoder alone is 120 KB; the WASM build is 75 KB (wrapper 11.7 KB + `.wasm` 63.5 KB, gzip-6, measured) but is a separate file to count, and still ten times meshopt's 8 KB).
- **PREMIUM (600 KB)**: room for three.js, loaders, Draco or KTX2, GSAP, and your own scene code (aim < 100 KB).

Matter.js (25 KB) makes 2D physics an ADVANCED technique that can also fit a NORMAL budget when it is the only
library on the page.

---

## 3. Picking the tier (decision tree)

1. **Does the idea need the visitor to see an object from several sides, or travel through a space?**
   No -> NORMAL can carry it. Yes -> go to 2.
2. **Is one camera move or one rotation enough?** Yes -> ADVANCED (scroll-scrubbed video or one scroll scene).
   No (configurator, exploded view, several scenes, material close-ups) -> PREMIUM.
3. **Does a real, licensable asset exist at the quality the tier needs?** If PREMIUM needs a detailed model and none
   exists (or the client has no product scan), drop to ADVANCED with real footage, or budget a scan/model.
4. **Budget and deadline**: the tier's build time must fit. Never sell PREMIUM at NORMAL time; ship a great NORMAL instead.
5. **Audience device**: if most visitors are on low-end Android, every tier still ships the same
   assets, but PREMIUM needs more QA time on a real device.

Upsell honestly: the $300 page gets a working, beautiful page; the $1k page adds the scroll-driven 3D moment; the
$10k page adds the content, the flagship 3D and the speed of delivery. Never promise awards.

---

### 3b. Moving between tiers

**Upgrade path (the client wants more later)**: build NORMAL so it can grow.
- NORMAL -> ADVANCED: keep the page, replace the hero photo with a pinned chapter of the same story, add GSAP +
  ScrollTrigger; the copy and photos carry over. Budget room: 1.5 -> 3 MB.
- ADVANCED -> PREMIUM: the pinned photo chapter becomes a 3D scene of the same object; the photo stays as the poster
  and the reduced-motion state (nothing is thrown away).

**Downgrade path (the budget shrinks mid-project)**: cut scope, never finish.
- Drop pages before dropping the signature interaction.
- Replace 3D with a scroll-scrubbed real video or photo sequence of the same idea (`scroll-video-hero`), not with a
  generic animation.
- Keep every universal gate in section 2.4's last paragraph.

### 3c. Writing the tier into the quote

The tier belongs in the scope line the client approves (`client-site-delivery-workflow` §2; `brief.mjs --quote`
prints it). Name what is **not** included as clearly as what is:

> NORMAL website (from $300). Pages: home, privacy. Includes: one signature interaction, phone + desktop builds,
> SEO basics + sitemap, accessibility pass. Not included: 3D, scroll video, configurator, custom cursor, sound.

`brief.mjs --check` fails a brief that asks for a feature outside its tier (3D in NORMAL, a configurator in ADVANCED).

---

## 4. What does NOT make something premium (common mistakes)

| Looks like "more premium" | Why it isn't | Do instead |
|---|---|---|
| More effects on screen at once | one main mover at a time; noise reads as AI | one effect per chapter, chosen |
| A particle field / glowing orbs / torus knot | code-made placeholder look | a real model, lit like a photo |
| Neon on black | banned palette (colour skill) | 3 colours, coloured deep canvas |
| Endless loops (marquees, spinning objects) | house rule: no endless loops on any site | motion on scroll, hover/press, entrance |
| Fake proof ("trusted by", 4.9 stars, +184%) | dishonest; house rule | the product itself as proof, real specs |
| Bento grid, 3 cards, 3 pricing tiers in a row | template blocks (house avoid list, docs/avoid-list.md) | ledgers, editorial layouts, a plan switcher |
| Heavier files | slower, not better | the right asset, compressed, lazy |
| A custom cursor on everything | gimmick on touch, noise on desktop | cursor labels only where they mean something |

---

## 5. Red flags (block shipping at every tier)

From the house avoid list (docs/avoid-list.md) and the anti-AI table. `tier-check.mjs` finds the
machine-visible ones; a person checks the rest on screenshots.

| Red flag | Machine check |
|---|---|
| Banned colours (#6366F1, #A855F7, #0F172A, acid lime, cyber cyan), pure black/white backgrounds | yes (CSS only) |
| Lucide icons, sparkle icons, animated arrows | Lucide yes; others by eye |
| Inter / Geist / Space Grotesk | yes |
| Emoji in visible text | yes |
| Em dashes in copy | yes |
| Lorem ipsum, fake proof (trusted by, star ratings, +NN%) | yes |
| Card bounce on hover (scale 1.05+) | yes |
| Large drop shadows | yes (a soft shadow with a negative spread, e.g. `0 14px 34px -14px colour`, is a depth cue under glass and is not flagged; a wide hard drop shadow is) |
| Infinite animation without a reduced-motion stop | yes |
| Dev CDNs / `@latest` in production | yes |
| Bento, 3 cards in a row, 3 pricing tiers in a row, terminal windows, dot grids, radial orbs, coloured left stripes, checkmark bullets, "it's not X, it's Y" copy | by eye |
| Missing Privacy / Terms / Contact; no real product shown; no skeletons where loading is visible | by eye |

Exceptions: a style the client chose wins; liquid glass and purposeful hover animation are allowed where they add depth.

---

## 6. The scorecard (quality, all tiers)

House rule: it should feel like a designer intentionally chose every movement. Prioritise taste, clarity, story, timing,
composition, restraint, originality and craft over effect count, technical complexity and visual noise. Score each 1-5 on the 1440 and 390 screenshots and the scroll
recording. **Ship at 4.0 average with no 1s.** The template is in `examples/scorecard.md`.

| Dimension | 5 looks like | 1 looks like |
|---|---|---|
| Taste | every colour, font and image chosen; nothing default | default fonts, stock gradient, emoji |
| Clarity | a stranger says what it is in 3 seconds | "what is this site for?" |
| Story | chapters lead to the CTA; each continues the last | a pile of sections |
| Timing | motion fast where it should be, slow where it matters; no waiting | everything 1 s, everything at once |
| Composition | one focal point per screen, intentional space | crammed or empty by accident |
| Restraint | one main mover at a time, 3 colours, 2 fonts | effect soup |
| Originality | an idea only this brand could have | a template with a new colour |
| Craft | baseline alignment, consistent borders, image crops, button proportions, icon sizes, corner consistency, text wrapping, section rhythm | misaligned, inconsistent radii, widows |

Plus **three hand-made signature details** per piece, named in the notes: e.g. the cassette's label
handwriting, a stitched edge on a button, the tape counter that really counts.

---

## 7. What tier-check.mjs shows on this repo's examples (re-run 8 Dec 2026)

Real runs, so you know what the tool can and cannot tell you:

- `skills/colour-systems/examples`, `skills/layout-grid-spacing/examples` and `skills/micro-interactions-and-cursor/examples` each print "VERDICT meets NORMAL".
- `skills/liquid-glass-ui/example` alone prints "missing: focusVisible" because the scan reads only that folder and the `:focus-visible` styles live in `kit/`. With `--with ../liquid-glass-ui/kit` (run 8 Dec 2026) focusVisible is found and the verdict is "meets NORMAL, 1 red flag (large drop shadow): FAIL". The shadow rule was then tightened to skip negative-spread soft shadows (the kit's `0 14px 34px -14px` depth layer), so the example now passes; `--with` counts a shared kit for features, not for weight.
- A static scan finds feature presence, which is necessary, not sufficient. The scorecard decides.

## 8. Do and don't

| Do | Because |
|---|---|
| Pick the tier from what the idea needs | effects without need are noise |
| Write the tier and its gates into the brief | the client and the builder agree on scope |
| Load heavy files after first paint behind a finished poster | fast first screen, full desktop quality |
| Run `tier-check.mjs --tier X` before every push | budgets and red flags are cheap to catch early |
| Score with the 8 dimensions on real screenshots | quality is judged by eye, not by feature count |

| Don't | Because |
|---|---|
| Sell PREMIUM with NORMAL time | the result is a broken flagship instead of a great NORMAL |
| Turn desktop quality down for the phone's sake | house rule: full desktop quality |
| Give the phone a cheaper model | house same-quality rule |
| Count effects as quality | house rule |
| Promise awards or results | dishonest |

---

## 9. Pre-ship checklist (any tier)

- [ ] Tier written in the brief, with its price and gates.
- [ ] `node scripts/tier-check.mjs <site> --tier <tier>` exits 0 (no red flags, gates met, under budget).
- [ ] Scorecard filled (`examples/scorecard.md`): average >= 4.0, no dimension at 1.
- [ ] Three signature details named.
- [ ] Desktop at full quality (DPR 2, full textures, post-processing where used); nothing turned down.
- [ ] Phone uses the same assets compressed; side-by-side screenshot saved (ADVANCED/PREMIUM).
- [ ] 0 console errors at 1440, 390, 360 and with reduced motion (qa-harness skill).
- [ ] Credits complete; legal pages present.

## 10. Files

| File | What |
|---|---|
| `scripts/tier-check.mjs` | weight, asset inventory, fonts, feature detection, tier gates, red flags; exit code for CI |
| `examples/scorecard.md` | the 8-dimension review template with a worked example |
| `examples/brief-tiers.md` | how to write the tier into a client brief, for each of the three prices |

## Sources

- The only worked example in this repo is `showcase/humdinger/`, which is ADVANCED tier. The repo has no PREMIUM example; do not cite one.

- Zyqor Studio house tiers and rules (studio-defined): $300 simple but premium; $1k scroll-based 3D + premium; $10k everything; phone same quality; glass on chrome and controls only, never on reading text (owner picked this wording 9 Dec 2026, checklist in 2.3); PC no compromise; no endless loops.
- scroll-world by cyw (MIT), https://github.com/oso95/scroll-world: per-tier use of the scroll-scrubbed video technique (connectors optional, stills-only fallback), previz-then-final cost discipline.
- Awwwards scoring weights (Design 40%, Usability 30%, Creativity 20%, Content 10%), checked 8 Dec 2026 at https://www.awwwards.com/about-evaluation/ and https://www.webdesignawards.io/awards/awwwards.
- Library sizes (minified bytes and gzip -6, the unit section 2.5 declares and vendor-size.mjs computes), section 2.5: three.js, loaders, matter.js (earlier measurement); GSAP, ScrollTrigger and Lenis re-measured 8 Dec 2026.
- igloo.inc (abeto) teardown, teardown notes removed 8 Dec 2026: the scroll-assembly technique in the section 2.4 example (inspiration only).
