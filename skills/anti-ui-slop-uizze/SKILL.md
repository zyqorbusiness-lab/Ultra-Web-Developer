---
name: anti-ui-slop-uizze
description: The Beast anti-slop rule set — a concrete, countable checklist that catches generic AI-default design before it ships (purple gradients, glass on everything, default shadows, template heroes, filler copy, happy-path-only states), grounded in this repo's taste profile, colour-systems rules R4–R10 and the owner's no-AI-slop rule, with before/after fixes. Uizze (uizze.com) is credited for its free public pages; the full Uizze library is paid and optional — never subscribe without the owner's approval.
when_to_use: Before and after every UI pass; when a page feels templated or "AI-made"; at the quality gate; when reviewing another agent's build; when a client says "it looks like a template".
when_not_to_use: As a taste argument. Every check here is a count or an observable test — if you cannot point at the rendered page and count it, it does not go in the report.
license: MIT (text). Uizze content belongs to its owner (objective.company); its free pages are linked and credited, never copied into this repo.
version: 2.0.0
---

# Anti UI slop — the Beast rule set

AI UI slop is the generic look a model produces when nothing tells it
otherwise: defaults nobody chose. None of the tells below is wrong by
itself — a brand can use any of them on purpose. It reads as slop when
they arrive as defaults. The test is always the same: **can someone
explain why this product does it this way?** Deliberate choices stay;
unexplained defaults go.

This skill is the countable version of three repo rules:

- Owner rule 3, no AI slop: minimal text (1–2 short lines per section),
  no generic services/process filler, proof is real work with live
  links, structure locked before code
  ([`docs/owner-rules.md`](../../docs/owner-rules.md)).
- Owner rule 2, senior-level standard: work must look made by a
  developer with 10–12+ years of experience; if it looks like a template
  or a first draft, it is not done.
- [colour-systems](../colour-systems/SKILL.md) R4–R10: no black canvas,
  no purple/violet, no neon, no decorative gradients, hairlines instead
  of drop shadows.

Run it with the Beast quality gate
([`docs/quality-gate.md`](../../docs/quality-gate.md)): score every item
PASS/FAIL with evidence (screenshot, command output, or a named
file/line). Any FAIL = another upgrade iteration. The owner judges from
screenshots before anything is called done.

```
build -> count the tells (section 2) -> test the states (section 3)
  -> fix in order (section 4) -> re-render 1440 / 390 / 360 -> report counts
```

---

## 1. The tells (what to count)

Count, do not vibe. People argue about taste; nobody argues about a
count. Targets are for a page with no deliberate brand exception — a
documented brand choice (section 5) overrides a target, an undocumented
one does not.

