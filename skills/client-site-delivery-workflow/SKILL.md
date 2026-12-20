---
name: client-site-delivery-workflow
description: Everything for delivering a website to a client, from lead to handover - first call, brief and scope line with a written yes, price table and payment structure (owner confirms before first use), the build loop with evidence at each gate, QA, preview and one round of changes, deploy to Vercel from Git on a paid or client-owned account, custom domain, Search Console, the handover pack that leaves the client owning code, hosting, domain and data, ready-to-send messages (quote, new scope, launch), honest answers to client questions, and the post-launch routine. Includes scripts/brief.mjs (brief template, check, scope line), scripts/handover.mjs (handover note from the files and live URLs) and an example brief.
when_to_use: a lead says "interested" or "how much"; before quoting or writing code for a client; when a site is ready to go live; "deploy this", "hand it over", "connect my domain"; when a client asks for "one more change"; when a project has stalled between stages; at the end of any concept build
license: MIT (text and code). Prices and tier contents belong to Zyqor Studio.
version: 2.0.0
---

# Client site delivery workflow

A premium site can still be a bad delivery: built before the scope was agreed, launched with a placeholder in the footer, hosted on the studio's account so the client cannot touch it, or handed over with no record of which photos need credit. This skill is the order of operations that prevents all four. Every stage ends with **evidence**, not a feeling. Packaging a kit, zip or PDF for another agent is [client-delivery-kit](../client-delivery-kit/) section J (merged from kit-packaging-and-handoff, A590).

Studio name, owner, contact details and the public pricing line live in [`docs/owner-rules.md`](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/owner-rules.md) section 13. Use them exactly and never invent a contact detail, testimonial, client name or result.

```
lead -> first call (6) -> brief + scope line + written OK + deposit (2, 3)
  -> design -> build -> QA (4) -> preview + one round of changes -> deploy -> domain (5)
  -> Search Console + handover (7) -> day-14 follow-up (9)
```

```bash
node scripts/brief.mjs --new projects/kessler                 # brief.json + BRIEF.md templates
node scripts/brief.mjs --check projects/kessler/brief.json
node scripts/brief.mjs --quote projects/kessler/brief.json    # the scope line to send
node scripts/handover.mjs site --url https://client.example --brief projects/kessler/brief.json --out HANDOVER.md
```

Desktop quality bar and phone parity: the client sees the full desktop build first and opens the preview on a phone almost always, so open it on a phone yourself before sending. General rule: [responsive-phone-pc-parity](../responsive-phone-pc-parity/).

## 1. Rules

| # | Rule | Why |
|---|---|---|
| R1 | No code before a written yes on the scope line. | Unpaid scope creep starts with an unagreed brief. |
| R2 | Every claim on the site traces to the facts sheet. | You cannot defend a number you invented. |
| R3 | Build one section at a time and judge the render at 1440, 390 and 360 px (and 768 where a tablet layout exists), then on a real phone. | Code can look right and render wrong. |
| R4 | Pass/fail table before launch; never ship a FAIL. | |
| R5 | Rounds of changes are written into the quote; more is a new quote. Never "unlimited". | Keeps the project finite. |
| R6 | The client owns everything at the end: repo, hosting account, domain, Search Console, form inbox. | A site the client cannot edit or move is a hostage. |
| R7 | No passwords in chats, docs or repos; use the provider's invite and transfer features. | Security. |
| R8 | Concepts are labelled; client work is honest about what is real. No fake reviews, logos, ratings or "trusted by"; no ranking, traffic or sales promises. | Trust and platform rules. |
| R9 | Restyles never remove working features. Test desktop and Android; every button. | |
| R10 | Report what actually happened: each stage ends with a VERDICT line and the file that proves it. | |

## 2. Brief

**Interview** (20-30 minutes, call or voice notes). Open with "Tell me about the business in your own words", then only what cannot be defaulted: what is sold and to whom, the one action a visitor should take, pages, what they own (logo, photos, text), deadline, domain. Ask who the ideal customer is, what makes them different from rivals, what a visitor should feel in the first second, and where clients come from. Ask whether they mean premium or luxury before choosing a direction: different design languages. Pick one brand idea and carry it through the site; guide with evidence, do not just draw what is dictated. The question list for a call or a form is [`templates/brief-form.md`](templates/brief-form.md); the short WhatsApp version is in section 6. [`taste-skill`](../taste-skill/) section 2 builds the facts sheet at the same time.

