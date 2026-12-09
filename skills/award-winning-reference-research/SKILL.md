---
name: award-winning-reference-research
description: Collect and verify award-winning website references from the top award galleries - Awwwards first, then FWA, CSS Design Awards and the Webby Awards, with curated galleries labelled as curated (never "award-winning") - plus Pinterest for visual web-design references. Every award claim must be verified on the gallery's own award page or feed with the date checked; thumbnails, footer badges and search snippets never count as proof. Includes scripts/award-refs.mjs (collect winners lists, verify one site's award and jury scores) and scripts/pin-log.mjs (log Pinterest references: cover seen vs pin page opened).
when_to_use: before designing any site ("take references from Pinterest and award-winning sites", "use the best award websites as reference"), step 2 of the premium-website-playbook, when a reference list must only contain verified winners, when judging whether a site really won something
license: MIT (text and code). Sources credited in CREDITS.md.
version: 1.3.0
---

# Award-winning reference research

Route map: [docs/research-playbook.md](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/research-playbook.md) ties this skill, the teardown method and the taste profile into one route for a new project.

**A reference is only as good as its proof.** "Award-winning" is a claim to verify, not a look. A gallery thumbnail, a badge the site drew on itself, or a search snippet is not proof. Proof is the gallery's own award page or feed, opened and read, with the date you checked.

```
pick sources from the ladder -> award-refs.mjs collect (winners lists, dated)
  -> choose 3-5 that fit THIS project -> award-refs.mjs verify <site> (award + jury scores + live URL)
  -> Pinterest for layout / type / motion ideas (pin-log.mjs)
  -> hand the shortlist to award-site-teardown-method
  -> take structure / rhythm / choreography; never content
```

## 1. The source ladder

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

## 2. Choosing the 3-5 references for a project

1. 3-5 per project. More becomes a mood board.
2. Awwwards first: at least one current Site of the Day and one Month or Year winner.
3. At least two from outside the client's industry; the unexpected idea comes from there.
4. Not three from the same agency.
5. Match the tier: for a NORMAL site, study well-made simple winners too.
6. Still live, opens in a normal browser, works on a phone. `verify` prints the live URL it found; a dead winner is history, not a reference.
7. Relevance beats fame.

## 3. Scripts

Node >= 22, no dependencies. Both write dated, source-stamped files for the project notes.

```bash
node skills/award-winning-reference-research/scripts/award-refs.mjs collect --out work/references
node skills/award-winning-reference-research/scripts/award-refs.mjs verify https://www.awwwards.com/sites/floema
node skills/award-winning-reference-research/scripts/award-refs.mjs verify <url> --json
node skills/award-winning-reference-research/scripts/pin-log.mjs add https://www.pinterest.com/pin/<id>/ --out work/references --note "sticky chapter nav"
node skills/award-winning-reference-research/scripts/pin-log.mjs list --out work/references
```

One request at a time, a delay between pages (`--delay`, default 1500 ms), no crawling. If a gallery rate-limits or blocks you, stop and use the browser.

## 4. Pinterest for website references (the honest half)

Pinterest is where the volume is; honesty about what you saw is what keeps it useful.

1. Search per design need, not per vibe: "awwwards winning website design", "landing page design inspiration",
   "website hero section design", "web design typography layout", "<industry> website design". Save nothing, follow
   nothing; you are mining, not socialising.
2. **`reviewed: cover-only` means the cover thumbnail was seen and the pin page was not opened.** Say that wherever
   you give a count. Open the pin page (and the outbound site) for the ones that make the shortlist; upgrade the log
   entry to `pin-page`.
3. Learn layout, type scale, colour relationships, spacing rhythm and composition. **Never download or reuse the
   pin's images, logos, fonts or illustrations** - that content belongs to someone (see
   `asset-sources-and-licence-check`: unclear licence means skip).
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

## 5. From reference to build

The shortlist feeds `award-site-teardown-method`: one `teardown.mjs` run per site, then the playbook route. Take structure, rhythm, hierarchy, choreography, a measured technique. Never take logo, brand, copy, photos, illustrations, models, fonts or code without a licence. The result must read as designed, not collected.

Worked example: `examples/verified/` holds two cards from `verify` run 8 Dec 2026 (floema: Site of the Day, jury 7.65; continuance: Site of the Day, jury 7.47), each with the gallery URL, award mark evidence, jury score, live URL and check time. Pool to pick from: [`docs/taste-profile/`](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/taste-profile/TASTE-PROFILE.md) and [`docs/featured-site-coverage/`](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/featured-site-coverage/INDEX.md).
