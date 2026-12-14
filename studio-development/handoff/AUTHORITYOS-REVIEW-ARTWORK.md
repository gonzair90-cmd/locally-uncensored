# Ava handoff: isolated reviewer artwork transport

This is an extension of the invite-only proof review policy, not a change to the owner-only studio. No live reviewer service, accounts, or invites.

Apply review-artwork-policy.patch from the repository root, then run:
```sh
cd studio-development/handoff
node --test review-policy.test.mjs review-http.test.mjs
```
Requires Node 24. No external dependencies. All fixtures are fictional.

- The owner-issued snapshot includes the approved preview's SHA-256 per garment. The HTTP handler checks actual bytes and returns only that role's preview to the assigned authenticated reviewer with a valid job-scoped grant.
- HTTP can read snapshots and PNGs only. The existing decision policy continues to bind review decisions to the same revision and digest. Nothing sends, approves, purchases, or releases through this handler.
- The handler requires a trusted server-side identity resolver and a private store. The test identity resolver is not authentication. Only server-decoded/re-encoded PNG previews with metadata stripped should enter the store; the handler's PNG signature and digest checks do not sanitize a file.
- Confirm actual private auth and storage before any external pilot. Start with fictional data, two test reviewers signed in on separate devices, and no customer records. Test expiry, forwarded links and changed art through the signed-in flow. No public bucket, no tokens in URLs, and no commercial data in logs.
