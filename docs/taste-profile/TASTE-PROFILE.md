# Zyqor taste profile

The owner's own taste, written as defaults. These describe what he likes, not what every page must do: the policy
and the hard constraints live in [quality-gate.md](../quality-gate.md), and a build that departs from a line here with
a reason is not breaking a rule. One line: **clean, product-focused, animated hero or product, clear hierarchy, minimal clutter, not heavy award WebGL worlds.** The 14 reference photos kept are in [reference-photos/](reference-photos/README.md) (private study only, never reused in builds).

| Dimension | Rule |
|---|---|
| Layout | One big rounded card or a full-bleed product stage; one idea per screen; numbered dots or a rail for chapters. |
| Colour | One saturated colour per screen as the default, set by the product (several when the concept is a colour-world system); the colour floods background, headline and buttons when the variant changes (`components/colourway-morph`). |
| Type | Very heavy headlines; a viewport-wide word behind the product is one option, not the default (`components/giant-type-hero`). |
| Buttons | Pill buttons as the default shape; one primary action per screen; visible press and focus states. |
| Motion | The product stays on screen while the layout rearranges (`components/travelling-product`); no decoration without a job. |
| Product | The product is the hero; callouts or exploded views explain parts (`components/exploded-callouts`). |
| Hero subject | A real subject fills the hero (photo, 3D render, or a line illustration as fallback). No abstract worlds. |
| Proof | Big number plus small label; only real, sourced numbers. Partner logos only with the right to show them. |
| App UI | Hierarchy first: title, key fact, one call to action; one idea per card (`skills/anti-ui-slop` section 5a). |
| Clean rule | "Clean website = good website": animated yet responsive and practical. |

## What this taste is not

- Not heavy WebGL worlds or one-screen demos that hide content.
- Not cluttered dashboards, dense grids without hierarchy, or experimental art portfolios.
- Not AI-slop defaults: purple gradients, neon on black, pure-white canvas (`skills/colour-systems` R4 to R8).

## Where it is built

- Product hero: [product-hero-system](../../skills/product-hero-system/SKILL.md) and its five components.
- Marquee strip: [marquee](../../components/marquee/).
- Product on a podium or in a scene: [motion-graphics-blender](../../skills/motion-graphics-blender/scripts/product_podium.py).
- Figma to code: [figma-to-code-workflow](../../skills/figma-to-code-workflow/SKILL.md).

## Honesty

Techniques and structures only; no designs, assets, copy or screenshots from any reference are reproduced in builds. Reference photos are other designers' copyrighted work, kept as study references and not licensed for reuse.
