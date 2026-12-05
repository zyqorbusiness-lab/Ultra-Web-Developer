---
name: pinterest-reference-research
description: Pinterest first for EVERYTHING in an edit — references and the actual files for music, sfx, b-roll, subject, effects and background — downloaded into the project with the pin logged.
when_to_use: the first step of every video edit; "find references", "get sfx / music / b-roll / overlays for this edit"
license: MIT (text). Downloaded pin media stays in the user's project folder, never in this repo.
version: 3.1.0
---

# Pinterest for everything (v5.3)

Sujon, Nov 3 2026: "Background music se b roll subject sound effects har ek chiz pinterest se le" · "Sab use kar pinterest se".

1. Search per category (examples): music "lofi beat reel", "cinematic background music" · sfx "whoosh sound effect",
   "ui click sound", "riser transition sound", "sfx pack video editing" · b-roll "<topic> b roll", "laptop desk aesthetic video" ·
   subject "phone mockup hand video", "talking head framed reel" · effect "light leak overlay", "film grain overlay",
   "paper tear transition" · background "paper texture background", "beige gradient background video".
   Agents on Tab's box: `node skills/reference-to-video/kit/pinterest_refs.mjs "<topic>" 16 --scope=videos` (read-only, signed-in
   Browserbase context; writes pins.json + contact sheets). On a PC: search in the browser and paste the pin links.
2. Download best quality first, straight into the project:
   `python3 skills/reference-to-video/kit/pin_download.py <pin_url> --cat <music|sfx|broll|subject|effect|background> --project projects/<topic>
    [--breakdown refs_breakdown/<ref>/breakdown.json] [--name whoosh] [--clip 3.2-4.1] [--original]`
   → `assets/pinterest/<cat>/…`, `assets_log.json`, `SOURCES.txt` (pin link, creator, original link).
