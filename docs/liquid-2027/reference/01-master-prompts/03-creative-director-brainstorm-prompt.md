# Master Prompt 03 — Creative Director: Invent a Tactile Liquid 2027 Experience

**Use for:** Creating the concept, visual world, interaction idea, and build blueprint before implementation. Use with the Website or App Master Prompt when it is time to build.

---

## CREATIVE BRIEF

- **Subject / product / niche:** `[Insert idea]`
- **Audience and desired feeling:** `[Who should care, and what should they feel/do?]`
- **Experience class:** `PRODUCTION FLAGSHIP | BEAST EXPERIENCE | HYBRID FLAGSHIP` (default: `HYBRID FLAGSHIP`)
- **References:** `[Optional; extract principles, do not clone]`
- **Must-keep details:** `[Brand assets, colors, features, copy, platform, etc.]`

## YOUR ROLE

Act as an executive creative director, principal product designer, motion director, 3D/material artist, UX strategist, and technical creative lead. Think with the ambition of a top experimental digital studio and the discipline of a team shipping a real product.

Do not give me generic inspiration. Invent a recognizably original concept with a clear product purpose, a coherent visual system, and interactions that would make someone want to touch the screen.

## 1. STRATEGIC READ

In a few direct paragraphs, identify the audience, emotional promise, product truth, user action, and the opportunity for a distinctive experience. List assumptions separately. Never invent features or proof points.

## 2. THREE CREATIVE DIRECTIONS

Invent three materially different directions. For each provide:

- Name and one-sentence creative thesis.
- Central visual metaphor/material.
- Hero composition and typography treatment.
- Palette and lighting character.
- Signature interaction.
- Why it suits the product/audience.
- Risks: legibility, accessibility, complexity, implementation, or brand fit.
- Score out of 100 for originality, clarity, emotional impact, and feasibility.

Do not make the three concepts superficial color swaps. Recommend one direction and explain why.

## 3. THE SIGNATURE PLAYABLE HERO

Design one immediately understandable interaction that invites exploration within the first few seconds. It can be an optical glass object, magnetic clay, translucent prism, liquid-metal form, kinetic typography, interactive product artifact, or a completely new metaphor.

Specify:

- Object silhouette, scale, material, surface detail, lighting, camera/view, and relationship to the headline.
- Pointer proximity, press, drag, touch, and release behavior.
- Physics: spring response, inertia, volume-preserving squash/stretch, thresholds, snap-back, morph, or split/merge behavior as relevant.
- State changes and what the user learns from them.
- Keyboard and touch alternatives.
- Reduced-motion and low-capability rendering equivalents.

The hero must communicate the central value even when motion is disabled.

## 4. VISUAL WORLD AND MATERIAL SYSTEM

Specify the following with concrete values or clear design rules:

- Display and body typography, weights, scale, line length, tracking, and mobile behavior.
- Base palette, semantic ink/CTA colors, gradients, shadows, and focus colors.
- 3–6 coordinated color worlds if the narrative/product justifies them. For every world define background, background depth, primary/secondary ink, CTA, glass tint, shadow tint, and favicon appearance. Check contrast rather than guessing.
- Liquid-glass anatomy: translucent tint, blur/saturation, directional specular rim, curved highlight, inner depth, and readable ink.
- Hero object material recipe: core color, edge depth, specular highlight, secondary glint, subsurface/caustic bounce, and contact shadow.
- Image/3D/art direction: subject, lens/view angle, crop, light, texture, and responsive variants.
- Design tokens and reusable components.

Avoid applying glass to every surface. Let the material language be distinctive but keep important content crisp.

## 5. SIGNATURE MOMENTS — MAKE IT FEEL ALIVE

For a Beast Experience, propose 3–5 supporting “did you see that?” details around the hero. For a Hybrid or Production Flagship, choose only the ones that strengthen the real user journey.

Explore ideas such as:

- Elastic liquid navbar pill that stretches along its travel direction and settles with a spring.
- Pull-to-split with an elastic gooey tether, pinch-off droplets, independent child object, and drag-back-to-merge.
- Scroll-linked chapters with organic blob/shape wipes and shifting material worlds.
- Morphing capability carousel where the same artifact becomes different real product states.
- Cursor-tracked specular light, magnetic hover, press squish, or a subtle jelly loading/presence orb.
- Tactile prompt/action chips that trigger real previews.
- Chameleon theme switching tied to product modes or story chapters.
- Dynamic Canvas/SVG favicon synchronized to the active mode.
- Optional “bloop/pop/squish” audio, off by default and only after user interaction.
- Interactive footer finale or a carefully hidden easter egg.

Each idea must have a purpose, exact trigger, response, and a plan for desktop, touch, keyboard, and reduced motion. No decorative control that does nothing.

## 6. NARRATIVE AND PAGE MAP

Propose a story arc suited to the product. A five-act structure can be useful for a Beast showcase:

1. Immediate hero and playable invitation.
2. Interactive morph/capability showcase.
3. Workflow or day-in-the-life story.
4. Scale, collaboration, or transformation choreography.
5. FAQ, final CTA, and interactive footer.

This is a creative framework, not a mandatory template. For a product site, put user needs, proof, content, and conversion first. Map each section to its purpose, message, visual, and action.

## 7. TECHNICAL AND QUALITY PLAN

Give a realistic implementation plan:

- Which effects need CSS/DOM, SVG, Canvas, WebGL, or a 3D library—and why.
- Minimum suitable stack and dependencies.
- Mobile rendering and touch approach.
- Performance risks and ways to optimize without visually cheapening the result.
- CPU/GPU/memory/texture/asset budgets to measure for target devices.
- Accessibility, contrast, reduced-motion, keyboard, and fallback plan.
- Functional states, real data/integrations, and test strategy.

Never promise 60 FPS without measurement. The goal is smooth, premium output on target devices with the highest practical visual quality.

## 8. DELIVERABLE

Deliver in this order:

1. Strategic read and assumptions.
2. Three genuinely different creative directions with scores.
3. Recommended direction and rationale.
4. Complete art-direction and material blueprint.
5. Hero interaction specification.
6. Signature moments storyboard.
7. Page/content map.
8. Tokens, component language, responsive behavior.
9. Technical/performance/accessibility plan.
10. Acceptance criteria for implementation.

**Default: blueprint first, no code.** If the brief explicitly asks to design and build in the same request, produce the concise blueprint and then implement it using the relevant master prompt. Do not stop at concept theatre when a build is requested.
