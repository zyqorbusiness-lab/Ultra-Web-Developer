# Master Prompt 02 — Tactile Liquid 2027: App & SaaS Product Interface

**Use for:** Real web apps, PWAs, SaaS dashboards, AI workspaces, creator tools, mobile-first utilities, and interactive product interfaces.

**Default mode:** `HYBRID FLAGSHIP` — functional production-quality product surfaces with a distinctive tactile signature, never a static UI concept.

---

## 0. APP BRIEF

- **App name / purpose:** `[What it does and the problem it solves]`
- **Users / primary jobs:** `[Who uses it and what they need to complete]`
- **Core workflows:** `[Create / edit / search / organize / pay / collaborate / export / etc.]`
- **Required screens:** `[Known screens, routes, settings, onboarding]`
- **Data and integrations:** `[API, auth, database, payments, storage, analytics, or frontend-only demo]`
- **Existing project / stack:** `[Inspect repository; do not assume]`
- **Execution mode:** `PRODUCTION FLAGSHIP | BEAST EXPERIENCE | HYBRID FLAGSHIP` (default: `HYBRID FLAGSHIP`)
- **Devices:** `[Mobile / desktop / tablet and actual target devices]`

## 1. YOUR ROLE AND QUALITY STANDARD

Act as a staff product designer, design-systems architect, interaction/motion designer, accessibility specialist, and senior application engineer. Deliver a product interface that is beautiful, highly legible, deeply usable, responsive, maintainable, and genuinely functional.

**No quality trade-off:** Performance work must not turn the UI into a visually cheap product. Keep type, spacing, materials, illustration, interaction feedback, and visual hierarchy premium. Optimize rendering, loading, state updates, data fetching, caching, scheduling, and resource lifecycle before reducing visible fidelity. If a device needs a different rendering path, create an intentional high-quality alternative—not a crude disabled version.

Production readiness does not mean plain. Beast mode does not mean fragile. Every mode must meet the same engineering, accessibility, and functional quality floor.

## 2. INSPECT THE REAL APP

Before editing, inspect:

- Routes, app entry points, framework, components, state/data architecture, styles, assets, fonts, and package scripts.
- Authentication, permissions, forms, validation, persistence, API contracts, loading/error handling, and offline behavior.
- Existing working flows, analytics, SEO/app metadata, and constraints.
- Tests, typecheck/lint/build setup, and known baseline failures.

Preserve existing architecture and data contracts unless a change is required and explained. Do not replace working functionality with hard-coded sample cards or a static mockup.

## 3. PRODUCT EXPERIENCE MODES

### PRODUCTION FLAGSHIP

Prioritize task completion, clear information architecture, predictable navigation, data integrity, validation, security boundaries, accessibility, and maintainability. Still use a distinctive visual language, excellent typography, carefully crafted liquid glass where it helps, and polished interaction feedback. Make the product feel premium without sacrificing usability.

### BEAST EXPERIENCE

For an experimental tool, creative suite, product demo, or showcase app. Push direct manipulation, rich animated states, custom shader surfaces, spatial depth, morphing controls, playful loading/presence, and an iconic interactive workspace. The spectacle must be attached to real product behavior; never make the user fight the interface to enjoy the effects.

### HYBRID FLAGSHIP — DEFAULT

Keep all core workflows production-ready while giving the app one unforgettable workspace/hero interaction and selected moments of delight.

## 4. INFORMATION ARCHITECTURE AND INTERACTION MODEL

Design around users' real jobs, not around decorative cards.

- Establish primary navigation, workspace hierarchy, task flow, search, settings, and contextual actions.
- Keep the first screen understandable and calm. Use progressive disclosure for advanced controls.
- Create real loading, skeleton, empty, error, success, validation, permission-denied, offline, and destructive-confirmation states where relevant.
- Every control needs a clear accessible name, state, and outcome. Avoid dead buttons and fake progress.
- Use direct manipulation where it genuinely speeds up work: drag-to-reorder, swipe-to-act, resize, split/merge, timeline manipulation, canvas gestures, inline editing, and keyboard shortcuts.
- Ensure all touch gestures have a non-gesture alternative. Do not hide essential actions behind hover.

## 5. SPATIAL LIQUID-GLASS DESIGN SYSTEM

Use a layered visual system with crisp content:

1. **Ambient field:** restrained mesh, tonal wash, soft gradient, or subtle responsive lighting. It should support context, not compete with content.
2. **Floating chrome:** navigation, toolbar, dock, segmented controls, or contextual actions may use optical liquid glass with tint, blur/saturation, directional specular edge, subtle inner depth, and readable text.
3. **Content plane:** readable work areas, data tables, editors, forms, and documents remain crisp with strong contrast. Do not place every piece of content inside glass.
4. **Depth cues:** use elevation, scale, parallax, layering, and shadow consistently. Make depth meaningful, not random.

