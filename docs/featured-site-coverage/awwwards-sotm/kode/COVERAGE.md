# Kode Sports Club — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/kode
- Live URL: https://www.kodeclubs.com/ — live as of December 6, 2026, and still the awarded pre-opening build (the copy still says "a private Sports Club opening in New Cairo", matching the 2020 Awwwards description of a club "opening in Q2 2022"; the physical club's current status is not established)
- Site of the Month: November 2020 (official Awwwards winner article: https://www.awwwards.com/kode-sports-club-by-merci-michel-wins-site-of-the-month-november-2020.html)
- Site of the Day: November 26, 2020 — score 8.3/10 (Awwwards page; sub-scores 8.21 / 8.1 / 8.76 / 8.32)
- Studio: Merci Michel PRO (Awwwards page credits)
- Category tags: Sports, Animation, Fullscreen, 3D, Three.js
- Awwwards highlights: Customize your character (Other Element), Map navigation (Maps, video), Explore the club (Other Element, video), Immersive experience multi-disciplinary sports club (Other Element, video)
- Awwwards color palette: `#2779a7`, `#49c5b6`, `#FF9398`
- Awwwards description: "KODE is a multi-disciplinary sports club opening in Q2 2022 in New Cairo. KODE has an holistic program for every aspect of an athlete's development."
- Type: gamified 3D virtual tour (Three.js low-poly world) for a sports club's pre-opening marketing. Captured: December 6, 2026, cloud browser (own screenshots, own-session observation only). All screenshot files are genuine PNG (8-bit RGB, `.png` extension matches content; magic bytes verified locally on 6 Dec 2026).

## Verified on the live site (own captures)

1. `entry-wordmark-enter-circle.png` — entry screen on a white field: a giant blue rounded "KODE" wordmark, a pink "KODE SPORTS CLUB NEW CAIRO" strapline, and a single circular outlined "ENTER" button as the only control; a plain cookie notice line at the bottom.
2. `club-park-welcome-dialog.png` — inside the experience: a low-poly 3D park (green lawns, palm trees, mint balloon trees, giant soft blob sculptures in yellow/blue, white terraced steps, purple KODE flags, small stylized characters walking). A white dialog bubble reads "Welcome to Kode, a private Sports Club opening in New Cairo." over a dark blue patterned "NEXT" pill. Chrome: KODE wordmark top left, sound toggle bottom left, close X top right.
3. `avatar-fountain-personalize-dialog.png` — the tour walks to a fountain plaza where a purple avatar character (gold chain with K pendant, gold bracelet and socks, black shoes) waits; dialog: "But before you set off on the tour, let's take a moment to personalize your avatar..." with two pills: grey "MAYBE LATER" and patterned blue "LET'S DO IT!".
4. `avatar-closeup-club-building.png` — same step from a closer camera with the club building behind: the avatar idle in front of the fountain ring, banners with the K monogram, and the gradient sky (blue to mint) that tints the whole world.

## Verified from the DOM (text layer)

- Menu overlay entries: DASHBOARD, ABOUT US, BECOME A MEMBER, CHAT WITH US, E-MAIL, LEGAL, NAVIGATE.
- Achievement system toasts: "Achievement unlocked: Eco-friendly" with a "BACK TO THE CLUB" return.
- The guided intro is a four-step dialog chain (welcome, virtual-tour promise, "meet staff members, play mini-games, and unlock achievements to complete your quest", "tap or click the direction you want to walk").

## Patterns worth borrowing

- The club as a game map: instead of rendering the building, the site builds a low-poly theme-park version of it and lets you walk it — pre-opening marketing turned into exploration, with staff as characters and facilities as places.
- Quest framing for a tour: mini-games + unlockable achievements + a dashboard give a sales tour a progress loop ("complete your quest"), so visitors self-guide deeper than any scroll would take them.
- Avatar personalization as the onboarding payoff: the first act of the tour is making your character, which invests the visitor before any content is asked of them.
- One wordmark, one circle: the entry screen is a logo and a single ENTER button — the 3D world behind it is the whole pitch, so nothing competes with the door.
- Dialog bubbles as the UI voice: all guidance arrives as speech-bubble cards with one patterned pill action, keeping the 3D scene unobstructed and the tone playful.
- A restrained two-accent palette (blue + pink over white/mint) carried from the wordmark into flags, pills and buttons inside the 3D world.

## Unverified / not covered

- Character customizer (Awwwards highlight): the LET'S DO IT! step did not advance under synthetic clicks — the app reset to the entry screen — so the customization UI is unverified.
- Map navigation (Awwwards highlight): the map overlay was not reached; NAVIGATE menu entry unverified.
- Mini-games, the achievement list, the dashboard, ABOUT US / BECOME A MEMBER content, and chat — not entered.
- All motion (the low-poly world is animated in the live session but motion was not captured), sound (toggle present, not enabled), hover states, mobile layout.
- Whether the physical club opened and the site's pre-opening copy is simply frozen — not established.
- Independent live verification: not done — all captures are my own browser-session observations.
