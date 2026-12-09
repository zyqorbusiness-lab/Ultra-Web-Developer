# skill: copywriting-for-premium-sites

Status: proposed-rewrite (345 to ~180 lines) and proposed-cut of its own linter

## DEFENCE
The only skill that owns the words: facts-sheet interview, voice brief, the five-slot section skeleton with numbers, headline formulas, CTA table, honest-proof rules, microcopy for every state, a banned list with replacements. Tested 8 Dec 2026: its linter flags filler, an AI mention and an em dash in a one-line test (5 errors). 20 files link to it; route.mjs and WORKFLOW.md point at it.

## PROSECUTION
- Two copy linters. This skill ships a 124-line `scripts/copy-lint.mjs`; taste-skill ships a 463-line `copy-lint.mjs` that is the better tool (kind-aware, skips UI mocks, literal-trade-word allowances, `--year`). On the same test line taste-skill's catches elevate/seamless but does NOT flag the em dash or the AI mention. Those two owner rules (no em dashes, AI never mentioned) live only in the weaker script. One linter must own them.
- Section 0 "Desktop first, no compromise" and "Phone parity" is C18 boilerplate with a Hinglish Sujon quote; its real content (60-75 character measure, balance, tel: links, CTA fits one line at 360px) is 4 lines.
- Rules table cites Drive point ids (H1, H3, H4, H5, H7, H11, H12, L4, A5, T4), "MA Part E §1", scroll-world prompt line ids (SW-T15, SW-T22, L164-170) and Hinglish quotes: files the reader cannot open.
- Section 13 tiers table and section 12 template quote $300/$1k/$10k and a "Website by Zyqor Studio" footer: pricing and owner branding in a public repo, duplicated from premium-tiers (and C26 says prices appear once).
- Section 14 (what the linter found on the portfolio, 30 Oct) is a dated project log with counts for a `site/` folder; section 8 and 15 repeat the rules table; section 16 repeats everything; section 17 and Sources are history.
- Example phone number "(330) 555-0142" is a fake number in a template; fine as a placeholder but label it.
- Unverified: examples/index.html (110 lines) not opened over http today; the 34-pattern banned list not compared line by line with taste-skill's copy-tells.md.

## JUDGE
Keep the skill, rewrite to about 180 lines. Keep: pipeline, facts-sheet interview and voice brief, the five-slot skeleton with its numbers, headline formulas, body rules, CTA table, honest proof, banned list (as a pointer to taste-skill `references/copy-tells.md` plus the two owner rules), microcopy states table, search copy, one template, checklist. Cut: section 0 boilerplate (keep the 4 real lines), Drive and scroll-world ids and Hinglish quotes (rules stay, reasons shortened), tiers table, section 14, duplicate Do/Don't, history Sources. Linter: port the em-dash and AI-mention checks into taste-skill/scripts/copy-lint.mjs with tests, then delete `scripts/copy-lint.mjs` and point WORKFLOW.md, route.mjs and the skill to the taste-skill one. Open examples/index.html over http before deciding whether it stays (it lints live with the weaker script: likely cut). Needs the critic round first.

## CHALLENGES
C34 (critic): the rewrite to 180 lines is rejected, three copy systems exist; taste-skill/references already holds copy.md, copy-voice.md, copy-registers.md, copy-moves.md, copy-tells.md. UPHELD. Cut after a grep-checked port.
Port check: microcopy states (empty, 404, form error, sent, newsletter) already in taste-skill copy-moves.md; invented proof and awards in copy.md; verb-and-object CTA in copy-moves.md; search copy lives in seo-and-meta (title 30-60, description 120-160). Nothing else unique to port as prose.
Linter port (taste-skill/scripts/copy-lint.mjs): copy-ai-mention (FAIL, --allow-ai), copy-award-claim, copy-check-bullet, copy-generic-cta, copy-em-dash now FAIL on any em dash, TBD residue, 8 stock phrases. The finding's test line gives 5 FAIL. US/UK spelling not ported as a hard error (dropped). "not just X" and "it's not X, it's Y" were already caught by copy-stock-phrase and copy-contrast. The copy desk examples/index.html ran the old script, so it went with the skill.

## FINAL RULING
cut
