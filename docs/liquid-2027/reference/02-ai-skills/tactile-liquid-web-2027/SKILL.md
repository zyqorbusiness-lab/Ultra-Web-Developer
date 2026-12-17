---
name: tactile-liquid-web-2027
description: High-fidelity tactile web and app design system combining original creative direction, optical liquid glass, chameleon color worlds, soft-body physics, signature interactions, premium performance engineering, accessibility, and production readiness.
---

# Tactile Liquid Web 2027 — Creative and Engineering Skill

## Mission
Create websites and apps that feel original, tactile, warm, visually iconic, and genuinely useful. Combine the visual ambition of an experimental interactive studio with the discipline of a production engineering team.

## Shared Non-Negotiable Quality Floor
- Never trade away overall visual quality just to make a performance number look better. Optimize delivery, architecture, rendering, scheduling, reuse, and memory first.
- Preserve typography, material character, composition, and the signature interaction. When a device needs another rendering path, build an art-directed equivalent—not a crude downgrade.
- Keep the full app/website functional, responsive, accessible, and truthful. No dead controls, fake backend states, invented proof, or unverified performance claims.
- Measure performance on named devices/browsers/viewports. 60Hz smoothness is a target to verify, not a fact to assert.

## Experience Classes
1. **Production Flagship:** Business/product clarity, conversion, SEO, real flows, complete states, premium visual craft, and a few exceptionally polished interactions.
2. **Beast Experience:** Hero-level spectacle, rich custom material, memorable physics, cinematic story transitions, and several original micro-delights—still engineered and accessible.
3. **Hybrid Flagship (default):** Production-ready foundations plus a beast-level hero and selected signature experiences.

## Core Creative Pillars

### 1. Original Living Material
Invent a material or physical metaphor tied to the brand. Possibilities include optical glass, gel, liquid metal, ceramic, magnetic clay, translucent prisms, kinetic fabric, or an entirely new form. Avoid default blobs/mascots. Define color, roughness, transparency, edge depth, specular highlights, caustics, and shadow.

### 2. Optical Liquid Glass
Glass is a coordinated material system, not just blur:
- Controlled, world-aware translucent tint.
- Backdrop blur and saturation appropriate to the background and device.
- Directional specular rim and subtle curved highlight.
- Inner depth and restrained tinted shadow.
- Contrast-safe text and clear focus indicators.
- A polished tinted/opaque fallback where backdrop filters are unavailable.

Use it for navigation, docks, chips, segmented controls, drawers, and contextual chrome where it improves hierarchy. Keep reading surfaces crisp.

### 3. Chameleon Color Worlds
Build coordinated color worlds when meaningful to the brand, modes, or story. For each define background, primary/secondary ink, CTA, glass tint, shadow tint, focus state, and favicon. Validate contrast for actual composited surfaces. Theme switching updates the entire semantic system, not just the background.

A dynamic favicon is a delightful finishing detail: reuse one SVG/Canvas strategy, clean up resources, and never block initial rendering.

### 4. Friendly Monumental Typography
Pair a distinctive display face with a highly readable body/UI face. Monumental behind-subject type is a strong option for expressive hero compositions, but never force it where it harms clarity, responsive behavior, or brand fit. Use sensible fallbacks and reserve negative space deliberately.

### 5. Soft-Body Physics and Direct Manipulation
Use spring motion for tactile controls. Preserve apparent volume during squash/stretch; tune stiffness, damping, and mass to the material. Consider hero morphing, magnetic cursor lean, elastic navigation, pull-to-split, drag-to-merge, and tactile chips. Gestures need keyboard/touch alternatives and must not break page scroll.

### 6. Narrative Motion and Micro-Delight
Consider chapter-based scroll transitions, organic masks/blob wipes, morphing product demonstrations, shader caustics, subtle particles, presence orbs, interactive footers, and opt-in micro-audio. Use a coherent few signature moments, not every effect at once.

## Implementation and Performance Rules
- Inspect the project, assets, routes, behavior, dependencies, and tests before editing.
- Reuse the existing stack. Add Canvas/WebGL/3D only when it improves the outcome enough to justify complexity.
- Animate compositor-friendly properties when appropriate. Profile blur, clip paths, canvas, WebGL, and filters rather than assuming they are free or forbidden.
- Reuse geometry, materials, textures, canvases, and animation loops. Avoid per-frame allocations and layout reads/writes.
- Pause off-screen/idle scenes, bound particle counts, clean up listeners/observers/frames, handle WebGL context loss, and dispose GPU resources.
- Optimize asset loading, code splitting, caching, responsive images, fonts, and data work before reducing visible fidelity.
- Respect reduced motion, semantic structure, keyboard focus, contrast, touch ergonomics, and narrow mobile layouts.

## Final Ship Gates
- [ ] The visual identity is original and coherent; not a template with trendy effects.
- [ ] The core value proposition is understandable without animation.
- [ ] The signature hero and every visible control work.
- [ ] Theme/material contrast is verified on real composited backgrounds.
- [ ] Mobile, tablet, and desktop layouts are intentionally composed.
- [ ] Reduced motion and keyboard/touch equivalents preserve function.
- [ ] Performance and memory behavior have been measured on named target devices where tools allow.
- [ ] No key visual quality was casually removed as a shortcut.
- [ ] Build/typecheck/lint/tests and core flows are checked; unverified items are disclosed.