| # | Tell | How to count it | Target | Beast rule it breaks |
|---|---|---|---|---|
| S1 | Purple/indigo gradient buttons, gradient text, mesh-gradient hero, radial "orb" glows | `grep -n "gradient" css/` — every hit needs a one-hue light/scrim reason | 0 decorative gradients | colour-systems R5, R7 |
| S2 | Black or near-black canvas (`#000`, `#070709`-style "obsidian", slate `#0F172A`) | `grep -Eio "#(000\|000000\|070709\|0f172a)\b" -r css/` outside allowed highlights | 0; dark canvas reads as a colour (OKLCH L 0.26–0.34, chroma ≥0.04) | colour-systems R4 |
| S3 | Neon accents (lime `#E2FF32`, cyan `#00F0FF`, volt `#CCFF00`, purple `#6366F1`→`#A855F7`) | `grep -Eio "#(6366f1\|a855f7\|7000ff\|e2ff32\|ccff00\|00f0ff)\b" -r css/`; or run `palette.mjs --check` | 0 | colour-systems R5, R6 |
| S4 | Pure-white canvas with grey cards | Canvas token value; `#fff`/`#ffffff` as page background | 0; warm paper canvas instead | colour-systems (warm paper, not white) |
| S5 | Several accent hues competing | Count distinct accent hues used for primary actions across the page | 1 accent, used for primary actions | Taste profile: one saturated colour per screen |
| S6 | Warm and cool greys mixed | Grey families in tokens (warm vs cool) | 1 family | Uizze free checklist; colour-systems token discipline |
| S7 | Glass/frosted blur on every card | Count surfaces with `backdrop-filter`/translucency used as decoration | Only surfaces that float over a real subject (hero cards) — never flat content cards | Taste profile: glass floats over the hero subject |
| S8 | Drop shadows for depth | `grep -n "box-shadow" css/` — elevation shadows vs inset highlights/focus rings | 0 elevation shadows; 1px hairline (ink 7–12% alpha) + inset top highlight | colour-systems R10 |
| S9 | Random corner radii | Distinct `border-radius` values outside the stated scale | 0 outside scale (state it: pills, 16 cards, 8 inputs — or the project's own) | Uizze free checklist; taste profile: large radius everywhere, deliberately |
| S10 | Emoji as icons | Emoji in nav, buttons, headings | 0; one real icon set | Uizze free checklist |
| S11 | Sparkle/star icons and "AI" badges as decoration | Decorative sparkles with no product meaning | 0 | Uizze free checklist |
| S12 | One headline word suddenly in a serif/italic | Mixed-type headline with no stated reason | 0 unless it is the documented display system | Taste profile: one deliberate type system |
| S13 | Duplicate labels for one action ("Get started" / "Start now" / "Begin") | Distinct labels for the same action across the page | 1 label per action | Uizze free checklist |
| S14 | Template hero: centred headline + subhead + two buttons + dashboard screenshot, no real subject | First screen has no photo/product/render/illustration subject | Real subject fills the hero; UI floats over it | Taste profile hero-subject rule; quality gate structure |
| S15 | Filler copy: generic services/process text, toolkit stat cards as "proof" | Lines that could fit any studio; stats about the builder instead of real work | 0; 1–2 short lines per section; proof = real work + live links | Owner rule 3 |
| S16 | Invented proof: fake counts, ratings, testimonials, "trusted by" logos | Every number/logo/review traced to a source | 0 invented; only real, sourced numbers | Owner rules 3, 9; quality gate UI/UX |
| S17 | Happy-path only: no loading/empty/error/retry states | Section 3 tests | All states built and exercised | Uizze free checklist; quality gate animation |
| S18 | Linear/default easing, bounce on card frames, everything fading up identically | Motion audit: easing values + triggers named per animation | Custom easing/springs; every animation has a job + named trigger | Owner rules 5, 12; quality gate animation |
| S19 | Hidden-until-JS content (blank page if JS fails) | Disable JS / check no-JS state | All content visible | Quality gate animation |
| S20 | Phone as an afterthought: overflow, tiny tap targets, hover-only actions | 390/360 renders; touch targets measured | 0 overflow; 44px+ targets; tap equivalent for every hover | Quality gate UI/UX |

Quick automated pass (from [colour-systems](../colour-systems/SKILL.md)
section 12 — run these first, they catch S1–S4, S8 in seconds):

```bash
grep -Eio "#(000|000000|0f172a|6366f1|a855f7|7000ff|e2ff32|ccff00|00f0ff|fff|ffffff)\b" -r css/
grep -n "gradient" css/        # allowed: one-hue scrims/lighting only
grep -n "box-shadow" css/      # allowed: inset highlights, focus rings
node skills/colour-systems/scripts/palette.mjs --check "<canvas>,<ink>,<accent>"
node skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs <site-folder>
```

## 2. Before / after (the fix, concretely)

Each pair is the same content. The "before" is what an unguided model
ships; the "after" is the Beast fix. Technique only — no reference
site's assets or copy.

**Hero.**
- Before: slate `#0F172A` background, purple→indigo mesh gradient,
  centred white headline with one italic serif word, sparkle icon,
  "Get started" + "Learn more" buttons, floating dashboard screenshot.
  Tells: S1, S2, S3, S11, S12, S14.
- After: warm paper canvas; the product itself fills the hero (photo,
  3D render, or line illustration fallback); viewport-wide heavy
  condensed word behind the product; one saturated colour set by the
  product floods background/headline/buttons on variant switch
  (colourway morph); one pill CTA; floating glass stat cards over the
  subject, each with one real fact. Carriers:
  [giant-type-hero](../../components/giant-type-hero/),
  [colourway-morph](../../components/colourway-morph/),
  [floating-glass-cards](../../components/floating-glass-cards/).

**Buttons.**
- Before: indigo gradient pill with glow shadow on the primary,
  grey outline secondary, labels "Get started" here and "Start now"
  there. Tells: S1, S8, S13.
- After: flat accent fill (the one accent, S5), pill shape everywhere,
  visible press/focus/disabled states, one label per action site-wide,
  secondary = transparent with inset 1px ink ring (no drop shadow).
  Carrier: [magnetic-button](../../components/magnetic-button/) for the
  primary micro-interaction.

**Cards.**
- Before: every card frosted glass with `box-shadow: 0 8px 32px
  rgba(0,0,0,.2)`, radii 12/18/24 mixed, three accent colours across
  icons. Tells: S5, S7, S8, S9.
- After: content cards separated by 1px hairlines + inset top
  highlight on a solid surface; glass reserved for cards floating over
  the hero subject (blur, hairline border, soft shadow, top highlight,
  solid fallback); one radius scale stated in tokens; one idea per
  card; asymmetric bento with one accent-filled card for features.
  Carriers: [bento-feature-grid](../../components/bento-feature-grid/),
  [stat-chips-row](../../components/stat-chips-row/),
  [info-cards](../../components/info-cards/).

**Proof section.**
- Before: "Trusted by 500+ happy clients", five-star row, three
  invented testimonial cards, toolkit stat cards ("46 skills!").
  Tells: S15, S16.
- After: real projects with live links, concepts labelled as concepts,
  stat chips only with real sourced numbers (big number + small label),
  one short line per section. If there is no real proof yet, the
  section shows the work itself — never invented numbers.

**Motion.**
- Before: every section `opacity 0 → 1, translateY(20px)`, linear
  0.3s, identical stagger; card frames bounce on hover. Tells: S18.
- After: spring physics per element (entrance, hover, press, scroll),
  custom easing (`cubic-bezier(.16,1,.3,1)` family), move the image
  inside the frame not the frame, signature motions where the
  reference calls for them (travelling product, colourway morph,
  count-ups, marquee), everything stills under
  `prefers-reduced-motion` with no information lost. Carriers:
  [travelling-product](../../components/travelling-product/),
  [marquee](../../components/marquee/),
  [orbit-fan](../../components/orbit-fan/).

## 3. Test the states (screenshots hide this half)

A page can pass every colour count and still be slop in behaviour.
Exercise each one on the rendered page and record pass/fail/unverified:

1. **Primary task** — start from the page's one job (call, book, order,
   quote) and complete it without opening unrelated panels. Can the
   next action be found in under 5 seconds?
