---
name: client-delivery-kit
description: The ready-to-send paperwork for selling and delivering a website to a real client - the brief form (questions to send before quoting), the price tiers (websites from $300, custom-quoted, up to $10k for a full scroll story; tier contents, payment split and revision counts are fill-in templates the owner confirms before first use), a stage-by-stage timeline, the revision policy, message templates for quote, approval and launch, and the handover checklist (domain, hosting, credentials, credits, analytics, Search Console). Also packaging a kit / zip / PDF / skill folder for a person who will run it (the kit-packaging-and-handoff method, merged here in A593): nothing the user ever said may go missing, every script runs from a clean unzip, claims about what was viewed or checked are exact, with the complete handoff checklist template. Pairs with client-site-delivery-workflow, which covers the build process itself.
when_to_use: a lead says "interested" or "how much"; before quoting; before starting a client build; at launch; at handover; when a client asks for "one more change"; building or "slimming" any downloadable kit, zip, PDF guide or skill folder; before saying a kit is done; handing a finished build to a client or another agent
license: MIT (text). Prices and tier contents belong to Zyqor Studio.
version: 2.0.0
---

# Client delivery kit

> **Which skill when:** the paperwork we send the client lives here, and so does packaging a kit / zip / PDF / skill folder for another person or agent (section J, merged from kit-packaging-and-handoff in A593). The end-to-end build-and-ship process is [client-site-delivery-workflow](../client-site-delivery-workflow/). Two different jobs, two skills.

## Studio facts (use these exactly — never placeholders)

| Fact | Value |
|---|---|
| Owner | Sujon Hoque |
| Studio | Zyqor Studio |
| Location | West Bengal, India |
| Email | zyqorbusiness@gmail.com |
| Instagram | @yoo_zyqor |
| Pricing line | Websites start at **$300**, custom work is **quoted per project**, up to **$10k** for a full scroll story |
| Working rule | Scope and price are agreed **in writing before work starts** (messaging app is fine) |

Source: studio facts in this repo
(owner facts, 2026-12-05). If any of these change, update that file
first, then this table — never invent a contact detail, a testimonial,
a client name or a result anywhere in this kit.

**Owner-confirmation rule:** anything marked `OWNER TO CONFIRM` below is
a fill-in template, not a commitment. Do not send it to a client until
The owner has filled/confirmed it once. After that, replace the marker with
the confirmed value and delete the marker.

[`client-site-delivery-workflow`](../client-site-delivery-workflow/) is *how* we build and ship a client site. This
kit is *what we send the client* at each step: the forms, the prices, the dates, the rules for changes and the
handover list. Everything here is written to be copied into messaging app or email as it is.

```
Lead says yes -> brief form (A) -> quote with tier + timeline (B, C) -> written OK + deposit
  -> spec + storyboard -> review gate (build-spec-and-storyboard) -> build -> preview -> revisions (D)
  -> launch -> handover checklist (E) -> follow-up after 14 days
```

Ground rules for every client:
- **Honest only.** No fake reviews, logos, ratings or "trusted by" lines on their site or in our pitch. Show concepts
  as concepts. Never promise rankings, traffic or sales numbers.
- **The client owns everything at the end:** domain, hosting account, code, content, analytics and Search Console.
- **Everything that matters is in writing** (messaging app is fine): scope, price, dates, approvals, change requests.

---

## A. Brief form (send before quoting)

Short version for messaging app (send this first; most small businesses answer five questions, not twenty):

```
Hi {name}, thanks! A few quick questions so I can quote properly:
1. What does the business do, and where? (city/area)
2. What should the website get people to do? (call, book, order, visit, request a quote)
3. Do you have a logo, photos of your work/place, and a list of services with prices?
4. Any website you like the look of? (a link is enough)
5. Do you already own a domain name (like yourbusiness.com)? If yes, which one?
6. When do you need it live?
```

Full brief (for anything above the starter tier, or after the short answers). Use it as a call script or a form:

