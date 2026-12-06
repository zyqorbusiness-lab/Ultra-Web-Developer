# Zentry — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/zentry
- Live URL: https://zentry.com/
- Site of the Month: August 2024 (from the official Awwwards SOTM archive: https://www.awwwards.com/websites/sites_of_the_month/)
- Site of the Day: August 28, 2024 — score 7.67/10 (from the Awwwards page)
- Studio: Resn PRO (from the Awwwards page credits)
- Category tags: Games & Entertainment, Web & Interactive, Startups, Colorful, Scrolling, Responsive, Sound-Audio, Storytelling, UI design
- Awwwards highlights: Products (Products), Homepage (Content), Branding (Logo, Design Systems), Prologue (Scroll), About (About Us)
- Awwwards color palette: `#000000` (1 color listed)
- Awwwards description: "Zentry is a collaborative content-rich universe overflowing with activities, assets, and experiences interconnected with games, social platforms, and brands."
- Type: web3/AI "Human-Agentic OS" platform site
- Captured: December 6, 2026, cloud browser (own screenshots). Site live but heavy: the renderer crashed once on load (recovered via fresh-browser move), and the preloader overlay never faded in this renderer — it was hidden via JS for the content captures (documented intervention).

## Observed on the live site (own captures, my browser only)

Scope note: these are observations from my own cloud-browser session only. They are not an independent live verification. A separate reviewer check saw the preloader still covering the page after scrolling and the product videos failing with media error code 4, so a full live visual comparison was not completed; this page's captures may not match what other browsers show.

1. `preloader-z-bolt.png` — preloader: black screen with the purple "Z" bolt mark. Note: this overlay (a fixed full-screen element, z-index 100) did not fade on its own within ~90 s in this renderer; it was manually faded via JS to capture the content beneath. On real devices the intro likely plays through — unverified.
2. `hero-particle-flower.png` — hero: black field with a large iridescent purple/blue particle-flower WebGL form; monospace copy "Enter the Human-Agentic OS — The substrate where life, data, and AI form a perpetual engine, compounding intelligence, capability, and value." Nav: ZENTRY wordmark, pill buttons PRODUCTS / WHITEPAPER, links ZTERMINAL / ABOUT / CONTACT. (DOM also carries a "REDEFINE" / "WELCOME TO ZENTRY — HUMAN LIFE POWERS AI AND AI EXPANDS HUMAN POTENTIAL" statement, scroll-linked; not captured painted.)
3. `products-zai-zterminal-cards.png` — Products section: lavender field with two oversized rounded cards — "zAI" ("An agentic AI layer powering a playable agent society, where agents evolves autonomously and with humans, driving AI advancement at scale and unlocking new forms of social networks, game arenas, and capital formation.") and "zTERMINAL" ("An agentic terminal for the open web, where human experience meets AI. Discover insights, capture opportunities, and monetize participation, data, and capital, all in one programmable interface.") — custom blocky logo type per product.
4. `footer-civilization.png` — footer: a black panel with a giant cropped "CIVILIZATION." headline, CONTACT US pill and purple 3D shapes, above a purple-gradient footer with link columns: EXPLORE (Home, About, Contact), PRODUCTS (zTerminal, zData, zAI, Radiant, Zigma), FOLLOW US (Discord, X, Youtube, Medium), RESOURCES (Media Kit), "©ZENTRY 2025. ALL RIGHTS RESERVED" and PRIVACY POLICY.

Technical notes: the page scrolls natively (document height ~17.4k px), but scroll-linked 3D/canvas sections did not paint under synthetic scrolling in this renderer — two scroll positions captured blank lavender/transition frames (not kept). The Sound-Audio tag suggests sound design; not tested.

## Patterns worth borrowing

- A named cosmology of products: zAI, zTerminal, zData, Radiant, Zigma — one prefix system making a product family legible at a glance.
- Product cards as oversized rounded panels with custom blocky logotypes and monospace descriptions (Product highlight, captured).
- Manifesto-first hero: a single sculptural WebGL form + one monospace mission paragraph, no carousel.
- Footer as finale: giant cropped "CIVILIZATION." statement panel before the link columns.
- Monospace body type against display blocky logos — machine/human duality matching the "Human-Agentic OS" pitch.

## Unverified / not covered

- Prologue (Scroll highlight): the scroll-driven intro sequence did not paint under synthetic scrolling — unverified, not captured.
- The "REDEFINE / WELCOME TO ZENTRY" statement section (in DOM, scroll-linked; not captured painted).
- Branding highlight detail, Homepage highlight specifics beyond what is shown above, About page content, Products dropdown items, WHITEPAPER, ZTERMINAL.
- The preloader's intended end state (overlay never faded in this renderer; hidden via JS as a documented intervention).
- Blank lavender/transition regions at some scroll depths — scroll-linked 3D sections that did not paint in this renderer.
- Sound design (Sound-Audio tag) — not tested.
- All motion timing (stills only).
- Mobile layout, reduced-motion fallbacks.
- Independent live verification: not done. Reviewer reported the preloader still covering after scroll and product video media error code 4 in their check; my captures are scoped to my own session.