2. **Labels without colour** — read each row/card ignoring colour.
   Can you still tell late vs assigned, primary vs secondary? Colour
   alone must never carry the state.
3. **Empty** — remove the data. Does the empty state offer the right
   recovery action (create/import/learn) with an explanation, or a
   blank box?
4. **Error + retry** — break the network, submit bad input. Is there a
   real error message, and does retry preserve the user's input?
5. **Loading** — does the loading state match the final layout (no
   jump), or is it a spinner over a blank page?
6. **Phone + keyboard** — 390/360 renders, Tab through every control,
   activate without a pointer, visible focus, increased text size.
   A screenshot cannot prove keyboard behaviour.
7. **Consistency** — compare typography, spacing, radii, feedback and
   primary actions against another route/screen of the same product.
   Record intentional differences; do not flatten everything into one
   component.
8. **No-JS** — content fully visible with JS off (S19).

## 4. Fix order (so you do not redo work)

1. Write down the four locks from what the product already has: one
   accent, one grey family, one radius scale, one icon set. (For Zyqor
   work these come from [colour-systems](../colour-systems/SKILL.md)
   tokens and the [taste profile](../../docs/taste-profile/TASTE-PROFILE.md).)
2. Replace every value on the page that breaks the locks (S1–S6, S9).
3. Delete decoration that does no work: glows, sparkles, glass on flat
   cards, elevation shadows (S7, S8, S11).
