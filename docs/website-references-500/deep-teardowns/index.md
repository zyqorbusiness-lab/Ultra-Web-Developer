# Deep teardowns — Top 30 (A2)

Thirty teardown cards following `skills/award-site-teardown-method/SKILL.md` §3 (measured half + judgment half) and §11 (technique/structure only; screenshots are private study notes, never committed). Lusion and Igloo Inc cross-reference their finished 30 Oct 2026 example cards without copying them.

## Method that actually worked (and the one that didn't)

**Test (verbatim, 2026-12-04):**

```
$ PLAYWRIGHT=~/workspace/custom-skills/beast-website-builder/skills/qa-harness/node_modules/playwright-core/index.mjs CHROME=/opt/hatch/bin/hatch-chromium-sandbox node skills/award-site-teardown-method/scripts/teardown.mjs https://www.superlist.com/ --out <private> --name superlist
teardown written: .../superlist/TEARDOWN.md + teardown.json + 8 screenshots
{"libs":[],"fonts":[],"palette":[{"hex":"#FFFFFF","pct":100}],"screens":1,"kb":0}
EXIT:0
```

…but `teardown.json` shows the run measured Chrome's offline error page, not the site:

```
"loadError": "page.goto: net::ERR_INTERNET_DISCONNECTED at https://www.superlist.com/"
"headings": [{"tag":"h1","text":"Press space to play"}]   // Dino game page
"requests": 0, "totalKB": 0
```

Diagnosis (one strategy change, no exact-retry per Gravitas rule 4): Playwright path and Chrome launch are correct; `curl -I https://www.superlist.com/` via the sandbox egress proxy returns `HTTP/1.1 200 OK` (Framer), so the site is up — the sandbox Chromium simply has no internet route (it cannot use the proxy). Playwright browser download is 403-blocked in this sandbox and was not attempted.

**Fallback used for all 30:** `browser.open` text fetch (one visit per site) + judgment cards. Consequence, stated on every card: the measured half is **unavailable** (no libraries/fonts/palette-by-area/weight/LCP numbers), motion timing is labelled *inference* (no frame-count timing), and fps / real-phone / real-GPU are **not verified**. WebGL-gated sites returned only their fallback line — recorded honestly per card, with maker/award coverage used only where labelled.

`teardowns-data.json` in this folder follows the `examples/teardowns.json` convention (array of `url`/`studied`/`sizes`) with screenshot filenames omitted and unmeasured fields set to `null` + `method`/`fetchStatus` — no fabricated numbers.

## Cards

| Site | Tier | URL | Fetch status |
|---|---|---|---|
| [Igloo Inc](igloo-inc.md) | Premium 3D | https://www.igloo.inc | fallback-only (WebGL2 gate in text fetch); cross-ref examples/igloo-inc.md measured 30 Oct 2026 |
| [Lando Norris](lando-norris.md) | Premium 3D | https://landonorris.com | text-fetch OK (220 lines, Webflow CDN assets) |
| [Messenger (abeto)](messenger.md) | Premium 3D | https://messenger.abeto.co | fallback-only (WebGL2 gate in text fetch) |
| [Bruno Simon](bruno-simon.md) | Premium 3D | https://bruno-simon.com | text-fetch OK (170 lines, controls + stack disclosed on page) |
| [Lusion v3](lusion-v3.md) | Premium 3D | https://lusion.co | text-fetch OK (29 lines); cross-ref examples/lusion-co.md measured 30 Oct 2026 |
| [ORVAE](orvae.md) | Premium 3D | https://orvae.undreamstudio.com | text-fetch OK (26 lines, chapter copy in DOM) |
| [Active Theory](active-theory.md) | Premium 3D | https://activetheory.net | fallback-only ('Your browser is not supported' in text fetch) |
| [Jesse Zhou (Jesse's Ramen)](jesse-zhou.md) | Premium 3D | https://jesse-zhou.com | loader-only in text fetch ('Cooking Your Ramen… %') + maker case study |
| [basement.studio](basement-studio.md) | Premium 3D | https://basement.studio | text-fetch OK (92 lines, full DOM copy + Sanity assets) |
| [Samsy (samsy.ninja)](samsy.md) | Premium 3D | https://samsy.ninja | fetch failed (no extractable content — full-canvas site); coverage only |
| [Why Zero](why-zero.md) | Advanced | https://why.zero.university | fetch failed (no extractable content); maker case studies used |
| [Ponpon Mania](ponpon-mania.md) | Advanced | https://ponpon-mania.com | text-fetch OK (title + credit only — canvas comic) |
| [Sleep Well Creative](sleep-well-creative.md) | Advanced | https://sleep-well-creatives.com/ | text-fetch OK (343 lines, full chapter copy) |
| [Katia Smet](katia-smet.md) | Advanced | https://katiasmet.com | text-fetch OK (25 lines, project index in DOM) |
| [Unhued](unhued.md) | Advanced | https://unhued.4wide.jp/en/ | text-fetch OK (22 lines, game shell + controls) |
| [2xA Studio](2xa-studio.md) | Advanced | https://2xa.studio/ | text-fetch OK (106 lines, manifesto + awards in DOM) |
| [Incredible Space](incredible-space.md) | Advanced | https://www.incredible-space.com/ | text-fetch minimal (4 lines, Chinese title + tagline) |
| [Garuda 2026: The Locker Room](garuda-2026.md) | Advanced | https://garuda2026.offwg.com/ | text-fetch OK (9 lines, entry gate copy) |
| [A DAY — Seasons of Youth](a-day.md) | Advanced | https://aday.daikifujita.com | loader-only in text fetch (loading-scenes.webp) |
| [Justin Jefferson (JJets)](justin-jefferson.md) | Advanced | https://jjettas.com/ | text-fetch OK (54 lines, stats + gallery in DOM) |
| [Superlist](superlist.md) | Simple | https://www.superlist.com/ | text-fetch OK (85 lines) + teardown.mjs test site (blocked, see index) |
| [Stripe](stripe.md) | Simple | https://stripe.com | text-fetch OK (207 lines) |
| [HUMO](humo.md) | Simple | https://drinkhumo.it/ | text-fetch OK (129 lines, Italian) |
| [Notion](notion.md) | Simple | https://www.notion.com | text-fetch OK (92 lines) |
| [3sixteen](3sixteen.md) | Simple | https://www.3sixteen.com/ | text-fetch OK (24 lines, product grid) |
| [Adopt (Adopt AI)](adopt.md) | Simple | https://www.adopt.ai | text-fetch OK (152 lines) |
| [Alice Driver](alice-driver.md) | Simple | https://www.alicedriver.com/ | text-fetch OK (10 lines, book praise) |
| [77 Diamonds](77-diamonds.md) | Simple | https://www.77diamonds.com/ | text-fetch OK (69 lines) |
| [Alima Pure](alima-pure.md) | Simple | https://www.alimapure.com/ | text-fetch minimal (4 lines: title + 'Gift sets now available') |
| [Abhishek Jha](abhishek-jha.md) | Simple | https://abhishekjha.me | text-fetch OK (99 lines) |

## How to use

Pick 3–5 per project (SKILL §2), read the Take lines, map each technique to the listed skill/component, and keep the Never-take column out of the build. For PREMIUM work, re-run `teardown.mjs` on a machine with browser internet access to fill the measured half before quoting weights.