3. Pins are often reposts: the `original` link in the log is where the first upload lives (worth a look).
4. Render with `ZQ_SFX_DIR=projects/<topic>/assets/pinterest/sfx` so Pinterest sounds are used first.
5. Gate: a pin logged for all 6 categories (qc_v5.py F12; F7 checks each sound's source is logged).
6. Skip any pin whose look is purple / violet / blue neon / cyan glow — learn the motion, never the palette.

All references used so far, with TAKE/SKIP: `skills/reference-to-video/kit/REFERENCE_LINKS.html`.

## Query table — search terms per design need (website builds)

Search for the *need*, not the vibe. One row per need; run 2–3 queries,
open the best 3–5 pins, log every one you keep (template below). Add the
client's industry to narrow: `"<industry> website design"`.

| Design need | Search terms | What to look for |
|---|---|---|
| Product hero | `product hero section design`, `ecommerce product page design`, `product landing page ui` | Giant type behind product, colourway/variant switch, one CTA |
| App/product page | `app landing page design`, `saas landing page ui`, `mobile app ui design` | Title → key fact → CTA hierarchy, card discipline, bottom nav |
| Floating glass cards | `glassmorphism ui design`, `frosted glass card ui`, `dashboard ui design` | Blur + hairline border + soft shadow; one idea per card |
| Bento features | `bento grid ui design`, `feature section web design`, `bento layout website` | Asymmetric grid, one accent-filled card, rhythm |
| Pricing | `pricing page design`, `saas pricing ui`, `pricing table design` | One highlighted tier, numerals for prices, specific CTA labels |
| Typography/layout | `web design typography layout`, `editorial web design`, `swiss typography website` | Type scale, tracking, whitespace, alignment system |
| Colour system | `website color palette`, `brand color palette design`, `one color website design` | One saturated colour per screen, neutrals doing the rest |
| Motion/interaction | `website animation design`, `micro interaction ui`, `scroll animation website` | What moves, how, triggered by what (load/scroll/hover) |
| Navigation | `website navigation design`, `sidebar navigation ui`, `mobile bottom navigation` | Side icon rail, pill nav, clear current-state |
| Social proof | `testimonial section design`, `stats section web design`, `logo strip design` | Stat chips, real numbers only, logo row placement |
| Video/edit assets | `lofi beat reel`, `whoosh sound effect`, `light leak overlay`, `paper texture background` | The 6 edit categories above (music/sfx/b-roll/subject/effect/background) |

Palette caution stands: skip pins whose look is purple / violet / blue
neon / cyan glow as palette references — learn the layout, never the
palette (per `colour-systems` and Sujon's no-purple note, 4 Nov 2026).

## Pin-log template (one row per pin you keep)

Copy this table into the project notes (`work/references/pins.md`) or use
`skills/award-winning-reference-research/scripts/pin-log.mjs`. Every kept
pin gets a row; "reviewed" states what was actually seen.

| # | Pin (URL) | Board / search | What to steal — technique only | Licence / ethics note | Reviewed |
|---|---|---|---|---|---|
| 1 | https://www.pinterest.com/pin/<id>/ | product hero | Giant condensed word behind product; variant switch floods bg + headline + CTA together | Technique only. No image/font/logo taken. Credit: pin + creator logged here. | cover-only / pin-page |
| 2 | https://www.pinterest.com/pin/<id>/ | bento features | 2×2 bento with one accent card top-right; stat chip bottom-left | Technique only. Layout rebuilt in own code; no assets copied. | cover-only / pin-page |

Column rules:

- **Pin** — the full pin URL (numeric id). A pin without a URL is a memory,
  not a reference.
- **Board / search** — the board name or the exact query that found it, so
  the search is reproducible.
- **What to steal — technique only** — name the *move* (structure, rhythm,
  hierarchy, choreography, a measured technique), never the content. If you
  cannot phrase it as a technique, you are copying — stop.
- **Licence / ethics note** — what you took (technique), what you did not
  take (assets/copy/fonts), and where credit lives. "Unclear licence" =
  technique only, always (see rules below).
- **Reviewed** — `cover-only` (thumbnail seen, pin page not opened) or
  `pin-page` (pin page + outbound link opened). Say the counts wherever
  you quote them ("12 of 12 reviewed from covers, 0 opened").

## Legal & ethical sourcing rules (website references)

Pinterest is a discovery surface, not a licence. These rules govern every
pin used as a website reference in this repo:

1. **Technique only, never assets.** Learn layout, type scale, colour
   relationships, spacing rhythm, composition and choreography. Never
   download, trace or reuse a pin's images, illustrations, logos, fonts,
   icons, copy or code in a build. That content belongs to its creator;
   a pin is a look to learn from, not a file to take.
2. **Credit what taught you.** Log the pin URL + creator in the project
   notes (template above). When a technique is clearly derived from a
   specific pin or designer, name them in `CREDITS.md` as inspiration.
   Credit is for honesty, not permission — it never licenses copying.
3. **Private study stays private.** Screenshots, contact sheets and frame
   grabs of other people's work are study notes: keep them in the project
   folder, never commit them to a public repo, never publish them in a
   portfolio or client deliverable (owner rule: reference photos stay
   local-only).
4. **Unclear licence means skip.** If you cannot confirm you have the right
   to use an asset (photo, font, model, sound), do not use it — rebuild
   the technique with your own or properly licensed assets
   (`asset-sources-and-licence-check`, `imagery-assets-licensing`).
5. **A pin is never proof.** A pin titled "award-winning" proves nothing;
   verify award claims on the gallery's own page
   (`award-winning-reference-research`). A pin's like/save counts prove
   nothing about quality either.
6. **Read-only mining.** Search and open pins; do not save, follow, like
   or comment as part of research automation. Respect the platform's
   terms and rate limits; if blocked, stop and use the browser manually.
7. **Edit assets are the narrow exception, still logged.** The video-kit
   workflow below downloads pin media (music/sfx/b-roll/overlays) into the
   *private project folder* under the owner's standing permission
   (see `reference-to-video`), with every pin logged in
   `assets_log.json` / `SOURCES.txt`. That media never enters this public
   repo, a public page or a release; for anything client-facing or public,
   replace it with licensed assets and keep the log as the paper trail.

## Pin lists and what "reviewed" means (v5.3, Nov 4 2026)
`kit/pins/{music,broll,subject,sfx_effects}.json` + `.md` + `INDEX.md`: 168 pins (60 / 36 / 36 / 36), each URL + title + creator +
what it is + use-for + TAKE/SKIP + `reviewed`. Built by a read-only signed-in browser session: search queries per category, open
each result, read title/description, and log the numeric pin id (no saves, boards, follows or comments).
- **reviewed = the cover thumbnail was seen** (and the title/description read). Audio was NOT played and video was NOT watched.
  Say that wherever you give a count ("168 of 168 reviewed from covers, 0 heard"). Sample-open some URLs live (10 of 168 in v5.3,
  all loaded) and say how many.
- Reviewing a big older list: build numbered contact sheets of 30 thumbnails, give one line per index (what it is + TAKE/SKIP +
  colour flag), write the verdicts back into the csv/txt/html. In v5.3 214 "not reviewed" pins became reviewed this way; 76 of the
  168 new + older pins are SKIP, mostly purple / blue / teal-cyan glow looks, tiny type, or ads.
- SFX / music pins are demo reels: the real file comes from `pin_download.py ... --clip A-B`; check the audio with the
  loudness/onset tools before you rely on it.
- Third-party media is never committed or zipped - the lists are links and the downloader is the way to get a file.
