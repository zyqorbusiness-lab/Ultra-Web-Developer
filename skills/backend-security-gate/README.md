# backend-security-gate

Security gate for apps and sites with a backend: server-side authorisation first, audit phases, a scoped attack plan against your own local or staging app, a verifier pass, and a fix-and-retest loop. Read [`SKILL.md`](SKILL.md).

```bash
node skills/backend-security-gate/scripts/authz-matrix.mjs matrix.json
```

Refuses non-loopback hosts unless you name your own staging host with `--allow-host`. Exits 1 on any mismatch. MIT, Zyqor Studio.
