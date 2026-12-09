# Court: skill responsive-phone-pc-parity

Status: proposed-keep-with-fixes (critic round pending)

## DEFENCE
A viewport matrix (1920 down to 360, plus landscape), recompose-don't-shrink rules for phone, and parity-check.mjs, which loads a URL at ten sizes and fails on overflow, console errors, tiny text, small tap targets, small inputs and an off-screen CTA.

## PROSECUTION
- Opening rules cited named-person rules with a chat timestamp, "his audience", "his live site needed a 360 overlap fix on 23 Oct", "his clients", "his live bug"; CREDITS cited WhatsApp, "Sujon's portfolio" (deleted) and "private notes".
- A leftover "worked example naming a live site was removed" note; "this repo's concepts use 1680 and 1720" (concepts deleted); a dated 30 Oct demo claim.
- Section 12 (real phone) had a Hinglish quote.

## JUDGE
Keep. All of it is now "house rule" wording with no names, chat timestamps or dated claims; the deleted-concepts aside and the removal note are cut; the Hinglish quote is plain English (done earlier in batch 69). 360 px is justified by common Android widths and by overlap showing first there, not by a private site.
Live test 8 Dec 2026: served the repo, ran `PLAYWRIGHT=... node scripts/parity-check.mjs http://localhost:8123/skills/responsive-phone-pc-parity/examples/index.html --cta "a.cta, .cta, button"` -> "PARITY OK at 10 sizes", exit 0 (1920x1080 down to 360x740 and 844x390).

## CHALLENGES
(none yet)

## FINAL RULING
Pending critic round.

Critic round closed 9 Dec 2026 (accepted via main, batches A/B/C and C101): FINAL RULING: keep.
