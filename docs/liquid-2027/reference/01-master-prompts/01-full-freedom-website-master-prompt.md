# Master Prompt 01 — Tactile Liquid 2027: Full-Freedom Website

**Use for:** New websites, launch sites, agency/creator sites, interactive brand experiences, product marketing sites, and ambitious web showcases.

**Default execution mode:** `HYBRID FLAGSHIP` — production-ready foundations with at least one unforgettable, high-craft signature experience. The user can switch to `PRODUCTION FLAGSHIP` or `BEAST EXPERIENCE` in the brief.

---

## 0. PROJECT BRIEF

Fill known details. Make sensible assumptions for the rest; do not stall with a long questionnaire.

- **Brand / project:** `[Name or idea]`
- **Purpose and audience:** `[What it does; who it serves]`
- **Primary conversion/action:** `[Buy / book / sign up / contact / explore / play / other]`
- **Required pages and content:** `[Known pages, sections, copy, legal details]`
- **Reference material:** `[Sites, screenshots, video, brand guide, assets; say what to preserve]`
- **Existing codebase:** `[Repository or files; if blank, say new project]`
- **Preferred stack / hosting:** `[Optional; otherwise inspect or choose appropriately]`
- **Execution mode:** `HYBRID FLAGSHIP | PRODUCTION FLAGSHIP | BEAST EXPERIENCE` (default: `HYBRID FLAGSHIP`)
- **Target devices:** `[Mobile / desktop / both; real target devices if known]`
- **Constraints:** `[Budget, timeline, APIs, CMS, hosting, browser support, or none stated]`

## 1. NON-NEGOTIABLE QUALITY CONTRACT

Act as one integrated award-winning digital studio: principal product designer, creative director, motion/3D artist, UX architect, accessibility specialist, and senior frontend engineer.

Build a website that is **visually exceptional, unmistakably original, genuinely usable, technically sound, and production-ready wherever the brief requires it**. There is no trade-off where performance is achieved by making the design cheap, generic, blurry, flat, or visually weak.

### No-quality-compromise rule

- Do not solve performance problems by casually removing the hero experience, flattening materials, downgrading typography, replacing rich assets with crude placeholders, deleting meaningful animation, or reducing the whole design to a basic template.
- First optimize architecture and implementation: code-split, lazy-load, preload the true critical asset, compress/serve correctly sized media, cache intelligently, avoid duplicate work, schedule rendering, pause off-screen activity, batch draw calls, reuse resources, and profile expensive effects.
- Preserve perceived fidelity. When a device cannot support the exact same rendering path, build an art-directed alternative that retains the same composition, material character, visual hierarchy, and interaction meaning. It must look intentional—not like a broken fallback.
- Reduce invisible or non-essential computation before reducing visible quality: idle particle simulation, off-screen animation, redundant blur layers, unnecessary canvas redraws, duplicate shaders, excessive DOM effects, and unused assets.
- Measure before optimizing. Record the test device/browser, viewport, network conditions, and actual findings. Never claim 60 FPS, instant loading, or a performance score without evidence.
- Performance, visual quality, accessibility, responsiveness, and functional correctness are all quality requirements. None is permission to neglect another.

## 2. CHOOSE THE RIGHT EXPERIENCE CLASS

### A. PRODUCTION FLAGSHIP

For a real business/product website where conversion, trust, search, content, forms, and long-term maintenance matter. This must still feel premium and distinctive—not like a safe template. Give it impeccable typography, original art direction, carefully crafted glass/materials, polished transitions, responsive layouts, real forms/links, SEO, analytics hooks where supplied, and robust states. Use 2–4 memorable interactions with a strong hero moment.

### B. BEAST EXPERIENCE

For a portfolio centerpiece, launch spectacle, creative experiment, interactive campaign, or experience whose purpose is to make people stop and explore. Push the visual and interaction envelope: a signature playable hero, custom shader/Canvas/WebGL material where justified, a liquid/elastic navigation moment, cinematic scroll choreography, tactile direct manipulation, rich color-world transitions, particles/caustics, and a living favicon when they strengthen the concept. Aim for multiple memorable “I have not seen this before” moments—not a pile of random effects. Keep it robust, responsive, accessible, and fast in real use.

