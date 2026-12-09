---
name: award-site-teardown-method
description: How to study award-winning websites and extract techniques, not content - the teardown card, a measuring script (stack, fonts, palette, page shape, weight by type, idle motion, screenshots at desktop and phone), DevTools passes, timing motion by counting frames, the jury lens, what to take and what never to take, and how a teardown becomes a chapter in a Zyqor build. Includes scripts/teardown.mjs and one worked card on a 2026 Site of the Day.
when_to_use: before designing any premium or advanced site, "study the best sites", "how did they make this", when a client sends a reference link or a reel, when the idea feels generic, when judging our own build against award level
license: MIT (text and code). Sources credited in CREDITS.md.
version: 2.0.0
---

# Award-site teardown method

> Route map: [docs/research-playbook.md](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/research-playbook.md) ties this skill, the reference-research skill and the taste profile into one route for a new project. Choosing and logging references lives in `reference-research` and `award-winning-reference-research`; this skill is the study of one chosen site.

Measure what is there, judge why it works, take the technique, leave everything that belongs to them. A teardown that
ends in "it has nice 3D" is wasted; one that ends in "calm product-first grid, one lime accent, 3D viewer only on
product pages, 18 MB mostly audio" gives the next build three moves and one warning.

```
pick one chosen reference -> use it as a visitor (3 lines of feeling) -> teardown.mjs (facts)
  -> DevTools passes -> time the motion by frames -> judgment card
  -> take / never take -> map each technique to a skill -> credit line
```

Quick start (Playwright needed: `npm i -D playwright`):

```bash
node scripts/teardown.mjs https://floema.com/en --out work/teardowns   # TEARDOWN.md + teardown.json + 8 screenshots
```

`examples/floema-com.md` is a card from a real run on 8 Dec 2026. The script's numbers (weight, LCP, frame rate) come
from headless Chrome with software WebGL: a measuring aid, not proof. Cookie banners cover the first screenshots;
note that and look at the site yourself.

---

## 0. Desktop quality bar

Judge motion quality on a real desktop browser and GPU at 1440x900 and 1920x1080; the script shows structure and stack, not true frame rate or lighting. Note what desktop does that phone does not (pointer physics, hover reveals, larger scenes), and never borrow a desktop downgrade such as 3D swapped for video.

Phone parity: every teardown includes the 390 px pass. Record whether the site **recomposes**, **shrinks** or **swaps**, put phone weight beside desktop (Floema: 18.6 MB phone vs 18.8 MB desktop, no saving), and check a touch equivalent for every pointer effect you plan to borrow.

---

## 1. The teardown card

The script writes the measured half; you write the judgment half. Keep both in the project notes
(`work/teardowns/<site>/TEARDOWN.md`).

**Measured** (`teardown.mjs`, desktop and phone): libraries, canvases, videos, fonts loaded, largest text, colours by area, page height, idle motion, reduced-motion CSS, requests and weight by type, largest files, third parties, indicative LCP/CLS, headings, screenshots at 0 / 33 / 66 / 100%.

**Judgment** (yours, after using the site):

| Field | Write |
|---|---|
| Idea | one sentence, "[product] as [thing or place]" |
| Structure | chapters, what stays on screen between them, a named layout per section (`layout-grid-spacing`) |
| Palette | canvas / ink / accent with approximate hex and the accent's share |
| Type | display + body (+ mono), sizes, tracking, the one move that makes it |
| Motion | what follows scroll, what follows the pointer, durations (by frame count), easing feel; anything seen only in stills is labelled *inference* |
| 3D / media | what the canvas or video does, material approach, how it falls back on phone |
| Phone | recomposed, shrunk or swapped; what changes |
| Sound | opt-in at the door, autoplay, none |
| Signature details | 2-3 hand-made moments |
| Take | structure, rhythm, hierarchy, choreography, a technique |
| Never take | logo, brand, copy, photos, illustrations, models, fonts without a licence, code without a licence |
| Where it goes | the skill section or component that will carry the technique |
| Against our rules | weight vs tier budget, reduced motion, contrast, anything that breaks the house rules |

---

## 2. Procedure

1. **Visit as a visitor first** (no DevTools). Write three lines: what you felt, what you remember after closing the tab, what annoyed you. The memory line is usually the idea.
2. **Run `teardown.mjs`**. One visit per site; do not crawl.
3. **Network pass** (DevTools > Network, cache off, reload; then once on Fast 4G): sort by size, note image, texture, model, video and font formats; what appears first is their loading choreography.
4. **Performance pass** (record 5 s of scrolling): long tasks over 50 ms, whether the frame rate holds, what runs every frame.
5. **Animations and Rendering panels**: read durations and cubic-bezier values; paint flashing; *Emulate prefers-reduced-motion*: does the site change at all?
6. **Time WebGL and JS-driven motion by frames** (section 3).
7. **Phone pass** at 390x844, same order: feeling, then facts.
8. **Write the judgment card**, the take / never-take lines, map each technique to a skill or component, write the credit line.

---

## 3. Timing motion by counting frames

What you cannot read in a panel you can measure from a recording. With Playwright:

