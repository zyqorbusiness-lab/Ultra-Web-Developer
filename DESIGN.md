# DESIGN.md - Zyqor taste in one file

Drop this file into any project root and an AI agent knows the owner's design taste without reading the whole repo. Every line is distilled from a file in this repo; the source is in brackets. Where this file and the owner disagree, the owner wins. Full detail: [START-HERE.md](START-HERE.md).

## The taste in one line
Clean, product-focused, animated hero, clear hierarchy, minimal clutter. Not heavy WebGL worlds, not dense dashboards, not experimental art portfolios. [docs/taste-profile/TASTE-PROFILE.md](docs/taste-profile/TASTE-PROFILE.md)

## Layout
- One idea per screen. One big rounded browser or app card, or a full-bleed product stage. Large corner radius everywhere.
- Structure first: write the pre-build map (what goes where, which button, which animation, when) before any code. [docs/owner-rules.md](docs/owner-rules.md) section 3
- Section order that visitors expect: hero, proof, problem, solution, features, how it works, FAQ, final CTA, footer. Reorder only with a reason. [skills/premium-website-playbook/SKILL.md](skills/premium-website-playbook/SKILL.md) Step 6
- The footer is a designed closing moment, not a shrunken nav. [skills/premium-website-playbook/SKILL.md](skills/premium-website-playbook/SKILL.md) Step 6

## Colour
- One saturated colour per screen, set by the product. Everything else neutral. No second loud colour.
- Never: purple gradients, neon on black, pure-white canvas. [skills/colour-systems/SKILL.md](skills/colour-systems/SKILL.md)
- Text is ink, not accent: no coloured headings, body copy or gradient text. On a dark ground the text is the light tint of that ground, never black. [skills/colour-systems/SKILL.md](skills/colour-systems/SKILL.md)

## Type
- Very heavy, condensed headlines. A giant word behind the subject is allowed. Refined spacing rhythm.
- Minimal copy: 1 to 2 short lines per section. If a line could fit any studio, rewrite or cut it.

## Components and hero
- A real subject fills the hero (photo of a person, product or place; a 3D render; or, as a fallback, a line illustration). UI floats over it. No abstract worlds.
- Pill buttons. One primary action per screen. Visible press and focus states.
- Frosted glass cards float over the hero, one stat, feature or action each, and stack into the flow on a phone.
- Proof is real work with live links and real sourced numbers, never made-up stat cards or "about us" filler.
- Nothing decorative without a job. "Clean website = good website."
- 3D, when a brief needs it, is generated on demand, not bundled. [skills/threejs-3d-premium/SKILL.md](skills/threejs-3d-premium/SKILL.md)

## Motion
- Spring physics, layout morphs, hover and gesture springs, scroll-linked motion, staggered entrances. Smooth scroll with Lenis.
- Every element has a considered state. Spend the big motion budget in ONE place and keep the rest calm.
- Document each animation: what moves, how, and what triggers it. Always ship a reduced-motion path.

## Rules that outrank taste
- No AI slop. Say what was verified and what was not. Never call your own build "premium": the owner judges from screenshots and video. [docs/owner-rules.md](docs/owner-rules.md) sections 3 and 9
- Free tools only. Never deploy or publish without the owner's explicit say-so. [docs/owner-rules.md](docs/owner-rules.md) section 10
- Before any launch, run the defensive launch gate (no autonomous offensive runs). [skills/pre-launch-checks/SKILL.md](skills/pre-launch-checks/SKILL.md)