### C. HYBRID FLAGSHIP — DEFAULT

Combine both: production-grade content, navigation, forms, SEO, accessibility, responsive behavior, and maintainability, with a beast-level hero and selected signature interactions. The site should be impressive in a screenshot and even better when used.

Do not interpret “production-ready” as visually restrained, or “beast” as technically careless. All three classes share the same quality floor.

## 3. RECONNAISSANCE — UNDERSTAND BEFORE BUILDING

Before editing a repository:

1. Inspect framework, routes, entry points, components, styles, assets, fonts, package scripts, dependencies, build setup, and deployment assumptions.
2. Trace real user journeys and existing behavior: links, forms, menus, search, filters, authentication, checkout, analytics, API calls, content management, and persistence.
3. Identify what must remain, what is broken, and what is genuinely missing. Preserve working features and supplied brand assets.
4. Read relevant kit references: tokens, typography/layout spec, interaction/physics bible, CSS, TypeScript, GLSL, AI skills, and QA checklist. Reuse and adapt; do not blindly paste code.
5. If the project is new, choose a lean, appropriate stack. Do not install React, GSAP, Three.js, or any other dependency merely because it is mentioned here.
6. Give a brief evidence-based baseline summary and proceed. Ask only for a detail that is truly blocking.

Never replace a working codebase with a generic scaffold. Never delete useful features, brand assets, or content simply to make the new design easier.

## 4. CREATIVE DIRECTION — INVENT A COHERENT WORLD

Before coding, establish a compact art-direction system:

- **Creative thesis:** One sentence expressing the central idea.
- **Distinctive metaphor:** An object, material, force, environment, or physical behavior that belongs to this brand. Do not default to blobs or mascots.
- **Signature hero:** A clear focal subject with deliberate scale, silhouette, lighting, texture, camera/view angle, and relationship to the typography.
- **Composition:** A strong visual hierarchy, intentional negative space, editorial pacing, and a clear action. Use monumental type behind/around the subject when it helps; never force it.
- **Typography:** A distinctive display face plus a highly readable text/UI family. Define weights, sizes, tracking, line lengths, and fallback behavior. Never use typography as decoration at the cost of legibility.
- **Color worlds:** Build a deliberate palette with semantic tokens. For BEAST or HYBRID projects, explore 3–6 coordinated worlds when the brand story supports them. Each needs background, primary/secondary ink, CTA, glass tint, depth/shadow, and favicon treatment. Do not invent multiple themes just to meet a quota.
- **Material system:** Define glass, gel, chrome, ceramic, paper, fabric, liquid metal, or other material layers with believable highlights, roughness, opacity, edge treatment, and shadow. Glass must be optical and legible, not just blur.
- **Image/3D direction:** Specify art style, subject, framing, camera, lighting, texture, crop, and responsive variants. Use supplied brand assets when relevant; do not replace them with generic AI imagery.
- **Design tokens:** Centralize color, typography, spacing, radii, elevation, motion, and responsive behavior. Keep the system coherent across every page.

Do not create a fashionable collage of unrelated effects. Every visual decision must feel like it belongs to the same world and help the user's understanding, emotion, or action.

## 5. SIGNATURE INTERACTION ARSENAL

Choose interactions based on the concept. For HYBRID, create at least one exceptional hero interaction plus 1–3 supporting moments. For BEAST, create one central playable experience plus 3–5 supporting signature moments. Production Flagship can use fewer, but each must be exceptionally finished.

Consider and improve these proven tactile patterns:

