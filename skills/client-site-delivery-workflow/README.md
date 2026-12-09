# client-site-delivery-workflow

Deliver a website from lead to handover: first call, brief and scope line with a written yes, price table and payment structure (owner confirms), build loop, QA table, preview and one round of changes, Vercel deploy on a paid or client-owned account, domain, Search Console, a handover that leaves the client owning everything, ready-to-send messages and honest answers to client questions.

- `SKILL.md`: the process, rules, messages, handover checklist.
- `scripts/brief.mjs`: `--new`, `--check`, `--quote`. `scripts/handover.mjs`: `node scripts/handover.mjs site --url https://... --out HANDOVER.md`.
- `examples/brief.json`: a filled brief (fictional tire shop). `templates/brief-form.md`: the 20-question brief form.

MIT. Sources in `CREDITS.md`.
