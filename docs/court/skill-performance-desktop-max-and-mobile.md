# Court: skill performance-desktop-max-and-mobile (batch 64)

DEFENCE: the budgets, the field-vs-lab split and budget-check.mjs are a measured workflow; the script runs live.
PROSECUTION: before this batch it carried a measurement table of removed pages (cut in batch 56), plus a Sources bullet listing owner WhatsApp message dates, a CREDITS row naming the owner's chat, "his 15 Oct rule", "owner rule" tags, a Vercel Hobby claim with no source, and a credit to a removed "portfolio v3 bakery build". The script printed unitless numbers (a 3 KB bundle showed as "3452").
JUDGE: keep. WhatsApp bullets and rows deleted; "owner rule / his rule" worded as house rules; "private notes" credit changed to "Author's own method"; Vercel Hobby line now cites https://vercel.com/legal/terms (checked 8 Dec 2026: "personal or non-commercial use"); the bake credit now says Zyqor's own test encode. budget-check.mjs prints KB for byte checks (before: ok javascript 3452; after: ok javascript 3 KB).
Live test: `node scripts/budget-check.mjs http://localhost:8123/components/magnetic-button/index.html` -> own 265 KB ok, javascript 3 KB ok, fonts 255 KB OVER (limit 195 KB), LCP 252 ms, CLS 0.034, BUDGET FAIL on fonts. The script behaves as designed; that component page ships a heavy font.
FINAL RULING: proposed-keep, pending critic.

CHALLENGES (critic, C146-C148), all upheld:
- C146: option (a). Measured all 16 component pages with `budget-check.mjs --tier premium`: each loads the same four shared faces (261 KB), own files 270-278 KB; 15 passed, page-transition failed on CLS 0.103 (font swap). Fix: preload bricolage-axes and archivo-var in all 16 demo pages; page-transition CLS 0.003, 0.002, 0.002 over three runs, BUDGET OK. components/README now says the demo pages are measured at PREMIUM and shows the command and numbers. A copied component brings no fonts.
- C147: the table said 200 KB, the script printed 195 because it divided by 1024. The script now uses decimal KB; tests/budget-table.test.mjs parses the SKILL table and the BUDGET constants and fails on a mismatch (fonts and JavaScript, all three tiers).
- C148: https://web.dev/articles/vitals re-read 8 Dec 2026: LCP 2.5 s, INP 200 ms, CLS 0.1. The SKILL now says the other budgets are house budgets, not Google limits, and PREMIUM's 3.0 s LCP is a house allowance.
FINAL RULING: keep, with C146-C148 applied.

ROUND 2 (9 Dec 2026, purge-queue re-read of the full SKILL):

DEFENCE: the skill remains the single budget spine; the batch-64 fixes and C146-C148 are all still in place.
PROSECUTION:
- R2-P1: the Total row read "<= 1-1.5 MB", a range where the enforced budget is one number (1.5e6 in budget-check.mjs).
- R2-P2: cross-skill unit conflict with premium-tiers: tier-check.mjs gated at 1024*1024 per "MB" while this skill's section 1 declares 1 KB = 1000 bytes. Two checkers disagreed by 4.8% on the same budget line.
- R2-P3: budget-check.mjs still needs a URL and a local Chrome and has no CI run; correctness rests on unit tests of its constants plus the batch-64 live run.
JUDGE: keep stands. Executed in this round: Total row is now the single enforced "<= 1.5 MB"; tests/budget-table.test.mjs extended to pin the Total rows of both SKILL.md files against the constants of both checkers (decimal megabytes), so the unit conflict cannot silently return. R2-P3 recorded as a standing unverified limit.
FINAL RULING: keep; round-2 fixes pending the critic round.

C241 (critic, 9 Dec 2026, upheld): the round-2 decimal-unit fix was partial - it fixed the two budget checkers but other scripts still divided by 1024 while printing "KB"/"MB". Fixed in this round: every byte-to-KB/MB conversion in skills/, tools/, components/ and showcase/ is now decimal (1000), except three labelled cases: taste-skill/scripts/perf.mjs (declared KiB convention at its line 58, lines now labelled), the DevTools network presets in emil-design-engineering's shifts.cjs (kept bit-exact with Chrome, labelled KiB-based), and a /proc/meminfo read in model-optimisation-phone's verify.mjs (kernel KiB, labelled). One false friend removed: consistency.mjs divided a pixel-sum by 1024 (a 32x32 signature average, not bytes) - now written as px.length/4. Guard: tests/decimal-units.test.mjs fails on any unlabelled binary conversion.
