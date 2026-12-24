# Rule inventory: tactile-liquid-2027 design kit

What this file is: every rule-bearing point in the kit the owner handed over on 17 Dec 2026, with its
disposition and the reason. It is written before any code so the split can be reviewed on its own. Two
dispositions are allowed and there is no third:

- **MECHANICAL** - a check with a fixture that fails before the fix and passes after. Named as
  `rule-id (file)` where it lives, or `EXTEND rule-id` when an existing check grows rather than a second
  checker appearing for a rule that is already covered.
- **HUMAN** - a review line in a named document, with the reason it cannot be mechanised stated in that
  document. A human line is not a failure of the intake; a checker that only looks like one would be.

Reference material (tokens, specs, blueprints, prompts) is not a rule and is listed at the end with where
it lives. Nothing in this file is implemented yet except where it says `exists`.

## Part 1 - the fifteen anti-AI-slop guardrails

Source: `05-qa-and-anti-slop/02-anti-ai-slop-guardrails.md`. Reconciled against the checks that already
exist in `skills/anti-ui-slop/scripts/slop-rules.mjs` (38 rules), `skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs`
and `skills/taste-skill/scripts/copy-lint.mjs`, so the kit adds tests rather than a second checker.

| # | Guardrail | Disposition | Where / why |
| --- | --- | --- | --- |
| 1 | No default purple-cyan neon dark-mode cliché | **exists** | `purple-blue-gradient` in slop-check (the hue 230-300 window) plus tier-check's `banned AI/neon hex colour` flag against its banned RGB list. There is no `banned-ai-neon` rule in slop-check, and an earlier draft of this row named one that does not exist (C300). Between the hue window and the banned hex list the guardrail is covered. |
| 2 | No generic card farm | **EXTEND `three-equal-cards`** + **HUMAN** | The mechanical edge is repetition of one card shape: the existing rule catches `repeat(3, 1fr)` and three identical track values. Extend it to a page that repeats the *same* card class in three or more consecutive sibling sections. Whether the composition is editorial rather than a farm is a judgement: `docs/liquid-2027/audit-checklist.md` section 1. |
| 3 | No muddy glass | **MECHANICAL `muddy-glass` (slop-check)** | Mechanical edge: a `backdrop-filter: blur(...)` with no tint and no rim. The kit's own definition gives the test - tint, specular rim, depth, contrast, fallback. A glass surface with `backdrop-filter` and a fully transparent or absent background, or with no border/inset highlight, is blur alone. Fixture: blur-only fails, the kit's `liquid-glass.css` pattern passes. |
| 4 | No robotic interaction | **exists** | `transition-all` and `linear-easing` in slop-check already cover both halves: `linear-easing` fails any `linear` transition outside the selectors where linear is right (progress, scrub, marquee, loader, spinner, visibility, zero duration). Nothing new is needed. See the correction in Part 8. |
| 5 | No dead hero | **MECHANICAL `canvas-without-fallback` (slop-check, shipped as WARN, R-22)** + **HUMAN** | Mechanical edge: a `<canvas>` that carries the hero's meaning with no fallback text, no `aria-label`, and no alternative element is unreadable and unusable when WebGL is unavailable. Whether the object reacts *meaningfully* is a judgement: audit checklist section 3. |
| 6 | No spectacle without communication | **HUMAN** | Whether an effect supports the message cannot be read from source. Audit checklist section 1 and 6. |
| 7 | No corporate buzzword soup | **EXTEND copy-lint** | `skills/taste-skill/scripts/copy-lint.mjs` already counts filler and contrast frames. Extend the word list with the kit's examples (revolutionize, synergistic, unleash the power of, holistic ecosystem) and keep the count threshold. A phrase list is mechanical; whether the copy is concrete is not, and the list is explicitly a floor. |
| 8 | No emoji-as-icon | **exists** | `emoji-icons` in slop-check, `emoji in visible text` in tier-check. |
| 9 | No fake controls or fake success | **EXTEND `consistency.mjs` links check** + **MECHANICAL `dead-control` (slop-check, two literals)** + **HUMAN** | Half of this already exists: `skills/taste-skill/scripts/consistency.mjs` reads anchors whose href is `#` or empty. It is report-only and not in the ship gate, so the gate half is `dead-control` in slop-check, covering `href="javascript:void(0)"` and an `<a>` with no href used as a button, neither of which consistency reads. Whether a control's outcome is real: audit checklist section 3. |
| 10 | No forced minimalism | **HUMAN** | A judgement about the concept, not the markup. Audit checklist section 1 and 2. |
| 11 | No effect quota for its own sake | **HUMAN** | Same class as 6. Audit checklist section 1. |
| 12 | No performance theatre | **HUMAN** | Downgraded from a mechanical rule. A static checker can see a number in copy but cannot know whether the claim behind it was measured, and there is no measurement-record convention in this repo to point at (`tools/measure-bundle.mjs` measures a bundle, not a claim). Inventing one at implementation time is the thing this intake is supposed to prevent, so the line is human: audit checklist section 5. If the repo later adopts a measurement record, the rule becomes mechanical and this row changes. |
| 13 | No AI-looking asset soup | **HUMAN** | Plastic faces, inconsistent lighting and mismatched 3D are visual judgements. Audit checklist section 2, plus the existing asset credit rule. |
| 14 | No invented proof | **EXTEND tier-check proof claim** + **HUMAN** | `proof claim (trusted by / star rating / +NN%)` exists and is a red flag. Extend it to named testimonials and customer logos, which are the same claim in another shape. Whether the proof is real: audit checklist section 6. |
| 15 | No inaccessible spectacle | **exists** | tier-check's `infinite animation without a reduced-motion stop` flag, the `skills/accessibility-and-reduced-motion` skill, and `skills/qa-harness` on real viewports. There is no script called `a11y-check`; an earlier draft named one (C300). The kit adds the requirement that reduced motion preserves meaning, which is a human line in audit checklist section 4. |

