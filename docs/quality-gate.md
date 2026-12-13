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
- [ ] Nothing decorative without a job ("clean website = good website").
- [ ] The close is designed: the final CTA and footer get a deliberate
      treatment (a theme flip or a bold brand sign-off), not a shrunken
      repeat of the nav.

### 2. Colour theory
- [ ] One saturated colour per screen, set by the product/subject;
      everything else neutral.
- [ ] Palette passes WCAG contrast checks (`palette.mjs` verdict pasted).
- [ ] No banned defaults: no purple gradients, no neon-on-black, no pure
      black/white canvas, no banned hexes (tier-check red flags = 0).
- [ ] Text is ink, not accent: headings, body copy and links in the ink
      colour (near-black on light, the light tint of the canvas on dark),
      no coloured or gradient text (`slop-check` gradient-text = 0).
- [ ] Colourway/variant switches flood background, headline and buttons
      together (colourway morph) where variants exist.
- [ ] Photo/render colour and UI colour agree (UI takes its accent from
      the subject, not from a default theme).

### 3. UI/UX design
- [ ] Hierarchy is instant: title → key fact → one primary CTA per screen.
- [ ] Pill buttons everywhere; one primary action per screen; visible
      press/focus/disabled states.
- [ ] Cards carry one idea each; floating glass cards have hairline
      borders, soft shadows, top highlight, and a solid fallback.
- [ ] Stat chips/social proof use only real, sourced numbers — never
      invented counts, ratings or testimonials.
- [ ] Keyboard, touch and `prefers-reduced-motion` all work; 44px+ touch
      targets; no horizontal overflow at 390/360.
- [ ] Type scale is deliberate: giant display type where the reference
      calls for it, tight leading, no orphaned tiny text.

### 4. Animation
- [ ] Every animation has a job (entrance, guidance, feedback, delight)
      and a named trigger (load / scroll / hover / tap).
- [ ] Motion budget is declared before building: motion lives in ONE loud
      layer (the scroll system OR the content/demo itself); every other
      layer stays calm.
- [ ] Signature motions present where the reference calls for them:
      travelling product, colourway morph, giant-type entrance, floating
      cards stagger-in, count-ups, marquee, carousel moves.
- [ ] Motion is smooth and eased (no linear defaults, no bounce on card
      frames; move the image inside, not the frame).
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
