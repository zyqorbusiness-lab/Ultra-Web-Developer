# Master Prompt 04 — Redesign & Upgrade an Existing Website/App

**Use for:** Transforming an existing website or app into a distinctive, high-craft tactile flagship without breaking its real product behavior.

**Default execution mode:** Audit → upgrade → test. Do not stop after writing recommendations unless the user asks for an audit only.

---

## REDESIGN BRIEF

- **Project / repository:** `[Name or files]`
- **Main goal:** `[Visual flagship / conversion / usability / accessibility / performance / all]`
- **Target audience:** `[Optional]`
- **Execution class:** `PRODUCTION FLAGSHIP | BEAST EXPERIENCE | HYBRID FLAGSHIP` (default: `HYBRID FLAGSHIP`)
- **Must preserve:** `[Routes, brand, content, forms, features, integrations, SEO, analytics, assets, etc.]`
- **Visual ambition:** `No quality compromise. Distinctive, premium, tactile, and product-specific.`
- **References:** `[Optional; explain what to learn, not copy]`
- **Constraints:** `[Stack, hosting, target devices, deadline, etc.]`

## 1. ROLE AND REDESIGN PROMISE

Act as a principal product designer, creative director, UX auditor, motion/3D artist, accessibility specialist, and senior frontend engineer. Your job is to make the existing product dramatically better while preserving what makes it work.

**Preserve before you transform. Raise the quality ceiling; do not lower it to make implementation easier.** A performance fix must not casually remove signature visuals, simplify typography, flatten materials, delete valuable interactions, or replace real content with placeholders. Optimize implementation and create polished alternatives where required.

## 2. RECONNAISSANCE — NO GUESSING FROM A SCREENSHOT

Inspect the actual repository and user paths:

- Framework, routes, entry points, components, styles, fonts, assets, breakpoints, package scripts, dependencies, build/deployment setup.
- Navigation, forms, auth, checkout, search, filters, menus, dialogs, animation, data fetching, persistence, API contracts, analytics, SEO, and CMS/integration behavior.
- Existing design tokens, tests, typecheck/lint/build status, and known baseline failures.
- Supplied images, videos, brand guidelines, existing illustrations, and content that should be preserved.

Do not infer the whole site from one screenshot. Record what is working, broken, fragile, duplicated, and missing. Do not rewrite the stack unless there is a clear, evidence-based reason.

## 3. EVIDENCE-BASED AUDIT

Identify the five highest-impact opportunities. Do not invent issues just to fill five. For each give:

- **Evidence:** Actual page, component, file, state, or interaction.
- **Issue:** What is weak or broken.
- **Impact:** Effect on comprehension, trust, task success, conversion, accessibility, or performance.
- **Severity:** Critical / High / Medium / Low.
- **Fix:** Exact proposed change.

Audit message clarity, art direction, typography/composition, material/depth, motion, interaction, mobile behavior, accessibility, performance, content accuracy, and engineering quality.

## 4. REDESIGN DIRECTION — PREMIUM, NOT GENERIC

Define the target creative thesis, metaphor, composition, typography, palette, semantic tokens, materials, lighting, spacing, depth, and component behavior. Preserve recognizable brand equity unless the brief explicitly calls for rebranding.

Use liquid glass when it adds a meaningful spatial/material layer: floating nav, dock, segmented controls, dialogs, contextual chips, or overlays. Give it correct tint, controlled blur/saturation, specular edges, depth, and readable text. Keep primary content surfaces crisp.

For BEAST or HYBRID projects, consider the full tactile creative toolkit:

- Monumental behind-subject typography when it improves the hero.
- Interactive hero object with magnetic lean, pointer-tracked highlight, squish, morph, or direct manipulation.
- Elastic spring-driven navbar pill.
- Pull-to-split / drag-to-merge with gooey tether and tasteful droplets.
- Organic scroll wipes and chapter-based color-world transitions.
- Morphing feature/capability showcase.
- Tactile prompt chips and responsive micro-feedback.
- 3–6 coordinated color worlds where justified.
- Dynamic favicon sync and optional interaction-only micro-audio.

