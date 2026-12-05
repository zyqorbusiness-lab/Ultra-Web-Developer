---
name: figma-prototype-animation
description: Prototype a product-swap hero animation in Figma before coding it - frames, scaled images, rotation and fade moves, smart-animate links - from Ayaz's Nike-style web redesign tutorial (day 22 of 30 UI tutorials). Includes the frame-by-frame recipe, what to hand to the developer, and how to rebuild the same motion in CSS or GSAP.
when_to_use: a hero where products swap with scale, rotation and background colour change, motion needs approval before code, a client wants "like that animated shoe site", handing animation to a developer
license: MIT (text). Sources credited in CREDITS.md.
version: 1.0.0
---

# Figma prototype animation (product swap hero)

Source: Ayaz, reel DDRzK7VAc5U ("Nike web redesign animation tutorial", part 1; the earlier reel DDHfjS_AB8l shows the finished concept, caption says it is an unofficial concept for fun). Spoken steps were transcribed on 5 Dec 2026.

## The recipe

1. Frame: make one frame. Add an ellipse with a gradient (see [style-and-light-recipes](../style-and-light-recipes/) for lit gradients).
2. Content: add headline and buttons. Import product images and place them inside the frame.
3. Hide all but the first: resize every image to zero except the first one.
4. Second state: duplicate the frame. Scale the first image down and the second one up. Change the background colour.
5. Repeat for every product: duplicate, scale the current one down, scale the next one up, change the colour.
6. Exit state: duplicate the first frame again, rotate the product and move it outside the frame.
7. Fade state: duplicate again, nudge everything a little, set their opacity to 0 percent.
8. Logo: place a logo, lower its opacity; in the next duplicate raise it to 100 percent.
9. Last frame: one more duplicate, make the logo smaller from the left while holding Ctrl or Cmd (scale from the opposite side).
10. Prototype: connect every frame to the next, from the first to the last, with smart animate and one shared easing and duration. Play it.

Numbers he did not state (duration, easing): choose them yourself, keep one value for the whole chain, and write them down for the developer. Our starting point is 600 to 900 ms with an ease-out curve per step.

## Why it works

Each state differs from the last by a few properties (scale, rotation, opacity, background), so Figma interpolates the rest. Same idea in code: one timeline, a few animated properties per product, one shared easing.

## Hand-off to code

- Export a list: for each state, the scale, rotation, x/y, opacity and background colour.
- Build with GSAP timeline or CSS transitions on transform and opacity only (see [motion-and-scroll-storytelling](../motion-and-scroll-storytelling/)).
- Add `prefers-reduced-motion`: show the product static, swap with a fade.
- Test on a real phone. Product images need a cutout with clean edges.

## Check

- [ ] Prototype plays start to end with no jump.
- [ ] Only transform, opacity and colour change.
- [ ] State table delivered with the file.
- [ ] Concept labels: if it uses a real brand, label it an unofficial concept.
