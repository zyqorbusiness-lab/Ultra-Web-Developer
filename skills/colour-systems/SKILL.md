---
name: colour-systems
description: Build a premium 3-colour palette (canvas, ink, accent) that never reads as "AI": one seed hue, OKLCH maths, fixed jobs for every colour, WCAG contrast checked by a script, warm paper instead of white, coloured deeps instead of black, no purple, no neon, no decorative gradients. Includes a palette generator/checker (scripts/palette.mjs), a live playground (examples/index.html), worked palettes, desktop wide-gamut rules and phone parity.
when_to_use: "pick colours for this site", "make it look premium", "the palette feels cheap / AI", "dark mode", before any design token is written, when reviewing someone's colours, when a client gives a brand colour
license: MIT (text and code). Sources credited in CREDITS.md.
version: 1.0.0
---

# Colour systems for premium websites

Colour is the first thing a visitor judges and the fastest way a site starts to look like every other
AI-made page. Purple-to-blue gradients on slate, neon lime on near-black, pure white with grey cards: those are
the defaults of tools, not choices. A premium palette is **small, deliberate and boring to describe**:
three colours, each with one job, checked for contrast, the same on a large monitor and a 360px phone.

This skill gives an agent a procedure, numbers and a script. Follow it in order.

```
brand / idea  ->  seed hue  ->  canvas + ink + accent (OKLCH)  ->  derived tints  ->  palette.mjs check  ->  tokens  ->  page QA
```

Quick start (Node 22+, no install):

```bash
node scripts/palette.mjs --seed 170 --mode light --css          # palette from one hue, printed as CSS tokens
node scripts/palette.mjs --seed 25 --mode deep                  # same method, coloured deep canvas
node scripts/palette.mjs --check "#F3EDE1,#17423C,#8C611C"      # check an existing palette (canvas, ink, accent); exit 1 on FAIL
node scripts/palette-search.mjs bar night                      # search the 7 checked combinations (examples/combinations.json) by use, mode or hue
```

Open `examples/index.html` through any static server to try hues live and see each check pass or fail.

---

## 0. Gamut, grain, phone

- Write the palette in `oklch()` (every current engine) and let the browser map it; on `@media (color-gamut: p3)` the accent may take a little more chroma. sRGB screens get the clipped value.
- One `:root` block serves desktop and phone: same tokens, same grain. Floods and inversions animate, and switch instantly under `prefers-reduced-motion`.
- `<meta name="theme-color" content="(your canvas)">` so the browser bar matches the canvas.
- Phones are read in daylight: the palette must pass `palette.mjs --check`, and any small label colour (accent used as text) must reach 4.5:1, not 3:1.

---

## 1. The rules (each with its reason)

