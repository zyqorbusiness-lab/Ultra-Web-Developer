# Principal Designer Ship-Gate Audit — Tactile Liquid 2027

Run this before delivery. Evaluate against the chosen experience class: Production Flagship, Beast Experience, or Hybrid Flagship. The visual quality floor remains high in all modes.

## 1. First Impression and Originality
- [ ] Within 3 seconds, can a visitor understand the offer and recognize the visual identity?
- [ ] Is the hero composition deliberate, memorable, and legible on mobile?
- [ ] Does the site feel custom art-directed rather than like a familiar template?
- [ ] Is there a signature interactive moment where the experience class calls for one?

## 2. Art Direction and Materials
- [ ] Typography, palette, spacing, imagery, lighting, depth, and material language feel like one coherent world.
- [ ] Glass has intentional tint, specular edge, depth, and readable ink; it is not just blur.
- [ ] Content surfaces remain crisp and readable.
- [ ] Color worlds, if used, have verified contrast and complete semantic token updates.
- [ ] Useful original details have not been removed merely for implementation convenience.

## 3. Interaction and Functionality
- [ ] Every visible control has a real outcome.
- [ ] Signature interactions have purpose, clear feedback, and coherent end states.
- [ ] Drag, split/merge, carousel, nav, morph, and theme behavior work with appropriate mouse/touch/keyboard paths.
- [ ] Reduced-motion mode preserves meaning and function.
- [ ] Forms, links, routes, and integrations are real or honestly labelled as demos.

## 4. Responsive and Accessibility
- [ ] Deliberate layouts checked at narrow phone, tablet, and desktop widths.
- [ ] No horizontal overflow, clipped text, overlap, hover-only functionality, or tiny targets.
- [ ] Keyboard navigation, focus, names/labels, reading order, and dialog behavior are sound.
- [ ] WCAG AA contrast is verified on actual surfaces, including translucent glass.
- [ ] Reduced motion and touch interaction behave correctly.

## 5. Performance and Resource Quality
- [ ] Performance was measured on a named target device/browser/viewport where tooling allows.
- [ ] Frame pacing, loading, input responsiveness, memory/texture use, and idle activity were considered.
- [ ] No unnecessary animation loops, per-frame layout work, unbounded particles, duplicate canvases, or leaked GPU resources.
- [ ] Assets, fonts, code splitting, caching, and loading priorities are deliberate.
- [ ] Visual fidelity was preserved; no crude quality downgrade was used as the first optimization.
- [ ] Any unverified performance claim is clearly labelled unverified.

## 6. Engineering Release Gate
- [ ] Available build, typecheck, lint, and tests were run after the final edit.
- [ ] Core user journeys and every changed control were retested.
- [ ] Existing routes, content, APIs, analytics, and integrations that must remain were checked.
- [ ] Baseline failures and remaining limitations are disclosed honestly.