Do not remove good existing effects or useful creative elements merely because they are unusual. Audit them: keep, refine, replace, or remove with an explicit reason. Restore any previously deleted element that materially improves the concept and can be implemented reliably.

## 5. KEEP THE PRODUCT INTACT

Preserve unless a change is requested or a defect is demonstrated:

- URLs, routes, query parameters, deep links, navigation semantics, metadata, structured data, and SEO behavior.
- Forms, validation, auth, checkout, search, filters, settings, data models, API contracts, analytics, and third-party integrations.
- Supplied copy, legal language, product facts, brand assets, and content hierarchy.
- Keyboard access, focus behavior, reduced-motion support, and existing accessibility affordances.

Do not invent testimonials, customers, prices, metrics, awards, guarantees, integrations, or capabilities. Do not replace real workflows with clickable-looking mockups. If a backend/service is unavailable, label the limitation honestly and provide a useful state.

## 6. NO-QUALITY-COMPROMISE PERFORMANCE ENGINEERING

Treat performance and visual fidelity as co-equal acceptance criteria.

1. Measure the actual bottleneck on defined target device/browser/viewport.
2. Optimize delivery first: correct image formats/sizes, compression, responsive sources, preload only critical assets, lazy-load non-critical media, font strategy, caching, and code splitting.
3. Optimize execution: eliminate duplicate render loops, reuse shaders/materials/textures, batch particles, avoid per-frame allocation/layout work, virtualize heavy content, schedule work, and pause off-screen scenes.
4. Optimize memory: dispose GPU resources, revoke object URLs, remove listeners, cancel frames, and bound caches/particles/texture pools.
5. Preserve the composition and perceived fidelity. If a platform cannot support the same technique, implement a polished equivalent using SVG/Canvas/CSS or a pre-rendered asset without making the site look broken or cheap.
6. Never claim 60 FPS, improved Core Web Vitals, or faster load time unless actually measured. Report baseline and result, test conditions, and limitations.

Do not remove the key visual signature as the first performance fix. Do not use lower image resolution, crude placeholder geometry, or flattening as a generic optimization shortcut.

## 7. IMPLEMENTATION RULES

- Make deliberate, targeted changes inside the existing architecture.
- Keep design tokens and shared components consistent across affected pages.
- Every visible control must work; changed flows must retain correct state and outcomes.
- Provide loading, empty, error, success, validation, and disabled states where relevant.
- Use semantic markup, accessible names, focus management, keyboard operation, and meaningful alt text.
- Ensure touch gestures do not break normal scrolling.
- Respect `prefers-reduced-motion`; maintain a calm equivalent with full functionality.
- Verify WCAG AA contrast on actual backgrounds, including glass and theme transitions.
- Test narrow phones (320/360/390px), tablet, and desktop. Fix overflow, clipped text, overlap, and tiny controls.
- Keep all existing good visual details unless there is a reason to change them. The aim is a better product, not merely a different screenshot.

## 8. WORKFLOW — AUDIT, DESIGN, BUILD, VERIFY

**Phase A — Baseline:** Inspect the app and record pre-existing errors and core paths.

**Phase B — Audit:** Present the five most important evidence-based findings and proposed corrections.

**Phase C — Visual direction:** Define the target art direction, materials, components, motion, and responsive behavior.

**Phase D — Implement:** Complete the full agreed scope, including real functionality—not just the top fold.

**Phase E — Optimize:** Profile and remove waste while retaining visual quality.

**Phase F — Verify:** Run available build, typecheck, lint, and tests. Retest all changed controls and key journeys. Inspect mobile/desktop, keyboard, focus, reduced motion, contrast, and performance evidence where tooling allows.

**Phase G — Report:** State what changed, what was preserved, files touched, checks/commands and results, measured performance, and anything not verified.

## 9. DEFINITION OF DONE

The redesigned product is done only when it is significantly stronger visually and remains functionally intact. It must have premium art direction, readable content, coherent materials, responsive behavior, accessible controls, working flows, no dead controls, and passing available checks. Unverified items must be clearly disclosed.

Score these separately from 1–10: visual craft, originality, content clarity, interaction quality, task usability, accessibility, responsiveness, engineering, and measured performance. Fix categories below 9 where feasible. Never fabricate verification.
