---
name: liquid-glass-ui-system
description: Build high-fidelity optical liquid-glass components—floating pill navigation, docks, segmented controls, prompt chips, dialogs, and tactile overlays—with strong contrast, responsive fallbacks, and measured rendering performance.
---

# Liquid Glass UI System — High-Fidelity Specification

## Optical Anatomy
A convincing glass surface needs coordinated elements, not blur alone:

1. **World-aware tinted fill:** Use a controlled translucent tint that complements the active palette. Light and dark surfaces need different ink and tint logic.
2. **Backdrop refraction:** Use blur/saturation only where the visual depth is valuable. Avoid stacking many large blur layers without profiling.
3. **Directional specular rim:** A fine edge highlight that communicates curved thickness and a consistent light direction.
4. **Curved highlight:** A restrained radial or linear glint near the upper edge; pointer tracking is optional and should remain subtle.
5. **Inner depth and ambient shadow:** Use restrained inner shading and world-tinted elevation rather than muddy black shadows.
6. **Readable ink:** Verify contrast over the actual changing background. Switch to a darker/lighter surface when required.

## Reference CSS Starting Point

```css
.glass-surface {
  background: var(--glass-fill, rgba(255,255,255,.24));
  border: 1px solid var(--glass-edge, rgba(255,255,255,.52));
  -webkit-backdrop-filter: blur(var(--glass-blur, 20px)) saturate(175%);
  backdrop-filter: blur(var(--glass-blur, 20px)) saturate(175%);
  box-shadow:
    inset 0 1px 1px rgba(255,255,255,.58),
    inset 0 -1px 1px rgba(0,0,0,.06),
    0 14px 34px -16px var(--world-shadow, rgba(0,0,0,.22));
}

@supports not ((backdrop-filter: blur(1px))) {
  .glass-surface {
    background: var(--glass-fallback, rgba(28,32,44,.94));
  }
}
```

Treat the values as starting points. Tune opacity, blur, edge, ink, and shadow to the background and target device. Do not paste this unchanged over every component.

## Elastic Liquid Navigation
- Use one moving active indicator behind the nav links.
- Measure target geometry on layout/resize/route change, not repeatedly during every animation frame.
- Drive x-position and width with a spring or a carefully tuned motion primitive.
- Add brief velocity-aligned stretch, then settle without oscillation becoming distracting.
- Support current route, pointer hover, keyboard focus, touch, and reduced motion.
- Never make hover preview the only way to access a route.

## Performance and Quality
- Profile real devices before setting a blur-layer cap; large translucent surfaces can be expensive, but arbitrary limits should not replace measurement.
- Avoid continuously animating blur or shadow. Animate transforms/opacity where appropriate; keep static rich material details in gradients and pseudo-elements.
- Keep content and text sharp. Ensure contrast after compositing, not just against the nominal tint.
- Use a visually faithful solid/tinted fallback for unsupported filters or low-capability render paths.
- Performance optimization must preserve the material's intended perceived quality.