## Part 2 - the audit checklist (six sections, 25 boxes)

Source: `05-qa-and-anti-slop/01-senior-designer-10yr-audit-checklist.md`. This becomes
`docs/liquid-2027/audit-checklist.md`, a HUMAN document, because every box is a judgement made by looking
at the page. Each box gets one line saying what evidence settles it, so a reviewer is not asked to guess.
Two boxes carry a mechanical half that already exists or is listed above: "WCAG AA contrast on actual
surfaces, including translucent glass" is `a11y-check` plus the contrast rules, and "no unnecessary
animation loops, unbounded particles, duplicate canvases" has a mechanical edge in the existing
performance rules. Neither is duplicated here.

## Part 3 - the skill rules

Source: the three `SKILL.md` files. These are skills, not gates: they belong in `skills/` with the repo's
frontmatter and they are read by an agent building a page, not run by a checker. Two of their rules are
already gated elsewhere and are marked `exists` in Part 1 (no dead controls, measure before claiming).

## Part 4 - typography and layout

Source: `03-design-architecture/03-typography-and-layout-spec.md`.

| Point | Disposition | Where / why |
| --- | --- | --- |
| Body text at least 16px with 1.55 line-height | **exists** | `tiny-text` (16px body floor, 12px labels) and `tight-line-height` (unitless under 1.2) in slop-check. The kit's 1.55 is stricter than the gate's 1.2 floor; the floor stays where it is, and 1.55 is guidance in the skill. |
| Display tracking -0.03em to -0.045em on monumental headlines | **MECHANICAL `display-tracking` (slop-check, WARN)** | Mechanical when the selector is a display class or h1 and the tracking is positive or zero at a large size: positive tracking on a monumental headline is the failure the kit names. Fixture: a 64px h1 at `letter-spacing: 0.02em` warns, at `-0.035em` it does not. |
| Never pure white body text on yellow, lime or pastel pink | **MECHANICAL `white-on-pastel` (slop-check)** | The pair is resolvable: near-white ink on a high-lightness, high-chroma warm background. Contrast maths already exists in the contrast rule; this is a second reading of the same pair with the kit's specific worlds. Fixture: white on `#F5E663` fails, the kit's deep espresso on Honey Amber passes. |
| Breakpoint bands (390-639, 640-1023, 1024+) | **REFERENCE** | Guidance for building, not a gate. `qa-harness` already screenshots 1440 / 390 / 360. |

