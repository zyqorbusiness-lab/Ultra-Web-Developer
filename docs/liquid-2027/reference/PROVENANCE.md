# Provenance of this reference copy

These 21 files are the design kit the repo owner handed over on 17 Dec 2026, copied verbatim. They are
**reference material, not rules**. The rules the kit implies live in
[`../RULE-INVENTORY.md`](../RULE-INVENTORY.md) and, as they are built, in the checks themselves.

Two things this copy is for:

1. A record of what he actually sent, so a later disagreement is settled against the original text rather
   than against anyone's memory of it. `MANIFEST.md` carries the sha256 of every file and of the archive.
2. Something to build from. The CSS, the TypeScript and the GLSL are working blueprints; the specs give the
   numbers a builder needs.

## How this copy and the rules relate

- **The kit's words stay verbatim.** Nothing here is edited to agree with the current gate.
- **Where a reference number disagrees with a rule, the rule wins**, and the reference keeps its original text
   with a one-line note beside it saying which rule overrides it and why. Editing the copy so it agrees would
   make it stop being a record of what he handed over.
- A rule that cites a file in this directory cites it by its path here, not by the archive it came from.

## What is in it

- `01-master-prompts/` - four build prompts (website, app/SaaS, creative direction, redesign).
- `02-ai-skills/` - three skills as the kit wrote them: tactile web, liquid glass, kinetic physics and
  shaders. Their disposition against the repo's existing skills is recorded in the rule inventory.
- `03-design-architecture/` - video teardown, liquid-glass tokens, typography and layout spec, interaction
  and physics bible, signature interaction pattern library.
- `04-production-code-blueprints/` - `liquid-glass.css`, `spring-jelly-physics.ts`, a WebGL jelly shader
  blueprint, and a dynamic favicon theme engine.
- `05-qa-and-anti-slop/` - the senior-designer audit checklist, the fifteen anti-AI-slop guardrails, and the
  no-quality-compromise performance playbook.
- `README.md` and `UPGRADE_NOTES.md` - the kit's own framing, including the three experience classes.

## Licence: not stated, terms unresolved (17 Dec 2026)

The archive the owner supplied carries **no licence file, no copyright line and no author**. The only occurrences of the
word licence in it are prose about attribution requirements for assets a build might use, not a grant for the kit
itself. Nothing here says the files may be redistributed, so this copy is recorded as what it is and nothing more:

- Supplied by the repository owner on 17 Dec 2026.
- No licence stated. Terms unresolved.
- The root MIT licence of this repository is **not** assumed to cover these files. A repository licence covers the work
  of its own authors; it cannot grant rights in a third party's text.

This is why the copy is reference material and not a source of shipped code: the blueprints are read for their approach,
and the rules they imply live in this repo's own words in [`../RULE-INVENTORY.md`](../RULE-INVENTORY.md).

**Publication status:** `docs/` is not in the `files` list of `package.json`, so nothing under this directory is included
in the published npm package. It is present in the public GitHub repository, which is the separate question that needs the
owner's answer: if he wrote the kit it can be MIT under his name and this note is replaced; if it came from somewhere else
the verbatim copy leaves the repository and only the rules stay, restated in our own words.
