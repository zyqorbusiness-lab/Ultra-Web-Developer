# Spec template: sitemap to QA evidence (filled in two passes)

This is the one document for the build: the control sheet and the full spec in one file, so nothing is written twice.
Copy it to `work/<project>/SPEC.md`. Method and rules: [SKILL.md](SKILL.md). Worked example:
[example/SPEC-halyard-arc.md](example/SPEC-halyard-arc.md). Lint with
`node skills/build-spec-and-storyboard/scripts/spec-lint.mjs <file>` (the headings below are the ones it looks for).

**Pass 1, structure (WORKFLOW Phase 3):** sections 1, 2, 5 (structure and layering, frame map, button map), 6 (moments), 7 and 8 as an unstyled grey wireframe. No colour, type or spacing yet.
**Pass 2, tokens (WORKFLOW Phases 4-6):** sections 3 and 4 after the palette, type and layout steps, then styled storyboard stills, QA evidence (9) and the review gate (10).
Colours come from [../colour-systems/SKILL.md](../colour-systems/SKILL.md) (starting points in
[../colour-systems/examples/combinations.md](../colour-systems/examples/combinations.md)).

Placeholder rule: rows marked EXAMPLE carry real-format values so the lint
stays green while you work. Replace every EXAMPLE value with the project's own
decision before the review gate. Numbers, not adjectives: a size, a hex, a
millisecond value, or it is still a guess.

---

## 1. Goal and story

Phase 0 gate fields (WORKFLOW.md: the spec names the audience, the one big
thing the page must do, the tier, and what is out of scope):

- **Audience:** TODO (who, on what device, in what hurry)
- **The one big thing:** TODO (the single action or feeling the page exists for)
- **Tier:** TODO (NORMAL / ADVANCED / PREMIUM; see the tier skill)
- **Out of scope:** TODO (named now, so it cannot creep in later)

Phase 1 idea (one sentence, "[product] as [thing or place]"): TODO.
Reference pool torn down (3-5, award winners first): TODO (names + dates checked).

Beat table (each beat becomes a section or a moment in section 5):

| # | Beat | Visitor sees | Visitor feels |
|---|---|---|---|
| 1 | TODO | TODO | TODO |
| 2 | TODO | TODO | TODO |
| 3 | TODO | TODO | TODO |

Draft copy for every beat, real words (no placeholder text): TODO.

## 2. Stack and setup (sitemap)

**Sitemap** (every page, including the legal pages; one job per page):

| Page | URL | Job (one line) | Notes |
|---|---|---|---|
| Home | `/` | TODO | TODO |
| Privacy | `/privacy` | what data is collected and why | start from the privacy template linked above |
| Terms | `/terms` | the rules of using the site / buying | start from the terms template linked above |
| Contact | `/contact` | how a visitor reaches a human | start from the contact template linked above |

**Stack:** libraries with versions, and "nothing else" written out: TODO.
**Folder layout:** tree with one line per file: TODO.
**Page title / meta description:** TODO.

## 3. Design tokens (colour / type lock)

**Lock line:** palette name + source: TODO. `palette.mjs --check` verdict
pasted here: TODO (must read VERDICT PASS). Locked on: TODO (date, by whom).
After the lock, a colour or type change is a spec change first, code second.

**Scale unit.** Desktop designed at 1440 x 900: `--u: min(100vw / 1440, 100svh / 900)`.
Phone designed at 390 x 844: `--u: min(100vw / 390, 100svh / 844)`. (Replace the
frame sizes if the project designs to different ones; keep both.)

**Colours** (EXAMPLE rows = palette 1, Pine Workshop, from
[../colour-systems/examples/combinations.md](../colour-systems/examples/combinations.md);
replace with the locked palette; jobs: canvas about 60%, ink about 30%, accent rare):

