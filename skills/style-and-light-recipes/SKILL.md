---
name: style-and-light-recipes
description: Two small recipes from Ayaz (@ayzz.thedesigner) - turning one picture into five different styles (bold, minimal, brutalist, cinematic, editorial) by changing contrast, scale, colour count, type pairing and text position, and building gradients that imitate a real light source (base colour, lighter colour, white, ordered dark to light, heavy blur). Each recipe has exact steps, a numbers table to fill in for web (CSS), and a check.
when_to_use: choosing the visual style for a hero or poster, one product image must work in several moods, a gradient looks flat or cheap, a client asks "make it bolder / calmer / more editorial", building a hero background in CSS or Figma
license: MIT (text). Sources credited in CREDITS.md.
version: 1.0.0
---

# Style and light recipes

Ayaz's point (DgM2WzsS0mk): each style evokes a different emotion, so choose the emotion first, then change
the layout, not the photo. The photo in his example is a single golden sculpture shot; every version reuses it.

## Five styles from one picture

| Style | What changes (as shown and spoken) | Web translation (ours, tune it) |
|---|---|---|
| Bold | Contrasting colours, exaggerated scale. | Headline at 12 to 20 vw, two colours that clash on purpose, cropped subject touching the edge. |
| Minimal | Text much smaller, much more breathing space around every element. | Headline 28 to 40 px, 30 percent or more empty space, one neutral background. |
| Brutalist | Picture turned black and white, headings in one bold colour, some random shapes. | `filter: grayscale(1)` on the image, one saturated heading colour, 2 or 3 hard-edged shapes, no radius, mono or grotesk type. |
| Cinematic | Photo made dark, everything else in one bright colour. | Dark grade, one accent colour for all text and lines, large type with wide tracking. |
| Editorial | A serif combined with a display font, text moved behind the subject. | Serif plus display pair, subject cut out and layered over the headline (z-index), cream or paper background. |

Rules that follow:
1. Pick the emotion in one word before touching type or colour.
2. Change at most five things (contrast, scale, colour count, pairing, text position). If you change more it stops reading as a style.
3. Name the style in the brief. "Nice and modern" is not a style (see also [colour-systems](../colour-systems/), which keeps the palette rules for premium builds).
4. A subject that is cut out cleanly is what makes the editorial and brutalist versions work. Budget time for the cutout.

## Gradients that look lit

Ayaz (DgSeRKaCfOQ): a flat two-stop gradient looks cheap because real light does not spread that way. A good one
imitates light falling from a source.

Figma steps as taught:
1. Make a shape in the colour you want the gradient to end in (his example: red).
2. Make a second shape in a lighter version of that colour (bright orange).
3. Make a third shape in white.
4. Arrange them from dark to light in the direction the light travels.
5. Add a lot of blur to all of them. The overlap fades smoothly.

CSS version (ours): stack three `radial-gradient` layers, or three blurred absolutely positioned divs with `filter: blur(80px to 160px)`, dark shape first, white shape closest to the "source" corner. Keep the grain subtle if you add it.

Check: can you point to where the light comes from? If not, move the white shape until you can. Run a contrast check on any text over it (WCAG 4.5:1 for body).

## Not allowed

No purple, per Zyqor's own colour rules in [colour-systems](../colour-systems/); the recipes work in any other hue.
