# Server-side authorisation checklist

Own wording. Ideas follow the access-control classes in Strix (IDOR, BFLA, JWT, mass assignment) and the Cloudflare skill's data-isolation lane; see source-study.md.

The invariant for every route is one sentence: "Only <who> may <do what> to <which object>." If you cannot write it, you cannot test it.

## A. Every request, every time

1. **Authenticate on the server.** Session or token is verified server-side on each request. Not "the page was loaded by a logged-in user".
2. **Identity comes from the session, never from the request.** The user id used for the query is read from the verified session. A `userId`, `ownerId`, `orgId`, `role`, `isAdmin` field in the body, query, header or cookie is input, not identity.
3. **Authorise the object.** After loading a record by id, compare its owner or tenant with the session identity, in the same query where possible (`WHERE id = ? AND owner_id = ?`). Return 404 or 403 the same way for "does not exist" and "not yours" so ids cannot be probed.
4. **Authorise the function.** Admin and staff actions check the role on the server in the handler or a middleware that is actually mounted on that route. A hidden button is not a check.
5. **Authorise each transport.** If the same action exists as REST, GraphQL, websocket, server action or background job, each one checks. Test all of them.
6. **Allow-list writable fields.** Create and update take a named list of fields. Never spread the request body into the model (mass assignment: `role`, `balance`, `verified`, `ownerId`, `price`).
7. **Never trust the client for money or state.** Prices, discounts, totals, step order, quotas, "already paid" come from the server.
8. **Deny by default.** A new route with no policy is closed. Missing rule means 403.

## B. Sessions and tokens

- Cookies: `HttpOnly`, `Secure`, `SameSite=Lax` or `Strict`; session id rotated at login and privilege change; invalidated on logout, password change and "log out everywhere".
- JWT: algorithm fixed on the server (reject `none` and algorithm switching), signature, `exp`, `aud` and `iss` verified, key not guessable, claims not trusted for authorisation without a server-side check, short life plus refresh with rotation and reuse detection.
- Password reset: single-use, short-lived, random token stored hashed, bound to the account, does not log the user in without the second factor, response does not reveal whether the email exists.
- Login, reset, OTP and invite endpoints are rate limited per account and per IP; failures are logged.
- Account takeover paths to test explicitly: reset token reuse and leakage in Referer, email change without re-auth, OAuth account linking on unverified email, magic link reuse, session fixation, MFA bypass by direct call to the post-MFA endpoint.

## C. Data and files

- Tenant filter is applied in the data layer, not only in handlers; list, search, export, report, webhook, cache and file URL all apply it.
- Signed or share URLs expire and are bound to the object; storage keys are not guessable and not the only protection.
- Responses return only needed fields (no password hash, tokens, internal ids, other users' emails). Check `include`, `expand`, `fields` and debug query params.
- Uploads: type and size checked on the server, stored outside the web root or with a safe content-type, never executed, filename not used as a path.
- Secrets live in server env only. Anything in the browser bundle is public.

## D. Inputs

- Parameterised queries only; no string-built SQL, NoSQL operators from JSON bodies, or shell commands from input.
- Validate type, length and format on the server with a schema. Reject unknown fields or ignore them explicitly.
- Server-side requests to a URL the user supplied (webhooks, image fetch, import) use an allow-list and block internal and metadata addresses (SSRF).
- Output is encoded for its context; CSP is the second layer, not the first.

## E. Evidence a status code is not enough

A 200 on an attempt to change `role` can still mean "ignored the field". After every write attempt, read the object back as its owner and check the state. The matrix script only compares status codes; pair it with a read-back for write routes.

## Row template (one per route)

| Route | Method | Who may call | Object it touches | Line that checks identity | Line that checks the object | Tests (actor and expected) |
|---|---|---|---|---|---|---|
