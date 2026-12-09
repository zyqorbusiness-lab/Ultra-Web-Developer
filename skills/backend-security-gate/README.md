# backend-security-gate

Security gate for apps and sites with a backend: server-side authorisation first, audit phases, review lanes (source and config review, no attack traffic), a verifier pass, and a fix-and-retest loop. Read [`SKILL.md`](SKILL.md).

```bash
node skills/backend-security-gate/scripts/authz-matrix.mjs matrix.json
```

Refuses every non-loopback host, in `base` and in every route path; there is no override. Exits 1 on any mismatch. MIT, Zyqor Studio.