| # | Rule | Why |
|---|---|---|
| R1 | **Three colours per site.** Canvas, ink, accent. Everything else is a tint or alpha of those three. | Measured table below: every site that could be measured keeps to about three colours above the fold. |
| R2 | **Every colour has a fixed job.** Canvas = background (about 60%), ink = text, rules and dark surfaces (about 30%), accent = primary CTA, active state, focus ring, `::selection` (small). | When a colour has two jobs the eye cannot learn what it means. |
| R3 | **The accent is rare.** 1-5% of any screen, never more than 10%. | Rarity is what makes it read as "the thing to press". |
| R4 | **A dark canvas is a colour, not black.** Deep pine, oxblood, ink blue, olive, brown. The measured tinted canvases sit at OKLCH lightness about 0.23-0.37; 0.26-0.34 with chroma 0.04 or more is the safe default. | Rule and exception together: a deep tint, except where full-bleed photo or video carries the colour, where pure or near black works (lama-lama, GQ and santioni, measured). Four of the nine measured sites have a tinted deep canvas (green at L 0.37, plum at L 0.23, two browns that are near-neutral at C under 0.02). A UI-only page on `#070709` is the generator default. |
| R5 | **No purple or violet** (OKLCH hue about 275-335 with visible chroma). Plum near hue 347 (era-residence `#340C24`, measured) is not purple under this rule. | Indigo `#6366F1` to violet `#A855F7` on slate `#0F172A` is the most recognisable generated palette. None of the measured sites uses purple. |
| R6 | **No neon.** Nothing with very high chroma at high lightness (lime `#E2FF32`, cyan `#00F0FF`, volt `#CCFF00`). | Neon on dark is a template look and vibrates on phones. |
| R7 | **No decorative gradients.** No rainbow, no two-hue blobs, no gradient text, no radial "orb" glows. A gradient is allowed only as light (a scrim behind copy, a falloff inside a photo or 3D scene) in one hue. | Test: point to where the light comes from; if you cannot, remove it. Recipe for a soft light gradient: stack a base shape, a lighter shape and a white shape, dark to light, then blur hard. |
| R8 | **No pure white canvas.** Use a warm or hue-tinted paper: OKLCH L 0.94-0.97, C 0.006-0.02, hue 60-100 (floema measures `#F2EFEA`). Pure `#FFFFFF` only for small highlights. | Paper reads as printed. **Paper is a start, not a default:** cream + serif + terracotta is itself a recognisable generated look in 2026. Tint the paper toward the project's seed hue and let type, layout and imagery carry the identity. |
| R9 | **No pure white text on a dark canvas.** Use about 96% lightness, a tint of the canvas hue. | Off-white prevents halation around letters. Rule and exception together: tint for body copy; `#FFFFFF` is acceptable only for a hero headline (why-zero and sondaven do this, measured). |
| R10 | **No drop shadows for depth.** Separate surfaces with a 1px hairline in ink at 7-12% alpha plus an inset top highlight. | Shadows are what a UI kit adds by default; hairlines read as print. |
| R11 | **No colour-only meaning.** Every state shown by colour also has text, an icon or a shape. | WCAG 1.4.1. As many as 8% of men with Northern European ancestry have red-green colour blindness (National Eye Institute, archived page https://web.archive.org/web/20160728003639/https:/nei.nih.gov/health/color_blindness/facts_about ; current page https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/color-blindness/causes-color-vision-deficiency). |
| R12 | **Contrast is measured, not eyeballed.** Body text 4.5:1 minimum; large text (24px, or 18.66px bold) and UI shapes 3:1 minimum. `palette.mjs` prints its own goal beside each floor (7:1 for body): a target where the design allows, never the pass line. | WCAG 2.2 SC 1.4.3, 1.4.11. |
| R13 | **A client's own brand colour wins.** If the logo is purple, keep purple to the logo and build the three colours around it. | The rules serve the brief. |
| R14 | **Text is ink, not accent.** Body copy, headings, labels and links use the ink colour: near-black on a light canvas, the light tint of the canvas hue on a dark one. No coloured headings or paragraphs, no accent-coloured body text, no gradient text. The accent marks what to press, not what to read. | House rule since 13 Dec 2026: coloured text is the fastest AI-feel tell on a page, it spends the accent's rarity (R3) on words instead of actions, and a hue on small type costs contrast (R12). |

R14 is cited as `C-R14` in the house avoid list at `docs/avoid-list.md` (repo root): ids are skill-prefixed there so they stay unique across skills.

### Measured, first viewport only: what nine 2026 Awwwards Sites of the Day use

Method: each page loaded in headless Chromium at 1440x900 on 8 Dec 2026 (two26.studio on 9 Dec; santionispirits.com on 9 Dec through a real browser session at 1920x993, because it serves a browser-unsupported page to headless Chromium); the largest on-screen backgrounds, text colours and link colours of the first viewport were read from computed styles. WebGL canvas pixels are not counted. (The `award-site-teardown-method` script crashed on the heavy WebGL pages, so a smaller probe was used.) Sites are the 2026 rows of `docs/featured-site-coverage/awwwards-sotd/INDEX.md`.

| Site | Canvas | Ink | Accent (link/button) | Colours |
|---|---|---|---|---|
| floema.com | `#F2EFEA` paper | `#241F21` | `#E9E778` pale yellow | 3 |
| why.zero.university | `#1C4839` deep green | `#FFFFFF` | none above the fold | 2 (+ near-black `#201D1D`) |
| era-residence.com | `#340C24` deep plum | `#F3F3EC` | `#17233B` navy | 3 |
| lamalama.com | `#000000` / `#1A1C1C` | `#F9F4EB` | none above the fold | 2 |
| sondaven.com | `#2C2824` warm brown | `#FFFFFF` | `#A89474` | 3 |
| oryzo.ai | `#201914` warm brown | `#FFEDD7` | none (image-led) | 2 (+ `#BBAC97`) |
| gq.com extraordinary-lab | `#FFFFFF` and `#000000` | `#030303` | not confirmed (`#ADD8E6` sits on a hidden dev-nav block, not a page accent) | 2 |
| santionispirits.com | `#1D1D1D` near-black | `#FFFFFF` | none above the fold (age gate) | 2 (+ `#C82924` saturated red, the collection page) |
| two26.studio | `#FAE3E2` pale blush (body `#F8EEE8`) | `#000000` (reversed `#F9E2E1`) | `#FF5400` vivid orange | 3 |

All nine sites hold Site of the Day on their Awwwards page (`award-refs.mjs verify`, 8 Dec 2026; two26-studio verified 9 Dec 2026, jury 7.39/10). A first-viewport sample of these nine sites, not a full-page audit. One reference-index site is not measurable in this sandbox: the-renaissance-edition loads but its first viewport is a WebGL scene whose pixels the probe does not count (behind the scene the body computes to `#000000` with `#FFFFFF` text). santioni-spirits renders its experience into a single WebGL canvas, so its row reads the DOM colours behind it (the age-gate viewport). It supports R1, R3, R5, R6 and the tinted-deep direction of R4; it contradicts "never black" and "never pure white", hence the exceptions in R4 and R9. Re-run the probe before citing a site elsewhere.

---

## 2. Decision rules: choosing the three colours

### 2.1 Light canvas or deep canvas?

| Choose LIGHT (warm paper) when... | Choose DEEP (coloured dark) when... |
|---|---|
| The product is physical, crafted, food, beauty, real estate, education, services | The product is a performance, night, sound, cinema, a lit 3D object that needs a dark stage |
| Long reading (articles, menus, case studies) | Short, image-led pages, a single hero object |
| The photos are bright and airy | The 3D model or photo has strong highlights that glow on dark |
| You need maximum trust from older users | The brand already lives at night (bar, club, observatory) |

Default when unsure: **light**. It is easier to make premium, and harder to make look AI.

### 2.2 Where the seed hue comes from (in this order)

1. **The client's real brand colour**, if one exists. Never dump it raw onto large backgrounds:
   use its hue for the ink or the deep canvas, and let the generator set lightness and chroma.
2. **The hero object or photo.** Sample the material that carries the idea (the brass of a deck, the pine of a cabin,
   the terracotta of a pot). The palette then belongs to the product, which is the point.
3. **The industry row** in section 5, as a starting point only.

### 2.3 Where the accent hue goes

| `--accent` mode | Hue offset | Feels | Use for |
|---|---|---|---|
| `complement` | +180 | confident, high energy | sport, food, events, one loud CTA |
| `split` | +150 | lively but softer | services, education, hospitality |
| `analogous` | +35 | calm, luxury, quiet | spa, jewellery, architecture, law |
| a number | that hue | brand-driven | when the client's colour is the accent |

The script refuses purple hues: an offset that lands in 275-335 is moved to the nearest blue (262) or rose (345).

### 2.4 What to do with a fourth colour someone asks for

Say no, then offer one of these instead: a tint of the ink (secondary text, `--c-muted`), a lighter or darker step of
the canvas (`--c-surface`), or the accent at reduced alpha for a background wash behind one element. Semantic colours
(error, success) are allowed only as text and a small icon, desaturated (OKLCH chroma 0.10 or less), never as panels.

---

## 3. Procedure (step by step)

1. **Write the palette sentence** before any hex: *"Warm paper, deep pine ink, one ochre accent for the call to action."*
   If you cannot say it in one sentence, you have more than three colours.
2. **Pick the seed** (section 2.2) and the mode (2.1).
3. **Generate**: `node scripts/palette.mjs --seed <hue> --mode light|deep --accent <mode> --css`.
4. **Read the report.** Every row must say PASS or OK; any FAIL or banned flag means change the input, not the rule.
   Re-run with a different accent mode or seed until the verdict is PASS.
5. **Hand-tune at most two values** by eye (for example a warmer paper), then run `--check "canvas,ink,accent"` again.
6. **Paste the CSS tokens** into the site's single `:root` block. Name them by job, never by hue
   (`--c-accent`, not `--orange`), so a re-brand is a three-line change.
7. **Apply by role** (section 4). Search the code for any raw hex outside `:root`; there should be none.
8. **Add grain** (section 7) and `::selection`.
9. **Check the page, not the swatches**: screenshot at 1440 and 390, look at the hero, a text section and the footer.
   Count accent pixels: if the accent is the first thing you see in a non-CTA area, it is overused.
10. **Run the pre-ship checklist** (section 10).

---

## 4. Tokens and how each role is applied

```css
/* Paste the block printed by: node scripts/palette.mjs --seed 170 --mode light --css */
:root{
  --c-canvas:#F7EFE5;      /* page background */
  --c-ink:#093F31;         /* text, rules, deep sections */
  --c-accent:#A4517B;      /* primary CTA, focus ring, active state, ::selection */
  --c-muted:#496F62;       /* secondary text, >= 4.5:1 on canvas */
  --c-surface:#EFE9DF;     /* raised panel */
  --c-hairline:#093F3117;  /* 1px borders */
  --c-on-accent:#F7EFE5;   /* label colour on the accent */
}
html{background:var(--c-canvas);color:var(--c-ink);color-scheme:light}
::selection{background:var(--c-accent);color:var(--c-on-accent)}
:focus-visible{outline:2px solid var(--c-accent);outline-offset:3px}
.btn-primary{background:var(--c-accent);color:var(--c-on-accent)}
.btn-secondary{background:transparent;color:var(--c-ink);box-shadow:inset 0 0 0 1px var(--c-ink)}
.panel{background:var(--c-surface);border:1px solid var(--c-hairline);
       box-shadow:inset 0 1px 0 rgba(255,255,255,.65)} /* top highlight, not a drop shadow */
.section--deep{background:var(--c-ink);color:var(--c-canvas)} /* inversion: the deep colour is the ink, never black */
```

Role map, so nobody has to guess:

| Element | Colour | Notes |
|---|---|---|
| Page background | canvas | 60% of the screen |
| Headlines, body text | ink | body 16-18px needs 4.5:1, aim for 7:1 |
| Captions, meta, labels | muted | must still clear 4.5:1 (the script guarantees it) |
| Hairlines, dividers, table rules | hairline (ink at 7-12% alpha) | replaces drop shadows |
| Raised panels, inputs | surface | one step away from canvas, never white |
| Primary button | accent fill, on-accent label | the only filled button on a screen |
| Secondary button | ink outline, transparent fill | never a second accent |
| Links in body text | ink with underline, accent on hover | underline is the non-colour cue (R11) |
| Focus ring | accent, 2px, offset 3px | 3:1 against what is behind it |
| Active tab / toggle / live dot | accent | small areas only |
| Deep chapter / footer | ink as background, canvas as text | the deep colour comes from the palette |
| Error | text + icon, desaturated red-brown (chroma 0.10 or less) | never a red panel |
| Success | ink text + a check-free shape or word ("Sent") | the house avoid list (docs/avoid-list.md) bans checkmark bullets |

### Wide gamut on desktop (optional, section 0)

```css
:root{ --c-accent: #A4517B; }
@supports (color: oklch(0 0 0)){
  :root{ --c-accent: oklch(0.55 0.12 350); }          /* same colour, exact */
}
@media (color-gamut: p3){
  :root{ --c-accent: oklch(0.55 0.15 350); }          /* a little more chroma where the screen can show it */
}
```

Re-run the contrast check with the P3 value converted to its sRGB fallback; lightness is unchanged, so contrast is too.

---

## 5. Worked palettes (all pass `palette.mjs --check`, re-run 8 Dec 2026)

Starting points; each project still gets its own three. Seven more generated palettes are in `examples/combinations.md`.

| Name | Canvas | Ink | Accent | Feels |
|---|---|---|---|---|
| Ivory and pine | `#F3EDE1` | `#17423C` | `#8C611C` ochre | crafted, calm (accent `#8F6420` measured 4.49:1 as a label, 0.01 short; the script's fix is `#8C611C`) |
| Travertine (real estate, interiors) | `#F4F0EA` | `#2A2622` | `#866740` bronze | quiet luxury |
| Cashmere (skincare, spa) | `#F8F4F0` | `#2E3A31` | `#4A5D4E` sage, or `#9E5E54` clay | soft, natural |
| Porcelain (health) | `#F6F9F8` | `#123532` | `#0B7D73` teal | clean without blue-white |
| Silk (jewellery) | `#F6F3EC` | `#2B2620` | `#886816` old gold | warm; champagne `#D4AF37` measured 1.90:1 on this paper, so the hue was darkened |
| Terracotta (dining) | `#F5EEE4` | `#3A2418` | `#B14D1A` | appetite |
| Oxblood night (bar, music) | `#462220` | `#FAEBE6` | `#5ED1DE` | `--seed 25 --mode deep` |
| Deep ocean (studio, tech) | `#043440` | `#E3F1F8` | `#FD9FAD` | `--seed 220 --mode deep --accent split` |

Six of these papers are a cream family: R8 applies. Shift the paper toward the project's seed hue before using one.

Not adopted, because they break the rules: tinted-obsidian canvases (`#070709`, `#06080E`), acid lime `#E2FF32`, volt `#CCFF00`, cyan `#00F0FF` with plasma `#7000FF`, electric indigo `#6366F1`. Run them to see why:

```bash
node scripts/palette.mjs --check "#070709,#F4F4F6,#E2FF32"   # FAIL: canvas reads as black, accent is neon
node scripts/palette.mjs --check "#0F172A,#FFFFFF,#6366F1"   # FAIL: purple accent, label below 4.5:1
```

---

## 6. Deep (dark) palettes done properly

1. The canvas is a **colour at low lightness**, OKLCH L 0.26-0.34, C 0.04-0.07. Test: describe it without the word
   "black". If you can only say "dark", raise the chroma.
2. Text is a **tint of the canvas hue** at L 0.93-0.96 (never `#FFFFFF`, R9).
3. Body text sits in muted ink at 4.5:1 or more; the script finds the exact mix.
4. Surfaces get **lighter**, not darker, as they come forward (mix 5% white into the canvas per step).
5. Hairlines are ink at about 12% alpha (`#FAEBE61F`), plus an inset top highlight at 6-12% white.
6. The accent goes **lighter and a little less saturated** than it would on paper (L 0.75-0.82, C 0.09-0.12), which
   keeps it from vibrating.
7. A lit 3D object is the best friend of a deep canvas: let the scene's own light do the glowing, never a CSS orb.

`color-scheme: dark` on `html` so form controls and scrollbars follow.

---

## 7. Film grain (kills banding, adds a printed finish)

Large flat areas and soft lighting falloffs band on 8-bit screens. A static noise overlay at 2-3% opacity (3.5% on a deep canvas) hides the
steps and makes the surface feel physical. It is one fixed layer with no animation, so it costs nothing on a phone.

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/></filter>
</svg>
<div class="grain" aria-hidden="true"></div>
```

```css
.grain{position:fixed;inset:-50%;width:200%;height:200%;pointer-events:none;z-index:100;opacity:.028}
.grain::before{content:"";position:absolute;inset:0;filter:url(#grain)}
/* Some engines render an empty element with a filter as nothing: give it paint */
.grain::before{background:#808080;mix-blend-mode:multiply}
```

Starting values: `baseFrequency 0.8`, 3 octaves, opacity 0.028. On a deep
canvas use `mix-blend-mode: screen` and 0.035. Never animate grain (it becomes a loop, and loops are off by default).

---

## 8. Theme inversion as a chapter break

Switching canvas and ink when the visitor scrolls into the flagship section is a strong, cheap chapter marker
(600 ms).

```css
body{background:var(--c-canvas);color:var(--c-ink);transition:background-color .6s cubic-bezier(.65,0,.35,1),color .6s cubic-bezier(.65,0,.35,1)}
body.is-inverted{background:var(--c-ink);color:var(--c-canvas)}
@media (prefers-reduced-motion: reduce){body{transition:none}}
```

```js
// Invert while the flagship section covers the middle of the viewport.
const flagship = document.querySelector('[data-invert]');
if (flagship) new IntersectionObserver(([e]) => document.body.classList.toggle('is-inverted', e.isIntersecting),
  { rootMargin: '-45% 0px -45% 0px' }).observe(flagship);
```

Rules: invert at most twice per page; the inverted side is the palette's ink (a colour), never black; check the
accent against both canvas and ink (`palette.mjs --check "ink,canvas,accent"`).

---

## 9. Colour flood on a variant switch (colourway morph)

Switching a product variant changes the
product **and** floods background, headline and button with the variant's colour. Each variant is its own checked
3-colour palette; the switch interpolates the tokens.

```css
@property --c-canvas{syntax:'<color>';inherits:true;initial-value:#F7EFE5}
@property --c-ink{syntax:'<color>';inherits:true;initial-value:#093F31}
@property --c-accent{syntax:'<color>';inherits:true;initial-value:#A4517B}
:root{transition:--c-canvas .7s cubic-bezier(.16,1,.3,1),--c-ink .7s cubic-bezier(.16,1,.3,1),--c-accent .7s cubic-bezier(.16,1,.3,1)}
@media (prefers-reduced-motion: reduce){:root{transition:none}}
```

```js
const variants = { sage:['#F8F4F0','#2E3A31','#4A5D4E'], clay:['#F5EEE4','#3A2418','#B14D1A'] };
function setVariant(name){ const [c,i,a] = variants[name]; const s = document.documentElement.style;
  s.setProperty('--c-canvas', c); s.setProperty('--c-ink', i); s.setProperty('--c-accent', a); }
```

`@property` makes custom properties animatable (Chrome 85, Safari 16.4, Firefox 128; MDN browser-compat-data, checked 8 Dec 2026); where it is
missing the colours switch instantly, which is an acceptable fallback.

---

## 10. Pre-ship checklist


- [ ] The palette sentence is written in the project notes.
- [ ] Exactly three hues; every other colour is a tint or alpha of them.
- [ ] `node scripts/palette.mjs --check "canvas,ink,accent"` prints VERDICT PASS (output saved in the notes).
- [ ] No banned colours: `grep -Eio "#(000|000000|0f172a|6366f1|a855f7|7000ff|e2ff32|ccff00|00f0ff|fff|ffffff)\b" -r css/` finds nothing outside an explicitly allowed highlight.
- [ ] No `linear-gradient`/`radial-gradient` except scrims and lighting in one hue (`grep -n gradient`).
- [ ] No `box-shadow` used for elevation (inset highlights and focus rings are fine).
- [ ] All raw hex values live in `:root`.
- [ ] `::selection`, `:focus-visible` and `theme-color` use the palette.
- [ ] Grain overlay present, static, `pointer-events:none`.
- [ ] Accent covers a small share of every screenshot (1440 and 390) and appears where the eye should go first.
- [ ] Every state shown by colour also has text or a shape.
- [ ] Text is ink, not accent: no heading, paragraph or link in the accent or a gradient (R14).
- [ ] Desktop: P3 accent (if used) checked; phone: same tokens, read once in daylight.

---

## 11. Files in this skill

| File | What |
|---|---|
| `scripts/palette.mjs` | generator + checker (OKLCH, gamut mapping, WCAG contrast, banned-colour flags, CSS output, exit code for CI). Also importable as an ES module in the browser. |
| `examples/index.html` | live playground: hue slider, mode and accent switch, contrast table, sample section, grain, a chapter inversion. Serve the **skill folder** (`python3 -m http.server` inside `skills/colour-systems`) and open `/examples/index.html`; it imports `../scripts/palette.mjs`. Checked 8 Dec 2026 at 1440 and 390 wide: no console errors, no horizontal overflow. |
| `examples/combinations.md`, `.css` | seven checked palettes, three hue families, light and deep |
| `CREDITS.md` | sources |

## Sources

- Björn Ottosson, "A perceptual color space for image processing" (OKLab), https://bottosson.github.io/posts/oklab/ (matrices used in `palette.mjs`).
- W3C, CSS Color Module Level 4 (`oklch()`, `color(display-p3)`), https://www.w3.org/TR/css-color-4/ ; Media Queries Level 4 `color-gamut`.
- W3C, WCAG 2.2: 1.4.1, 1.4.3, 1.4.6, 1.4.11, https://www.w3.org/TR/WCAG22/
- MDN, `@property`: https://developer.mozilla.org/en-US/docs/Web/CSS/@property; support versions from https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/at-rules/property.json (chrome 85, safari 16.4, firefox 128), checked 8 Dec 2026.
- National Eye Institute, colour blindness (R11), URLs in R11.
