# Interaction, Physics & Micro-Delight Bible

## 1. Spring Physics Constants (Feel Tuning)
Use these tested spring profiles so motion feels organic and weighty—never sluggish or jittery:

| Interaction | Stiffness (`k`) | Damping (`c`) | Mass (`m`) | Feel Description |
|---|---|---|---|---|
| **Navbar Liquid Pill Glide** | `380` | `26` | `0.85` | Snappy slide with a soft, playful overshoot settle |
| **Hero Object Morph / Swap** | `280` | `17` | `1.00` | Bouncy gelatinous pop with visible squash-and-stretch |
| **Button / Chip Press Squish** | `460` | `28` | `0.70` | Crisp tactile click feel (`scale(0.95)` → bounce back) |
| **Pull-to-Split Tear & Recoil** | `420` | `22` | `0.75` | Rubber-band tension followed by clean elastic snap |
| **Floating Idle Bob** | Sine wave `0.8Hz` | — | — | Gentle `±6px` vertical float + `±1.5deg` sway |

## 2. Organic Blob Background Wipe
When switching color worlds (in the Hero or Carousel):
1. Spawn a temporary overlay div behind the foreground content carrying the **new** world's background color.
2. Animate `clip-path: circle(0% at var(--origin-x) var(--origin-y))` → `circle(150% at var(--origin-x) var(--origin-y))` over `680ms` with `cubic-bezier(0.22, 1.12, 0.36, 1)`.
3. Once complete, commit the new color to the base stage and remove the overlay.
4. For extra organic liquid wobble, apply an SVG `feTurbulence` + `feDisplacementMap` filter subtly on the expanding edge (desktop only; keep pure `clip-path` on mobile for guaranteed 60fps).

## 3. Glossy Droplet Particle Burst
On morph, split, or prompt-chip hover:
- Spawn `3 to 7` lightweight droplets (`6px–14px` circles with radial specular shine matching the active color world).
- Give each droplet outward velocity `(vx, vy)`, gentle gravity (`+0.18`), and scale decay (`1.0 → 0.0`) over `450ms–700ms`.
- Pool DOM/Canvas objects so garbage collection never causes frame drops.

## 4. Optional Synthesized Tactile Micro-Sounds (Web Audio API)
Zero external MP3s needed! Synthesize clean, friendly sounds (opt-in sound toggle, muted by default):
- **Jelly Pop / Split:** Sine oscillator sweeping `260Hz → 620Hz` in `65ms` with exponential gain decay (`0.08 → 0.001`).
- **Soft Squish / Hover Tick:** Short filtered triangle pulse at `420Hz → 310Hz` over `35ms` at very low volume (`0.03`).
- **Merge Bloop:** Dual-tone pitch glide `520Hz → 290Hz → 440Hz` over `110ms`.
