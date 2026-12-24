---
name: anti-ui-slop
description: A countable checklist that catches generic AI-default design before it ships - structural tells (template hero, identical three-card rows, the same section skeleton everywhere, identical fade-ups, gradient-text headlines), colour and surface defaults, filler and invented proof, happy-path-only states - with the count method for each, the state tests, a fix order, documented exceptions and a one-block report. Says which tells taste-skill's gate already enforces and which are eye-only.
when_to_use: before and after every UI pass; when a page feels templated; at the quality gate; when reviewing another agent's build; when a client says "it looks like a template"
when_not_to_use: as a taste argument. Every check is a count or an observable test; if you cannot point at the rendered page and count it, it does not go in the report.
license: MIT (text). The two free Uizze pages credited in Sources are linked, never copied.
version: 3.0.0
---

Boundary: this skill detects (countable tells, fixtures). Constructing to taste belongs to taste-skill.

# Anti UI slop

Slop is the generic look a model produces when nothing tells it otherwise: defaults nobody chose. A brand can use any tell on purpose; it is slop when it arrives as a default. The test: **can someone explain why this product does it this way?** Deliberate choices stay (section 5); unexplained defaults go. Score every item PASS/FAIL with evidence (screenshot, command output, file and line) per [`docs/quality-gate.md`](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/quality-gate.md); any FAIL means another iteration.

## 0. What the script already enforces

`skills/taste-skill/scripts/gate.mjs` runs `consistency.mjs`, `copy-lint.mjs` and a layout check on a rendered page (read 8 Dec 2026). Its check ids already cover: a11y (`img-alt`, `focus-ring`, `heading-order`, `lang`, `tabindex`), overflow and tap size at 320 px (S18), one action on three or more controls (`action-repeat`; it does not check differing labels, so S11 is eye-only), section rhythm (`section-height`, `section-air`, `one-heading`, `row-lines`, `hero-screen`), empty visuals (`visual-empty`), forms, and copy (`copy-slop-word`, `copy-residue` and others, closest to S13). **Run it first** when it applies. This skill is the eye-and-count half the script cannot see: S1-S12, S14-S16 below, plus the state tests.

```
build -> gate.mjs (script half) -> count the tells (section 1) -> test the states (3)
  -> fix in order (4) -> re-render 1440 / 390 / 360 -> report counts (6)
```

## 1. The tells (count, do not vibe)

`scripts/slop-check.mjs` counts the CSS-visible part of these (checker section below). Map: S1 `purple-blue-gradient`, `pure-black-on-white`, `low-contrast`; S4 `glass-overuse`, `glass-without-fallback`; S5 `uniform-shadow`, `glow-shadow`; S6 `uniform-radius` (it only catches one radius used everywhere; stray extra radii stay a count by eye); S7 `emoji-icons`; S9 `gradient-text`, `glow-shadow`; S12 `transition-all`, `linear-easing`, `bounce-easing`; S3 and S10 and S14 to S16 are eye-only.

Targets are for a page with no documented brand exception. An exception (section 5) overrides a target; an undocumented one does not.

