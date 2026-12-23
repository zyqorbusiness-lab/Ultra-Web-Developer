# Quality gate

The strictest rule for any website build: the biggest focus is structure, colour theory, UI/UX design and animation. Keep upgrading until the site looks fully premium and cannot be upgraded further. No time limit; never rush a build to "done".

This page turns that rule into a checkable gate. A build is not done when
it works; it is done when every item below passes against the chosen
references, and the owner has judged it from screenshots.

## How to run the gate

1. Pick the reference set first (3 to 5 references per project):
   from [taste-profile/TASTE-PROFILE.md](taste-profile/TASTE-PROFILE.md) and the Site of the Day set.
2. Build, then screenshot at 1440 / 390 / 360 + reduced motion
   (`node skills/qa-harness/qa.mjs <folder>` where the network allows;
   file:// screenshots otherwise — state which).
3. Score every checklist item below PASS/FAIL with evidence (screenshot,
   command output, or a named file/line). Any FAIL means another upgrade
   iteration. Iterate until no item fails.
4. Show the owner the screenshots. The owner's judgement is the final
   gate; "done" is only said after he accepts.
5. Record the checklist results in the build report, including what still
   falls short of the references (e.g. no real photography) — honesty
   over polish claims. For each reference, classify its salient elements:
   taken, adapted with the reason named (an owner answer, an accessibility
   need, a product truth), or dropped with the reason named. A difference
   with no cited reason is a defect to fix, not a choice.

Credit: the element classification in step 5 follows the public Impeccable
project (https://github.com/pbakaus/impeccable, Apache-2.0, read 10 Dec 2026):
the topic of classifying every salient element against the reference and
treating an uncited deviation as a defect. Our classes (taken / adapted /
dropped) and wording are our own; we review against taste references, not
approved comps, so their match/contradicted vocabulary does not apply as-is.

## The checklist

### 1. Structure
- [ ] One idea per screen; the page reads top-to-bottom without hunting.
- [ ] Hero has a real subject (photo, 3D render, or illustration fallback),
      not flat shapes or abstract filler.
- [ ] Section rhythm alternates (hero → proof → features → steps → CTA),
      with at least one contrast band.
- [ ] Pre-build map exists before code
      ([PRE-BUILD-MAP.md](../skills/build-spec-and-storyboard/PRE-BUILD-MAP.md)):
      where every button, card, visual and animation sits, and when.
- [ ] Section structure follows the story, not a template: an editorial,
      brutalist, Swiss, minimal, cinematic or experimental structure is as
      valid as a bento or a five-section landing page. The owner's taste
      defaults in `docs/owner-rules.md` section 4 are a starting point, not a
      requirement.
- [ ] Nothing decorative without a job ("clean website = good website").
- [ ] The close is designed: the final CTA and footer get a deliberate
      treatment (a theme flip or a bold brand sign-off), not a shrunken
      repeat of the nav.

### 2. Colour theory
- [ ] Colour is decided by the art direction: the hard part is that every
      ink and background pair passes WCAG contrast and the text stays ink, not
      accent. Which colours, and how many, is section 6 (house taste). The ship
      gate asks what WCAG asks of the text's own size - 4.5:1 normally, 3:1 for
      large text (24px and up, or 18.66px and up when bold) - and fails a pair
      under it unless SPEC.md records `contrast accepted: <selector> - <reason>`;
      a pair under 3:1 fails on its own and no acceptance can waive it. The size
      is read from the page's own stylesheet, the `font` shorthand, `clamp()` and
      viewport units included - a viewport size is read at the viewports the page
      declares and the smallest one decides - so a display heading written the way
      these pages write it is judged as large text rather than as body copy. A size
      set inside a media query is read as the declaration it is; the phone profile
      in `a11y-check` is what closes that gap, not the floor. A `vmin` or `vmax`
      size is unreadable to the floor and is judged as body text, so a large vmin
      wordmark is closable with an acceptance line rather than a rewrite: `26vw`
      passes on its own, `26vmin` needs the acceptance.
- [ ] Palette passes WCAG contrast checks (`palette.mjs` verdict pasted).
- [ ] No banned defaults: no purple gradients, no neon-on-black, no pure
      black/white canvas, no banned hexes (tier-check red flags = 0).
- [ ] Text is ink, not accent: headings, body copy and links in the ink
      colour (near-black on light, the light tint of the canvas on dark),
      no coloured or gradient text (`slop-check` gradient-text = 0; the ship gate fails every gradient-text
      finding on a showcase unless SPEC.md records `gradient-text accepted: <selector> - <reason>`, the same
      escape the label floor uses).
- [ ] Colourway/variant switches flood background, headline and buttons
      together (colourway morph) where variants exist.
- [ ] Photo/render colour and UI colour agree (UI takes its accent from
      the subject, not from a default theme).

### 3. UI/UX design
- [ ] Hierarchy is instant: title → key fact → one primary CTA per screen.
- [ ] One primary action per screen, and visible press/focus/disabled states
      on every control. Button shape is a design decision, not a house rule
      (section 6).
- [ ] Cards carry one idea each. Where a card is glass it needs hairline
      borders, soft shadows, a top highlight and a solid fallback; whether it
      is glass at all is section 6.
- [ ] Stat chips/social proof use only real, sourced numbers — never
      invented counts, ratings or testimonials.
- [ ] Keyboard, touch and `prefers-reduced-motion` all work; 44px+ touch
      targets; no horizontal overflow at 390/360.
- [ ] Type scale is deliberate: giant display type where the reference
      calls for it, tight leading, no orphaned tiny text.

### 4. Animation
- [ ] Every animation has a job (entrance, guidance, feedback, delight)
      and a named trigger (load / scroll / hover / tap).
- [ ] **Motion policy (the one authority; `docs/owner-rules.md` section 12
      points here).** Every interactive element gets feedback: hover, press,
      focus, tap. Not every element needs continuous animation. Motion has a
      job - hierarchy, interaction, state or storytelling - and a named
      trigger. One dominant motion system per scene is the default, and more
      coordinated layers are allowed when the composition needs them; avoid
      unnecessary simultaneous movement. Reduced motion stills everything
      without losing content or function. Motion budget is declared before
      building.
- [ ] Signature motions present where the reference calls for them:
      travelling product, colourway morph, giant-type entrance, floating
      cards stagger-in, count-ups, marquee, carousel moves.
- [ ] Motion is smooth and eased (no linear defaults, no bounce on card
      frames; move the image inside, not the frame). The ship gate fails a
      `linear-easing` or `bounce-easing` finding unless SPEC.md records
      `linear-easing accepted: <key> - <reason>` (the same form for
      `bounce-easing`, where the key is the selector or the curve itself, in one
      canonical spelling, so `cubic-bezier(.68,-.55,.27,1.55)` and
      `cubic-bezier(0.68, -0.55, 0.27, 1.55)` are the same key; a spring declared
      in `:root` and used as `var(--spring)` is reported by its curve literal, so
      the acceptance names the curve, not the property). The linear exemption
      reads the declaration, not the class name: linear on an animation that runs
      forever is exempt, because linear is the right curve for continuous motion,
      and linear on a one-shot transition or a finite animation is a finding
      whatever the selector is called. A continuous linear pulse or glow is exempt
      with the marquee and the spinner: the rule cannot tell "continuous, so linear
      is right" from "continuous, so linear is cheap", and that is the trade taken
      here rather than left to be discovered. The count and the timing are read at
      their last declaration, so `animation-iteration-count:infinite` before a
      shorthand that does not say `infinite` is a finite animation. The purple-gradient ban
      is gated the same way - `purple-blue-gradient accepted: <selector> - <reason>`
      - and its finding names the block that declares the gradient, so a
      deliberate violet-to-blue gradient is accepted by selector. A gradient
      declared inside `@keyframes` names the stop it sits in (`from` or `to`)
      rather than the animated element, so its acceptance names the stop. For the
      named-animation finding the key is the selector, not the animation name:
      `bounce-easing accepted: .tag` closes a wobble, `bounce-easing accepted:
      wobble` does not.
- [ ] Reduced motion: everything stills, content fully visible, no
      information lost.
- [ ] No-JS / failed-JS state still shows all content (no
      hidden-until-JS traps).
- [ ] Animation claims in reports are labelled measured vs inferred;
      inferred motion from static references is never presented as
      measured.

## Evidence rule

Fresh evidence after the last edit, pasted in the report: `npm run
validate`, `npm test`, tier-check per touched component/page, palette
verdict, QA screenshots viewed (not just taken). Self-review alone never
counts as passing the gate (see
[skills/gravitas-thinking/SKILL.md](../skills/gravitas-thinking/SKILL.md)).

## 6. House taste (recommendations, not requirements)

These are the owner's defaults, and a build that departs from one of them is not failing the gate. Depart
deliberately, and say why in the build report. The hard constraints in sections 1 to 5 still apply, and
accessibility and usability are never traded for a taste call.

- **Colour:** one saturated colour per screen is the default. Several saturated colours are right when the
  concept calls for them: a colour-world system, a poster palette, a chapter change. What stays hard: WCAG
  contrast on every ink and background pair, and text in ink rather than accent.
- **Button shape:** pill, rounded, sharp, asymmetric or a custom form, whichever the identity calls for. What
  stays hard: one primary action per screen, visible press/focus/disabled states, 44px touch targets.
- **Glass:** optional. Where glass is used it needs a tint, a specular rim and a solid fallback. A page with no
  glass at all is not a defect, and slop-check's glass-overuse warning is the other end of the same rule.
- **Section structure:** the story decides it. An editorial, brutalist, Swiss, minimal, cinematic or
  experimental structure is as valid as a bento or a five-section landing page.
- **Animation style:** the motion policy in section 4 sets the budget; the style belongs to the art direction.

The same defaults are recorded as taste in `docs/owner-rules.md` section 4 and `docs/taste-profile/TASTE-PROFILE.md`,
and both of those files say they are defaults rather than requirements.