**The business**
1. Business name exactly as it should appear. Year started.
2. What you sell or do, in your words. Your top 3 services or products.
3. Who your best customers are (age, area, what they care about).
4. What makes you different from the nearest competitor? One real fact (years, a method, a guarantee, a speciality).
5. Opening hours, address, service area, phone, email, booking/ordering link if any.

**The website's job**
6. The one action a visitor should take. The second action.
7. Pages you expect (home, services, about, gallery, contact, booking, menu, shop...).
8. Must-have features: booking, online ordering, payments, forms, map, reviews widget (real reviews only), blog,
   multiple languages.
9. Who will update the site after launch, and how often?

**Content you have**
10. Logo files (vector if possible). Brand colours if you have them.
11. Real photos of your work, team, place, products. If none: can we photograph, or should we use licensed stock?
12. Text: service descriptions, prices, about story. If none: we interview you and write it (see tier).
13. Real customer reviews you are allowed to quote, with the customer's first name (optional).

**Look and feel**
14. Two or three sites you like, and what you like about each (colours, layout, photos, feel).
15. Anything you do not want (colours, styles, words).

**Technical**
16. Domain: do you own one? Where is it registered? Who has the login?
17. Current website or hosting (if any) and who controls it.
18. Google Business Profile: do you have one, and who manages it?
19. Email at your domain (info@...)? Who provides it? (we must not break it when the domain moves)

**Project**
20. Deadline and why (opening, season, event). Budget range. Who gives the final OK.

A printable copy of the full form is in [`templates/brief-form.md`](templates/brief-form.md).
For a structured brief file and checks, use `scripts/brief.mjs` in
[`client-site-delivery-workflow`](../client-site-delivery-workflow/).

## B. Price tiers

The public line (used on calls and in the pitch): **"Websites start at $300, custom work is quoted per project, up to $10k for a full scroll story."**

The three build levels are already defined in
[`premium-tiers-normal-advanced-premium`](../premium-tiers-normal-advanced-premium/)
(NORMAL $300 · ADVANCED $1,000 · PREMIUM $10,000 — Zyqor prices recorded
the tier skill). The table below maps those levels to client-facing tiers.
The *suggested contents* column is drafted from that skill so the owner can
confirm or edit in one pass — **it is not a client commitment until he
confirms it** (`OWNER TO CONFIRM`).

| Tier (client-facing name) | Price | Suggested contents — OWNER TO CONFIRM before first quote | Typical time — OWNER TO CONFIRM |
|---|---|---|---|
| Starter (NORMAL) | from $300 | One strong page (or one section per page), one signature interaction, client's text polished, contact form, phone + desktop, basic Google setup (titles, sitemap, Search Console), launch on client's domain. Copy: client supplies, we polish. Photos: client's, edited. | ____ days from content received |
| Business (ADVANCED) | $1,000 (confirm) | 3–5 section landing page, scroll-driven motion/3D tied to scroll or touch, details/spec section + CTA, forms/booking as scoped, copy written from the brief interview. | ____ days from content received |
| Flagship (PREMIUM) | up to $10k | Full scroll story: detailed real model, cinematic scroll chapters, configurator/state change, copy written for them, all states designed, legal pages real. Everything custom-quoted after the brief. | ____ weeks from content received |
| Custom | quoted per project | Anything outside the three tiers: quoted in writing after the brief, scope line (section H) agreed before work starts. | per quote |

Until the owner confirms the table: quote only "from $300", "quoted per
project" and "up to $10k for a full scroll story", and say the exact
price comes after the brief. Do not invent tier contents for a client.

Per-tier decisions the owner confirms once (so quotes never surprise anyone).
Write the confirmed answer in the table above and delete this list's
`OWNER TO CONFIRM` markers as you go:

