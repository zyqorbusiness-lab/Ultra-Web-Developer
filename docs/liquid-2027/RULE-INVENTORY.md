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
| 1 | No default purple-cyan neon dark-mode cliché | **exists** | `banned-ai-neon` and `purple-blue-gradient` in slop-check, `banned AI/neon hex colour` in tier-check. The kit sharpens nothing mechanical here; the purple/cyan hue window and the neon chroma test already cover it. |
| 2 | No generic card farm | **EXTEND `three-equal-cards`** + **HUMAN** | The mechanical edge is repetition of one card shape: the existing rule catches `repeat(3, 1fr)` and three identical track values. Extend it to a page that repeats the *same* card class in three or more consecutive sibling sections. Whether the composition is editorial rather than a farm is a judgement: `docs/liquid-2027/audit-checklist.md` section 1. |
| 3 | No muddy glass | **MECHANICAL `muddy-glass` (slop-check)** | Mechanical edge: a `backdrop-filter: blur(...)` with no tint and no rim. The kit's own definition gives the test - tint, specular rim, depth, contrast, fallback. A glass surface with `backdrop-filter` and a fully transparent or absent background, or with no border/inset highlight, is blur alone. Fixture: blur-only fails, the kit's `liquid-glass.css` pattern passes. |
| 4 | No robotic interaction | **EXTEND `transition-all`** + **MECHANICAL `linear-on-control` (slop-check)** | `transition: all` exists. New: `linear` easing on a tactile control (button, switch, chip, toggle, segmented) is the other half of the same complaint, and it is a literal. Fixture: a linear button fails, a spring or cubic-bezier button passes. |
| 5 | No dead hero | **MECHANICAL `canvas-without-fallback` (slop-check)** + **HUMAN** | Mechanical edge: a `<canvas>` that carries the hero's meaning with no fallback text, no `aria-label`, and no alternative element is unreadable and unusable when WebGL is unavailable. Whether the object reacts *meaningfully* is a judgement: audit checklist section 3. |
| 6 | No spectacle without communication | **HUMAN** | Whether an effect supports the message cannot be read from source. Audit checklist section 1 and 6. |
| 7 | No corporate buzzword soup | **EXTEND copy-lint** | `skills/taste-skill/scripts/copy-lint.mjs` already counts filler and contrast frames. Extend the word list with the kit's examples (revolutionize, synergistic, unleash the power of, holistic ecosystem) and keep the count threshold. A phrase list is mechanical; whether the copy is concrete is not, and the list is explicitly a floor. |
| 8 | No emoji-as-icon | **exists** | `emoji-icons` in slop-check, `emoji in visible text` in tier-check. |
| 9 | No fake controls or fake success | **MECHANICAL `dead-control` (slop-check)** + **HUMAN** | Mechanical edge: `href="#"`, `href="javascript:void(0)"`, `<button>` with no `type` inside a form, and an `<a>` with no href used as a button. Whether a control's outcome is real: audit checklist section 3. |
| 10 | No forced minimalism | **HUMAN** | A judgement about the concept, not the markup. Audit checklist section 1 and 2. |
| 11 | No effect quota for its own sake | **HUMAN** | Same class as 6. Audit checklist section 1. |
| 12 | No performance theatre | **MECHANICAL `unmeasured-perf-claim` (copy-lint)** + **HUMAN** | Mechanical edge: a numeric performance claim in visible copy ("60 FPS", "loads in 0.2s", "0 ms") with no measurement file beside it. Whether the number is true is a measurement: audit checklist section 5. |
| 13 | No AI-looking asset soup | **HUMAN** | Plastic faces, inconsistent lighting and mismatched 3D are visual judgements. Audit checklist section 2, plus the existing asset credit rule. |
| 14 | No invented proof | **EXTEND tier-check proof claim** + **HUMAN** | `proof claim (trusted by / star rating / +NN%)` exists and is a red flag. Extend it to named testimonials and customer logos, which are the same claim in another shape. Whether the proof is real: audit checklist section 6. |
| 15 | No inaccessible spectacle | **exists** | `a11y-check`, `qa-harness`, `prefers-reduced-motion` rules in tier-check and slop-check, and the keyboard/focus rules in `taste-skill`. Nothing new is needed; the kit adds the requirement that reduced motion preserves *meaning*, which is a human line in audit checklist section 4. |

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

The three skills go to `skills/tactile-liquid-web-2027/`, `skills/liquid-glass-ui-system/` and
`skills/kinetic-physics-and-shaders/` with the repo's frontmatter, and the audit checklist becomes
`docs/liquid-2027/audit-checklist.md` as a human review document.

## Implementation order

1. This inventory (this commit).
2. The reference copy and the three skills, no behaviour change, gate green.
3. The mechanical rules in one commit each with its fixture: `muddy-glass`, `linear-on-control`,
   `canvas-without-fallback`, `dead-control`, `display-tracking`, `white-on-pastel`, the
   `three-equal-cards` extension, and the copy-lint extensions.
4. The audit checklist as a human document, with the reason each line cannot be mechanised.

## The rule this inventory holds itself to

A check that verifies the record rather than the thing the record is about is not a check (`AGENTS.md`).
Every MECHANICAL line above names a literal or a resolvable pair that the source actually carries. Where
the honest answer was "a person has to look", it says HUMAN and names the document, rather than shipping a
checker that only looks like one.
