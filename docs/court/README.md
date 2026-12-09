# The court

Owner order, 8 Dec 2026: nothing stays in this repo unless it is genuinely premium, 2026-level and useful for producing premium sites. Quality only, no hurry. Every item is argued before it stays.

## Roles
- Defence and Judge: the repo agent (writes the verdict file).
- Prosecution: an independent critic agent. It reads the item and the verdict, then challenges.
- Owner: final authority.

## Files
- `LEDGER.md`: one row per item (kind, name, status, verdict file). Statuses: `pending`, `proposed-keep`, `proposed-cut`, `proposed-rewrite`, then after the critic round `keep`, `cut`, `rewrite`.
- `<kind>-<name>.md`: one verdict file per item. Kinds: skill, component, docs, library, showcase.

## Verdict file format
```
# <kind>: <name>
Status: proposed-cut | proposed-keep | proposed-rewrite | keep | cut | rewrite
Round: 1

## DEFENCE
Why it is premium and 2026-level. Concrete evidence (files read, measured results). No praise without a fact.

## PROSECUTION (repo agent, first pass)
Weak, dated, duplicate, unverified, filler, AI-slop, low value for a site builder. Concrete facts.

## JUDGE
Verdict and reasoning, one paragraph. What exactly will be deleted or rewritten.

## CHALLENGES
(critic's challenges, appended by the repo agent, each with id C1, C2 ...)
### C1 (critic, <date>)
<the critic's argument, verbatim in substance>
### Response to C1 (repo agent)
upheld | rejected | revised, with reasons.

## FINAL RULING
keep | cut | rewrite, date, one-line reason. Written only after the critic round (or after main says the critic has no objection or timed out).
```

## How the critic submits challenges
The critic cannot write to the repo. It sends each challenge to main (the owner's assistant), naming: item (`<kind>-<name>`), challenge id, and argument (specific, with file paths and facts; "keep the 2025 one" is not an argument). Main forwards to the repo agent. The repo agent appends it under CHALLENGES, answers it in the same file within the next wake, and replies through main. The critic may challenge keep verdicts too (argue it is weak) and cut verdicts (argue it is worth keeping).

## Destructive rule
Nothing is deleted on a `proposed-*` verdict. Cuts happen only after FINAL RULING (owner, 8 Dec 2026: no backup tags in the repo), with links and counts fixed, validate and tests green, and one commit per phase.