- [ ] Pages/sections per tier: Starter ____ · Business ____ · Flagship ____
- [ ] Copywriting: Starter client-supplies/polish? ____ · Business written from interview? ____ · Flagship fully written? ____
- [ ] Photos: client-supplied edited / licensed stock credited / shoot — per tier: ____
- [ ] Custom design vs adapted layout per tier: ____
- [ ] Motion/3D level per tier (per [`premium-tiers-normal-advanced-premium`](../premium-tiers-normal-advanced-premium/) section 2): ____
- [ ] Features per tier (forms, booking, ordering, payments, languages): ____
- [ ] Revision rounds included per tier (section D): ____
- [ ] Free-fix period after launch per tier (section D, item 5): ____ days
- [ ] NOT included (always): domain fee, hosting fees, paid plugins/tools, stock-photo licences beyond the agreed set, ongoing edits after launch
- [ ] Rate for extras (hourly or per change): $____ — OWNER TO CONFIRM
- [ ] Payment terms structure (see below): OWNER TO CONFIRM

### Payment terms (structure — OWNER TO CONFIRM the split)

The structure is fixed; only the percentages/amounts are the owner's to set.
Fill once, then use the same split in every quote (section H):

```
Payment: {__}% deposit before work starts · {__}% on storyboard approval ·
balance before launch. Work starts after the deposit and the written OK
on scope + price. Domain/hosting fees are paid by the client directly to
the provider, in the client's name — never through the studio.
Accepted methods: {OWNER TO CONFIRM: e.g. UPI / bank transfer / other}.
Invoice/receipt: {OWNER TO CONFIRM: what the client receives, and when}.
Late-payment pause rule: {OWNER TO CONFIRM: e.g. work pauses until the
stage payment clears; dates shift by the pause length}.
```

Never start work on a verbal "yes" with no deposit rule agreed, and
never hold a client's domain/hosting as payment leverage — the client
owns everything from day one (ground rules above).

Quote message template:

```
Hi {name}, here's the plan for {business}:
- {tier}: {what's included, 3-5 short lines}
- Price: ${price} ({payment terms})
- Timeline: about {n} days from when I have your logo, photos and texts
- Includes {n} rounds of changes; extra changes are ${rate} each
Not included: domain (~$12-20/year, in your name), {other}.
If that works, reply OK and I'll send the first design pictures within {n} days.
```

## C. Timeline (default stages)

Dates count from the day the client's content (logo, photos, texts) arrives, not from the first message. Say this in
the quote; it is the most common cause of "late" projects.

| Stage | What happens | Client does | Default length |
|---|---|---|---|
| 0. Brief | brief form answered, scope and price agreed in writing | answers the form, sends content | 1-3 days |
| 1. Spec + storyboard | full spec and 4-8 design stills ([`build-spec-and-storyboard`](../build-spec-and-storyboard/)) | reviews the pictures, says OK or asks for changes (round 1) | 1-3 days |
| 2. Build | the site built to the approved spec, desktop and phone | nothing (questions answered within a day) | 3-10 days by tier |
| 3. Preview | private preview link; QA passed (QA passed) | checks every page on their phone, sends one list of changes (round 2) | 2-3 days |
| 4. Launch | domain connected, live checks, Search Console | approves going live | 1 day |
| 5. Handover | handover checklist (E) completed, files and logins in their name | confirms access works | 1 day |
| 6. Follow-up | check forms, analytics, search indexing | - | day 14 after launch |

Tell the client the date of each stage, not only the end date. If a stage slips because content is late, say the new
date the same day.

## D. Revision policy

Put this in the quote. Clients accept limits that were clear from day one; they fight limits that appear at the end.

1. **Included rounds:** OWNER TO CONFIRM per tier (section B checklist). Suggested default until confirmed: one round on the storyboard, one round on the preview. Write the confirmed count into every quote — never quote "unlimited changes".
2. **A round is one list.** The client sends all changes for that stage in one message (or one shared doc). Changes
   sent one by one over several days count as several rounds.
3. **What counts as a revision:** changes inside the approved spec: text edits, swapping photos, colour tweaks within
   the palette, moving or resizing elements, fixing anything that does not match the approved storyboard.
4. **What is new scope** (quoted separately before doing it): new pages or sections, new features (booking, shop,
   languages), a different design direction after the storyboard was approved, new photo shoots.
