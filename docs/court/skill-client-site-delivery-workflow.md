# Court: skill client-site-delivery-workflow (batch 62)

DEFENCE: lead-to-handover process that ties together brief.mjs (check, quote) and handover.mjs; both scripts run; brief.example passes; the Vercel Hobby warning is correct.
PROSECUTION: one pointer to the deleted library ("add to the library index") and "deploy to the portfolio"; private-chat grep (WhatsApp, Hinglish, owner message dates, Sujon, Drive, P0xx/N0xx) finds only legitimate uses (WhatsApp as a client channel and link-preview check, owner confirms prices as a house rule).
JUDGE: keep. Concept-site paragraph fixed so it no longer points at the removed library or a portfolio. Vercel claims re-read today (https://vercel.com/legal/terms: section 4 Hobby Plan "personal or non-commercial use"; Hobby and trial Pro plans allow Model Training on Your Content) and stand. Live tests: `brief.mjs --check examples/brief.json` PASS, `--quote` prints the scope line, `handover.mjs` with no arguments writes HANDOVER.md into the current folder (it did; the stray file was deleted, not committed).
FINAL RULING: proposed-keep, pending critic.

CHALLENGES (critic, C143-C145), all upheld:
- C143: handover.mjs default output was the parent of the site folder and overwrote silently. Now ./HANDOVER.md in the cwd, refuses to overwrite without --force, prints the path; tests/handover.test.mjs covers cwd vs parent, refusal and --force.
- C144: GitHub Pages and Cloudflare Pages re-read 8 Dec 2026 and cited with URL: Pages "not intended for or allowed to be used as a free web-hosting service to run your online business, e-commerce site" (docs.github.com ... github-pages-limits); Cloudflare Pages free 500 builds per month (developers.cloudflare.com/pages/platform/limits/).
- C145: line 82 now reads "Get approval in writing (email or chat) and keep it." Lines 97 and 176 only mention checking link previews on WhatsApp; no approval claim, unchanged.
FINAL RULING: keep, with C143-C145 applied.