| # | Tell | How to count it | Target |
|---|---|---|---|
| S1 | **Colour tells**: purple/indigo or mesh gradients, gradient text, headings or body copy in the accent or any hue, black or slate canvas, neon accents, pure-white canvas, glow orbs | run `node skills/colour-systems/scripts/palette.mjs --check "<canvas>,<ink>,<accent>"` and the checks in colour-systems section 12; inspect every hit (a `#fff` on an accent button or a focus ring is not a tell) | palette PASS; every gradient has a one-hue light or scrim reason |
| S2 | Several accent hues competing | distinct accent hues on primary actions | 1 |
| S3 | Warm and cool greys mixed | grey families in the tokens | 1 |
| S4 | Frosted glass on flat content cards | surfaces with `backdrop-filter` or decorative translucency | default 0; allowed on a card floating over a real subject |
| S5 | Drop shadows for depth | `grep -n "box-shadow" css/`: elevation vs inset highlight or focus ring | default 0 elevation shadows; hairline plus inset highlight instead |
| S6 | Random corner radii | distinct `border-radius` values outside the stated scale | 0 (state the scale in tokens) |
| S7 | Emoji or sparkle/star icons as decoration | emoji in nav, buttons, headings; sparkles with no product meaning | 0; one real icon set |
| S8 | One headline word suddenly serif or italic | mixed-type headline with no stated system | 0 unless it is the documented display system |
| S9 | **Gradient-text headlines**, coloured headings and body copy, and glowing buttons | `background-clip:text`, `text-shadow` glows, a heading or paragraph set in the accent or any non-ink colour | 0 |
| S10 | **Same skeleton in every section**: eyebrow, claim heading, two-line lede, three cards (taste-skill's `copy-voice.md` calls it "the skeleton") | sections sharing that shape; any one card layout more than twice a page (`references/sections.md`) | 0 repeated skeletons; each section has its own layout |
| S11 | Duplicate labels for one action ("Get started" / "Start now") | distinct labels per action | 1 |
| S12 | **Identical fade-up on every section**; linear or default easing; bounce on card frames | motion audit: easing and trigger named per animation | every animation has a job, a trigger and a custom easing |
| S13 | Filler copy: generic services or process text, builder stats as proof | lines that fit any studio | 0; 1-2 short lines per section |
| S14 | **Template hero**: centred headline, subhead, two buttons, dashboard screenshot, no real subject | first screen has no photo, product, render or illustration subject | a real subject fills the hero |
| S15 | Invented proof: fake counts, ratings, testimonials, "trusted by" logos | trace every number, logo and review to a source | 0 invented |
| S16 | Happy-path only: no loading, empty or error and retry states | section 3 tests | all built and exercised |
| S17 | Hidden-until-JS content | disable JS | all content visible |
| S18 | Phone as an afterthought: overflow, tap targets under 44 px, hover-only actions | 390 and 360 renders, measured targets | 0 overflow; tap equivalent for every hover |

**Run on a real page (8 Dec 2026): `showcase/humdinger`.** `grep gradient` found 0; `box-shadow` found 1, a focus ring (pass, not elevation); `backdrop-filter` 0; emoji 0; border-radius values 99px, 50%, 24px, 18px, 10px, 6px, 2px, all inside the scale stated at the top of hd.css (2/6/10/18/24 px plus pill and circle): S6 passes (C262); `palette.mjs --check "#FFF4E2,#1B2340,#FF5533"` returned VERDICT FAIL (accent on canvas 2.92:1 against a 3:1 floor), so S1 fires meaningfully. The accent hex was chosen from the file's three most-used colours, so the result is a guess about which one is the accent. `consistency.mjs` was started on the page and produced no output within 100 s, so the script half is unverified on it.

## 2. Before and after (the fix)

- **Hero.** Before: dark slate canvas, purple-indigo mesh gradient, centred headline, sparkle icon, two buttons, floating dashboard shot (S1, S7, S14). After: warm paper canvas, the product fills the hero, one pill CTA, one accent. Carriers: [giant-type-hero](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/tree/main/components/giant-type-hero), [colourway-morph](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/tree/main/components/colourway-morph).
- **Cards.** Before: every card frosted with a soft drop shadow, three radii, three accents (S2, S4, S5, S6). After: solid surfaces separated by hairlines, glass only over the hero subject, one radius scale, one idea per card, asymmetric bento.
- **Proof.** Before: "Trusted by 500+ clients", stars, three invented testimonials (S13, S15). After: real projects with live links, concepts labelled as concepts, stat chips only with sourced numbers; with no proof yet, show the work.
- **Motion.** Before: every section `opacity 0 to 1, translateY(20px)`, linear 0.3 s (S12). After: custom easing (`cubic-bezier(.16,1,.3,1)` family), move the image inside the frame, everything still under `prefers-reduced-motion`. Carriers: [travelling-product](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/tree/main/components/travelling-product), [marquee](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/tree/main/components/marquee).

## 3. Test the states (screenshots hide this half)

Exercise each on the rendered page and record pass, fail or unverified:

1. **Primary task**: complete the page's one job without opening unrelated panels; the next action is findable in under 5 seconds.
2. **Labels without colour**: read each row and card ignoring colour; colour alone never carries a state.
3. **Empty**: remove the data; the empty state offers a recovery action with an explanation.
4. **Error and retry**: break the network, submit bad input; a real message, and retry keeps the input.
5. **Loading**: the loading state matches the final layout (no jump).
6. **Phone and keyboard**: 390 and 360, Tab through every control, visible focus, larger text.
7. **Consistency**: compare type, spacing, radii and primary actions with another screen of the same product.
8. **No-JS**: content visible with JS off (S17).

## 4. Fix order

1. Write the four locks from what the product has: one accent, one grey family, one radius scale, one icon set (from [colour-systems](../colour-systems/SKILL.md) tokens and `docs/taste-profile/TASTE-PROFILE.md`).
2. Replace values that break the locks (S1-S3, S6).
3. Delete decoration that does no work: glows, sparkles, glass on flat cards, elevation shadows (S4, S5, S7, S9).
4. Fix the hero subject and hierarchy (S14): title, key fact, one CTA; break repeated skeletons (S10).
5. Cut filler to 1-2 lines per section; replace invented proof with real work (S13, S15).
6. Add the missing states (S16) and run section 3. Fix motion last (S12).
7. Re-render at 1440, 390, 360 and reduced motion; re-count; paste the counts in the report. Never ask an agent to "make it look better"; give it the failed counts.

## 5. When it is not slop

A gradient that is the client's own brand (kept to the brand surface, colour-systems R13); glass on one panel floating over a real subject; emoji inside user content of a playful product; a serif italic word that belongs to a stated display system. Every exception gets one line in the report: what, where, whose choice. Undocumented exceptions fail.

## 6. App screens (occasional client ask)

Ultra builds websites; an app screen is a rare ask, so it lives here as one section, not a skill. Rank before decorating: most bad app screens are unordered, not ugly.

1. Audit: capture the screen at 390px plus its empty and error states. List every element and mark it primary action, secondary action, info or decoration.
2. Rank the list by what the user must decide or know first. A tie for first means two jobs: split the screen or move one into a sheet.
3. Name the one primary action as verb plus object or amount ("Pay Rs 1,299"). One filled button per screen; the accent marks only tappable or primary things.
4. Rebuild in rank order. Group with space, not borders. One idea per card, no nested cards, never two big hero cards stacked above the content. Three type roles (title, body, caption) plus one numeric emphasis; rank comes from size and weight, not colour.
5. Thumb zone: primary action in the lower half or a sticky bar, never a sticky bar and a bottom tab bar together. Show the decision, hide detail behind one tap.
6. Design every state (empty with one recovery button, loading skeleton in the same layout, error with retry, success in words). Never colour-only meaning.
7. Desktop recomposes the same order wider: tab bar becomes `mega-menu`, stacked plan cards become the `fx-pricing` part in `skills/taste-skill/assets/components`. Same tokens, same primary action.

Numbers (margins, sizes, tap targets) are not fixed here. Take them from the current Apple HIG and Material 3 pages on the day of the job, and from `colour-systems` for contrast. iOS 26 changed system chrome (Liquid Glass tab bars and sheets), so do not copy older iOS spacing from memory; see `liquid-glass-ui` and keep a solid surface fallback. Red flags: promo banners above the title, price below the fold, colour-coded tags on every row, hamburger as primary mobile nav, upsells between the breakdown and Pay. No owner project has needed this yet; treat the section as unexercised.

## 7. Keep it from coming back, and the report

Keep the locks in tokens, `DESIGN.md` or agent instructions so every session starts from them. Give the agent real references when a layout choice is open ([reference-research](../reference-research/) section 7 for award references). Require 1440/390/360 screenshots viewed, not just taken.

```
Anti-slop pass - {page} - {date}
Script: gate.mjs {PASS/FAIL ids or "not run"}
Counts: accents {n} - gradients {n} - elevation shadows {n} - radii outside scale {n} - emoji {n}
  duplicate labels {n} - repeated skeletons {n} - invented proof {n}
States: primary {..} - empty {..} - error+retry {..} - loading {..} - phone {..} - keyboard {..} - no-JS {..}
Exceptions (deliberate, documented): {list or "none"}
Not verified: {anything not exercised}
```

Consistency that stops the "assembled from parts" look: one primary and one secondary button style and one or two card styles site-wide; follow the whole brand guideline (radius, shadow, icon style, photo treatment); squint test: the one thing that matters most still stands out when blurred.

## Checker: `scripts/slop-check.mjs`

`node skills/anti-ui-slop/scripts/slop-check.mjs <folder-or-file>` reads declared HTML and CSS and checks 45 tells (`node ... --rules` prints each rule with its threshold; the table is `scripts/slop-rules.mjs`). Motion and type: `bounce-easing`, `blinking`, `pulsing-dot`, `marquee`, `transition-all`, `linear-easing`, `cursor-none`, `touch-action-none`, `autoplay-media`, `tiny-text`, `flat-hierarchy`, `display-tracking`, `long-lines`, `tight-line-height`, `justified-text`, `all-caps-body`, `default-font`, `italic-serif`, `too-many-fonts`. Colour and surface: `purple-blue-gradient`, `gradient-text`, `glass-overuse`, `glass-without-fallback`, `muddy-glass`, `glow-shadow`, `pure-black-on-white`, `low-contrast`, `gray-on-color`, `white-on-pastel`, `uniform-radius`, `uniform-shadow`, `hard-offset-shadow`, `radial-halo`, `grid-background`, `side-stripe-border`. Layout and content: `dead-control`, `canvas-without-fallback`, `three-equal-cards`, `centered-everything`, `emoji-icons`, `numbered-section-labels`, `icon-tile`, `placeholder-colors`, `organic-clip-path`, `buried-raster`. FAIL rules (block, exit 1): `all-caps-body`, `blinking`, `autoplay-media`, `dead-control` for `href="#"`, `href="javascript:void(0)"` and an `<a>` with no href used as a control, `touch-action-none` for `touch-action:none` that locks the whole page, judged by the subject of the selector - its last compound with pseudo-classes, classes, attributes and ids stripped - so html, body, `*` and `:root` lock whatever is attached to them (`body.dark`, `html[data-app]`, `body:where(.game)`, `body>*`, `html *`), a selector list locks when any member does, and so does the same declaration inline on the html or body tag, while a scoped surface passes because its subject is a real element other than html or body (`canvas`, `.stage`, `#map`, `body canvas`, `body>canvas`), `tiny-text` under 9 px, `low-contrast` under 3:1, `marquee` for the element; everything else is WARN, because each is a default that a brand can choose on purpose. `italic-serif` is the one rule that argues with another skill: `typography-premium` teaches one italic serif keyword in a headline as a premium device, and this rule warns about the same move, because it is also the default editorial flourish of machine-made landing pages. The two examples that teach it carry an allow comment with that reason; a brand either commits to the italic across the page or sets emphasis another way. Thresholds are in the `--rules` output and were set so that every component, example page and Humdinger passes with no FAIL. `muddy-glass` is WARN because it fires on three surfaces in the vendored taste-skill assets, which this repo does not edit (R-56); `touch-action-none` has a stated acceptance for the one legitimate whole-page case, a full-viewport canvas game where the page IS the surface and the app does its own panning: the site's SPEC.md carries `touch-action-none accepted: html, body - <reason>` and the rule believes it, keyed on the selector, the same shape the ship floors use. Guessing that a page has a canvas would be reading intent, and a FAIL rule with no escape fails compliant work. `dead-control` takes the same kind of exclusion instead of a weaker severity: it skips one path, the vendored taste-skill demo pages, and the exclusion is by path rather than by shape, so a dead link on a page this repo ships still fails - the three in `components/cursor-follower` and the four in the layout-grid-spacing example were fixed rather than excused. `glass-without-fallback` is the one rule that warns on the repo's own components today (R-21 in `ISSUE-REGISTER.md`): it earns FAIL the day that count is zero. The motion skill's `--ease-spring-snappy` token overshoots on purpose and trips `bounce-easing`; a page that keeps it for small controls records an allow comment. A deliberate exception is recorded in the CSS as `/* slop-check: allow <rule-id> - <reason> */` (no reason, no effect); the uses today are the liquid-glass example (glass is its subject), the Humdinger sticker (object motion), and the typography-premium and colour-systems examples, which teach the italic display keyword on purpose. Left out on purpose to avoid two sources of truth: filler copy and lorem (taste-skill `copy-lint`), zoom blocking and missing focus rings (`a11y-check`). Scope limit on `uniform-radius`: a design system that deliberately gives every control one elliptical radius, such as `12px / 8px` on buttons and cards alike, trips the rule, because six identical radii are the repeated-identical-shape tell whether or not the choice was deliberate. The rule does not try to read intent. When the sameness is the system, record it with the allow comment above and the reason. Exit 1 on FAIL. It cannot see computed or script-set styles, and a declared value it cannot resolve it skips rather than guesses: em font sizes (the parent size is unknown), var(), color-mix(), gradient and translucent colours, the line-height of h1-h4 and display/headline classes (headlines are not reading text), and a font-size on a class used by an SVG text or tspan element with no width it can find (user units scale with the viewBox, so the declared number is not the rendered size). Where the markup or a CSS rule that names that svg gives its width, the rule measures units times width over viewBox width and warns under 11px, scaling a percentage width at the 320px narrowest viewport; that measurement is an estimate, so it warns and never fails, and a rule for a different svg on the page is not that svg's width. `display-tracking` reads the tracking on a display line - an h1 or h2, or a display/hero/headline/title class in any of its shapes (hero-title, heroTitle, display-lg, title-2), on any element - at 40px or more, and warns when it is zero or positive; no declaration counts as zero, because CSS's default is normal tracking and a monumental headline left at the default is the case the rule exists for. The size comes from font-size or the font shorthand - including a size written as a function, which the shorthand did not read - and a bounded size is read the way the tiny-text floor reads one: a clamp() at its smallest bound, a min() at its smallest argument, a max() at its largest resolvable argument, a bare vw at the 320px narrowest viewport. A fluid display line is judged by the smallest size it can render at, and only a size with no resolution at all (em, a percentage, var() with no fallback) is skipped. Declarations are read by selector member, so `h1,h2{letter-spacing:-.012em}` and a separate `h1{font-size:...}` meet on the h1. Negative tracking declared anywhere on the page - on html, body, :root, `*` or a wrapper such as `main` - is treated as possibly inherited by a display line with no declaration of its own, and the rule stays quiet, because it reads declarations rather than the document tree and a false positive on a page that already renders tight costs more than a miss; an inherited zero or positive value on html, body, :root or `*` is reported with the selector named. Stated plainly, because it bounds what the rule can claim: it reads declarations, not the computed style, so it fires only when a page declares no negative tracking anywhere, and a display line that inherits tracking from an ancestor it cannot see is exempt. A true inheritance check needs the rendered computed letter-spacing, which is a browser check rather than a stylesheet read, and that is where it belongs if it is ever worth doing properly. Where a clamp() has an absolute length as its preferred value, `clamp(32px,48px,64px)`, the rendered size is that value and the tiny-text floor reads it that way; this rule keeps the smallest bound, which errs toward silence on a shape this repo does not write. `white-on-pastel` reads the same pair the contrast rule reads - the last color and last background on one selector - and warns when near-white ink sits on a pastel yellow, lime or pink: the pair can pass a ratio and still read as the stock warm-look page. A pair split across two selectors is not judged. `fixtures/` holds one bad and one clean page per rule (the first six are hand-written, the other 39 come from `scripts/gen-fixtures.mjs`, and the test fails if a committed page differs from its generator); `tests/slop-check.test.mjs` proves each rule fires on its bad page and stays silent on its clean one, and that every component and example page has no FAIL.

## Checker: `scripts/gpu-check.mjs`

`node skills/anti-ui-slop/scripts/gpu-check.mjs <folder-or-file>` reads the JavaScript a page ships - `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.tsx` and the inline `<script>` blocks of its pages - and checks three failures a visitor cannot recover from: `shader-quality-fallback` (a `getContext('webgl')` result the file never tests for null or absence, with no context-loss handler), `gpu-frame-allocation` (a `requestAnimationFrame` or `setAnimationLoop` body that allocates, or that reads layout after writing a style in the same frame) and `gpu-resource-disposal` (a Three.js renderer, geometry, material or texture with no `.dispose()` or `.forceContextLoss()` in the file). All three are WARN, so nothing here blocks a page: each is a reading of source text and its limit is in its own threshold (`--rules` prints them). Two of those limits decide what the rules leave alone on purpose - a capability probe (`!!getContext(...)`) and a truthiness guard (`if (gl)`) are answers, not misses, and a layout read taken before the first style write is the order a scroll loop is supposed to use. A file records an accepted case as `// gpu-check: allow <rule-id> - <reason>`, with the reason required and the exception limited to that file. `fixtures/` holds a bad and a clean `.js` file per rule, and `tests/gpu-check.test.mjs` proves both directions plus the false positives that shaped the rules. The ship gate runs it on every site folder after slop-check, and `tools/measure-table.mjs` prints the table a register entry pastes.

## Sources

- Uizze free pages (read 5 Dec 2026), credited and not copied: https://uizze.com/ai-ui-slop (generic-UI tells, quick count) and https://uizze.com/coding-agent-ui-checklist (state tests, consistency). Nothing else from Uizze is used or needed.
- This repo: `docs/owner-rules.md` (rules 2, 3, 5, 9, 12), `docs/quality-gate.md`, `docs/taste-profile/TASTE-PROFILE.md`, `colour-systems` R4-R13 and section 10, `skills/taste-skill` (gate.mjs, copy-voice.md, sections.md).
- The checker's rule topics (easing, capitals, blinking, tiny text, flat hierarchy, line length) were prompted by the topic names in the public Impeccable project's detector (https://github.com/pbakaus/impeccable, Apache-2.0, read 9 Dec 2026). No rule text, code or fixture was copied; the checks, thresholds and fixtures are our own.
