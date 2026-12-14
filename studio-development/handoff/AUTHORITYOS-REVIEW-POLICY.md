# Ava handoff: private review access experiment

This is a separate, offline policy module, not part of the deployed original AuthorityOS sandbox. Use Node 24 and run `node --test review-policy.test.mjs`. The tests use synthetic identities and garment lines, and the persistent test runs in a temporary SQLite database.

## Verified locally
- The caller must provide a trusted owner check and a trusted, authenticated reviewer ID. A forwarded invitation cannot be exchanged by a different identity. Invite exchange is one-time; sessions are scoped to job, reviewer, revision, and expiry. Revoked, expired, or superseded grants cannot read or write.
- A review decision binds to the stored digest of an immutable revision, cannot be replaced by a second invitation, and survives database reopen. The application audit records preparation, invite creation and redemption, revocation, and decisions. It is not externally tamper-evident.
- The sample read payload excludes private quote fields and prices. It is intentionally text-only: artwork serving is not implemented. Render all provided strings as text and use preapproved public display fields.

## Remaining before any real pilot
Wire a real authenticated principal and server-side owner roles, never an actor ID supplied by a browser. Add file-level authorization and media checks, safe session cookies with CSRF protection, rate controls, backup and retention, and reviewer-side accessibility checks. Use fictional data to test sign-in, revocation, and two-device review. Do not invite customers or switch on public or external access as part of this prototype. The current private sandbox is unchanged.
