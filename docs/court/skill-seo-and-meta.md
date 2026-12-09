# Court: skill seo-and-meta

Status: proposed-keep-with-fixes (critic round pending)

## DEFENCE
Real search and sharing setup: titles, descriptions, canonicals (including separate phone builds), Open Graph and Twitter cards, JSON-LD without fake reviews, sitemap and robots, Search Console steps. Two scripts (seo-check, sitemap) and a tested example page.

## PROSECUTION
- Section 11 was a dated (30 Oct 2026) audit of a `site/` folder of 110 pages that no longer exists, naming deleted Lab pages (lab/hush, lab/signal). A claim about a deleted tree.
- Private chat attribution: CREDITS cited WhatsApp, SKILL cited "Sujon's rule H1/H4", "private notes".
- The skill's own example FAILED its own checker (live run): 4 errors, 1 warning. Cause 1: seo-check counted `<h1>` and `<img>` text inside `<script>` strings. Cause 2: the example sitemap listed three pages that do not exist in examples/.

## JUDGE
Keep. Section 11 cut (and its pointers); the claim that 51 pages had a relative og:image removed. Attribution is now "Zyqor Studio house rules". seo-check.mjs now ignores non-JSON-LD script content when counting `<h1>` and `<img>`. examples/sitemap.xml lists only the page that exists. Live test 8 Dec 2026: `node scripts/seo-check.mjs examples` -> "1 pages, base https://kessler-tire.example: 0 errors, 0 warnings, VERDICT: PASS", exit 0. A test now runs this.

## CHALLENGES
(none yet)

## FINAL RULING
Pending critic round.

## C165-C166 (critic round 1)
C165 upheld: https://developers.google.com/search/updates (read 8 Dec 2026): the FAQ rich result stopped appearing from 7 May 2026 and its documentation was removed. FAQ removed from the PREMIUM row; a note in section 6 says so. The Search Central gallery (https://developers.google.com/search/docs/appearance/structured-data/search-gallery, read 8 Dec 2026) lists Article, Breadcrumb, Event, Local business, Organization, Product, Review snippet, Software app, Video and others; it does not list FAQ or HowTo, so neither is recommended. Every type in the section 6 table (LocalBusiness, Organization, Product, BreadcrumbList) is in the gallery; Person and WebSite are not rich-result features there and stay as plain identity markup.
C166 upheld: line 53 now names the Facebook Sharing Debugger and the LinkedIn Post Inspector (both pages load, 8 Dec 2026) before the phone check.
JSON-LD: not run through validator.schema.org (a web form I did not drive); the SKILL now says "checked by hand: parses as JSON and seo-check parses it".
Typography leftover: the old Fontshare row and "the portfolio uses it" lines survived because my cut stopped at a table separator; removed, and a test guards both.

Critic round closed 9 Dec 2026 (accepted via main, batches A/B/C and C101): FINAL RULING: keep.
