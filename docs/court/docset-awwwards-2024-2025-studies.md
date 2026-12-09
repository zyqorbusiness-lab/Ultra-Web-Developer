# docset: docs/featured-site-coverage/awwwards-sotm (24 folders of 2024-2025 winners + BUILD-RULES.md)

Status: cut executed for the 24 folders (critic/main approval 8 Dec 2026, 7:16 PM); BUILD-RULES.md proposed-cut, pending

## DEFENCE
The 24 studies hold captured section shots and animation notes with credits; BUILD-RULES.md distils type, colour, UI/UX and motion numbers from them, and START-HERE (line 55), premium-tiers and docs/README point at it. 29 MB for the whole awwwards-sotm tree.

## PROSECUTION
- The owner's order of 8 Dec 2026 is 2026-level only; nothing dated survives. The 24 folders are all 2024-2025 winners (mindmarket Dec 2025 back to aim-ai-modernism Jan 2024), including igloo-inc (Jul 2024, whose Site of the Month status the INDEX itself calls unverified) and lando-norris (SOTM unverified). The INDEX still calls them "the 2024-2025 set (owner scope)", which the 8 Dec order overrides.
- The 10 folders in out-of-scope/ (rows 1-10, all 2026) are the only ones that meet the order. Rename that folder (it is "out of scope" only by the old rule).
- BUILD-RULES.md rules are derived from the 24, so their evidence base is dated; any rule that is not already in a skill with its own evidence goes with them. Evidence tags need re-checking against the 10 kept sites.
- INDEX.md refers to a git tag "pre-oos-removal" as a backup. No tag exists locally or on the remote (checked 8 Dec 2026), and the owner banned backup tags. The wording must go.
- Inbound links: docs/README.md, START-HERE.md (line 55), skills/premium-tiers-normal-advanced-premium/SKILL.md and CREDITS.md, CHANGELOG (history, stays).

## JUDGE
Cut all 24 folders (about 24 of the 29 MB). Keep the 10 2026 folders, moved up to awwwards-sotm/<slug>/. Before deleting: grep BUILD-RULES.md for numeric rules not already in typography-premium, colour-systems, motion-and-scroll-storytelling or layout-grid-spacing; port only those that the 2026 ten also show, else drop. Rewrite INDEX.md to the 2026 rows only (no scope history, no tag claim), fix START-HERE line 55, docs/README, premium-tiers links; then validate and npm test. Not executed yet: waiting for the critic round.

## CHALLENGES
C31 (screenshots of other studios' sites in a public repo): HELD by main pending the owner's answer (delete every screenshots/ folder, keep COVERAGE text, and whether to clean history). Nothing deleted yet.
C32: UPHELD, executed. award-refs.mjs verify run on all 10 pages 8 Dec 2026: all show "Site of the Day" with jury scores 8.09, 7.73, 7.61, 7.51, 7.62, 7.65, 7.86, 7.74, 7.92, 8.11. The script does not show the date or any Site of the Month mark, so SOTM claims (floema, brunos-portfolio) are dropped; dates are from the 6 Dec archive listing, not re-read; brunos-portfolio's award year is not independently re-read. No folder dropped (all 10 listed as 2026 in the archive). out-of-scope/ moved up; links fixed.
C33: UPHELD, executed in reduced form. INDEX is an 18-line table (site, award, date, URL, finding), no Hinglish. BUILD-RULES retitled "NOT 2026 evidence, pending cut". The 2-3 line 2026 type band could not be measured honestly: teardown.mjs finished only on floema (h1 57px) and santioni in this sandbox, so INDEX records floema alone and says the other nine are unmeasured.

## FINAL RULING
Folders: cut, executed 8 Dec 2026 (24 deleted, 10 2026 folders moved up from out-of-scope/, INDEX rewritten to 2026 rows, START-HERE section rewritten, igloo-inc teardown references in premium-tiers reworded). No git tag pre-oos-removal exists locally or on origin (checked), nothing to delete. BUILD-RULES.md: pending a port-or-drop pass against the 2026 ten.