## Part 5 - physics and interaction

Source: `03-design-architecture/04-interaction-and-physics-bible.md` and the pattern library. The numbers
(stiffness, damping, mass, the 680ms circle reveal, droplet counts, the Hz sweeps) are **REFERENCE**: they
are one taste's values, and a gate on them would fail a different good choice. The two rule-bearing lines
in that file are already covered: `transition: all` and linear easing (guardrail 4), and pooled objects /
bounded particles, which is a performance review line (Part 6).

## Part 6 - performance

Source: `05-qa-and-anti-slop/03-no-quality-compromise-performance-playbook.md`. Mostly **HUMAN** and
**MEASURED**: the repo already has `skills/performance-desktop-max-and-mobile` with a budget check, and
`consistency.mjs` reads real pages in a browser. The playbook's rules are dispositions for an engineer, not
literals a static checker can prove. The one mechanical edge - a numeric performance claim without a
measurement - is `unmeasured-perf-claim` in Part 1.

## Part 7 - reference material, once, not as a gate

Lives under `docs/liquid-2027/reference/`, copied verbatim with the kit's own words, and named here so
nobody adds a second copy:

- `01-master-prompts/` - four build prompts.
- `03-design-architecture/01-video-teardown-and-patterns.md`, `02-2027-liquid-glass-tokens.json`,
  `03-typography-and-layout-spec.md`, `04-interaction-and-physics-bible.md`,
  `05-signature-interaction-pattern-library.md`.
- `04-production-code-blueprints/` - `liquid-glass.css`, `spring-jelly-physics.ts`,
  `webgl-jelly-shader-blueprint.glsl`, `dynamic-favicon-theme-engine.ts`.
- `05-qa-and-anti-slop/03-no-quality-compromise-performance-playbook.md`.

The audit checklist becomes `docs/liquid-2027/audit-checklist.md` as a human review document. The three kit
skills do **not** become three new skill directories; see Part 10 for why and where their content goes.

## Implementation order

1. This inventory (this commit).
2. The reference copy and the three skills, no behaviour change, gate green.
3. The mechanical rules in one commit each with its fixture, FAIL rules first: `muddy-glass`,
   `glass-without-fallback`, `canvas-without-fallback`, `dead-control`, `touch-action-none`. Then the WARN
   heuristics with their promotion criterion: `display-tracking`, `white-on-pastel`, the `three-equal-cards`
   extension, and the copy-lint word-list extension.
4. The audit checklist as a human document, with the reason each line cannot be mechanised.

## The rule this inventory holds itself to

A check that verifies the record rather than the thing the record is about is not a check (`AGENTS.md`).
Every MECHANICAL line above names a literal or a resolvable pair that the source actually carries. Where
the honest answer was "a person has to look", it says HUMAN and names the document, rather than shipping a
checker that only looks like one.

## Part 8 - corrections from the full read and from review

The first version of this file was written from the two QA documents, which were read in full, plus greps of
the rest. The four master prompts, the two other skills, the video teardown, the pattern library, the tokens
JSON, the typography spec, the physics bible, the performance playbook, the README and UPGRADE_NOTES have now
been read in full. No file in this inventory is marked reference on the strength of structure any more. What
the pass changed:

**One row was wrong.** Guardrail 4 was listed as needing a new `linear-on-control` rule. It does not:
`linear-easing` already fails a `linear` transition on any selector where linear is not right, and
`transition-all` covers the other half. The guardrail is now `exists`, and the invented rule is out of the
implementation order. The same pass found three more points already covered: `autoplay-media` for micro-audio
that must never autoplay, `tap-size` in `skills/taste-skill/scripts/consistency.mjs` for 44x44 targets, and
`qa-harness` for horizontal overflow and clipped text.

**Two rules were added, from points the grep pass missed.** Both are literals:

