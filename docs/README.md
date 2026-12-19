# Docs index

Everything in `docs/`, linked so nothing is orphaned.

Agents: start at [../START-HERE.md](../START-HERE.md).

- [QUICK-START.md](QUICK-START.md): the five ways to use this repo, and what each one actually installs.

- [owner-rules.md](owner-rules.md): the studio's standing rules (quality rule, senior-level standard, no AI slop on sites, taste references, repo stays public).
- [quality-gate.md](quality-gate.md): the four-area checklist (structure, colour theory, UI/UX, animation); iterate until no item fails.
- [critique-rubric.md](critique-rubric.md): scored review, 10 criteria 0-4 with evidence and ranked fixes; checked by `tools/critique-score.mjs`.
- [harden.md](harden.md): the edge-case pass (long text, empty states, error states, i18n, layout under stress); its lintable items are checked by `tools/finish-check.mjs`.
- [polish.md](polish.md): the final pass (control states, spacing rhythm, type, surfaces, the cold first look).
- [craft-floor.md](craft-floor.md): the machine-enforced ship minimum; every item names its checker, verified by tests/craft-floor.test.mjs.
- [avoid-list.md](avoid-list.md): the house avoid list (`docs/avoid-list.md`), compiled from the checkers and skill rules that enforce each item.
- [ENFORCEMENT.md](ENFORCEMENT.md): what is machine-enforced and what is only written, gate by gate.
- [DEVICE-TESTING-PROTOCOL.md](DEVICE-TESTING-PROTOCOL.md) and [DEVICE-REPORT-TEMPLATE.md](DEVICE-REPORT-TEMPLATE.md): real-device evidence, kept apart from browser simulation, and the report form the validator checks.
- [QA_CHECKLIST.md](QA_CHECKLIST.md): the one-page ship checklist that goes with the gate.
- [research-playbook.md](research-playbook.md): one research route, taste profile, then live galleries, then teardown.
- [taste-profile/TASTE-PROFILE.md](taste-profile/TASTE-PROFILE.md): the house taste, plus 14 study photos.
- [featured-site-coverage/INDEX.md](featured-site-coverage/INDEX.md): ten 2026 Awwwards Sites of the Day studied section by section.
- [INTEGRATION.md](INTEGRATION.md): which vendored web-platform guides to read for each skill.
- [templates/PRODUCT.md](templates/PRODUCT.md): the brief every site starts from, filled before design or copy; checked by `tools/product-check.mjs`.
- Legal templates: [privacy](legal-templates/privacy-template.md), [terms](legal-templates/terms-template.md), [contact](legal-templates/contact-template.md). Not legal advice.
- [ROADMAP.md](ROADMAP.md): done, next, waiting for the owner, not planned.
- [ISSUE-REGISTER.md](ISSUE-REGISTER.md): every audited issue, its status and resolution.
- [REPOSITORY-AUDIT.md](REPOSITORY-AUDIT.md) and [REPAIR-PLAN.md](REPAIR-PLAN.md): the 17 Dec 2026 audit and its repair order.
- [CHANGELOG-ARCHIVE.md](CHANGELOG-ARCHIVE.md): changelog entries for 2.0.1 and before.
- [AGENT-THINKING.md](AGENT-THINKING.md): the agent thinking loop (understand, plan, act, observe, correct, stop), verify-before-write, tool discipline, independent review, lessons loop.
- [court/](court/): the verdict file for every skill, component and doc set that went through the review.