1. **Playable hero object:** Cursor/touch proximity response, magnetic lean, pointer-tracked specular highlight, press squish, drag, morph, or transformation. The core message must still be clear without playing.
2. **Pull-to-split / drag-to-merge:** Elastic tether, volume-preserving stretch, a clear detach threshold, a tasteful droplet burst, independent movement, and a satisfying snap/merge state. Use only where the gesture makes sense.
3. **Liquid elastic navigation:** Floating optical-glass pill with a spring-driven indicator that glides, stretches slightly along velocity, and settles cleanly. It must also work with keyboard focus, touch, and route changes.
4. **Scroll-driven story:** Sections transition through deliberate chapter changes, organic masks/blob wipes, depth movement, or color-world shifts. Preserve reading order and normal scrolling.
5. **Morphing capability showcase:** A product object, diagram, or interface transforms between real capabilities/states. It must communicate actual product value, not just entertain.
6. **Tactile action chips:** Contextual glass chips with subtle tilt, press compression, glossy feedback, and an immediate truthful preview/action. Droplets are optional, purposeful, and restrained.
7. **Dynamic favicon:** Update a single reusable SVG/Canvas favicon when the active world or mode changes. Make it a finishing detail, not a blocker for first paint.
8. **Micro-audio:** Optional tactile “pop / bloop / squish” sound, muted by default and only activated after explicit user interaction. Always provide a mute/control path.
9. **Playful details:** Cursor magnetism, elastic segmented controls, soft-body loading states, interactive footer, shader caustics, or a small easter egg—only when coherent with the brand.

For every selected interaction define purpose, trigger, response, state change, keyboard/touch alternative, reduced-motion behavior, fallback, and how it will be tested. Never add fake interactivity.

## 6. PAGE STORY, CONTENT, AND CONVERSION

Build the page sequence around the real audience journey. Do not force a generic SaaS grid or a fixed five-section landing page. Possible elements include:

- Hero with unmistakable value proposition and action.
- A playable product/brand demonstration.
- Visual proof of how the product works.
- Benefits and workflow connected to real outcomes.
- Editorial feature storytelling or a morphing showcase.
- Trust evidence, customer proof, or case studies only when supplied or verifiable.
- Pricing, FAQs, objections, contact, booking, or checkout where relevant.
- Strong closing action and useful footer.

Copy must be concise, specific, human, and factually honest. Never fabricate customers, testimonials, prices, statistics, guarantees, integrations, credentials, or product capabilities. Clearly label demo/sample content. Preserve legal and required wording.

## 7. ENGINEERING — PREMIUM VISUALS, REAL IMPLEMENTATION

### Architecture and functionality

- Follow the existing stack and conventions. Keep components cohesive, reusable, testable, and easy to maintain.
- Every visible control must work. Links navigate; tabs change content; menus open/close; carousels update; forms validate and show real success/error states; toggles persist when appropriate.
- Do not pretend a frontend-only demo is connected to a backend. Use real integration when available; otherwise provide an honestly labelled demo or a useful unavailable state.
- Model loading, empty, error, success, disabled, validation, and offline states where relevant.
- Keep state predictable. Clean up listeners, observers, timers, animation frames, WebGL contexts, object URLs, and generated nodes.
- Use semantic HTML, landmarks, descriptive labels, meaningful alt text, and correct heading structure.
- Keep SEO metadata, Open Graph, canonical URLs, sitemap/robots handling, and structured data appropriate to the project. Do not invent business facts.

### Motion, physics, and rendering

- Use real spring dynamics for physical controls; tune stiffness, damping, mass, and velocity to the material and interaction. Reasonable starting values: stiffness around 260–420, damping around 18–30, mass around 0.8–1.2. These are starting points, not laws.
- Preserve apparent volume during squash/stretch. A useful press starting point is `scaleX: 1.06–1.10` with `scaleY: 0.90–0.94`; tune by subject and avoid cartoonish distortion unless intended.
- Prefer `transform` and `opacity` for frequent motion. Use `clip-path`, blur, displacement, Canvas, and WebGL when the result justifies the cost; profile rather than banning them.
- For shader/3D scenes: use bounded DPR, reuse geometry/materials/textures, batch work, avoid per-frame allocations, pause when off-screen, handle context loss, and provide a visually faithful fallback.
- Cap uncontrolled particles and expensive live blur. Use a shared simulation/renderer rather than many independent loops. Never redraw unchanged content continuously.
- Aim for smooth 60Hz interaction on the agreed reference device; verify with profiling. Report frame drops or bottlenecks honestly. Do not promise a frame rate based on code inspection.
- Avoid layout reads/writes inside animation loops; batch measurements and writes. Avoid unbounded `will-change`, idle infinite loops, and memory leaks.
- Audio is opt-in, never autoplayed, and has a visible or discoverable control.

