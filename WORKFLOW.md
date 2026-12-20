# The build workflow

The loop that ties the two halves of this repo together. Design calls come
from the skills; implementation calls get checked against Modern Web Guidance
before code is written; completion is gated on executed evidence.

The evidence rules below follow the six invariants of
[Gravitas](https://github.com/udaysharmadev/Gravitas) (MIT, udaysharmadev),
adapted in [skills/gravitas-thinking](skills/gravitas-thinking/):
ground before mutating, stay in declared scope, completion needs fresh
executed evidence, never exact-retry a failure, satisfy the stated contract,
and say what you cannot verify. Read the upstream skill for the full method;
this file applies it to website builds.

---

The phases follow the canonical order of [START-HERE.md](START-HERE.md):
strategy > references > structure > colour > typography > layout/UI > motion >
build > quality gate > delivery. QA and security stay before delivery.

## Phase 1 - Strategy: brief, idea, tier, words

**Skills:** `client-site-delivery-workflow` (intake), `unique-idea-and-concept`,
`premium-tiers-normal-advanced-premium`,
`taste-skill` (copy rules and `copy-lint.mjs`).
**Do:** write the brief first (audience, the one big thing the page must do,
tier - normal / advanced / premium - and what is explicitly out of scope).
Then the one big idea ("[product] as [thing or place]"), its metaphor, story
arc and chapters. Lock the tier and its budgets. Then write the real copy:
words are strategy, and structure and motion are choreography for words that
must already exist.

```bash
node skills/unique-idea-and-concept/scripts/storyboard.mjs <idea>
node skills/taste-skill/scripts/copy-lint.mjs <page.html>
```

**Gate:** the idea survives the skill's constraint cards; it is not a generic
"modern landing page". Copy passes copy-lint: no filler, no AI wording, no
fake proof.

## Phase 2 - References

**Skills:** `reference-research` section 7 (award-winning references), `award-site-teardown-method`.
**Do:** collect the reference pool - verified award winners (Awwwards first,
then FWA / CSSDA / Webby Awards, check dates recorded) plus Pinterest visual
references - then tear down 3-5 of them, each card saying what to take
(structure, rhythm, choreography) and what never to take (logo, copy, photos).

```bash
node skills/reference-research/scripts/award-refs.mjs collect --out work/references
node skills/reference-research/scripts/award-refs.mjs verify <awwwards-site-url>
```

**Gate:** 3-5 teardown cards with verified sources and check dates.

## Phase 3 - Structure: section order, spec, unstyled wireframe

**Skills:** `premium-website-playbook` Step 6 (landing page structure, merged A592), `build-spec-and-storyboard`.
**Do:** fix the section order (hero, proof, problem, solution, features, FAQ,
CTA - the order that builds trust), then write the build spec and start the
storyboard before any code. This pass is **structure only**: section order,
DOM order, what is fixed or pinned, layering, and a structure-only, unstyled
wireframe or grey mockup. Do not write colour, type or spacing token tables
yet - they complete after Phases 4-6, and the full tokenized spec is what
passes spec-lint before the build:

```bash
node skills/build-spec-and-storyboard/scripts/spec-lint.mjs <spec.md>
```

**Gate:** section order agreed; the structure-only unstyled wireframe is
approved. No tokens exist yet; nothing is styled before colour is chosen.

## Phase 4 - Colour

**Skills:** `colour-systems`.
**Do:** pick the palette as tokens before pixels. Generate and check:

```bash
node skills/colour-systems/scripts/palette.mjs        # OKLCH + WCAG checks
npm run guidance -- search "oklch color palette"
```

**Gate:** palette passes WCAG at the sizes the type scale will assign; colour
tokens now fill the spec.

## Phase 5 - Typography

**Skills:** `typography-premium`.
**Do:** one display + one body (+ optional mono), 2-3 weights, licences read
and recorded, fluid scale written as tokens.

```bash
npm run guidance -- search "fluid typography clamp"
```

**Gate:** licences recorded; type tokens into the spec.

## Phase 6 - Layout and UI

**Skills:** `layout-grid-spacing`.
**Do:** named structure per section, one spacing scale, one focal point per
section, phone recomposition sketched. With colour, type and layout tokens
in, the spec is now fully tokenized - run spec-lint on the complete spec
before any build code.

**Guidance check:** query the platform guides for the layout primitives you
plan to use *before* hand-rolling them:

```bash
npm run guidance -- search "container queries layout"
```

**Gate:** layout is one of the 14 named structures or a documented deviation;
the full spec passes spec-lint.

## Phase 7 - Motion

**Skills:** `motion-and-scroll-storytelling`, `scroll-video-hero`,
`threejs-3d-premium`, `model-optimisation-phone` - whichever the idea needs.
**Do:** three easing tokens; every animation answers the motion questions
(why, what changed, readable without it); prototype the key moves before
code; design the reduced-motion pass per scene. Scroll video gets an
keyframe-every-4-frames encode, poster frame and reduced-motion still; 3D gets a real
credited model and a poster fallback.

When briefing a motion to a generator or a teammate, show a reference or a
recording of it, not adjectives, and give exact numbers (duration, distance,
easing) where you can.

**Gate:** motion plan approved against the idea's chapters; key moves
prototyped.

## Phase 8 - Build, guidance-checked (scope the work first)

Bug fix inside a build? Reproduce it first (failing test, command or screenshot kept), note the passing baseline, and ship a regression test with the fix; the full protocol is in skills/gravitas-thinking/SKILL.md.

**Gravitas invariants 1-2.** Declare what will be written: pages, components
from `components/`, new code. Read every file you will touch first. Planning
effort follows risk: a one-section page is `direct`, a multi-page premium
site is `deep`. Writes stay inside the declared scope; if the scope is wrong,
amend it openly, don't route around it.

**Skills:** `micro-interactions-and-cursor`, `liquid-glass-ui`,
`interactive-product-configurator` - whichever the design needs.
**Components:** start from `components/` where one fits instead of writing
from scratch; each has keyboard/touch/reduced-motion handling built in.

**Guidance check at every UI primitive.** Before writing a dialog, popover,
form, menu, carousel, animation or view transition, search and retrieve the
guide and follow its pattern and fallbacks:

```bash
npm run guidance -- search "light dismiss dialog"        # 2-5 word, single-pattern queries
npm run guidance -- retrieve "dialog,animate-to-from-top-layer"
npm run guidance -- search "scroll driven animation"
npm run guidance -- search "form validation styling"
```

Topic map for which guides exist: [docs/INTEGRATION.md](docs/INTEGRATION.md).
Queries describe the platform feature, never your app or framework names.

**Assets and credits** (`imagery-assets-licensing`,
`model-optimisation-phone`): real assets
only, free sources, a `<file>.credit.json` next to every asset, unclear
licence means skip. Optimise 3D for phones.

```bash
node skills/imagery-assets-licensing/scripts/licence-probe.mjs <url>
```

**Gravitas invariant 4.** When a build step fails, change the diagnosis,
context or strategy before retrying - never re-run the identical failing
approach.

**Gate:** every asset has a passing credit file; every state (hover, focus,
active, loading, empty, error, success, disabled) is designed.

## Phase 9 - Quality gate (measured, not vibes)

A test green before your change and red after it is a hard block, even when the targeted check passes; compare against the baseline, not against hope.

Run `npm run ship-gate -- <site-dir> --tier <t>` first: it runs the read-receipt check,
SEO, copy-lint, tier, security, accessibility and QA in one go and ends `GATE: PASS`,
`GATE: FAIL n` or `GATE: INCOMPLETE n` (a check that did not run is never a pass).
The individual scripts below are for fixing what it reports; each prints pass/fail:

```bash
node skills/responsive-phone-pc-parity/scripts/parity-check.mjs <url>   # 10 sizes
node skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs <url>  # tier budgets
node skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs <url>
node skills/seo-and-meta/scripts/seo-check.mjs <url>
node skills/web-security/check.mjs <site-dir>                           # secrets, headers, forms
node skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs <url>
npm run guidance -- legacy-scan <site-dir>                              # legacy patterns
```

Plus the QA harness for rendered evidence at 1440 / 390 / 360 with zero
console errors: `skills/qa-harness/`. Visual check at exact widths with the
entrance animations settled; screenshot artifacts are not bugs - re-measure
after settling before reporting overflow.

**Gate:** every applicable check passes *after the last edit*. A green run
from before the final change does not count (invariant 3). Accessibility and
SEO come before QA because they change markup, and QA must test the final
markup. Security and QA both stay before delivery.

## Phase 10 - Delivery

**Skill:** `client-site-delivery-workflow` (staging, evidence, handover).
Deploy static (Vercel or equivalent), verify the live URL serves the commit
you built, run the Phase 9 battery against the live URL, record what was not
tested (real devices, screen readers, Lighthouse) and say so in the handover
(invariant 6).

---

## The contract for "done"

A build is done when: the spec's scope is what got built; every QA gate ran
after the final edit and passed; every asset has a passing credit file; the
legacy-scan findings are triaged (fixed, or kept with the guide's `keepWhen`
reason); and the report states plainly what was not verified. Anything less is
"in progress", whatever the page looks like.
