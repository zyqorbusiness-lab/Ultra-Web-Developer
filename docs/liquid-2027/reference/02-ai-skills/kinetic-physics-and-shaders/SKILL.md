---
name: kinetic-physics-and-shaders
description: Implement tactile spring motion, volume-preserving squash and stretch, pull-to-split/merge mechanics, glossy shader materials, Canvas/WebGL effects, and synchronized dynamic favicons with robust lifecycle and accessibility.
---

# Kinetic Physics, Shaders & Micro-Delight Skill

## 1. Spring and Squash/Stretch
Use spring motion for physical controls. Example values are starting points only:
- Stiffness: approximately 260–420.
- Damping: approximately 18–30.
- Mass: approximately 0.8–1.2.

Preserve apparent volume (`scaleX * scaleY` approximately 1) during stretch. A press may begin around `scaleX: 1.06–1.10`, `scaleY: 0.90–0.94`, then spring back to rest. Tune for object size/material and avoid overshoot that harms usability.

For motion direction, use velocity to create subtle stretch/rotation. Clamp values; reset on pointer cancel, lost capture, route changes, and unmount.

## 2. Pull-to-Split and Drag-to-Merge

A suitable implementation can use SVG metaball filters, Canvas paths, or a shader depending on complexity and target devices.

- **Elastic tether:** While the pointer moves away from the parent, render a smooth neck/tether. Keep hit targets and drag behavior stable.
- **Detach threshold:** At a designed distance, release the child into its own state with a clear but restrained droplet response.
- **Independent state:** The child remains manipulable and has clear visual affordance.
- **Merge radius:** Near the parent, magnetize it back and settle with a reverse squash/suction response.
- **Input safety:** Support pointer capture, cancellation, keyboard alternative, touch, reduced motion, and normal page scrolling outside the manipulation surface.

Example design values such as a 110px split distance or 75px merge radius are not universal; scale them to the object and viewport.

## 3. Glossy Jelly / Liquid Material Recipe
For Canvas, SVG, or WebGL, coordinate:
1. Rich core gradient and deeper edge color.
2. Main directional specular crescent.
3. Secondary pinpoint highlight.
4. Warm or world-tinted subsurface/caustic bounce.
5. Colored contact shadow and believable depth.

Use a physically coherent light direction. Avoid plastic-looking overexposure, excessive bloom, noisy particles, and arbitrary rainbow gradients unless the art direction calls for them.

## 4. Shader and GPU Lifecycle
- Choose CSS/SVG/Canvas/WebGL based on the visual result and complexity; do not force WebGL for a simple shape.
- Reuse programs, buffers, geometry, materials, and textures. Avoid allocations inside the frame loop.
- Bound device pixel ratio and texture sizes based on target device tests.
- Pause when hidden/off-screen, resume cleanly, handle context loss, and dispose all resources.
- Keep a visually considered fallback that preserves composition and material character.
- Optimize redundant GPU work before reducing the visible quality of the signature effect.

## 5. Dynamic Favicon
- Reuse a single SVG or offscreen Canvas strategy.
- Draw a simplified recognizable mark that reflects the active world/state.
- Update on meaningful mode changes, not every animation frame.
- Avoid delaying first paint; ensure favicon generation is throttled/debounced where necessary and clean up resources.

## 6. Optional Micro-Audio
Use short synthesized tactile sounds only after explicit user interaction. Start muted, expose a mute control, avoid harsh frequencies, and respect the device's audio context lifecycle. Sound is a bonus, never required for task completion.
