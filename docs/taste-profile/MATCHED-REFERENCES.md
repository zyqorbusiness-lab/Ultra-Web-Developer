# Taste-matched references (2026-12-04)

148 live websites matched to the [Zyqor Taste Profile](TASTE-PROFILE.md):
clean, product-focused, animated hero/product, clear hierarchy. Full data in
[matched-references.csv](matched-references.csv); deep cards for 15 of them
in [deep-cards/index.md](deep-cards/index.md).

## How the list was built (honest counts)

| Source | Kept | How |
|---|---:|---|
| 552-filter | 36 | breakdowns.csv scored for product/clean signals (552 → 511 ok → 175 product-gated → top 40), top 40 re-opened 2026-12-04, 4 weak/false positives dropped at merge (Noma letter page, Stripe Sessions conference, Dropbox Brand, Minimalissimo) |
| new-search | 42 | Web search for ayzz-style product pages; every URL opened 2026-12-04 (43 collected, 1 duplicate of the 552 set removed) |
| expansion-search | 36 | Second search round (bench ranks 41–50 judged + new angles: EV configurators, colourway product pages, DTC); every URL opened |
| taste-board-2 | 34 | Per-vertical search for the taste-board-2 image patterns (real-estate 6, finance SaaS 6, medical/health 6, travel 6, sports 4, food/drink 6); every URL opened 2026-12-04 (text fetch). Failed/blocked fetches dropped, not retried (Wise, Plaid, Monzo, Adyen unavailable; Booking.com, Tripadvisor, Strava blocked); 3 fetched-but-too-thin pages excluded (Redfin, Alo Yoga, Liquid Death). All marked Simple: text fetch cannot evidence Advanced/Premium motion, so none was claimed. Every row carries `visual:unverified` — glassmorphism/giant-type/marquee claims are not measurable from text |
| **Total** | **148** | Simple 120 · Advanced 27 · Premium 3D 1 (category labels per CSV; Simple/Advanced is structural judgment, motion not measured) |

Verification: text-fetch opens only. Visual cleanliness and animation
quality were judged from page structure/text, not rendered screenshots or
fps. No awards claimed. Aesop's crawl was stale (flagged in CSV notes of
the source round) — recheck before building on it.

## Top picks (start here)

| Site | Why it matches |
|---|---|
| [Apple AirPods](https://www.apple.com/airpods/) | One product per screen, giant type, scroll reveals — the benchmark |
| [Nothing](https://nothing.tech) | Transparent hardware, bold type, product-first launches |
| [Teenage Engineering](https://teenage.engineering/) | Product-as-object minimalism |
| [Rimac](https://rimac-automobili.com/) | Hypercar as numbered film chapters (JS shell — visual claims inference) |
| [Polestar](https://www.polestar.com) | Car on white, one line of copy |
| [Tesla Model 3](https://www.tesla.com/model3) | Full-bleed car hero, Order pill, specs only |
| [Framework](https://frame.work/) | Exploded internals + configure-first story |
| [Oura Ring](https://ouraring.com) | Tiny ring made monumental, finish variants |
| [Rhode Skin](https://www.rhodeskin.com/) | Shade-led swipeable product cards |
| [Linear](https://linear.app) | Product UI is the hero; two lines of copy |
| [PICO](https://www.trypico.online/) | Single-speaker hero; closest ayzz-style page in the 552 set |
| [Cowboy](https://cowboy.com/) | Giant type + video heroes, one idea per section |
| [LARQ PureVis 2](https://www.livelarq.com/purification/larq-bottle-purevis-2) | Three one-word chapters, 7+ colourways |
| [Rivian R2](https://rivian.com/r2) | Named interior colourways, price upfront |
| [Burrow](https://burrow.com) | Modular furniture DTC, product-led structure |

## How to use

1. Pick 3–5 per project (Beast rule), tear down with
   [award-site-teardown-method](../../skills/award-site-teardown-method/SKILL.md)
   on a networked machine for the measured half.
2. Build with [product-hero-system](../../skills/product-hero-system/SKILL.md)
   (web) or [app-redesign-system](../../skills/app-redesign-system/SKILL.md)
   (app UI), starting from the matching component.
3. Techniques only — never copy a reference's design, assets, copy or code.
