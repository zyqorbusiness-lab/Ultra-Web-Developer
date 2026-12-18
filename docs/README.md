# Docs index

Everything in `docs/`, linked so nothing is orphaned.

Agents: start at [../START-HERE.md](../START-HERE.md).

- [ISSUE-REGISTER.md](ISSUE-REGISTER.md): every defect found, its severity, its evidence and its status - the register the changelog refers to by `R`-number.
- [REPAIR-PLAN.md](REPAIR-PLAN.md): the order of work for turning the audit into a repair.
- [REPOSITORY-AUDIT.md](REPOSITORY-AUDIT.md): the independent audit the repair plan is built on.
- [ROADMAP.md](ROADMAP.md): what is planned and what is deliberately not.
- [owner-rules.md](owner-rules.md): the studio's standing rules (quality rule, senior-level standard, no AI slop on sites, taste references, repo stays public).
- [quality-gate.md](quality-gate.md): the four-area checklist (structure, colour theory, UI/UX, animation); iterate until no item fails.
- [critique-rubric.md](critique-rubric.md): scored review, 10 criteria 0-4 with evidence and ranked fixes; checked by `tools/critique-score.mjs`.
- [harden.md](harden.md): the edge-case pass (long text, empty states, error states, i18n, layout under stress); its lintable items are checked by `tools/finish-check.mjs`.
- [polish.md](polish.md): the final pass (control states, spacing rhythm, type, surfaces, the cold first look).
- [craft-floor.md](craft-floor.md): the machine-enforced ship minimum; every item names its checker, verified by tests/craft-floor.test.mjs.
- [QA_CHECKLIST.md](QA_CHECKLIST.md): the one-page ship checklist that goes with the gate.
- [research-playbook.md](research-playbook.md): one research route, taste profile, then live galleries, then teardown.
- [taste-profile/TASTE-PROFILE.md](taste-profile/TASTE-PROFILE.md): the house taste, plus 14 study photos.
- [featured-site-coverage/INDEX.md](featured-site-coverage/INDEX.md): ten 2026 Awwwards Sites of the Day studied section by section.
- [INTEGRATION.md](INTEGRATION.md): which vendored web-platform guides to read for each skill.
- [templates/PRODUCT.md](templates/PRODUCT.md): the brief every site starts from, filled before design or copy; checked by `tools/product-check.mjs`.
- Legal templates: [privacy](legal-templates/privacy-template.md), [terms](legal-templates/terms-template.md), [contact](legal-templates/contact-template.md). Not legal advice.
- [court/](court/): the verdict file for every skill, component and doc set that went through the review.
