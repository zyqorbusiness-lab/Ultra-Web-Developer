# Credits: gravitas-thinking

- **Gravitas** by udaysharmadev and the GRAVITAS Contributors, MIT:
  <https://github.com/udaysharmadev/Gravitas>. The six working agreements,
  the planning-depth names and the verification hierarchy are adapted from
  `skills/gravitas/SKILL.md`, `AGENTS.md` and `GEMINI.md` in that project
  (reviewed 2026-11-19). The runtime itself (CLI, hooks, validators,
  contract.json) is not vendored; it needs the upstream project to work.
- The adaptation (model-neutral wording, this repo's verification commands,
  the report format) is by Zyqor Studio, MIT, same licence file.
- **Tool-approval patterns** (per-call approval for local MCP tools, recheck on resume, credentials kept out of saved
  approvals) studied from the OpenAI Agents Python SDK v0.28.0 release notes (MIT,
  https://github.com/openai/openai-agents-python, reviewed 2026-12-19) and trusted-workspace project skills/MCP
  configuration from the GitHub Copilot CLI 1.0.129 notes (reviewed 2026-12-19). Patterns only, rewritten here; no
  SDK code or dependency is vendored, and this repo stays model- and platform-neutral.
