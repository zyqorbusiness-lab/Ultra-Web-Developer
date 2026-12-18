---
name: build-spec-and-storyboard
description: Write one build spec and render a storyboard BEFORE any site code. The spec (one template, filled in two passes) fixes the story beat by beat, stack, every design token as a table, assets with URL and licence, each section's layout and layering, every button, the hero element, a scroll timeline and a QA checklist. Then 4-8 storyboard stills from the real assets and a review gate where the owner or client says yes before the build starts. Includes a worked example (Halyard Arc, a fictional desk lamp) and scripts/spec-lint.mjs, which refuses a spec with gaps, and scripts/contact-sheet.py.
when_to_use: before building any website, concept, landing page or animation; when a client says "make it premium"; when a build keeps getting redone; when handing a build to another person or agent
license: MIT (text and code)
version: 1.1.0
---

Boundary: this skill owns the buildable spec. Where the idea itself comes from belongs to unique-idea-and-concept.

# Build spec and storyboard (before any code)

House rule: before any website, a full detailed structure (fonts, colours, design, each chosen as the best of a few options), a storyboard, everything imagined; then start the work. Every redo in this repo came from a decision made while coding instead of before it. A pizza builder rebuilt three times because "real pizza" was never defined is the usual shape of it. A spec is cheap to change; a built page is not, and the storyboard lets the client say "no" to a picture instead of to a finished site.

```
1 Brief        what it sells, for whom, the one feeling      (client-site-delivery-workflow / unique-idea-and-concept)
2 Decide       each choice one by one, best of 2-3 options    (section 2 below)
3 Write SPEC   PRE-BUILD-MAP.md template, numbers not adjectives
4 Lint         node scripts/spec-lint.mjs SPEC.md -> READY
5 Storyboard   4-8 stills from the real assets                (section 3)
6 Review gate  owner/client says yes, written into the spec   (section 4)
7 Build        the spec is the source of truth; changes go into it first
```

## 1. The spec: one template, two passes

There is one document: [`PRE-BUILD-MAP.md`](PRE-BUILD-MAP.md). Copy it to `work/<project>/SPEC.md` (not in `site/`). Its ten sections are the headings `spec-lint.mjs` checks. Fill it in two passes that match [WORKFLOW.md](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/WORKFLOW.md):

- **Pass 1, structure (Phase 3):** goal and beats, sitemap, stack, section order, DOM order, what is fixed or pinned, layering, button map, hero moments, scroll timeline, and an unstyled grey wireframe. No colour, type or spacing tokens yet.
- **Pass 2, tokens (Phases 4-6):** colours (hex, role, contrast), type (size, weight, tracking, line height), spacing, motion (cubic-bezier, ms), assets with licences, styled storyboard stills, QA evidence.

The full tokenized spec is complete before any build code; only the styling decisions move to their own steps.

**Done test.** Someone who has never seen the idea could build the same page from it without asking about a colour, size, font, position or timing. Hand it to another agent and ask what they would still need to guess; every guess is a gap. Numbers, not adjectives: "Display, Fraunces opsz 144, 112 / 48 px, weight 380, tracking -0.035em, line height 0.95" is a decision; "large bold title" is not.

**Write these into sections 1 and 2 of every spec** (the lint cannot catch a missing idea): the one-sentence concept, the signature moment, the cut list, the palette sentence, the performance budget (target devices, frame rate, payload, the one interaction that must never stutter), and the one-clock motion setup (smooth scroll driven from the same ticker as the tweens and shader uniforms).

House rules the lint enforces: no `#000000`, no purple or violet hue (255-320 deg), no decorative gradients, no lorem ipsum, no fake social proof, assets with URL and licence, 4-8 storyboard frames, 3+ sections with desktop and phone positions. Colours from [`colour-systems`](../colour-systems/), type from [`typography-premium`](../typography-premium/), spacing from [`layout-grid-spacing`](../layout-grid-spacing/), motion from [`motion-and-scroll-storytelling`](../motion-and-scroll-storytelling/), licences from [`asset-sources-and-licence-check`](../asset-sources-and-licence-check/). Phone is recomposed, not shrunk ([`responsive-phone-pc-parity`](../responsive-phone-pc-parity/)).

For other work the ten sections stay and the content changes: a small-business site treats the hero photo and main CTA as the hero element; a configurator lists every layer, drag rule and order state ([`interactive-product-configurator`](../interactive-product-configurator/)); a logo reveal or reel lists output formats and a timeline in seconds; a redesign adds a "before" section with measured weight, LCP and CLS.

## 2. Choosing each thing "one by one, the best one"

For each decision, make 2-3 real options, put them side by side **at real size with the real copy and on the page colour**, pick one, and write one "why" line in the spec. The why line stops later changes on a whim.

