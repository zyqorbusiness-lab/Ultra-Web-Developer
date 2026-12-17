# Signature Interaction Pattern Library — Tactile Liquid 2027

A library of high-impact interaction patterns. Select based on brand/product fit and experience class. These are not a mandatory checklist for every page.

## 1. Playable Hero Object

**Purpose:** Turn the central product promise into a physical, immediately understandable interaction.

**Behavior recipe:** Idle breathing at very low amplitude → pointer proximity creates magnetic lean and tracked highlight → press compresses/squishes → drag or dial changes a meaningful state → release settles with a spring. Keep headline and CTA readable at every stage.

**Quality checks:** No accidental text obstruction, no hover-only information, touch equivalent, keyboard alternative, reduced-motion static state, bounded animation loop.

## 2. Elastic Liquid Navigation

**Purpose:** Give primary navigation a tactile, premium feel without reducing its clarity.

**Behavior recipe:** A single active pill glides behind the selected link, briefly stretches along its travel direction, and settles. Re-measure geometry on resize or route change; do not read layout every frame.

**Quality checks:** Works for route changes, keyboard focus, touch, long labels, narrow mobile widths, and reduced motion.

## 3. Pull-to-Split / Drag-to-Merge

**Purpose:** Make separation, duplication, expansion, or collaboration physically legible.

**Behavior recipe:** Drag away from the parent → draw an elastic tether → cross a designed detach threshold → release a child with restrained droplet feedback → allow drag-back-to-merge inside a magnet radius.

**Quality checks:** Clear pointer capture and cancellation, accessible non-drag alternative, no scroll lock outside the active surface, no excessive particles, predictable state and undo/reset.

## 4. Organic Scroll Chapter Transitions

**Purpose:** Make a narrative shift feel like entering a new world or product mode.

**Behavior recipe:** Link each chapter to a deliberate palette/material/subject transition. Use clip-path, SVG mask, canvas, or shader only when it adds a clear benefit. The transition should reveal rather than obscure the next section.

**Quality checks:** Reading order remains logical, scroll is not hijacked, reduced-motion uses a simple crossfade/instant state, mobile rendering remains polished.

## 5. Morphing Capability Showcase

**Purpose:** Demonstrate multiple real product capabilities through one coherent artifact.

**Behavior recipe:** An object/interface transforms between labeled real states. Each state changes the actual explanatory copy, data, or preview. Controls and swipe/keyboard navigation remain clear.

**Quality checks:** No fabricated capability, no unlabeled states, no motion required to understand benefits, working touch/keyboard controls.

## 6. Tactile Action Chips

**Purpose:** Offer contextual shortcuts or preview actions.

**Behavior recipe:** Subtle pointer tilt or magnetic attraction → pressed compression → small visual feedback → actual action/preview. Optional droplets or sound should be restrained.

**Quality checks:** Respect reduced motion, avoid tiny targets, provide focus states, and ensure each chip has a real outcome.

## 7. Living Presence Orb and Dynamic Favicon

**Purpose:** Reflect real application state: idle, loading, working, success, or error.

**Behavior recipe:** Map app states to shape, motion, color, and a simplified favicon mark. Keep the favicon update on meaningful state changes, not every frame.

**Quality checks:** State is also conveyed with text/ARIA; motion is subtle; resources are reused; no fake loading state.

## 8. Optional Tactile Audio

**Purpose:** Add a subtle sensory confirmation to an explicit action.

**Behavior recipe:** Very short low-volume synthesized pop/bloop/squish, only after user interaction. Muted by default and easy to disable.

**Quality checks:** Never autoplay, never required to understand state, and no harsh or repetitive sound.

## 9. Footer Finale / Small Easter Egg

**Purpose:** End the journey with a memorable, on-brand interaction.

**Behavior recipe:** A playful object, magnetic CTA, miniature morph, or hidden detail that still leaves all normal links and contact paths obvious.

**Quality checks:** Does not hide important business information or trap keyboard focus; optional and easy to ignore.
