# Immersive Garden website — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/immersive-garden-website
- Live URL: https://immersive-g.com/
- Site of the Month: January 2025 (from the official Awwwards SOTM archive: https://www.awwwards.com/websites/sites_of_the_month/)
- Site of the Day: January 7, 2025 — score 8/10 (from the Awwwards page)
- Studio: Immersive Garden (from the Awwwards page credits)
- Category tags: Web & Interactive, Experimental, Animation, 3D, Gestures / Interaction, UI design, Project Page, Contentful
- Awwwards highlights: Projects Listing (Layout), Contact, Sections (Content), Bas-relief (Interaction), Rapid Scroll feature (Scroll), Menu Transition (Transition)
- Awwwards color palette: `#000000` + `#C2C2C2`
- Type: studio portfolio site (digital experiences studio)
- Captured: December 6, 2026, cloud browser (own screenshots). Note: the site crashed the first browser lease on load (heavy WebGL); captures are from a fresh lease on the same day.
- Tech claim on the Awwwards page: Contentful listed as a tag; not verified beyond that.

## Verified on the live site (own captures)

1. `preloader-counter.png` — preloader: light gray screen with the IG monogram, "IMMERSIVE GARDEN — Innovative digital experiences studio" and a numeric load counter (captured at 100).
2. `hero-bas-relief-white.png` — hero: white-on-white bas-relief floral sculpture filling the screen (Bas-relief highlight), "Innovative digital experiences studio" centered, Menu top right, "See all projects" bottom left, "Scroll down" hint; the relief scene rotates between compositions (a second capture shows a bird among flowers).
3. `projects-preloader-state.png` — the /projects route runs the same preloader (counter at 34) before revealing content. Observed on the homepage and /projects routes only; whether every route transition goes through the loading state is unverified (the 18 individual project pages were not visited).
4. `projects-listing.png` — /projects: minimal two-column index, small gray category labels (Web Experience, E-Shop, Corporate) set against large serif project titles: Amazon New World, Artisans d'Idées, Aten7, Cartier End of Year 23, Chartogne Taillet, Cartier in Time, Cartier Watches and Wonders 24, Dioriviera, Gleec, Longines Spirit Zulu Time, Louis Vuitton VIA, Masar Destination, Midwam and more; "Back" centered at top (Projects Listing highlight).
5. `menu-ink-wipe-transition.png` — Menu click triggers a black ink/fluid wipe spreading from the top-right across the relief hero (Menu Transition highlight, mid-state).
6. `menu-black-marble-relief.png` — the transition resolves to a full-screen black marble bas-relief (a peacock among branches) with "Close" top right — the menu backdrop is a dark twin of the hero relief.

Project URLs read from the DOM: /projects/louis-vuitton-1, david-whyte-experience, cartier-end-of-year-23, chartogne-taillet-1, cartier-in-time, aten7, gleec, dioriviera-1, longines-zulu-time, masar-destination, midwam, omega-space, orano, prior-holding, artisans-d-idees, cartier-watches-and-wonders-24, girard-perregaux-casquette-1, hatom. Socials: X (x.com/Immersive_g), Instagram (immersive_g), LinkedIn (company/immersive-garden).

## Patterns worth borrowing

- Signature material: one sculpted bas-relief asset, re-lit and recomposed per scene (white hero, black menu) — a single 3D investment carries the whole identity.
- Menu as a cinematic transition: ink-wipe into a dark marble relief instead of a panel; navigation as a scene change.
- Preloader as brand moment: numeric counter + logotype on every route.
- Portfolio index reduced to type only: category micro-labels vs. large serif titles, no thumbnails.
- Palette discipline: strictly black / warm gray (`#000000` + `#C2C2C2`), letting the relief shading do the work.

## Unverified / not covered

- The menu's actual link content (Contact, etc.): the overlay backdrop captured, but its links did not render in time in this renderer — unverified.
- Contact section (Awwwards highlight) — not reached; unverified.
- Rapid Scroll feature, scroll behavior and all 3D interaction/gesture details — stills only, nothing timing-verified.
- Individual project pages (18 URLs listed above).
- Sound ("Click to enable sound" hint seen during the menu transition) — not tested.
- Mobile layout, reduced-motion fallbacks.
- Whether every route transition goes through the loading state (observed only on the homepage and /projects routes; the 18 individual project pages were not visited).