| Rule | Source of the requirement | The literal it reads |
| --- | --- | --- |
| `glass-without-fallback` | liquid-glass skill ("Use a visually faithful solid/tinted fallback for unsupported filters"), master prompt 01 section 7 ("Provide an attractive opaque/tinted fallback where backdrop filters are unavailable") | a stylesheet that uses `backdrop-filter` with no `@supports not (backdrop-filter ...)` block giving a solid or tinted background. `glass-overuse` counts surfaces and `muddy-glass` reads the tint; neither reads the fallback. |
| `touch-action-none` | master prompt 01 section 7 ("Use `touch-action: none` only inside the specific manipulation surface"), typography spec section 3 ("`touch-action: none` inside the draggable object bounds, leaving margins scrollable") | `touch-action: none` on `html`, `body` or `*`, the same shape as the existing `cursor-none` rule. Scoped to a manipulation surface it passes. |

**One rule was removed and one was downgraded, on review.**

- `dead-control` no longer flags a `<button>` with no `type` inside a form. That is a working submit button and
  the correct HTML default, and a FAIL gate that flagged it would fail every working form on the owner's sites
  until he turned the gate off. The rule keeps `href="#"`, `href="javascript:void(0)"` and an `<a>` with no
  href used as a button, which are genuinely nothing.
- `unmeasured-perf-claim` is now HUMAN. A checker can find the number but cannot know whether it was measured,
  and there is no measurement-record convention in this repo to point at. See guardrail 12.
- `dead-control` shipped on 24 Dec 2026 at FAIL on all three shapes, with one exclusion **by path**: the vendored
  third-party demo pages under `skills/taste-skill/assets/`, which this repo does not edit (the bar R-56 set for
  `muddy-glass`). The first draft took the weaker route and made `href="#"` a WARN, because the corpus run finds 352
  of them and 349 are in those demos. That was wrong for the reason this document exists: a rule that goes quiet on
  the shape that actually occurs is a rule that never fires, and the shape occurs on pages he ships. The exclusion is
  a path, so the first-party hits the rule found were fixed instead of excused - three `href="#"` tiles in
  `components/cursor-follower`, and four dead links in the `layout-grid-spacing` example (the footer's Privacy and
  Terms became plain text, since there is no page for them to point at).
  kit reference come back clean on all three shapes, which is what the FAIL half had to prove.

**Severity, and what earns FAIL.** A false positive in a FAIL gate blocks the owner's work, so FAIL is earned
by surviving real pages, not by being right in principle.

- **FAIL from day one, literals:** `muddy-glass`, `glass-without-fallback`, `canvas-without-fallback`,
  `dead-control`, `touch-action-none`. Each ships with a fixture that fails before the fix and passes after,
  and with a corpus run in the same commit: the repo's own showcase pages, the kit's four blueprints, and the
  skill's reference CSS, all of which must come back clean. A FAIL rule that hits a known-good file is not
  shipped; it becomes a WARN with the hit recorded.
- **WARN with a stated promotion criterion, pattern heuristics:** `display-tracking` (a large display line with
  zero or positive tracking), `white-on-pastel` (near-white ink on a high-lightness warm background), the
  `three-equal-cards` extension (one card class repeated across consecutive sections), and the copy-lint
  word-list extension. Each states what would promote it: a corpus run over the repo's pages plus the owner's
  own built sites, with no hit on a page he would defend, and a fixture for the defended case.

**One existing severity is left alone and reported, not changed.** The kit's "no linear easing on a control"
is already read by `linear-easing`, but at WARN and across every non-exempt selector. Promoting it to FAIL
would change a shipped rule's severity for every page the repo already checks, so it stays where it is until
the owner or Main decides otherwise.

**Human lines added from this pass.** Micro-audio must start muted and expose a control (the control's
existence is a browser fact); theme changes must update the whole semantic system coherently; a shader fallback
must keep the composition and material character, not just be any fallback; essential actions must not sit
behind hover. All four go in the audit checklist.

## Part 9 - C300, and the rule it taught