| Decision | Options to compare | How to judge |
|---|---|---|
| Idea / narrator | 3 one-sentence ideas ("[product] as [thing]") | which gives every section a job |
| Palette | 3 palettes of 3-5 colours, each tested with the hero image | contrast numbers; the product looks best on it |
| Display font | 3 OFL families set in the real title at desktop and phone size | title fits in 2 lines at 390 px; matches the product's material |
| Text font | 2 families at 16-17 px in a 380 px column | 3 paragraphs read easily; numerals (`tnum`) look right |
| Hero object | code vs CC0 model vs photo | reads as the real product at 390 and 1440 px |
| Hero pose / camera | 3 angles as stills | silhouette clear at thumbnail size |
| Motion character | 2 easing sets on the same 2 s test | feels like the product (heavy brass settles, a sneaker snaps) |
| Section layout | 2 sketches per section | the eye goes title, object, action |

One decision at a time, in this order: idea, palette and type, layout, motion (motion chosen before layout gets thrown away). Borrow techniques from teardowns ([`award-site-teardown-method`](../award-site-teardown-method/)), never someone's copy, code, layout values or assets.

## 3. The storyboard (4-8 stills before code)

Finished-looking frames of the key moments, made with the **real** fonts, colours, assets and (for 3D) the real model. Not a sketch. If a frame cannot be made, the spec is not done.

1. **3D scenes:** a scratch `storyboard.html` loads only the scene code, sets each named pose, overlays the copy in HTML with the real fonts; screenshot each pose at 1440 x 900 and 390 x 844 (one browser at a time). The scratch code becomes the real page.
2. **Photo or 2D pages:** compose each frame in HTML with the real assets and tokens; export PNG.
3. **Animations (logo reveals, reels):** render stills from the real SVG paths at key times, at the output's aspect ratio (9:16 for a reel).

Frames: first screen, end of intro, one per main section at its strongest moment, final CTA, one phone frame of the hardest section. 4 minimum, 8 maximum; more means too many beats. Name them `sb_01.png ... sb_08.png`, then build the contact sheet:

```bash
python3 skills/build-spec-and-storyboard/scripts/contact-sheet.py work/<project>/storyboard --labels work/<project>/storyboard/labels.json --cols 3
# -> storyboard.jpg: the one picture the client looks at on a phone
```

Look at every frame at 100 % and at phone size: is the product clear in one second, is the text readable, would a stranger believe it is real? Fix the spec, re-render, repeat.

## 4. The review gate

Nothing is built until the owner (concept) or client says yes to the storyboard. Send one phone-readable message: `storyboard.jpg`, a palette and type card, five to seven lines (the idea, then one line per beat), and one easy question ("Good to build, or change anything?"). Write the answer and date, word for word, into section 10. Apply changes to the spec first, re-render only the changed frames, send those. A yes covers the spec as sent; anything new goes through a small gate again. For client work the approved spec is what the price covers ([`client-site-delivery-workflow`](../client-site-delivery-workflow/)).

## 5. Mistakes this skill exists to stop

| Mistake | Fix |
|---|---|
| Phone left for "later" | a phone position for every section, in the spec |
| Assets "to be found" | assets table filled and licences verified before the gate |
| Storyboard drawn by hand or generated | frames from the real assets and model only |
| Motion added after the build | scroll timeline table in the spec |
| No "why" line on choices | one why line per decision |
| Building while waiting for the yes | wait, or write the next project's spec |
| Copying a reference's spec, values or prompt | take the technique, write our own numbers |

## 6. Checklist before the gate

- [ ] goal, beat table and real copy; stack with versions; folder tree
- [ ] token tables with numbers; no black, purple or decorative gradients
- [ ] assets table: URL, licence on the allow-list, status verified
- [ ] structure and layering, then each section with desktop and phone positions; button map
- [ ] hero part table, scroll timeline, 4-8 frames plus contact sheet viewed at phone size
- [ ] QA checklist copied and extended; `spec-lint.mjs` prints READY; sent, answer and date written in

## Files and what was tested (8 Dec 2026)

- `PRE-BUILD-MAP.md`: the spec template (the only template).
- `example/SPEC-halyard-arc.md`: a full spec for a fictional brass desk lamp. `spec-lint.mjs` prints READY. Its 5 asset URLs (ambientCG, Poly Haven, Google Fonts) returned HTTP 200. `palette.mjs --check` on oat/pine/brass: body and muted text pass; brass as a button fill fails (3.42:1), which the example avoids because brass is graphics only and buttons are pine.
- `scripts/spec-lint.mjs`: `node scripts/spec-lint.mjs SPEC.md [--json]`; exit 0 READY, 1 gaps.
- `scripts/contact-sheet.py`: tested on 5 real frames (Humdinger stills as sb_01..05): 1912x1396, 205 KB, labels and layout checked by eye. Refuses fewer than 4 or more than 8 frames.

## Sources

- WCAG 2.2 contrast thresholds (4.5:1 body, 3:1 large text and graphics): https://www.w3.org/TR/WCAG22/.
- Licences as checked in `asset-sources-and-licence-check` (Poly Haven and ambientCG CC0; Google Fonts OFL).
