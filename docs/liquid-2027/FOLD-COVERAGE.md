# Fold coverage: where each kit skill's sections now live

The kit's three skills were not added as three new skill directories; their content was folded into skills this
repo already has (Part 10 of [`RULE-INVENTORY.md`](RULE-INVENTORY.md)). Folding is the one operation where
content can vanish without anything failing, so this file lists every section of every kit skill and says where
it landed. Check the fold against this table, not against a feeling that the skills look longer.

Anything not landed is listed as **dropped** with a real reason. "Felt redundant" is not a reason.

## 1. `liquid-glass-ui-system`

| Kit section | Where it lives now |
| --- | --- |
| Optical Anatomy, the six parts (tinted fill, backdrop refraction, directional specular rim, curved highlight, inner depth, readable ink) | `skills/liquid-glass-ui/SKILL.md` section 10, items 1 to 6 |
| Reference CSS Starting Point | Not duplicated. `skills/liquid-glass-ui/kit/liquid-glass.css` is this repo's working implementation of the same material, and the kit's snippet is preserved verbatim in `reference/02-ai-skills/liquid-glass-ui-system/SKILL.md`. Two copies of one CSS block diverge; the skill points at its kit and at the reference. |
| Elastic Liquid Navigation (one moving indicator, measure on layout/resize/route, spring drive, velocity stretch, route/hover/focus/touch/reduced-motion support, hover never the only route) | `skills/liquid-glass-ui/SKILL.md` section 3 (the nav pill component) and section 5 (filters cached per size, rebuilt by a `ResizeObserver`, never resized every frame); the hover-only prohibition is already a rule in `skills/micro-interactions-and-cursor` and in the accessibility skill. No new requirement was added by the fold. |
| Performance and Quality (profile real devices, never animate blur or shadow continuously, keep text sharp, faithful fallback, optimisation preserves quality) | `skills/liquid-glass-ui/SKILL.md` section 5 Performance and section 6 Fallbacks, which already state each of these; section 10 restates the `@supports` fallback as the gate rule `glass-without-fallback`. |

## 2. `kinetic-physics-and-shaders`

| Kit section | Where it lives now |
| --- | --- |
| 1. Spring and Squash/Stretch (stiffness 260 to 420, damping 18 to 30, mass 0.8 to 1.2, `scaleX` 1.06 to 1.10 with `scaleY` 0.90 to 0.94, volume preserved, reset on cancel) | `skills/micro-interactions-and-cursor/SKILL.md` section 17, first four bullets. The values are the kit's, marked as starting points. |
| 2. Pull-to-Split and Drag-to-Merge (elastic tether, detach threshold, independent child, merge radius, pointer capture, keyboard alternative, no scroll lock) | `skills/micro-interactions-and-cursor/SKILL.md` section 17, the direct-manipulation paragraph, with the kit's 110px and 75px named as examples rather than constants. The drag-with-snap-ring mechanic it extends is section 3. |
| 3. Glossy Jelly / Liquid Material Recipe (core gradient, specular crescent, pinpoint highlight, subsurface bounce, contact shadow, coherent light direction) | `skills/threejs-3d-premium/SKILL.md` section 6 Materials that look real, which already covers clearcoat, transmission, sheen and anisotropy with one coherent light direction, plus `skills/liquid-glass-ui/SKILL.md` section 10 for the same coordinated-layers idea on a 2D surface. No new section was needed; the kit's recipe is the same advice for a 3D material. |
| 4. Shader and GPU Lifecycle (choose CSS/SVG/Canvas/WebGL, reuse programs and buffers, no per-frame allocation, bounded DPR and texture size, pause off-screen, context loss, dispose, faithful fallback, optimise redundant GPU work first) | `skills/threejs-3d-premium/SKILL.md` section 21, a six-bullet checklist; the same ground is covered in depth by its sections 11 Performance without lowering quality and 12 The no-WebGL poster. |
| 5. Dynamic Favicon (one reused SVG/Canvas strategy, update on meaningful state changes, never block first paint, clean up) | **Dropped.** The kit itself calls it a "premium optional detail", no skill in this repo owns favicon work, and adding one would be a new requirement rather than a fold. The technique stays available in the reference copy and in the pattern library. |
| 6. Optional Micro-Audio (opt-in, muted by default, short, quiet, a visible control, never required) | `skills/micro-interactions-and-cursor/SKILL.md` rule MI-R6 ("sound is opt-in, on click only, never on scroll, with a visible mute") plus the last bullet of section 17. The kit's Web Audio recipes stay in the reference copy as recipes. |

## 3. `tactile-liquid-web-2027`

| Kit section | Where it lives now |
| --- | --- |
| Mission (original, tactile, useful; experimental ambition with production discipline) | `skills/premium-website-playbook/SKILL.md`, the master skill's own framing, which is the same statement for the whole route. |
| Shared Non-Negotiable Quality Floor, four bullets | `skills/premium-website-playbook/SKILL.md` section 13, the contract bullets. |
| Experience Classes (Production, Beast, Hybrid) | `skills/premium-website-playbook/SKILL.md` section 13, named as a decision to make before the brief. |
| Pillar 1, Original Living Material | `skills/unique-idea-and-concept` owns the one-idea and metaphor decision; the material list (glass, gel, liquid metal, ceramic, clay, prisms, fabric) is reference, kept in `reference/02-ai-skills/tactile-liquid-web-2027/SKILL.md`. |
| Pillar 2, Optical Liquid Glass | `skills/liquid-glass-ui/SKILL.md` section 10 (anatomy, fallback). |
| Pillar 3, Chameleon Color Worlds (per-world background, ink, CTA, glass tint, shadow tint, focus, favicon; contrast on composited surfaces; theme switching updates the whole semantic system) | `skills/colour-systems` owns the palette and semantic-token work; the "update the entire semantic system, not just the background" line is a human review line in the audit checklist (section 1), because a checker cannot see a half-applied theme. |
| Pillar 4, Friendly Monumental Typography | `skills/typography-premium`; the display-tracking range is the `display-tracking` WARN rule in the inventory. |
| Pillar 5, Soft-Body Physics and Direct Manipulation | `skills/micro-interactions-and-cursor/SKILL.md` section 17. |
| Pillar 6, Narrative Motion and Micro-Delight | `skills/motion-and-scroll-storytelling`, which owns chapter transitions, masks and wipes; micro-audio is MI-R6. |
| Implementation and Performance Rules (seven bullets) | `skills/performance-desktop-max-and-mobile` and `skills/threejs-3d-premium` section 11 own these; no new text was needed. |
| Final Ship Gates, nine checkboxes | **Deferred to its own commit.** A checkbox list is a human review document, and it becomes `docs/liquid-2027/audit-checklist.md` with the reason each line cannot be mechanised. Until then the nearest equivalent is `docs/quality-gate.md`. It is not dropped: it is the next document, and this row is the reminder that it is owed. |

## What the fold did not do

- It added no new requirement to any skill. Every folded paragraph restates a rule the skill already carried, with
  the kit's numbers and a path back to the source.
- It changed no routing: `skills/premium-website-playbook/scripts/route.mjs` still names the same skills, and the
  route lint passes.
- It moved no code. The blueprints stay in the reference copy; the working CSS and JS stay in
  `skills/liquid-glass-ui/kit/`.
