# BUILD-RULES

Short build rules for text, font, colour, size, UI/UX and animation. Read this after [START-HERE.md](START-HERE.md) and before the step skills.

How to read it. Each rule has two parts: **seen in** (a pattern noted in the 10 kept 2026 Awwwards Site of the Day studies; those notes are by observation, not measured) and **numbers live in** (the skill that holds the measurable values and its own checker). This file adds no numbers of its own. If a rule and its skill disagree, the skill wins and this file is wrong: fix it. The 24 older 2024-2025 studies were cut on 8 Dec 2026 (`docs/court/docset-awwwards-2024-2025-studies.md`), so nothing here comes from them.

Security rule (house rule): pre-launch security work is **defensive only**. Never run offensive tools or attack plans against any host, even your own staging. Checklists are read and applied, not run as attacks.

## Text
1. Words are strategy: write the hero sentence first; it drives the structure. Seen in: era-residence, son-daven (sales number before romance). Numbers live in: `skills/taste-skill` (`copy-lint.mjs`).
2. One language per page, specific CTAs, no filler, no invented proof. Numbers live in: `skills/taste-skill`.
3. Small technical labels carry the UI while the headline carries the mood. Seen in: why-zero. Numbers live in: `skills/typography-premium`.

## Font
4. One display face and one body face; extra faces need a reason. Seen in: floema (one grotesque everywhere). Numbers live in: `skills/typography-premium`.
5. Read and record every font licence. Numbers live in: `skills/typography-premium`, `skills/imagery-assets-licensing`.

## Colour
6. One accent colour per world, carried fully; the rest is neutral. Seen in: santioni-spirits, why-zero, floema (lime footer flip), son-daven (tan on near-black). Numbers live in: `skills/colour-systems` (`palette.mjs --check`).
7. Text contrast is checked, also over the worst frame behind it. Numbers live in: `skills/colour-systems`, `skills/accessibility-and-reduced-motion`.
8. Text is ink, never the accent and never a gradient: no coloured headings, body copy or links. On a dark canvas the text is the light tint of the canvas hue, not black. House rule since 13 Dec 2026. Numbers live in: `skills/colour-systems` (R14).

## Size and layout
9. Giant display type is allowed only with a readable phone recomposition; main CTA above the fold on every size. Seen in: santioni-spirits (type behind product). Numbers live in: `skills/layout-grid-spacing`, `skills/responsive-phone-pc-parity`.
10. Phone is recomposed, not shrunk. Numbers live in: `skills/responsive-phone-pc-parity`.

## UI and UX
11. Every state is designed (hover, focus, loading, empty, error). Numbers live in: `skills/micro-interactions-and-cursor`.
12. WebGL scenes keep real, named buttons for navigation and a poster fallback. Seen in: why-zero (stage buttons with names). Numbers live in: `skills/accessibility-and-reduced-motion`, `skills/threejs-3d-premium`.
13. Compliance is real: working consent with a true Deny, legal links present. Seen in: floema. Numbers live in: `skills/web-security`, `docs/legal-templates`.
14. Gate content that must be gated (for example an age gate) before any content. Seen in: santioni-spirits.

## Animation
15. One motion device carried through the whole site beats many effects. Seen in: son-daven (stripe device), era-residence (circle motifs). Numbers live in: `skills/motion-and-scroll-storytelling`.
16. Every animation answers: why, what changed, readable without it; reduced motion gets its own pass. Numbers live in: `skills/motion-and-scroll-storytelling`, `skills/accessibility-and-reduced-motion`.
17. Components that listen or time must provide `destroy()` (enforced by `tests/component-destroy.test.mjs`).

## Never
No AI mention on any site. No portfolio-derived items. No fake proof. Owner rules in `docs/owner-rules.md` outrank this file.
