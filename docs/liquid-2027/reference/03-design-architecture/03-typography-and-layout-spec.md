# Typography, Contrast & Responsive Layout Specification (2027)

## 1. Type Pairing Philosophy
- **Friendly Display (Headlines & Monumental Backdrop):** Rounded or softly sculpted geometric sans (`Fredoka`, `Bricolage Grotesque`, `Plus Jakarta Sans`, `Outfit`). Tight negative tracking (`-0.03em` to `-0.045em`) gives big headlines sculptural weight.
- **Crisp Body & UI Chrome:** High x-height geometric sans (`Plus Jakarta Sans`, `DM Sans`, `Inter`) with comfortable `1.55` line-height and `>= 16px` base size.

## 2. Depth-Layered Hero Composition
```text
z-index 40: Sticky Liquid-Glass Pill Navbar (centered, max-width 760px)
z-index 30: Interactive Bottom Pill Dock ("Make him a [role] | [Swap]")
z-index 20: Playable Interactive Hero Subject / Canvas (pointer-events: auto)
z-index 10: Hero Headline + Short Subcopy (top-center, crisp high-contrast ink)
z-index  1: Monumental Backdrop Display Word (white/90%, behind subject, user-select: none)
z-index  0: Full-Bleed Chameleon Stage + Organic Blob Transition Layer
```

## 3. Responsive Breakpoints (`390px` → `1440px`)
- **Mobile (`390px – 639px`):**
  - Navbar collapses middle links into a clean liquid-glass menu pill while keeping Brand + Primary CTA visible.
  - Hero interactive stage occupies `min-height: 44svh` with `touch-action: none` inside the draggable object bounds (leaving margins scrollable!).
  - Bottom dock wraps cleanly into a single thumb-friendly floating bar (`min-height: 48px` tap targets).
  - Monumental backdrop word scales down smoothly via `clamp(4.2rem, 18vw, 6.5rem)` without clipping horizontally.
- **Tablet (`640px – 1023px`):**
  - 2-column alternating rhythm for Day-in-the-Life timeline cards.
  - Carousel shows center subject + subtle peeking neighbors.
- **Desktop (`1024px – 1440px+`):**
  - Generous macro-whitespace (`120px–160px` section padding).
  - Full floating pill navbar with elastic hover indicator.
  - Multi-agent split canvas uses full viewport width (`max-width: 1280px` safe zone).

## 4. Contrast Matrix Rule
Every color world MUST pass **WCAG AA (`>= 4.5:1`)** for body text and **(`>= 3:1`)** for large headlines:
- Never place pure white body text directly on yellow, lime, or pastel pink backgrounds.
- Instead, use **deep tinted inks** (e.g., `#261B00` deep espresso on Honey Amber, `#0E2602` forest obsidian on Matcha Lime, `#2B0914` berry ink on Berry Pop).
- Use **dark obsidian liquid-glass pills** (`rgba(18, 22, 32, 0.82)`) with crisp `#FFFFFF` text for prompt chips and bottom action docks so they pop cleanly across *all* bright worlds.