**Brief file.** `brief.mjs --new <dir>` writes `brief.json` and `BRIEF.md`; `--check` fails on a missing goal, audience, primary action or deadline, a feature outside the tier (3D in a NORMAL brief), a missing privacy page, and "no photos and no plan for photos". It warns when the scope is not approved. `--check examples/brief.json` gives VERDICT PASS (pinned by `tests/index-consistency.test.mjs`).

**Scope line.** `brief.mjs --quote` prints the paragraph to send, for example "Kessler Tire & Auto (concept): NORMAL website (from $300). Pages: home, services, contact, privacy. Includes: ... Not included: ... Delivery by 2026-11-14; one round of changes after the preview." Send it in the client's channel, record the yes and its date in `brief.json > approvals`. The "Not included" list matters as much as the included list.

## 3. Price table, payment and revisions

The public pricing line and the tier numbers are the owner's. Until he confirms the table below, quote only the public line from `docs/owner-rules.md` section 13 and say the exact price comes after the brief. Do not invent tier contents.

| Tier | Price | Suggested contents (OWNER TO CONFIRM before first quote) | Typical time |
|---|---|---|---|
| Starter (NORMAL) | see premium-tiers | One strong page or one section per page, one signature interaction, client text polished, contact form, phone and desktop, basic Google setup, launch on client's domain | ____ days from content received |
| Business (ADVANCED) | see premium-tiers | 3-5 section landing page, scroll-driven motion or 3D, details section and CTA, forms or booking as scoped, copy written from the interview | ____ days |
| Flagship (PREMIUM) | see premium-tiers, custom-quoted | Full scroll story, detailed real model, configurator or state change, all states designed, real legal pages, custom-quoted after the brief | ____ weeks |
| Custom | quoted per project | Anything outside the tiers, quoted in writing after the brief | per quote |

Per-tier contents and motion levels come from [`premium-tiers-normal-advanced-premium`](../premium-tiers-normal-advanced-premium/). The owner also confirms once: pages and copy per tier, photos per tier, revision rounds per tier, free-fix days after launch, the rate for extras, and the payment split below. Not included, always: domain and hosting fees, paid plugins, stock licences beyond the agreed set, edits after launch.