5. **Our mistakes are never a revision.** Bugs, broken links, phone layout problems, anything failing the QA checklist
   are fixed free, any time during the project and for ____ days after launch (OWNER TO CONFIRM the day count per tier, section B; until confirmed, write the agreed count into the quote's scope line, section H).
6. **Turnaround:** we reply to a change list within 1 working day with what will change and by when.
7. **Approval in writing.** "OK" on messaging app is enough. The approved storyboard and preview are the reference for any
   later question.

Message when a change is new scope:

```
Good idea! That's outside what we agreed ({what was agreed}), so it would be ${price} extra and add about {n} days.
Want me to add it, or keep it for after launch?
```

## E. Handover checklist

Done when every box is ticked and the client has logged in to each account themselves.

**Domain**
- [ ] Domain registered in the **client's** name and account (their email), auto-renew on, renewal date told to them.
- [ ] DNS records for the site set and checked (apex + `www`, HTTPS working on both, one redirects to the other).
- [ ] Existing email records (MX, SPF, DKIM) untouched and tested by sending them a mail.

**Hosting**
- [ ] Site hosted on an account the client owns (for example Vercel or Netlify with them as owner), or the
      repository transferred to their GitHub. We stay only as an invited member if they want ongoing help.
- [ ] Production branch and deploy settings written down (what deploys where).
- [ ] Any monthly costs listed with who pays (free tier where possible).

**Credentials handover**
- [ ] Accounts created with the **client's email**, then we were invited, never the other way round.
- [ ] No passwords sent in plain chat or email. If a password must change hands, use a password manager's share
      link or have the client reset it themselves on a call.
- [ ] After handover, our access removed or reduced to what they asked for; 2-step verification on for them.
- [ ] A one-page list of every account (registrar, hosting, analytics, Search Console, forms, booking) with the login
      email for each, no passwords.

**Credits and licences**
- [ ] `node tools/credits-check.mjs` (or the project's own check) passes; every photo, font, model has a credit.
- [ ] CC BY credits visible on the page; full list in a credits page or file.
- [ ] Client told which assets are licensed stock and that the licences stay with the site.

**Analytics**
- [ ] Analytics installed on the live domain (a privacy-friendly one, or Google Analytics 4) under the client's account.
- [ ] Key actions tracked as events: calls (tel: taps), form sends, bookings, orders.
- [ ] Cookie notice if the analytics or region needs one.

**Search Console**
- [ ] Domain or URL-prefix property verified in Google Search Console under the client's Google account (we can be
      added as a user). The verification tag or DNS record stays in place.
- [ ] `sitemap.xml` submitted; homepage inspected and indexing requested. ([`seo-and-meta`](../seo-and-meta/))
- [ ] Google Business Profile website field points to the new site.

**Files and support**
- [ ] Source code, design files and original photos shared (repo link or a zip).
- [ ] A short "how to change your site" note: how to edit text, swap a photo, who to call.
- [ ] Support period and the rate after it written down.
- [ ] Follow-up booked for day 14: forms working, analytics receiving, pages indexed.

Launch message template:

```
{business} is live: {url}
Everything is in your name: domain ({registrar}), hosting ({host}), Google Search Console and analytics.
I've sent the account list (no passwords) and the files. Please log in to each once to check access.
Free fixes until {date}. I'll check in on {date} to make sure forms and Google are working.
```

## F. The first call (15 minutes)

When a lead says "call me" or picks up interested. Goal: understand the job well enough to quote, and book the next
step. Not to sell.

| Minute | Do | Say (example) |
|---|---|---|
| 0-1 | thank them, confirm who you are and why you're calling | "Thanks for taking the call. I'm Sujon Hoque from Zyqor Studio, about the website for {business}." |
| 1-5 | let them talk about the business | "Tell me about the business: what do people come to you for most?" |
| 5-8 | the site's job | "When someone finds you on Google, what should they do next: call, book, come in?" |
| 8-11 | what they have | "Do you have a logo and photos of your work? A domain name already?" |
| 11-13 | budget and timing, plainly | "Websites start at $300, custom work is quoted per project, and a full scroll story goes up to $10k. Where would you like to be in that range? When do you need it live?" |
| 13-15 | next step with a date | "I'll send you a short form and a quote by {day}. If it looks right, I'll show you design pictures before I build anything." |

After the call, within the hour: write the answers into the brief, send the form for the rest, and put the quote date in
your calendar. A promised quote that arrives late loses more jobs than a high price.

## G. Honest answers to the questions clients ask

| They ask | Answer (true, short) | Never say |
|---|---|---|
| "Why not just use Wix / a free builder?" | "You can, and for some businesses it's enough. What you get from me: a design made for your business, a fast site on your phone, set up properly on Google, and everything in your name." | that builders are bad or "don't work on Google" |
| "Can you get me to #1 on Google?" | "Nobody honest can promise a ranking. I set up everything Google needs to find and trust the site (speed, titles, Search Console, your business profile link), and I show you how it's doing." | any ranking, traffic or sales promise |
| "Do you have reviews / past clients?" | show the real portfolio, labelled as concepts where they are concepts; offer to send live links | invented clients, reviews or logos |
| "How long will it take?" | the stage table (section C), counted from when their content arrives | a date that ignores their content |
| "What if I don't like it?" | "You see design pictures before I build, and you get rounds of changes at the picture stage and at the preview." | "unlimited changes" |
| "Who owns the site?" | "You do: domain, hosting, code and accounts are in your name. I'm only invited." | anything that keeps them locked to us |
| "Can I update it myself?" | the honest answer for the stack you chose: what they can edit, what needs you, and the rate | "it's easy" without showing them |
| "Are you a real person?" (on calls placed for the owner) | answer truthfully, every time | anything untrue |

## H. Scope line (the paragraph they say OK to)

Send this with the quote. It is the paragraph you both point at if anything is unclear later.

```
Scope for {business}, {date}
Included: {n} pages ({list}); design pictures before build; {copy: written by us / from your texts};
{photos: yours, edited / licensed stock, credited}; contact form to {email}; {other features};
phone and desktop versions; basic Google setup (titles, sitemap, Search Console); launch on your domain;
{n} rounds of changes as described; free fixes for {n} days after launch.
Not included: domain and hosting fees (in your name), {paid tools}, new pages or features after design approval
(quoted separately), ongoing content updates after launch ({rate}).
Price: ${price}. Payment: {confirmed split from section B — OWNER TO CONFIRM until filled}.
Timeline: about {n} days from receiving your logo, photos and texts.
Scope and price agreed in writing before work starts — reply OK to confirm.
Zyqor Studio · Sujon Hoque · zyqorbusiness@gmail.com · Instagram @yoo_zyqor
```

## I. After launch (the part that brings referrals)

- **Day 1:** send the launch message (section E) and test the contact form from your own phone.
- **Day 14:** check forms received mail, analytics shows visits, Search Console shows the pages indexed; send the client
  a three-line note with what you saw. Fix anything broken for free.
- **Day 30 (optional):** offer a small, priced next step only if it is useful (photos refresh, a booking page, Google
  Business Profile posts). One offer, not a sales sequence.
- **Ask for a referral or a real review** only after they have said they are happy, in their words. Never write it for
  them.
- Keep a short record per client: domain, host, renewal dates, what was delivered, open questions. When they call in a
  year, you know everything in a minute.

## J. Kit packaging and handoff (merged from kit-packaging-and-handoff, A593)

Package a kit / zip / PDF / skill folder for a person who will run it — nothing the user ever said may go missing, every script runs from a clean unzip, claims about what was viewed or checked are exact.

### Four rules

1. **Clean-unzip test, every time**, in a fresh directory: `--help` on every script, a dry run of the main builder, the QC gate on the demo spec, `check` on every shipped data folder, `bash -n` on shell scripts, `pip install --dry-run -r requirements.txt`, a real run of any downloader, `grep -rI '/home/'` on shipped scripts. Fix what breaks.
2. **Box-only scripts say so** on line 1 and exit with a clear code and message elsewhere, not a silent failure in a stranger's folder.
3. **Exact claims.** "Reviewed", "viewed", "live" each get their real meaning in one sentence (cover seen, audio not heard; 2 fps sample, 60 fps measured; 66 of 66 links 200, pins only sampled). Never "all links work" without a check.
4. **Render and look at the PDF pages** (pdftoppm at low dpi, montage): overflow, tiny text and bad colours show up there. Fonts embedded.

Also: heavy media (frames, audio, video) is regenerated by scripts, not zipped. State a size budget up front and report the real size. Never put passwords in a handoff; accounts are listed by login email only. Never deploy without the owner's explicit say-so ([owner-rules](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/docs/owner-rules.md) section 10).

### The checklist

Copy [`templates/handoff-checklist.md`](templates/handoff-checklist.md) into the project and fill every line. A box that does not apply gets `N/A - {reason}`, never a blank; do not say "done" while a box is empty. Blocks: A files, B rules coverage, C credits and licences, D clean-unzip run test, E deploy or install notes, F receiver instructions and the report of what was NOT verified. For the website process around it see [client-site-delivery-workflow](../client-site-delivery-workflow/) and [imagery-assets-licensing](../imagery-assets-licensing/). Section E above is the client-facing subset of the same handover; the template is the complete fill-in version — fill the template, send the client the section E summary.

## Common mistakes and the fix

| Mistake | What it causes | Fix |
|---|---|---|
| Quoting before the brief | wrong price, then a fight about scope | send the short brief first; quote "from $300" until then |
| Timeline counted from the first message | "you're late" while waiting for their photos | count from content received; say it in the quote |
| Unlimited changes | the project never ends | rounds written in the quote (section D) |
| Domain or hosting in the studio's name | client is locked in, trust breaks later | client's accounts from day one, we are invited |
| Passwords over messaging app | leaked access | client resets it, or a password manager share |
| Search Console verification removed at a redesign | property stops verifying | keep the tag/DNS record; check it in QA |
| Stock photos with no licence record | takedown risk on the client's site | credit files for everything, handed over |
| Fake reviews "to start with" | breaks trust and platform rules | real reviews only, or none |

## Files

- `templates/brief-form.md`: the full brief form, printable, for a call or to send as a file.
- `templates/handoff-checklist.md`: the complete fill-in handoff checklist (section J), usable as-is.

## Owner confirmation checklist (do once, then delete this section)

Everything in this kit is ready to send except the items below. The owner
confirms each once; an agent then writes the confirmed value into
section B/D/H and removes the `OWNER TO CONFIRM` markers. Until then,
quotes use only "from $300 / quoted per project / up to $10k" and the
exact price after the brief.

- [ ] Tier contents + typical times (section B table)
- [ ] Business tier price ($1,000 from the tiers skill — confirm or change)
- [ ] Payment split, accepted methods, invoice/receipt, late-payment pause rule (section B)
- [ ] Revision rounds per tier + free-fix days after launch (sections B, D)
- [ ] Rate for extras / new-scope changes (sections B, D)

No testimonials, client names or results appear in this kit, and none
may be added unless they are real, current and quotable with the
client's permission (ground rules at the top).

## Sources

- Studio facts: this repo — Sujon Hoque, Zyqor Studio,
  West Bengal India; zyqorbusiness@gmail.com; Instagram @yoo_zyqor; pricing $300 / quoted / up to $10k.
- Tier levels and prices: [`premium-tiers-normal-advanced-premium`](../premium-tiers-normal-advanced-premium/)
  (NORMAL $300 · ADVANCED $1,000 · PREMIUM $10,000, recorded in the tier skill) — suggested contents in section B are drafted
  from its section 2 specs and await owner confirmation.
- The build and handover process: [`client-site-delivery-workflow`](../client-site-delivery-workflow/).
- Search Console verification and sitemaps: Google Search Central documentation (developers.google.com/search).
