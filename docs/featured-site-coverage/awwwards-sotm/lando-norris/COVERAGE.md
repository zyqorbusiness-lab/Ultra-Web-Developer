# Lando Norris - coverage

**Awwwards:** https://www.awwwards.com/sites/lando-norris - Site of the Month (its Site of the Day date is Nov 17, 2025, verified on its Awwwards page; SOTD score 8.18/10)
**Live site:** https://landonorris.com/
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Made by [OFF+BRAND.](https://www.awwwards.com/off-brand/) (per the Awwwards listing). Listed color palette: HEX #D2FF00 (lime) + HEX #111112 (near-black). Tags: Promotional, Sports, Web & Interactive, Colorful, 3D, Gestures / Interaction, WebGL, GSAP, Webflow. Screenshots in `screenshots/` are of the live site, taken for study with credit.

## What it is

Official platform for F1 driver Lando Norris (2025 McLaren Formula 1 Driver, site updated for his World Drivers' Championship). A Webflow-built, WebGL/GSAP-layered single-page experience: results and trackside content ("On Track"), campaigns and fan material ("Off Track"), helmet gallery ("Hall of Fame": Season, Discoball, Dark Glitter, Porcelain, Japan, Las Vegas, Chrome, Beachball, Basketball, Silverstone themes), store, partners and socials.

## Views captured

1. **Hero - contour field** (`screenshots/01-hero-contour-field.png`): near-white canvas filled with slowly drifting pale topographic contour lines (racing-track outlines as terrain). Serif/grotesque mixed "LANDO NORRIS" wordmark top-left, LN monogram center, lime "STORE" button + outlined menu button top-right, and a persistent bottom-left "NEXT RACE" card (circuit icon, "YAS MARINA GP", "MCLAREN F1 SINCE 2019" laurel badge).
2. **Dark olive interlude** (`screenshots/02-dark-olive-on-off-track.png`): the page flips to a dark olive section with giant clipped "...ON / OFF TRACK." type, editorial photos labeled by race ("QATAR, 2024", "MIAMI GP, 2024") and a serif pull-quote "It doesn't matter where you start, it's how you progress from there." signed with a lime signature.
3. **On Track / Off Track split** (`screenshots/03-on-off-track-split.png`): the site's core navigation as a two-column manifesto: left his lime Monster helmet over "ON TRACK - Most recent results, career stats and photos from trackside", right a profile portrait over "OFF TRACK - Campaigns, shoots and other such promotional materials for fans", each with a lime arrow chip. A lime hand-drawn scribble marks the active side.
4. **Store - World Champion** (`screenshots/04-store-world-champion.png`): "LANDO STORE" with giant condensed "WORLD DRIVERS' CHAMPION" headline, championship hoodie photo and a gold-foil "Champion Collection" card; lime "VISIT THE STORE" pill.
5. **Footer - Always bringing the fight** (`screenshots/05-footer-always-bringing.png`): dark olive footer framed by a full-bleed lime border: "ALWAYS BRINGING THE FIGHT." in mixed white/olive condensed type with lime signature, helmet portrait, PAGES links (Home, On Track, Off Track, Calendar, Store), FOLLOW ON (TikTok, Instagram, YouTube, Twitch), sponsor marquee (Google, Ralph Lauren, Android, Uber, LN, Quadrant, Bell, Tumi), "BUSINESS ENQUIRIES" lime pill.

## Animation / motion notes

- **Living contour background**: the topographic track-outlines field drifts continuously and responds to wheel input (pans even when the document doesn't scroll) - the site's ambient motion layer.
- **Fixed-shell hero, native-scroll body**: the hero composition (wordmark, monogram, NEXT RACE card) holds while the page beneath scrolls; document is ~16.5k px and scrolls natively.
- **Scroll-driven section flips**: light -> dark olive -> light transitions with clipped giant type reveals; exact GSAP trigger mechanics unverified.

## Design / UI / UX notes

- **Two-color discipline**: the whole brand is lime #D2FF00 on near-black/off-white; the lime is reserved for actions (STORE, arrows, signature, border frame) so every interactive element is the same unmistakable color.
- **Content taxonomy as the headline**: "ON TRACK / OFF TRACK" is both the site's information architecture and its biggest visual moment - navigation copy doubling as hero type.
- **Signature as brand mark**: his autograph in lime reappears as a section-signing device (quote, footer) - a personal touch that costs nothing and scales everywhere.
- **Sponsor marquee without clutter**: partner logos ride the footer edge as a quiet single-line marquee instead of a logo wall.
- **Persistent utility card**: "NEXT RACE" pinned bottom-left keeps the site's most-asked fact (when/where he races next) one glance away on every section.

## Unverified

- Exact SOTM month name (archive position 12; SOTD Nov 17, 2025 verified).
- Menu overlay contents, Calendar page, helmet Hall of Fame interactions, store PDPs, 3D/WebGL moments mentioned in tags (not reached in captured sections), mobile, reduced-motion.