**Payment structure** (the percentages are the owner's to set; fill once, reuse in every quote):

```
Payment: {__}% deposit before work starts, {__}% on storyboard approval, balance before launch.
Work starts after the deposit and the written OK on scope and price.
Domain and hosting fees are paid by the client directly to the provider, in the client's name.
Accepted methods: {OWNER TO CONFIRM}. Invoice/receipt: {OWNER TO CONFIRM}. Late-payment rule: {OWNER TO CONFIRM}.
```

Never start on a verbal yes with no deposit rule agreed, and never hold a client's domain or hosting as payment leverage.

**Revision policy** (put it in the quote; clients accept limits that were clear on day one):
1. Included rounds: per tier, written into every quote. Suggested default until confirmed: one on the storyboard, one on the preview.
2. A round is one list: all changes for that stage in one message. Scattered messages count as several rounds.
3. A revision is a change inside the approved spec (text, swapping photos, colour tweaks within the palette, moving or resizing elements, fixing a mismatch with the storyboard). New pages, features, a new design direction after approval, or a new shoot is new scope, quoted first.
4. Our mistakes are never a revision: bugs, broken links, phone layout problems, anything failing QA are fixed free during the project and for the agreed days after launch.
5. Reply to a change list within one working day with what changes and by when. Get approval in writing (email or chat) and keep it.

## 4. Design, build and QA

**Design.** Follow `premium-website-playbook` steps 2-7 (teardowns, idea, tier budget, palette, type, layout). The client sees one rendered hero at 1440 and 390 with the idea and palette sentences, not a mood board. Get a yes on direction before building the rest. For anything non-trivial, write the spec and storyboard first ([`build-spec-and-storyboard`](../build-spec-and-storyboard/)).

**Build.** Copy first and locked (facts sheet, draft, `copy-lint.mjs` PASS, client confirms the facts). Assets with credit files from the first download (`node tools/credits-check.mjs`). Sections one at a time: screenshots at 1440 and 390, name the weakest thing, fix it. Use whatever stack gives the best result; static HTML/CSS/JS is the default for NORMAL (fast, free to host). Pin versions and self-host libraries: no development-only CDNs, no `@latest` URLs. Commit small and push often to a Git repo from day one; the client will own it.

**QA.** Run against the final build and save each output in `reports/`:

| Check | Command / method | Pass |
|---|---|---|
| Layout and console at 1440 / 390 / 360 + reduced motion | `node skills/qa-harness/qa.mjs site` | 0 errors, 0 failed requests, 0 overflow |
| Short phone first screen | `parity-check.mjs <url> --cta "selector"` incl. 375x667 | primary action visible |
| Accessibility | `a11y-check.mjs site --pages ...` | exit 0; keyboard walk by hand |
| SEO and sharing | `seo-check.mjs site` | exit 0; link preview checked on WhatsApp |
| Copy | `copy-lint.mjs site` | exit 0 |
| Security | `web-security/check.mjs site` | no HIGH |
| Credits | `tools/credits-check.mjs` | pass; CC BY attribution visible |
| Budget | `budget-check.mjs <url>` | inside the tier |
| Real phone | preview on an Android and an iPhone; if one is missing, say which and mark it unverified | every button works |
| Forms | submit each form once with real data | arrives in the client's inbox, or says "Concept: not sent" |

Never ship a FAIL; a FAIL you cannot fix is reported to the client in plain words with the plan.

## 5. Preview, deploy, domain

**Preview.** Send one preview link (a Vercel preview deployment), a desktop and a phone screenshot, and a short list of what to check ("the hours, the prices, the photos"). Collect all changes in one message, make them, re-run the QA table, send the new link. Send a short update every week even when nothing is new. When the client pushes back on price, offer a smaller scope, never the same scope for less.

**Deploy to Vercel from Git.** Push to a GitHub repo (in the client's account, or transfer at handover). In Vercel: Add New > Project > Import. For a static site set Framework Preset Other and the output directory, plus a build command only if needed, or commit a `vercel.json` (`outputDirectory`, `buildCommand`, security `headers`, long cache for `/assets/`). Every push to `main` deploys production; other branches and pull requests get preview URLs. Check the deployment status (GitHub commit status or dashboard says Ready) before telling anyone it is live, then open the live URL at 1440 and 390.

**Hosting plan (checked 9 Dec 2026).** Vercel's terms, section 4 Hobby Plan, say a Hobby plan is only for personal or non-commercial use, and that for Hobby and trial Pro plans Vercel may use Your Content to train AI/ML models and share it with third parties (off by default on Pro): https://vercel.com/legal/terms. So client production goes on a paid plan or the client's own account, never a Hobby project. Hobby is only for private previews of non-sensitive concepts. Other free hosts have their own limits, read 9 Dec 2026: GitHub Pages is not allowed for an online business or e-commerce site (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits); Cloudflare Pages free allows 500 builds a month (https://developers.cloudflare.com/pages/platform/limits/). Read each host's current terms before choosing.

**Custom domain.** Vercel project > Settings > Domains > Add. Vercel shows the exact DNS records to create (apex `A`, `www` `CNAME`); copy values from that screen, wait for the check to go green, and HTTPS is issued. Then set every canonical and `og:url` to the new domain and regenerate the sitemap ([`seo-and-meta`](../seo-and-meta/)).

## 6. Messages and calls (copy into WhatsApp or email)

**Short brief** (send first; most small businesses answer five questions, not twenty):

```
Hi {name}, thanks! A few quick questions so I can quote properly:
1. What does the business do, and where?
2. What should the website get people to do? (call, book, order, visit, request a quote)
3. Do you have a logo, photos of your work or place, and a list of services with prices?
4. Any website you like the look of? (a link is enough)
5. Do you already own a domain name? If yes, which one?
6. When do you need it live?
```

**First call (15 minutes).** Goal: understand the job well enough to quote and book the next step, not to sell. Minute 0-1 thank them and say who you are; 1-5 let them talk about the business; 5-8 the site's job ("when someone finds you on Google, what should they do next?"); 8-11 what they have (logo, photos, domain); 11-13 budget and timing, plainly, using the public pricing line; 13-15 next step with a date ("short form and a quote by {day}; design pictures before I build anything"). Within the hour: write the answers into the brief, send the form for the rest, put the quote date in your calendar. A late quote loses more jobs than a high price.

**Quote:**
```
Hi {name}, here's the plan for {business}:
- {tier}: {what's included, 3-5 short lines}
- Price: ${price} ({payment terms})
- Timeline: about {n} days from when I have your logo, photos and texts
- Includes {n} rounds of changes; extra changes are ${rate} each
Not included: domain (in your name), {other}.
If that works, reply OK and I'll send the first design pictures within {n} days.
```

**Scope line** (send with the quote; it is the paragraph you both point at later):
```
Scope for {business}, {date}
Included: {n} pages ({list}); design pictures before build; {copy: written by us / from your texts};
{photos: yours, edited / licensed stock, credited}; contact form to {email}; {other features};
phone and desktop versions; basic Google setup; launch on your domain; {n} rounds of changes; free fixes for {n} days after launch.
Not included: domain and hosting fees (in your name), {paid tools}, new pages or features after design approval, ongoing updates ({rate}).
Price: ${price}. Payment: {confirmed split from section 3}. Timeline: about {n} days from receiving your logo, photos and texts.
Scope and price agreed in writing before work starts, reply OK to confirm.
{studio signature from docs/owner-rules.md section 13}
```

**New scope:** "Good idea! That's outside what we agreed ({what was agreed}), so it would be ${price} extra and add about {n} days. Want me to add it, or keep it for after launch?"

**Timeline:** dates count from the day the client's content arrives, not the first message; say so in the quote. Stages: brief and written scope (1-3 days), spec and storyboard ([`build-spec-and-storyboard`](../build-spec-and-storyboard/), 1-3 days, round 1), build (3-10 days by tier), preview and QA (2-3 days, round 2), launch (1 day), handover (1 day), follow-up on day 14. Tell the client the date of each stage; if one slips because content is late, say the new date the same day.

**Honest answers**

| They ask | Answer | Never say |
|---|---|---|
| "Why not Wix or a free builder?" | "You can, and for some businesses it's enough. From me: a design made for your business, a fast site on your phone, set up properly on Google, and everything in your name." | that builders are bad |
| "Can you get me to #1 on Google?" | "Nobody honest can promise a ranking. I set up what Google needs to find and trust the site and show you how it's doing." | any ranking, traffic or sales promise |
| "Do you have reviews or past clients?" | show the real portfolio, concepts labelled; offer live links | invented clients, reviews or logos |
| "What if I don't like it?" | "You see design pictures before I build, and get rounds of changes at the picture stage and the preview." | "unlimited changes" |
| "Who owns the site?" | "You do: domain, hosting, code and accounts are in your name. I'm only invited." | anything that locks them to us |
| "Can I update it myself?" | what they can edit, what needs you, and the rate | "it's easy" without showing them |
| "Is AI involved?" or "are you a real person?" | answer truthfully, every time; never raise it unprompted (house rule) | anything untrue |

## 7. Search Console, launch checks and handover

1. Live URL answers 200 on desktop and phone; `sitemap.xml` and `robots.txt` answer 200 (`handover.mjs` checks all three).
2. Google Search Console: add the property, verify, submit `sitemap.xml`, inspect the home page and key pages, add the client as Owner ([`seo-and-meta`](../seo-and-meta/)). Keep the verification tag or DNS record in place through redesigns.
3. Link previews checked on WhatsApp and iMessage; forms tested on the live site.

```bash
node scripts/handover.mjs site --url https://client-site.example --brief brief.json --reports reports --out HANDOVER.md
```

`handover.mjs` builds the note from what is there: page list, credit files grouped by licence, CC BY attributions that must stay visible, fonts shipped, third-party hosts, live checks (status, sitemap, robots, security headers) and QA verdicts. The live check is pinned by `tests/handover.test.mjs`. First verified 8 Dec 2026 on `showcase/humdinger` with a live URL: a 200 site gave "HTTP 200, sitemap 200, robots 200, five security headers"; a URL that returned 404 was reported as 404, not hidden. The ownership checklist:

- [ ] Domain registered in the client's name and account (their email), auto-renew on, renewal date told to them; DNS for apex and `www` set, HTTPS on both, one redirects to the other; existing email records (MX, SPF, DKIM) untouched and tested.
- [ ] Repo transferred to the client (Settings > Transfer ownership) or the client added as admin; hosting project in the client's account; production branch and deploy settings written down; monthly costs listed with who pays.
- [ ] Accounts created with the client's email and the studio invited, never the other way round; no passwords in plain chat, email, the note or the repo; studio access removed or reduced afterwards; 2-step verification on for them; a one-page account list (no passwords).
- [ ] Credits: `tools/credits-check.mjs` passes, CC BY credits visible, client told which assets are licensed stock.
- [ ] Analytics on the live domain under the client's account, key actions tracked (calls, form sends, bookings), cookie notice if needed; Search Console as above; Google Business Profile points to the new site.
- [ ] Source code, design files and original photos shared; a short "how to change your site" note; support period and rate after it written down.

**Launch message:**
```
{business} is live: {url}
Everything is in your name: domain ({registrar}), hosting ({host}), Google Search Console and analytics.
I've sent the account list (no passwords) and the files. Please log in to each once to check access.
Free fixes until {date}. I'll check in on {date} to make sure forms and Google are working.
```

## 8. Concept sites

Same stages, with three differences: the "client" is the owner, the brand is fictional and labelled **Concept**, and forms say "Concept: not sent". Keep it out of any real client's hosting, run the same QA table, record the commit and live URL.

## 9. After launch

Day 1: send the launch message and test the contact form from your own phone. Day 14: check forms received mail, analytics shows visits and Search Console shows pages indexed; send a three-line note with what you saw; fix anything broken free. Day 30 (optional): one small priced next step if useful, not a sales sequence. Ask for a referral or real review only after they say they are happy, in their words; never write it for them. Keep a short record per client: domain, host, renewal dates, what was delivered, open questions.

## 10. Ship checklist

- [ ] No mention of AI anywhere on the site, handover note or client messages, and no "hand-made" claim; answer truthfully if the client asks directly (house rule).
- [ ] `brief.mjs --check` PASS; scope line approved in writing, date recorded; deposit rule agreed.
- [ ] Facts sheet complete; copy locked; `copy-lint` PASS; QA table complete with saved reports; no FAIL.
- [ ] No fill-in tokens in any message (`PLACEHOLDER`, `TODO`, `[link]`, `{{ }}`): get the real URL first and copy it from the tool output, never retype it.
- [ ] Preview sent with desktop and phone screenshots; the round of changes done.
- [ ] Production on a paid or client-owned account; deploy status success; live URL checked at 1440 and 390.
- [ ] Domain connected; canonicals and sitemap use the final domain; Search Console verified, client is Owner.
- [ ] `handover.mjs` run; HANDOVER.md sent; ownership checklist ticked.
- [ ] Concept work: labelled as a concept, commit and URL recorded.

## Files

`scripts/brief.mjs` (`--new`, `--check`, `--quote`; importable), `scripts/handover.mjs`, `examples/brief.json` (fictional tire shop, NORMAL tier, passes the check), `templates/brief-form.md` (20-question brief form), `CREDITS.md`.

## Sources

- Vercel Terms of Service, section 4 Hobby Plan, read 9 Dec 2026: https://vercel.com/legal/terms ; Vercel docs on Git import, previews, `vercel.json`, domains and project transfer: https://vercel.com/docs ; GitHub Docs, transferring a repository.
- Owner facts and prices: [`docs/owner-rules.md`](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/owner-rules.md) section 13 and the tiers skill.
- scroll-world by cyw (MIT), https://github.com/oso95/scroll-world: interview rule, seam QA.
