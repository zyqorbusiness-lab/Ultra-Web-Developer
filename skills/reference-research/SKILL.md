---
name: reference-research
description: How to find, read, log and use free references (shipped sites, app screens, this repo's own taste profile) so an agent builds from evidence instead of its most common pattern. A decision question first, then sources, then a reference card with URL, date and viewed status, then 3 to 5 references mapped to sections. Free sources only. Also collect and verify award-winning website references from the top award galleries - Awwwards first, then FWA, CSS Design Awards and the Webby Awards, with curated galleries labelled as curated (never "award-winning") - plus Pinterest for visual web-design references; every award claim verified on the gallery's own award page or feed with the date checked, thumbnails, footer badges and search snippets never proof. Includes scripts/award-refs.mjs (collect winners lists, verify one site's award and jury scores) and scripts/pin-log.mjs (log Pinterest references: cover seen vs pin page opened).
when_to_use: Before designing any page, hero, paywall, pricing block, empty state or app screen; when a build "feels invented"; when choosing the 3-5 references for a project; when logging a new reference; before designing any site ("take references from Pinterest and award-winning sites", "use the best award websites as reference"), step 5 of the premium-website-playbook, when a reference list must only contain verified winners, when judging whether a site really won something.
when_not_to_use: As a reason to start a trial, create an account or pay for any reference service. Never; free sources cover every job here.
license: MIT (text and code). Referenced sites and screens belong to their owners: technique and structure only, never their assets, copy or code.
version: 3.0.0
---

# Reference research (free, evidence-based)

An agent with no reference falls back on its most common pattern, and that is where generic, templated pages come from. The loop: **ask a design question, find real products that already answered it, extract the decision (not the pixels), log it with proof, build from the log.**

Award claims and their scripts live in section 7 below (merged from award-winning-reference-research, A593). Sibling skills own the detail beside it: [award-site-teardown-method](../award-site-teardown-method/) (per-site teardown), [reference-to-video](../reference-to-video/) (reels and video, frame-breakdown section), [build-spec-and-storyboard](../build-spec-and-storyboard/) (pre-build map).

## 1. Ask a decision question, not a keyword

Reference libraries are indexed by what a screen *decides*, not by topic
words. A keyword returns one thin category record; a decision returns
evidence.

| Weak (keyword) | Strong (decision question) | What you actually learn |
|---|---|---|
| "paywall" | "How do good products explain a free trial before the price?" | Order of trial terms vs price, where the cancel line sits, one CTA or two |
| "pricing page" | "How is the monthly/yearly toggle labelled, and what happens to the price on switch?" | Toggle wording, savings badge placement, price-change behaviour |
| "hero section" | "What fills the hero — photo, product render or type — and what is the one primary action?" | Subject choice, hierarchy, CTA count |
| "empty state" | "What does the screen offer when there is nothing to show — create, import, or learn?" | Recovery action, illustration vs text, tone |
| "dashboard" | "How does the user find the next action without opening unrelated panels?" | Queue/row action placement, urgency signalling |
| "checkout" | "Where do shipping cost and delivery date first appear?" | Cost transparency timing, trust placement |

Write the question at the top of the reference card (section 4). If you
cannot phrase the decision, you are mood-boarding, not researching —
stop and rephrase before opening any gallery.


## 2. Where to look (free only; re-check before use)

Source status below was checked on 2026-12-05 and re-run on 2026-12-08 and 2026-12-09 (HTTP status from a plain request: Pttrns 200, App Store 200, Google Play 200, Figma Community 403 to scripts but a normal site in a browser). Sites change and block scripts: open the page in a browser, and log `unavailable` with the date if it is down. Never substitute a "similar" site silently.

- **Whole websites** (structure, hierarchy, motion): award galleries and curated galleries, with award claims verified on the gallery's own page. Use section 7 below (the award source ladder and scripts). Pinterest (section 7, "Pinterest for website references") for volume and mood only. Pinterest is never award evidence and never a licence to reuse an image.
- **Shipped app and product screens** (flows, states, small decisions): Pttrns (pttrns.com, free, screenshots only), the App Store and Google Play listings (always current, but you see the marketing crop; installing an app is the user's choice), Figma Community (check whether a file is a real system or a fan recreation). Paid libraries with a free slice (Mobbin, Refero and similar) are demos, not working sources: do not create accounts or start trials.
- **Dead ends (each re-read 8 and 9 Dec 2026):** screenlane.com redirects to pageflows.com (Page Flows); uisources.com redirects to screensdesign.com (ScreensDesign). UX Archive could not be read by script (403, then a crawl timeout), so it is neither recommended nor ruled out: open it in a browser first.
- **This repo first.** Before any external gallery read [docs/taste-profile/TASTE-PROFILE.md](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/taste-profile/TASTE-PROFILE.md) (the house taste and the 14 study photos).

## 3. What to extract from a reference (the decision, not the pixels)

For each reference, write down only what transfers to a different brand:

1. **Structure** — section order and rhythm: what comes after the hero,
   where proof appears, how the page ends. One idea per screen?
2. **Hierarchy** — title → key fact → one primary CTA. How many primary
   actions compete on the first screen? (Target: one.)
3. **Colour roles** — canvas / ink / accent as *jobs*, not hex worship:
   which colour floods on a variant switch, what stays neutral. Check
   against [colour-systems](../colour-systems/SKILL.md) R4–R10 before
   adopting anything (no default black canvas, see R4's exception; no purple/violet, no neon, no
   decorative gradients, no drop-shadow depth).
4. **Type system** — display vs text faces, scale steps, tracking,
   whether a viewport-wide word sits behind the subject.
5. **Motion** — what moves, how it moves (easing/spring, duration,
   stagger), and what triggers it (load / scroll / hover / tap). Label
   motion judged from a static screenshot as **inferred** — photos cannot
   show motion.
   For reels/video, use [reference-to-video](../reference-to-video/) (frame-breakdown section)
   instead of guessing.
6. **States** — loading, empty, error, retry, success. A reference that
   only shows the happy path teaches half a decision.
7. **Take / never-take** — two explicit lines. Take: structure, rhythm,
   hierarchy, choreography, a measured technique. Never take: logo,
   brand, copy, photos, illustrations, models, unlicensed fonts or code.

If a note could describe any studio's site ("clean modern design with
smooth animations"), it is not extracted yet — rewrite it until it names
a concrete decision ("price sits under the trial line; cancel-anytime
line directly under the CTA, same size as the price").

## 4. How to log it (reference card)

One card per reference you actually cite in a build. Keep cards in the
project notes (or the taste profile). A card with no source
URL and no date is a rumour.

```markdown
## {Site / app name} — {one-line decision it answers}
- Question: {the decision question from section 1}
- Source: {gallery/source name} — {exact URL opened}
- Checked: {YYYY-MM-DD} · Viewed: {live site in browser / screenshot only / cover-only}
- Award/curation status: {verified award + score + gallery URL | curated | concept (Dribbble/Behance) | shipped product}
- Structure: {section order, one line}
- Hierarchy: {title → key fact → CTA, one line}
- Colour roles: {canvas / ink / accent jobs; banned-default flags if any}
- Type: {display + text faces, scale note}
- Motion: {what moves · how · trigger} [measured | inferred from static]
- States seen: {loading / empty / error / success — which were actually seen}
- Take: {the transferable decision}
- Never take: {brand, copy, assets, code}
```

Honesty rules for every card:

- **Viewed means viewed.** "Cover seen, pin page not opened" is a valid
  status; upgrading it silently is not.
- **Award claims come from the gallery's own award page or feed only**,
  opened and read, with the check date. Thumbnails, self-drawn badges
  and search snippets are leads, not proof
  (section 7, "The source ladder").
- **A source that is down is down.** Record `unavailable` + HTTP status
  + time. Never fabricate entries, scores or screenshots.
- **Scores are quoted, not invented.** No published number = no number.
- Screenshots of other people's sites may stay in this repo as study notes with credit to the source (this repo's rule); video frames and Pinterest media do not.


## 5. Choosing the 3-5 references for a project

1. **3-5 per project.** More becomes a mood board.
2. **Fit with the repo's taste profile outranks award fame.** Start from the taste profile, then look at galleries.
3. **At least two from outside the client's industry.** Not three from the same agency.
4. **Match the tier** ([premium-tiers-normal-advanced-premium](../premium-tiers-normal-advanced-premium/)): a NORMAL site studies well-made simple winners, not only spectacular ones.
5. **Still live, opens in a normal browser, works on a phone.** A dead winner is a history lesson, not a reference.
6. Hand the shortlist to [award-site-teardown-method](../award-site-teardown-method/): one teardown per site, take/never-take lines, then into the pre-build map, where each reference maps to a named section, button or animation before code. Verify the built result in a real browser at 1440 / 390 / 360.

Where finds go: taste-matching references to the taste profile (technique only); reels to the frame-breakdown output (ship `breakdown.md`, `breakdown.json`, `motion_graph.png`, never frame sheets); pins to the pin log with an honest `cover-only` / `pin-page` status.

## 6. Common mistakes

| Mistake | Fix |
|---|---|
| Keyword search ("paywall") | Decision question first (section 1) |
| Citing a gallery thumbnail as "award-winning" | Verify on the gallery's own award page, dated (section 4) |
| Treating a Dribbble shot as a shipped product | Label `concept`; prefer shipped screens for flow and state decisions |
| Copying a reference's palette with purple or neon defaults | Extract colour roles; run the palette through [colour-systems](../colour-systems/SKILL.md) |
| Presenting motion inferred from a screenshot as measured | Label `inferred`; use [reference-to-video](../reference-to-video/) (frame-breakdown section) for video |
| 20 references, no shortlist | 3-5, torn down, mapped to sections |
| Starting a "free" trial to see more screens | Free sources only; paying is the user's decision |

## 7. Award-winning references (merged from award-winning-reference-research, A593)

Route map: [docs/research-playbook.md](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/research-playbook.md) ties this skill, the teardown method and the taste profile into one route for a new project.

**A reference is only as good as its proof.** "Award-winning" is a claim to verify, not a look. A gallery thumbnail, a badge the site drew on itself, or a search snippet is not proof. Proof is the gallery's own award page or feed, opened and read, with the date you checked.

```
pick sources from the ladder -> award-refs.mjs collect (winners lists, dated)
  -> choose 3-5 that fit THIS project -> award-refs.mjs verify <site> (award + jury scores + live URL)
  -> Pinterest for layout / type / motion ideas (pin-log.mjs)
  -> hand the shortlist to award-site-teardown-method
  -> take structure / rhythm / choreography; never content
```

### The source ladder

| # | Source | What it gives | How to verify | Scriptable |
|---|---|---|---|---|
| 1 | **Awwwards** (awwwards.com) | Site of the Day / Month / Year, jury scores (Design 40, Usability 30, Creativity 20, Content 10), tech tags | The site's `/sites/<slug>` page: title carries the award mark, the jury box carries the scores | yes: `collect --source awwwards`, `verify` (tested 8 Dec 2026, rule 7) |
| 2 | **The FWA** (thefwa.com) | FWA of the Day / Month / Year | Winners feed (`/feed/winners.xml`) and the winner's `/w/<slug>` page | `collect --source fwa` (tested 8 Dec: 44 candidates) |
| 3 | **CSS Design Awards** (cssdesignawards.com) | Website of the Day, scored UI / UX / Innovation | The site's award page with its three scores | often blocks scripts: collect in the browser, record what you saw |
| 4 | **Webby Awards** (winners.webbyawards.com) | Websites and mobile sites winners | The winner's page naming year and category | JS app: verify in the browser |
| 5 | **Curated, NOT awards**: siteinspire, Land-book, Lapa Ninja, Minimal Gallery | Calm, filtered references | Their listing is the whole claim | label every entry `curated` |
| 6 | **Pinterest** | Widest visual net for layout, type, motion ideas | A pin is never an award claim | `pin-log.mjs` |

Rules:

1. Award claims come from the gallery's own page or feed, opened and read the day you use them. Record the URL and check date.
2. Thumbnails, self-drawn badges, footers and snippets are leads. A site saying "Awwwards SOTD" in its footer is confirmed only when its Awwwards page says so.
3. A source that is down is down. Record `unavailable` with the HTTP status and time; never substitute a similar site or fabricate entries. If the script gets a non-200, verify in the browser and record what you saw.
4. "Curated" is not "award-winning". Never mix curated entries into the award tier.
5. Scores are quoted, not invented. No number on the page, no number in the entry.
6. `collect` output is listing candidates. A claim stands only after `verify` passes for that site. The script fails closed (validates URLs and redirects before fetching, needs the exact title mark plus the jury box); its exit codes and statuses are in the header of `scripts/award-refs.mjs` and covered by `tests/award-refs*.test.mjs`.
7. The scripts identify themselves honestly (`award-refs/1.2 ...`), never as a browser. On 8 Dec 2026 a spoofed mixed browser UA string got HTTP 403 from Awwwards while the honest tool UA got 200; keep it that way.

### Choosing the 3-5 references for a project

1. 3-5 per project. More becomes a mood board.
2. Awwwards first: at least one current Site of the Day and one Month or Year winner.
3. At least two from outside the client's industry; the unexpected idea comes from there.
4. Not three from the same agency.
5. Match the tier: for a NORMAL site, study well-made simple winners too.
6. Still live, opens in a normal browser, works on a phone. `verify` prints the live URL it found; a dead winner is history, not a reference.
7. Relevance beats fame.

### Scripts

Node >= 22, no dependencies. Both write dated, source-stamped files for the project notes.

```bash
node skills/reference-research/scripts/award-refs.mjs collect --out work/references
node skills/reference-research/scripts/award-refs.mjs verify https://www.awwwards.com/sites/floema
node skills/reference-research/scripts/award-refs.mjs verify <url> --json
node skills/reference-research/scripts/pin-log.mjs add https://www.pinterest.com/pin/<id>/ --out work/references --note "sticky chapter nav"
node skills/reference-research/scripts/pin-log.mjs list --out work/references
```

One request at a time, a delay between pages (`--delay`, default 1500 ms), no crawling. If a gallery rate-limits or blocks you, stop and use the browser.

### Pinterest for website references (the honest half)

Pinterest is where the volume is; honesty about what you saw is what keeps it useful.

1. Search per design need, not per vibe: "awwwards winning website design", "landing page design inspiration",
   "website hero section design", "web design typography layout", "<industry> website design". Save nothing, follow
   nothing; you are mining, not socialising.
2. **`reviewed: cover-only` means the cover thumbnail was seen and the pin page was not opened.** Say that wherever
   you give a count. Open the pin page (and the outbound site) for the ones that make the shortlist; upgrade the log
   entry to `pin-page`.
3. Learn layout, type scale, colour relationships, spacing rhythm and composition. **Never download or reuse the
   pin's images, logos, fonts or illustrations** - that content belongs to someone (see
   `imagery-assets-licensing` section 2: unclear licence means skip).
4. Palette caution: skip pins whose look is purple / violet / blue neon / cyan glow as palette references - learn
   the layout, never the palette (per `colour-systems`).
5. A pin is never "award-winning" evidence, even when its title says so. Verify any award claim on the gallery.

Query table (search the need, not the vibe; run 2-3 queries, open the best 3-5 pins, log each one kept; add `"<industry> website design"` to narrow):

| Design need | Search terms | What to look for |
|---|---|---|
| Product hero | `product hero section design`, `ecommerce product page design` | Giant type behind product, variant switch, one CTA |
| App/product page | `app landing page design`, `saas landing page ui` | Title, key fact, CTA hierarchy; card discipline |
| Floating glass cards | `glassmorphism ui design`, `dashboard ui design` | Blur, hairline border, soft shadow; one idea per card |
| Bento features | `bento grid ui design`, `feature section web design` | Asymmetric grid, one accent card, rhythm |
| Pricing | `pricing page design`, `saas pricing ui` | One highlighted tier, numerals, specific CTA labels |
| Typography/layout | `editorial web design`, `swiss typography website` | Type scale, tracking, whitespace |
| Colour | `one color website design`, `brand color palette design` | One saturated colour per screen, neutrals doing the rest |
| Motion | `scroll animation website`, `micro interaction ui` | What moves, how, triggered by what |
| Navigation | `website navigation design`, `mobile bottom navigation` | Rail or pill nav, clear current state |
| Social proof | `testimonial section design`, `stats section web design` | Real numbers only, logo row placement |

6. Credit what taught you: when a technique clearly comes from one pin or designer, name them in `CREDITS.md` as inspiration. Credit is honesty, not permission to copy.
7. Study notes stay study notes: screenshots of reference sites may stay in the repo with credit to the source (house rule). Frame grabs of other people's videos and Pinterest media stay in the project folder, not in the repo. Never put any of it in a portfolio or client deliverable.

### From reference to build

The shortlist feeds `award-site-teardown-method`: one `teardown.mjs` run per site, then the playbook route. Take structure, rhythm, hierarchy, choreography, a measured technique. Never take logo, brand, copy, photos, illustrations, models, fonts or code without a licence. The result must read as designed, not collected.

Worked example: `examples/verified/` holds two cards from `verify` run 8 Dec 2026 (floema: Site of the Day, jury 7.65; continuance: Site of the Day, jury 7.47), each with the gallery URL, award mark evidence, jury score, live URL and check time. Pool to pick from: [`docs/taste-profile/`](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/taste-profile/TASTE-PROFILE.md) and [`docs/featured-site-coverage/`](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/featured-site-coverage/INDEX.md).