```js
// record 6 s at 1440x900 while scrolling once (Playwright recordVideo), then:
// ffmpeg -i rec/*.webm -vf "fps=60,scale=720:-1" frames/%04d.png   (one PNG per 1/60 s)
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: 'rec' } });
```

Find the first and last frame of a movement: **duration = frames / 60 s**. For the easing, note the element's position
in 5-6 frames across the movement: a big jump early and a long settle is an ease-out (expo-like, our `settle` token
`cubic-bezier(.16,1,.3,1)`); slow-fast-slow is in-out (our `wipe` token `cubic-bezier(.76,0,.24,1)`). Headless
recordings drop frames on heavy WebGL; time WebGL motion on a real desktop with OBS or the OS screen recorder instead.
Write the result as *measured* only when it came from frames; otherwise *inference*. Anything on the card that comes from stills, a text fetch or someone else's notes is labelled *inference* too.

---

## 4. Take / never take

| Take (learn and rebuild in your own code) | Never take |
|---|---|
| The idea *shape* ("object assembled by scroll"), not their object | logos, brand names, wordmarks |
| Structure: chapter count, what persists between chapters | copy, headlines, taglines |
| Rhythm: section lengths, pauses, where the big moment sits | photos, illustrations, videos, showreels |
| Hierarchy: one oversized element per screen | 3D models, textures, HDRIs, sounds |
| Choreography: what moves first, durations, easing family | fonts you have no licence for (Aeonik, Neue Montreal and most award fonts are commercial) |
| A technique (matcap gloss, KTX2 textures, HUD corners, pointer physics) | their code, unless its licence says you may (minified site code is not open source) |
| Loading choreography (what appears first on 4G) | screenshots in your published work or client deliverable (study-note screenshots with credit may stay in the repo) |

Libraries are a separate question: three.js and Lenis are MIT; GSAP has its own licence (read it). Record each in `CREDITS.md` (`imagery-assets-licensing`).

---

## 5. The jury lens: score your own build

Awwwards weights **Design 40%, Usability 30%, Creativity 20%, Content 10%** (CSSDA: UI, UX, Innovation; Awwwards weights checked 8 Dec 2026 at https://www.awwwards.com/about-evaluation/). Score your build 1-10 on each and multiply to find the weakest dimension, then run the gates: the **3-second test** (one unmistakable focal centrepiece above the fold at 1440 and 390), the **human-designed test** (defend every movement as a choice, delete the rest), the **red-flag scan** (`premium-tiers-normal-advanced-premium` §5). Nobody can promise an award; the lens is for finding weak spots, not for a claim.

---

## 6. From teardown to build (bakery example, reference-free)

Reference idea shape: "an object assembled by scroll". Client: an ADVANCED-tier bakery site.

1. **Idea shape taken**: *"a loaf built layer by layer: flour, water, salt, 48 hours, oven"* as the middle chapter (`unique-idea-and-concept`).
2. **Technique taken**: five credited real photo layers stacked on scroll, pinned for 3 screens (`motion-and-scroll-storytelling`; `interactive-product-configurator`).
3. **Detail taken**: mono stage labels in the corners, "02 / Water, 72%" (`typography-premium`).
4. **Not taken**: the reference's 3D, music, world and weight. Budget stays 3 MB.
5. **Credit line**: "Technique studied from <site>, inspiration only."

---

## 7. Pre-build checklist

- [ ] Each chosen reference has a TEARDOWN.md with the measured table and the judgment fields filled.
- [ ] Motion durations measured by frames or labelled inference.
- [ ] Take / never-take lines written; nothing from the never-take column enters the project.
- [ ] Each taken technique mapped to a skill section or component.
- [ ] Weight and reduced-motion findings compared with our tier budget and rules (borrow no site's weight or missing reduced-motion handling).
- [ ] Credit line in the project notes, and in `CREDITS.md` when a technique is clearly derived.
- [ ] One visit per site, no crawling. Screenshots of a reference site may stay in the repo as study notes (house rule), each with credit to the source site; never put them in a client deliverable or portfolio.
- [ ] No "award-level" claim about our own site.

---

## 8. Files

`scripts/teardown.mjs` (measures a live page at 1440 and 390 and writes TEARDOWN.md + teardown.json + screenshots; verified exit 0 on a local test page and on floema.com, 8 Dec 2026), `examples/floema-com.md` (worked card), `CREDITS.md`.

## Sources

- House rules (reference analysis, inference label, 3-second test, human-designed test, red-flag scan): [`docs/owner-rules.md`](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/owner-rules.md).
- scroll-world by cyw (MIT), https://github.com/oso95/scroll-world: seam QA by screenshots.
- Awwwards jury weighting, https://www.awwwards.com/ ; CSS Design Awards criteria, https://www.cssdesignawards.com/.
- Floema, https://floema.com/en (Site of the Day 13 May 2026, jury 7.65, verified 8 Dec 2026 with `award-refs.mjs verify`; coverage in `docs/featured-site-coverage/awwwards-sotd/floema/COVERAGE.md`), measured 8 Dec 2026; inspiration only.