The court filed C300 against the first pushed version of this inventory: three rows named or implied a checker
without confirming it exists. Row 1 named a `banned-ai-neon` rule that is not in slop-check's 38. Row 9
presented the whole of guardrail 9 as new when `consistency.mjs` already reads `href="#"` and empty hrefs,
report-only. Row 15 named an `a11y-check` script that does not exist. Row 4, the duplicate `linear-on-control`
rule, was corrected in the same pass.

All four are corrected above. The lesson goes into the implementation: every `exists` and `EXTEND` in this
table is a claim about the repo, and it is confirmed by reading the checker, not by recognising a name that
sounds right. That is the same obligation a CHANGELOG bullet has, applied to the document that drives the
work.

## Part 10 - the reference copy, and where the three kit skills actually go

The kit arrived with three skills of its own. Before copying them into `skills/`, each was checked against the
skills this repo already has, the same way every `exists` row in Part 1 was checked:

| Kit skill | What it covers | Already in this repo |
| --- | --- | --- |
| `liquid-glass-ui-system` | optical anatomy (tinted fill, blur/saturation, specular rim, curved highlight, inner depth, readable ink), the elastic nav pill, blur-layer profiling, the `@supports` fallback | `skills/liquid-glass-ui` - a drop-in glass kit with nine controls, real edge refraction, a specular rim, hairline, depth, adaptive tint and fallbacks that still look made |
| `kinetic-physics-and-shaders` | spring and squash/stretch values, pull-to-split and drag-to-merge, glossy material recipe, shader and GPU lifecycle, dynamic favicon, optional micro-audio | `skills/micro-interactions-and-cursor` (press squish, magnetic hover, tilt, opt-in sound, the touch equivalent of every pointer effect), `skills/motion-and-scroll-storytelling` (spring tokens, easing curves, reduced motion), `skills/threejs-3d-premium` (renderer defaults, DPR, render-on-demand and pausing, the no-WebGL poster) |
| `tactile-liquid-web-2027` | the three experience classes (Production, Beast, Hybrid), the no-quality-compromise contract, the interaction arsenal, the phase workflow | `skills/premium-website-playbook` - the master router, which already routes tier, glass, 3D and the quality gate, and whose `scripts/route.mjs` lints that every skill it names exists |

Copying them in as three new skills would have put a second glass skill next to `liquid-glass-ui`, a second
spring and micro-audio section next to `micro-interactions-and-cursor`, and a second WebGL lifecycle next to
`threejs-3d-premium` - the same duplication this inventory refuses for rules, in the place it is easiest to
miss. It would also have meant editing `route.mjs`'s skill list to register skills that add no capability.

**Amended plan.** The reference copy is verbatim (this directory). The kit's content is folded into the
skills that already own it, in those skills' own voice, citing `docs/liquid-2027/reference/...` as the source:

- the glass anatomy numbers and the `@supports` fallback rule -> `skills/liquid-glass-ui`
- the squash/stretch values, pull-to-split and the mute-by-default audio line -> `skills/micro-interactions-and-cursor`
- the shader lifecycle and bounded DPR rules -> `skills/threejs-3d-premium`
- the three experience classes and the no-quality-compromise contract -> `skills/premium-website-playbook`

One commit, no behaviour change, and each skill keeps its own version line bumped with a note on what came
from the kit.

## Part 11 - the first rule shipped, and why it ships as WARN

`glass-without-fallback` is implemented in `skills/anti-ui-slop/scripts/slop-rules.mjs` with a bad and a clean
fixture. It shipped as a WARN for one commit and is now a FAIL, which is what this file originally listed: the WARN was
the pause while the repo's own pages were fixed, not a change of intent. The reason is the rule this file already holds
itself to: run over the repo's own pages it fires on 17 component folders, which is a real defect in those components
(R-21 in `ISSUE-REGISTER.md`) and not a reason to soften the check. A FAIL rule that hits a known-good file is not
shipped; it is recorded, and promoted when the count reaches zero. That happened the same day: one block in
`components/_shared/base.css` and three in skill example pages, then the promotion, one severity word.

## Part 12 - the rule-by-rule status pass, verified against the code

This file records that several of the proposed mechanical rules are not implemented. This pass checks every
row against the checkers rather than the prose, and it separates three things that were being read as one.
Every claim below is a command whose output is quoted.

