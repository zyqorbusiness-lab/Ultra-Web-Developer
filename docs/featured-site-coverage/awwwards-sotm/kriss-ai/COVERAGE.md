# Kriss.ai — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/kriss-ai
- Live URL: https://kriss.ai/
- Site of the Day: October 24, 2024 — score 7.45/10 (from the Awwwards page)
- Studio: Studio 28K INT (from the Awwwards page credits)
- Category tags: Business & Corporate, Technology, Startups, Illustration, Transitions, Storytelling, 3D, Interaction Design
- Awwwards highlights: Zoom Transition (Transition), Navigation Hover (Interaction), Hotspot Hover Interaction (Interaction)
- Awwwards color palette: `#D1CACC` + `#0F0F0F`
- Awwwards description: "Kriss.ai is an intelligent, AI-driven chatbot that provides insights and personalized care around the patient experience."
- Type: healthcare AI chatbot product site
- Captured: December 6, 2026, cloud browser (own screenshots). Site live but heavy: the renderer crashed twice during capture (fresh-browser recovery both times); 3 unique views secured.

## Verified on the live site (own captures)

1. `hero-dollhouse-3d.png` — hero: a 3D cutaway "dollhouse" of a clinic (reception, office, surgery rooms with tiny figures and furniture) floating among soft 3D clouds on the dusty-mauve palette color. Headline "Hi, I'm Kriss." with a blinking caret and a rotating audience word (observed rotating through "dentists" → "doctors" → "pharmacists" across captures). "Learn More" pill. Nav: Home / Setup / Plans / About / FAQ + black "Book Demo"; a "K" chat widget bottom right; "Scroll or click hotspots to explore the experience" hint bottom left.
2. `plans-pricing.png` — /plans: "Kriss.ai can elevate your operations..." statement, then pricing as an oversized figure: "$199 / Month" with "$500 Setup Fee" and expandable feature rows (24/7 Availability, Automated Documentation Generation) and a "Sign Up" button; clouds continue across the page.
3. `about-vision.png` — /about: "Committed to shaping a healthier tomorrow." with the same blinking-caret type treatment, then a ruled two-column "The Vision" text block; clouds persist.

Technical notes: pages are fixed-canvas experiences (document has no scroll height; `window.scrollTo` does nothing) driven by wheel input; synthetic wheel events advanced only the rotating hero word in this session. Routes visited: /, /plans, /about. Nav also offers /setup, /faq, /booking.

## Patterns worth borrowing

- Product metaphor as 3D diorama: the clinic dollhouse makes "AI for medical practices" tangible without stock photography.
- One atmosphere everywhere: the same clouds + single muted background color (`#D1CACC`) unify hero, pricing and about — near-black `#0F0F0F` reserved for text and the Book Demo button.
- Rotating audience word ("dentists / doctors / pharmacists") — one headline segmenting multiple customer types.
- Blinking text caret as a recurring brand motif (chatbot = typing).
- Pricing as display typography: the price is the biggest element on the page, features as ruled rows.

## Unverified / not covered

- Zoom Transition, Navigation Hover and Hotspot Hover Interaction (all three Awwwards highlights): transitions/hover effects not reproducible with synthetic input — unverified, not captured.
- The scroll/hotspot-driven dollhouse exploration ("Scroll or click hotspots to explore"): synthetic wheel events did not advance the scene; deeper hero scenes not captured.
- /setup, /faq, /booking routes — not visited.
- The "K" chat widget (the actual product demo) — not opened.
- All motion timing (stills only).
- Mobile layout, reduced-motion fallbacks.
- Exact SOTM month (not shown on the Awwwards detail page; not verified from the archive this pass).
- Renderer stability: page JS saturated the cloud-browser renderer twice (recovered on fresh browser); lower-end devices may struggle — observation, not a measured performance claim.
