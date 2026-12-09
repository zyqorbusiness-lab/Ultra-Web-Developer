# Court: batch 81, repo-wide mechanical sweep

Status: proposed-keep (critic round pending)

## DEFENCE
Several leftovers the earlier per-skill verdicts missed: a repeated "PC version gets no compromise" boilerplate opener in 11 skills, chat attributions ("owner rule", "his rule", Hinglish "PC me no compromise", a quoted Hinglish line in motion-and-scroll-storytelling), a private brief name (a private project name) with verbatim all-caps quotes, version tags in sound-design scripts.

## PROSECUTION
- 11 SKILL.md files opened a section with the same slogan sentence ("The owner's rule: the PC version gets no compromise"). It stays once, in responsive-phone-pc-parity and premium-tiers; the other sections now start with their own domain content.
- ~40 table cells said "owner rule", "his rule", with quoted chat lines; one Hinglish sentence; "owner's brief (27 Oct 2026)"; "Master Motion Graphics prompt" as a source nobody can open; "a private project name" brief quotes.
- sound-design scripts carried "Motion Kit v5.5", "motion-kit v2, Nov 3 2026", "TAB_NOTES_v2".
- kit/REFERENCE_LINKS.csv: checked for encoding. It is plain ASCII, no BOM, LF line endings, 13 lines (header plus 12 rows). No fix needed. Some captions are cut mid-word at about 85 characters (cosmetic, left).

## JUDGE
All of it became "house rule" wording or was cut. Hygiene test extended: a private project name, "PC me no compromise", "owner's rule/brief/message", "his rule/own/list/brief", "owner rules (" now fail for skills; more Hinglish words added to the regex (kaam, samjhana, chahiye, wala ...). Root-level docs may still say "owner rules" because docs/owner-rules.md is the real name of that file.
- model-optimisation-phone verify.mjs run fresh on 4 views (8 Dec 2026, FlightHelmet from Khronos sample assets, optimise.mjs with --budget 14MB: validator 0 errors, budget PASS): IDENTICAL, worst PSNR 42.29 dB (desktop leather), worst changed 0.282%, 8 renders (4 views x desktop and phone), 0 console errors, exit 0.
- C174: skills/qa-harness/.gitignore already ignores qa-report/ inside the skill; a run from the repo root writes ./qa-report, which was not ignored, so the root .gitignore now has qa-report/.

## CHALLENGES
(none yet)

## FINAL RULING
Pending critic round

## Round 2 (batch 82): C175-C177 and featured-site-coverage
- C175 upheld: the possessive and script-string leftovers were missed because my test only matched "Sujon" followed by a date or comma. Removed at the nine places the critic listed, and also in showcase/humdinger/SPEC.md (approval and "only Sujon" decisions sections, the dated build estimate), tools/credits-check.mjs, tools/credits-build.mjs, REFERENCE_LINKS.csv row 6, both LICENSES.txt files in reference-to-video/kit, and the ref8 breakdown (md and json). New test: `\bSujon\b` after stripping "Sujon Hoque" fails anywhere in skills, tools, components, showcase, docs (not docs/court or owner-rules.md), examples, tests and the root files. New script test: "owner rule" in .mjs/.py/.sh/.js files fails. Real uses of "owner" in scripts (trademark owner, DOM ownerDocument, GitHub ownership transfer, Search Console Owner) stay.
- C176 upheld: "Desktop-first" as a slogan reworded (skills/README, responsive README and SKILL description, client-site-delivery, accessibility); "desktop first load" and "desktop first screen" are literal and stay. The same test fails on the old slogan.
- C177 upheld: "(Baseline 2024)" dropped from colour-systems; the BCD versions (chrome 85, safari 16.4, firefox 128) were re-read from the raw MDN BCD file on 8 Dec 2026 (BCD stores no baseline value for this entry, so no baseline claim is made). The awwwards INDEX line on the 2024-2025 type bands was removed (it was already gone in this round's INDEX rewrite).
- featured-site-coverage court (docs/featured-site-coverage): LESSONS.md deleted (five rules, four resting on one site, the colour and landing-page rules already live in the skills, the motion-budget rule is MO-R13); inbound pointers fixed in DESIGN.md, quality-gate.md, START-HERE.md and landing-page-structure. INDEX.md rewritten as a plain index (no owner-request history); the awwwards INDEX lost its "Dropped" diary note. The per-site COVERAGE files were kept: dated, credited, with Unverified sections.

## Round 3 (batch 83): C178-C180
- C178 upheld. two26-studio: personal names, the email and the reel/Instagram attribution removed ("three client testimonial cards"). Its own Awwwards page reads Site of the Day, Nov 24, 2026, 7.39 (award-refs verify), so it moved into awwwards-sotd/ as the 10th site. Grep of every COVERAGE.md for emails and phone numbers: none left. Individual credit names removed from the-renaissance-edition, gq and era-residence (studio credits only).
- C179 upheld. teardown.mjs run per site on 8 Dec (swiftshader, 60 s timeout, alone and in parallel): santioni-spirits finished; why-zero, era-residence, lama-lama, son-daven, oryzo-ai, gq and two26 hit the 60 s limit (two26 a second time alone). Shopify was not re-run. floema's measurement is from the earlier run. "Colour probe crashed" and the unrecorded crash notes are gone. Each COVERAGE says "design notes by observation, not measured" and INDEX has a "Teardown run" column that says only what ran.
- C180 upheld. All ten dates were read from the sites' own Awwwards pages on 8 Dec (all matched the old listing); why-zero's missing date filled (Sep 7, 2026). INDEX column renamed.