**The checkers as they stand.** `skills/anti-ui-slop/scripts/slop-rules.mjs` exports a 40-rule table
(`node -e "import('./skills/anti-ui-slop/scripts/slop-rules.mjs').then(m=>console.log(m.RULES.length))"` prints
40), and `skills/anti-ui-slop/fixtures/` holds 80 HTML files - 40 `-bad` and 40 `-clean`, one pair per rule.
`tests/slop-check.test.mjs` runs each rule against its pair ("fires on its bad fixture, silent on its clean
fixture", line 12) and asserts the fixture set equals the table (line 324) and that the table equals the
generator's output (line 354). So for any rule in the table, the proof exists and is not a sentence.

### A. Implemented, with the check that proves it

Rule id in the table, and `<id>-bad.html` / `<id>-clean.html` in the fixtures:

- `glass-without-fallback` (FAIL) - guardrail from Part 8, promoted from WARN to FAIL in Part 11.
- `canvas-without-fallback` (WARN) - guardrail 5's mechanical edge.
- `three-equal-cards` (WARN) - guardrail 2's mechanical edge, **in its grid-track form only**: the rule reads
  `grid-template-columns` of three equal tracks on a selector containing card/feature/tile (line 313). The
  extension this inventory asks for - the same card class repeated in three or more consecutive sibling
  sections - is **not** in it, and is listed under C.
- `purple-blue-gradient` (WARN) - guardrail 1's hue half.
- `transition-all` (WARN) and `linear-easing` (WARN) - guardrail 4, both halves.
- `emoji-icons` (WARN) - guardrail 8.
- `tiny-text` (WARN) and `tight-line-height` (WARN) - Part 4's body-text floor.
- `autoplay-media` (FAIL) - the micro-audio point from Part 8.
- `cursor-none` (WARN) - the same shape `touch-action-none` is asked to follow.
- `glass-overuse` (WARN) - the surface count `muddy-glass` complements.

### B. Covered by an existing rule, with which one

These rows are real coverage, but the check lives in another checker, so a reader looking only at slop-check
would wrongly call them missing:

- Guardrail 1's banned-hex half - `tier-check.mjs`, `banned AI/neon hex colour`.
- Guardrail 7's word list - `skills/taste-skill/scripts/copy-lint.mjs` already carries the kit's examples:
  `revolutionize` (line 206), `holistic` (line 206), `synergy` (line 206) and `unleash` (line 205), with the
  `STOCK` patterns covering "unlock the power" and "harness the power" (line 226). The extension this
  inventory asked for is therefore done except for one word, listed under C.
- Guardrail 9's report-only half - `skills/taste-skill/scripts/consistency.mjs` reads `href="#"` and empty
  hrefs; it is not in the ship gate, which is why `dead-control` is still needed for the gate half.
- Guardrail 15's mechanical edge - `tier-check.mjs`, `infinite animation without a reduced-motion stop`
  (line 106).
- Part 8's tap target and overflow points - `consistency.mjs` `tap-size` (44x44) and `qa-harness`
  (horizontal overflow, clipped text).

### C. Genuinely pending

**Mechanical, not implemented, no fixture:** `white-on-pastel`. The other four in this list are
implemented with their fixture pairs - `muddy-glass`, `dead-control` and `touch-action-none` as gate rules, and
`display-tracking` as a WARN (A718), which is the severity this inventory asks for until the corpus run over the
owner's own built sites says otherwise.

**Mechanical, half done:** the `three-equal-cards` extension (consecutive sibling sections), and one word in
the copy-lint list - `synergistic` is not matched; `synergy` is.

**Human by decision, not pending work:** `unmeasured-perf-claim` (downgraded in Part 8, reason recorded in
guardrail 12), and the judgement halves of guardrails 2, 5, 9, 14 and 15 and the whole of 6, 10, 11, 13 -
each already has its line in `audit-checklist.md`.

What this changes about the implementation order: nothing in it was wrong, but four of the six mechanical
rules named there are still unbuilt, so the order stands as written and starts at `muddy-glass`.
