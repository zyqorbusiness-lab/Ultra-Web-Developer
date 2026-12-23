# Craft floor

A site may not ship below this. Every item is enforced by a checker that `node tools/ship-gate.mjs <site> --tier normal|advanced|premium` runs; the gate prints `GATE: PASS` only when every one holds. A `--static-only` run skips accessibility, QA and parity and can never print PASS (the verdict stays INCOMPLETE): the floor requires the browser checks to have actually run.

Above the floor sit the person-read passes ([harden.md](harden.md), [polish.md](polish.md)) and the owner's judgement. The floor is necessary, never sufficient: a site that passes every line here can still be wrong.

1. **Skills read.** Every skill on the route has a current read receipt: the file hash matches and the ACK code was given back. Enforced by the read-receipts check in [../tools/ship-gate.mjs](../tools/ship-gate.mjs) (with [../tools/read-receipt.mjs](../tools/read-receipt.mjs) and the route from `skills/premium-website-playbook/scripts/route.mjs`).
2. **Copy.** Zero FAIL findings from copy-lint (`skills/taste-skill/scripts/copy-lint.mjs`): `copy-residue`, `copy-slop-word`, `copy-stock-phrase`, `copy-ai-mention`, `copy-award-claim`, `copy-check-bullet`, `copy-generic-cta`, `copy-em-dash`, `copy-cast-company`, plus `copy-exclaim` at two or more lines and any word-tic past its budget.
3. **UI slop.** Zero FAIL findings from slop-check (`skills/anti-ui-slop/scripts/slop-rules.mjs`): `all-caps-body`, `blinking`, `autoplay-media`, `glass-without-fallback` (a `backdrop-filter` with no `@supports not` fallback, on shipped pages and vendored assets; `skills/qa-harness/example/site-buggy` is out of scope by design, since containing defects is its job), `touch-action-none` (`touch-action:none` on html, body or `*`, which takes scrolling and pinch-zoom from the whole page), `dead-control` (a link that pretends to be a control: `href="#"`, `href="javascript:void(0)"`, or an `<a>` with no href that declares itself one; the vendored taste-skill demo pages are excluded by path, since they are third-party markup this repo does not edit, and a first-party page with the same dead link still fails), plus `tiny-text` under 9px, `low-contrast` under 3:1 and `marquee` (the marquee element).
4. **SEO.** Zero errors from seo-check (`skills/seo-and-meta/scripts/seo-check.mjs`).
5. **Tier.** tier-check passes for the tier the site claims (`skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs`): the budget belongs to the tier, never loosened.
6. **Security.** Zero HIGH findings from web-security (`skills/web-security/check.mjs`): no `.git` in the deploy, no `.env`, no key or certificate files, no secret patterns in shipped code.
7. **Accessibility.** a11y-check passes at both widths and under reduced motion (`skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs`, browser run).
8. **QA.** qa-harness verdict PASS (`skills/qa-harness/qa.mjs`, browser run): no console errors, no failed requests, no overflow, no stuck states.

9. **Responsive parity.** The default ten viewport sizes pass `parity-check`, including overflow, browser errors, label sizes and phone targets and inputs. The gate measures SVG label size in screen CSS pixels and honors recorded tiny-text acceptances from the site spec or critique card.

WARN-severity findings from these checkers, and the finish-check review prompts ([../tools/finish-check.mjs](../tools/finish-check.mjs)), do not gate. Every WARN left standing is a decision: name it in the build report with its reason.