4. Fix the hero subject and hierarchy (S14): real subject, title →
   key fact → one CTA.
5. Cut filler copy to 1–2 lines per section; replace invented proof
   with real work or remove the section (S15, S16).
6. Add the missing states (S17) and run section 3.
7. Fix motion last (S18): named trigger + easing per animation,
   reduced-motion stills everything.
8. Re-render at 1440 / 390 / 360 + reduced motion, re-count, paste the
   counts in the report. Never ask an agent to "make it look better" —
   give it the failed counts and ask it to fix those specific things.

## 5. When it is NOT slop (documented exceptions)

- A gradient that *is* the brand (client's own logo/palette) — keep it
  to the logo/brand surface and build the three colours around it
  (colour-systems R13: a style the client chose wins).
- Glass on one floating panel over a real subject — that is the taste
  profile's floating-card pattern, not decoration.
- Emoji inside user-generated content of a playful product — content,
  not iconography.
- A serif italic accent word that is part of a stated display system
  used consistently — a system, not a one-off.

Every exception gets one line in the build report: what, where, and
whose deliberate choice it is. Undocumented exceptions fail the gate.

## 6. Keep it from coming back

- Keep the locks (accent, grey family, radius scale, icon set, type
  system) in the repo — tokens/`DESIGN.md`/agent instructions — so
  every session starts from them, not from model defaults.
- Give the agent real references when a layout decision is open
  ([thinkui-references](../thinkui-references/) free ladder;
  [award-winning-reference-research](../award-winning-reference-research/)).
  A model with no example falls back on its most common pattern.
- Require a rendered check (1440/390/360 screenshots viewed, not just
  taken) before any agent calls UI work finished — the quality gate's
  evidence rule.
- Report template for every UI pass:

```
Anti-slop pass — {page} — {date}
Counts: accents {n} · decorative gradients {n} · banned hexes {n} ·
  elevation shadows {n} · radii outside scale {n} · emoji icons {n} ·
  duplicate action labels {n} · invented proof {n}
States: primary task {pass/fail} · empty {..} · error+retry {..} ·
  loading {..} · phone 390/360 {..} · keyboard {..} · no-JS {..}
Exceptions (deliberate, documented): {list or "none"}
Not verified: {anything not actually exercised}
```

## 7. Uizze (credited pointer — optional, paid)

Uizze (uizze.com, by objective.company) is a hosted library of real UI
screens for coding agents. Its **free public pages** (checked
2026-12-05, HTTP 200) are worth reading before a UI pass and are the
source of tells S6, S9, S10, S13, S17 and the state tests in section 3:

- https://uizze.com/ai-ui-slop — signs of generic AI UI, the quick
  count, fix order, and when it is not slop.
- https://uizze.com/coding-agent-ui-checklist — task-based review:
  hierarchy, labels, recovery, small screen + keyboard, consistency,
  honest handoff.
- https://uizze.com/docs — product documentation.

Everything beyond the free pages (search, MCP access, the full screen
library) needs an account or paid plan. **Do not subscribe, create an
account, or start any trial without the owner's explicit approval** —
this skill's rule set is self-contained and needs none of it. Take
structure and technique from any reference, never its content or
assets. Uizze content is not vendored here and must not be copied into
this repo.

## Sources

- Uizze free pages (read 2026-12-05): uizze.com/ai-ui-slop (published
  2026-11-01) and uizze.com/coding-agent-ui-checklist (updated
  2026-09-08) — tell list, quick count, fix order, state tests,
  "deliberate brand choices stay" test. Linked and credited, not copied.
- This repo: [`docs/owner-rules.md`](../../docs/owner-rules.md)
  (rules 2, 3, 5, 9, 12), [`docs/quality-gate.md`](../../docs/quality-gate.md),
  [`docs/taste-profile/TASTE-PROFILE.md`](../../docs/taste-profile/TASTE-PROFILE.md),
  [colour-systems](../colour-systems/SKILL.md) R4–R13 + section 12
  grep checks, [premium-tiers-normal-advanced-premium](../premium-tiers-normal-advanced-premium/)
  `tier-check.mjs` red flags.
