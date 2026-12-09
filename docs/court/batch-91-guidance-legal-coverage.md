# Batch 91: guidance scan, legal templates, SOTD coverage bodies

## DEFENCE
The three legal templates and the ten COVERAGE.md files were each read in full on 9 Dec 2026. The legal templates are generic, bracketed and carry a "not legal advice" banner. The COVERAGE files state what was observed and keep an Unverified list.

## PROSECUTION
- contact-template.md: the PRE-BUILD-MAP link in the banner was broken (closing bracket and parenthesis wrong). Fixed.
- two26-studio/COVERAGE.md: "Six services" followed by a list of seven names. The saved screenshot shows three. The count is now marked unverified and listed under Unverified, along with the "Allergic to generic" pill that no saved screenshot shows.
- guidance guides (242 md files, 2.4 MB, vendored unmodified): NOT read in full. A pattern scan for what our skills forbid found: `transition: all` (forms/brand-consistent-forms.md), `ease-in` in three samples, `100vh` in two samples, a purple `#6200ee` fallback in the same forms sample, and a card.md `outline: none` that is paired with a replacement ring. These are recorded as house overrides in docs/INTEGRATION.md. The guides are not edited, so the "unmodified" vendoring claim and `npm run update-guidance` stay true.

## JUDGE
Keep the guides vendored and record overrides next to the existing "When guidance and a skill disagree" rule. Keep all ten coverage files. Fix the two defects above.

## CHALLENGES
C188 (critic): README and START-HERE entries for guidance get the one-sentence scope line. Upheld, done.

Counts, so nobody reads them as a mismatch: 215 guide files, 214 unique guides (one alias); 242 md files in guidance/ overall (guides plus chrome-extensions references, READMEs and policies).

## FINAL RULING
accepted by critic, 9 Dec