| Name | Hex | Role | Contrast |
|---|---|---|---|
| canvas (EXAMPLE) | `#F7EFE5` | page background, about 60% | - |
| ink (EXAMPLE) | `#093F31` | text, rules, deep surfaces, about 30% | 10.43 : 1 on canvas |
| accent (EXAMPLE) | `#A4517B` | primary CTA, focus ring, active state, rare | 4.56 : 1 on canvas |
| muted (EXAMPLE) | `#496F62` | secondary text | 4.94 : 1 on canvas |
| surface (EXAMPLE) | `#EFE9DF` | raised panels | decorative |

No black, no purple, no neon, no pure white canvas, no decorative gradients
(colour-systems rules R4-R8). Every other colour is a tint or alpha of the three.

**Typography** (EXAMPLE rows; replace; both faces OFL, self-hosted):

| Style | Font | Size desktop / phone | Weight | Tracking | Line height |
|---|---|---|---|---|---|
| Display (EXAMPLE) | TODO display face | 112 / 48 | 380 | -0.035em | 0.95 |
| Body (EXAMPLE) | TODO text face | 17 / 16 | 400 | 0 | 1.5 |
| Label (EXAMPLE) | TODO text face | 13 / 12 | 560 | +0.08em | 1.0 |

**Spacing** (desktop / phone, in `--u`): page edge 40 / 20; header height
64 / 56; section gaps TODO. (EXAMPLE numbers; replace.)

**Motion** (EXAMPLE rows; replace; durations in ms, easings named):

| Token | Value | Use |
|---|---|---|
| `--ease-settle` (EXAMPLE) | `cubic-bezier(0.22, 1, 0.36, 1)` | arrivals, reveals |
| `--ease-press` (EXAMPLE) | `cubic-bezier(0.3, 0, 0.5, 1)` | button press |
| `--dur-fast` (EXAMPLE) | 180ms | hover, focus, press |
| `--dur-reveal` (EXAMPLE) | 700ms | text reveal |

Reduced motion: TODO (what shows instead; usually the end state, no movement).

## 4. Assets

One row per asset; licence checked now, not at the end. EXAMPLE rows show the
required shape (real URL + licence); replace with the project's assets.

| Asset | URL | Use | Licence | Status |
|---|---|---|---|---|
| Display font (EXAMPLE) | https://fonts.google.com/specimen/Fraunces | display and titles | SIL OFL 1.1 | TODO verify |
| Environment HDRI (EXAMPLE) | https://polyhaven.com/a/studio_small_09 | reflections in 3D | CC0 1.0 (Poly Haven) | TODO verify |
| Hero object (EXAMPLE) | built in code, Zyqor Studio | hero element | MIT (own work) | - |

No AI images. Every file gets a `.credit.json` (see the asset skills).

## 5. Layout, section by section (section / frame map)

### 0. Structure and layering

DOM order, what is fixed, what is pinned, z-index of canvas vs copy: TODO.
(Write the z-index numbers; "the text is behind the 3D" is a layering decision
nobody wrote down.)

**Frame map** (one row per frame; the storyboard in section 8 shows these):

| Frame | Section | Job | Layout name | Content | CTA |
|---|---|---|---|---|---|
| F1 (EXAMPLE) | Hero | TODO | TODO (named structure or deviation) | TODO | TODO |
| F2 (EXAMPLE) | Middle | TODO | TODO | TODO | TODO |
| F3 (EXAMPLE) | Decide | TODO | TODO | TODO | TODO |

### 1. Hero (EXAMPLE section heading; rename per project)

- Desktop: TODO (positions in design px: title cap-top, column x/width, hero object).
- Phone: TODO (recomposed, not shrunk; same content, same object).

### 2. Middle section (EXAMPLE)

- Desktop: TODO.
- Phone: TODO.

### 3. Decide / CTA section (EXAMPLE)

- Desktop: TODO.
- Phone: TODO.

### Button map (every CTA, search and nav element)

Every interactive element on the site, with every state. The accent is the only
filled button on a screen (colour-systems R2/R3); secondary actions are ink
outlines. Hover has no meaning on touch, so each row names its touch equivalent.