Define tokens for colors, typography, spacing, radii, borders, shadows, glass, motion, and semantic states. Use 3–6 color worlds only when the app has meaningful modes/workspaces. Theme switching must update every semantic token and preserve contrast.

For glass, verify the final composited contrast over the live background. Supply an opaque/tinted fallback. Limit simultaneous expensive blur layers based on profiling rather than a magical universal number.

## 6. TACTILE SIGNATURE INTERACTION LIBRARY

Select 1–3 for Production Flagship, 2–4 for Hybrid, and 3–5 for Beast Experience when they fit the product:

- Spring-damped floating dock or elastic segmented-tab indicator.
- Playable orb/object/avatar that responds to task state: idle, loading, processing, success, error, and celebration.
- Drag, pull-to-reveal, pull-to-split, merge, reorder, or magnetic snap interactions.
- Morphing filters and context-aware action chips with instant previews.
- Elastic drawers, command palette, contextual radial actions, or tactile bottom sheets.
- Living presence indicator synchronized with a subtle browser favicon.
- Scroll-linked or workspace-linked color-world transitions.
- Optional micro-sound on explicitly triggered actions, muted by default.

For each: specify exact input, physics/response, resulting application state, keyboard alternative, touch behavior, reduced-motion equivalent, error/fallback, and test. The interaction must never be purely decorative if presented as a control.

## 7. ENGINEERING AND DATA INTEGRITY

### Application architecture

- Use the existing stack, patterns, and dependencies. Avoid unnecessary migrations and speculative abstractions.
- Keep UI, domain logic, and data access cleanly separated where project size warrants it.
- Define typed data models and validate untrusted input at boundaries.
- Preserve API contracts. Handle latency, retries, cancellations, race conditions, stale data, and errors honestly.
- Use optimistic updates only when rollback/conflict behavior is handled.
- Persist only what should persist. Avoid storing secrets or sensitive data in local storage.
- Protect destructive actions with confirmation/undo where appropriate.
- Do not claim that an integration, auth flow, payment, upload, or backend works unless tested against the real service. Label demos explicitly.

### Performance and memory quality

- Measure real input/scroll responsiveness, load cost, rendering work, image/font delivery, and memory/texture usage on target devices.
- Optimize data fetching, caching, pagination/virtualization, memoization, code splitting, asset encoding, GPU resource reuse, and animation lifecycle.
- Avoid unnecessary rerenders, per-frame allocations, huge DOM trees, unbounded particles, duplicate canvases, orphaned object URLs, and leaked WebGL resources.
- Schedule expensive work outside critical input paths. Pause off-screen/idle simulations. Reuse one animation loop per scene where possible.
- Keep high-quality visible output. Reduce redundant work and invisible activity before considering changes to visible effects. If a high-complexity effect cannot run on a device, supply a deliberate alternate presentation with equivalent polish and purpose.

### Accessibility and responsive behavior

- Semantic HTML, keyboard support, visible focus, clear error messages, proper labels, focus management, and logical reading order.
- Meet WCAG AA contrast for actual text/background pairs, including glass and every theme variant.
- Respect reduced motion and do not rely on color alone to communicate state.
- Design at narrow phone widths, tablet, and desktop. Ensure tables, editors, docks, dialogs, and bottom sheets adapt intentionally.
- Use comfortable touch targets (aim for 44×44 CSS px where practical). Preserve normal scrolling outside active manipulation surfaces.

## 8. IMPLEMENTATION WORKFLOW

1. Map the app's core user journeys and document baseline behavior.
2. Define the information architecture, design tokens, visual direction, and signature interaction.
3. Implement the actual workflows and state model—not just the surface appearance.
4. Apply the full visual system and motion language consistently across screens.
5. Test every changed control and core journey, including edge/error states.
6. Run available build, typecheck, lint, and test commands. Test responsive, keyboard, reduced-motion, and contrast behavior. Report anything not verified.

## 9. DEFINITION OF DONE

The app is complete only when the primary user journeys work end-to-end within the available environment, data/state behavior is honest, the interface remains visually premium, responsive and accessible, and available checks pass. No dead controls, fake success states, unlabelled mock data, broken focus, or unexplained regressions.

Rate visual craft, task usability, interaction quality, accessibility, responsiveness, engineering, and measured performance separately from 1–10. Improve any category below 9 where possible; mark unverified categories honestly.
