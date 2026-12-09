# Court: skill qa-harness

Status: proposed-keep (critic round pending)

## DEFENCE
One command (qa.mjs) serves a folder or crawls a URL and tests every page at desktop, phone, 360, reduced motion and no-WebGL: console errors, overflow, broken links, stuck reveals, idle motion, contact sheet, report with a "Not verified" list. Extra tools: compare (desktop vs phone model), overflow, weight (bytes, LCP, CLS with shift sources). Ships with a buggy and a fixed example and their real reports.

## PROSECUTION
- SKILL.md: "v3 portfolio, Oct 2026" rules heading and a "no WebGL" claim about the portfolio demos; a dated table of numbers from the Zyqor home page (deleted site); "P042" shift and contact-sheet stories; a section about several agents pushing to one GitHub repo (chat-derived, off topic).
- README.md: "shipping a portfolio of 18 WebGL concept pages"; a "Tested on" bullet about three portfolio pages (deleted); bullets claiming a cloud-browser run and WebKit 26.6 that were not re-run.

## JUDGE
Keep, trimmed. Portfolio, home-page table and P042 stories cut or turned into generic rules; the multi-agent git paragraph removed and the shared-machine rules kept; the two unreproduced "Tested on" bullets replaced by an honest "exist but not re-run, treat as untested". `--preset zyqor` stays: it is a named option that works and the README already calls it one studio's taste.

## CHALLENGES
(none yet)

## FINAL RULING
Pending critic round

## Live test (local, 8 Dec 2026)
`node qa.mjs example/site-buggy --throttle off`: VERDICT FAIL, 6 of 12 runs failed, 4 console errors, overflow in 2 runs (same as the stored report). `example/site-fixed`: VERDICT PASS, 12 runs, 0 console errors, 0 overflow, 0 broken links. The stored fixed report says 18 runs because it included the throttle smoke run; with `--throttle off` there are 12.

Critic round closed 9 Dec 2026 (accepted via main, batches A/B/C and C101): FINAL RULING: keep.
