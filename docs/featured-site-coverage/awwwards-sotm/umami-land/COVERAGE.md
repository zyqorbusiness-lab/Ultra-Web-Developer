# Umami Land — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/umami-land
- Live URL: https://umamiland.withgoogle.com/en — **site retired:** as of December 6, 2026 this URL redirects to the plain Google homepage (https://www.google.com/). Verified in my own browser session; the redirect target is captured in `live-url-redirects-to-google-home.png`.
- Awarded-build captures below come from the Internet Archive Wayback Machine (capture of 18 Jan 2022: https://web.archive.org/web/20220118030402/https://umamiland.withgoogle.com/en), credited to the Wayback Machine. The archived copy renders the landing screen only; the 3D region scenes did not render (assets missing in the archive), so most of the experience is documented from DOM text and Awwwards' own descriptions, marked accordingly.
- Site of the Month: February 2021 (official Awwwards winner article: https://www.awwwards.com/umami-land-by-google-wins-site-of-the-month-february-2021.html — "UMAMI LAND BY GOOGLE WINS SITE OF THE MONTH FEBRUARY 2021")
- Site of the Day: February 1, 2021 — score 8.23/10 (Awwwards page; sub-scores 8.49 / 7.58 / 8.75 / 8.1)
- Studio: Monks PRO (Awwwards page credits; the winner article titles it "by Google" — it is a Google brand experience)
- Category tags: Art & Illustration, Culture & Education, Food & Drink, Animation, App Style, Illustration, 360, 3D, Interaction Design, WebGL
- Awwwards highlights: "Discover Japanese cuisine on a virtual food trip" (Interaction, video), "Immersive Japanese cuisine with imaginative scenes and search Google for additional information" (UI Components, video)
- Awwwards color palette: `#2779a7`, `#49c5b6`, `#ECD06F`
- Awwwards description: "Discover Japanese cuisine on a virtual food trip. This WebGL experience teaches about a variety of trademark dishes so you know what's good when it's safe to go out again."
- Type: WebGL virtual food theme park for Google Search. Captured: December 6, 2026, cloud browser (own screenshots of the live redirect and of the Wayback-archived build; own-session observation only). All screenshot files are genuine PNG (8-bit RGB, `.png` extension matches content; magic bytes verified locally on 6 Dec 2026).

## Verified from captures (live redirect + archived build)

1. `live-url-redirects-to-google-home.png` — the current state of the awarded URL: navigating to umamiland.withgoogle.com/en lands on the standard Google homepage (search box, Google logo, "AI Mode" chip). The experience is retired.
2. `wayback-provenance-banner.png` — provenance capture: the Wayback Machine wrapper (banner + calendar) around the archived copy of 18 Jan 2022, 86 captures recorded between 17 Dec 2020 and 21 Nov 2026. Kept to document the source of the archived-build evidence.
3. `archived-landing-logo-search.png` — the awarded build's landing: a chunky 3D logotype "UMAMI LAND" (orange UMAMI over blue LAND) with a chopsticks-and-noodles mark above and a Japanese subtitle "テーマパーク" (theme park), a Google-style rounded search bar reading "Discover the joy of Japanese cuisine", and the Google logo beneath. White ground, app-like composition.
4. `archived-landing-rainbow-underline.png` — the same landing with the search bar's underline mid-animation in Google rainbow segments (red/yellow/blue), a small loading/progress flourish on an otherwise static screen. Capture-state: one frame of the animation.

## Verified from the archived DOM (text layer, not visuals)

- The app menu lists five themed regions: Main Rice Street ("You're here"), Long Valley, Sizzle Yokocho, Savory Bay, Sweet Kingdom — each with an info ("i") control and a "Go explore" button.
- Dish cards pair a playful one-line description with two CTAs, e.g. Onigiri: "Snack time! Grab this hand-formed, flavor-filled rice ball when you're on the go." with "LEARN MORE" and "NEAR ME" (the Google Search tie-in from the Awwwards highlight); Miso: "Soups, sauces, spreads and marinades…"
- Collectibles mechanic: "Animated Dishes 2 UNLOCK" and "Best Moment Wallpaper 1 UNLOCK" entries in the menu.
- A "washoku-en.pdf" link (a downloadable guide to Japanese cuisine) sits in the menu.
- A re-engagement line: "Don't forget to come back, We have a lot to explore!"

## Patterns worth borrowing (from the archived landing + documented structure)

- Search bar as the launch button: the whole site is framed as a Google search — one familiar control, and the query placeholder ("Discover the joy of Japanese cuisine") is the site's promise. Borrowable for any brand whose product IS a tool.
- Theme-park IA for educational content: five named "lands" (Main Rice Street, Savory Bay, Sweet Kingdom…) turn a taxonomy of dishes into places to visit, each with its own scene — the map metaphor makes depth explorable.
- Every fact ends in an action: dish cards pair the one-liner with LEARN MORE (search it) and NEAR ME (find it locally) — education wired straight into the product's core loops.
- Collectibles for retention: unlockable "Animated Dishes" and "Best Moment Wallpaper" give a reason to finish all regions, plus the explicit "come back" line.
- One illustrated 3D logotype carrying the whole brand on a white field — no hero image needed when the mark is the scene.

## Unverified / not covered

- The 3D region scenes themselves: the archive copy did not render them (missing assets), so all scene visuals, the 360/3D tags' actual content, transitions and motion are unverified — the Awwwards highlight videos describe them but were not captured.
- The search integration's real behavior (does LEARN MORE open Google results), the NEAR ME geolocation flow, the PDF download, and all unlock mechanics — DOM-visible only, not exercised.
- All motion, sound, hover states, mobile layout (the experience was mobile-first per its App Style tag — desktop capture only).
- Why and when Google retired the site (the redirect date is not established; Wayback shows captures into Nov 2026 but their content was not checked).
- Independent live verification: impossible — the site is retired; all site evidence is archived-copy observation.