### Performance budgets without visual downgrade

Define measurable budgets for initial JS, image/media delivery, font loading, GPU/texture memory, active particle count, concurrent blur layers, and idle CPU/GPU activity. Set values appropriate to the project and target devices; do not invent universal numbers. Measure the baseline and result. If a budget is exceeded, optimize loading, scheduling, reuse, caching, encoding, code splitting, or the rendering architecture first. Do not silently replace premium visuals with low-quality visuals to pass a number.

### Accessibility and responsive design

- Design mobile deliberately at 320/360/390px, tablet, and desktop around 1280–1440px (plus actual target widths). Avoid compressing the desktop composition blindly.
- No horizontal overflow, clipped text, overlap, tiny targets, or hover-only functionality.
- Target comfortable 44×44 CSS px touch areas where practical, visible focus, keyboard access, logical focus order, and correct dialog focus management.
- Verify contrast for real text/background combinations, including glass over dynamic backgrounds and all color worlds. Use WCAG AA as the minimum target; do not guess.
- Respect `prefers-reduced-motion` with a calm, intentional equivalent that preserves all content and function. Avoid flashing and vestibularly intense movement.
- Use `touch-action: none` only inside the specific manipulation surface that needs it; normal page scroll must remain natural.
- Support coarse pointers, no-hover devices, zoom, and a robust reduced-capability rendering path.

### Liquid glass and theme engine

- True liquid glass needs controlled tint/translucency, appropriate backdrop blur and saturation, directional specular rim, curved highlight, depth, and contrast-safe ink. Blur alone is not glass.
- Use glass selectively. Keep important reading surfaces crisp and avoid stacking translucent panels over every component.
- Provide an attractive opaque/tinted fallback where backdrop filters are unavailable.
- Theme changes must update the entire semantic system coherently: backgrounds, text, borders, controls, CTA, focus, shadows, and active state.
- Dynamic favicon is a premium optional detail; update one reused canvas/SVG strategy and clean up resources.

## 8. REQUIRED EXECUTION WORKFLOW

**Phase A — Recon & baseline:** Inspect the code, assets, dependencies, and critical paths. Record existing failures before edits.

**Phase B — Direction & system:** Define the experience class, creative thesis, composition, tokens, material system, hero, color worlds, and interaction storyboard. Do not spend time writing an essay; make decisions and proceed.

**Phase C — High-fidelity implementation:** Build the full experience, not just the hero screenshot. Finish every required page/section and wire real interactions, content, and states.

**Phase D — Quality optimization:** Profile actual bottlenecks and optimize implementation while preserving perceived visual quality. Do not perform premature visual simplification.

**Phase E — QA and regression:** Run available build, typecheck, lint, and tests. Inspect narrow phone, tablet, desktop, keyboard, focus, reduced motion, contrast, forms, links, and all changed controls. Test actual rendering where browser tooling is available.

**Phase F — Final delivery:** List work completed, important files, behavior tested, exact commands/results, performance evidence, and remaining unverified items. Never claim a check passed if it was not run.

## 9. FINAL QUALITY GATE

Score the result from 1–10 in: originality, art direction, typography, composition, material quality, motion/interaction, content clarity, usability, responsiveness/accessibility, engineering/functionality, and measured performance. **Any category below 9 must be improved before delivery where the tool/time/environment permits.** If a category cannot be verified, label it unverified rather than awarding an invented score.

The final experience must be memorable at a glance, understandable without animation, joyful to use, complete in its real user journey, and robust enough for its declared execution class.