| Element | Where | Label | Action | Hover | Press | Focus | Disabled | Touch equivalent |
|---|---|---|---|---|---|---|---|---|
| Primary CTA (EXAMPLE) | header + decide section | TODO | TODO | TODO | TODO | 2px accent ring, offset 3px | TODO (when, and how it reads) | tap; same action, no hover state |
| Search / nav item (EXAMPLE) | header | TODO | TODO | TODO | TODO | TODO | TODO | tap; target at least 44px |

## 6. The hero element (3D moment map)

If there is no 3D, write "none" and map the photo/video hero the same way
(trigger, poster, weight). For 3D, one row per moment:

| Moment | Where | Trigger | What happens | Poster / reduced-motion fallback | Weight budget |
|---|---|---|---|---|---|
| Intro (EXAMPLE) | hero | page load | TODO (pose A to pose B, duration token) | poster image in the same place; reduced motion starts at the end pose | TODO (model + textures, compressed) |
| Scroll beat (EXAMPLE) | TODO section | scroll 0-100% of the pinned stretch | TODO | stepped end states with a play control | TODO |

Part table (geometry, size, material), renderer settings, lights with numbers,
named poses, render-on-demand, no-WebGL poster: TODO.

| Part | Geometry or file | Size | Material |
|---|---|---|---|
| TODO | TODO | TODO | TODO |

## 7. Scroll timeline (motion timeline)

One row per movement; if two things move in the same range, both are listed.
Include the time-based intro.

| Section | Progress | What moves | Ease |
|---|---|---|---|
| Intro (EXAMPLE) | 0-1.6 s | TODO | settle |
| Hero (EXAMPLE) | 0-100 % | TODO | linear (scrub) |
| Middle (EXAMPLE) | 0-100 % | TODO | TODO |

## 8. Storyboard (frames)

4-8 stills from the real assets, fonts and model (method: SKILL.md section 4).
EXAMPLE rows show the shape; replace with the project's frames.

| Frame | File | Shows |
|---|---|---|
| 1 (EXAMPLE) | `sb_01.png` | first thing the visitor sees |
| 2 (EXAMPLE) | `sb_02.png` | end of the intro |
| 3 (EXAMPLE) | `sb_03.png` | strongest middle moment |
| 4 (EXAMPLE) | `sb_04.png` | final call to action (+ phone version) |

Contact sheet: `storyboard.jpg` (frame number, section name, scroll % under each).

## 9. QA checklist (evidence slots)

Copy [../../docs/QA_CHECKLIST.md](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/QA_CHECKLIST.md), add the checks
specific to this page, and leave an evidence slot per check. Evidence is pasted
**after the last edit**; a green run from before the final change does not count.

| Check | Command / method | Evidence (paste output or file path) | Pass? |
|---|---|---|---|
| Spec lint | `node skills/build-spec-and-storyboard/scripts/spec-lint.mjs <file>` | TODO | TODO |
| Palette check | `node skills/colour-systems/scripts/palette.mjs --check "canvas,ink,accent"` | TODO | TODO |
| Rendered QA 1440 / 390 / 360 + reduced motion | `node skills/qa-harness/qa.mjs <folder>` | TODO | TODO |
| Tier check | `node skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs <folder>` | TODO | TODO |
| Credits | `node tools/credits-check.mjs` | TODO | TODO |

### Content, legal and tier

- Real copy in every section, no placeholder text, no invented proof, every asset credited, concept label visible on a concept site.
- Privacy, Terms and Contact pages start from [../../docs/legal-templates/](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/tree/main/docs/legal-templates) (original templates, not legal advice; brackets replaced, professional review noted).
- Tier gates (NORMAL / ADVANCED / PREMIUM): [../premium-tiers-normal-advanced-premium/SKILL.md](../premium-tiers-normal-advanced-premium/SKILL.md) section 2. Tick them for the tier chosen in section 1.

## 10. Review gate

- Sent to (owner/client): TODO (storyboard contact sheet + palette/type card + 5-7 line summary).
- Answer + date, word for word: TODO.
- Changes made because of it (spec first, then build): TODO.
