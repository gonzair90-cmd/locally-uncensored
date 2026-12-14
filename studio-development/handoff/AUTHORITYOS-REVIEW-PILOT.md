# Ava handoff: two-reviewer HTTPS pilot

This local pilot wires two independently authenticated fictional accounts to the previous proof policy and artwork delivery handler. It starts only on loopback and generates no external invitations. The live sandbox is unchanged.

Apply the prior review-artwork-policy.patch from the repo root if not already applied. Put proof-review-pilot.mjs and its test beside review-http.mjs and review-policy.mjs.
Run Node 24+ and OpenSSL:
```
node --test review-policy.test.mjs review-http.test.mjs proof-review-pilot.test.mjs
```
19 passing checks. Each account retrieved its own distinct synthetic PNG over HTTPS; failed sign-in, wrong job/customer, another origin, expired sign-in and mismatched approval revision were denied. The pilot reviewed the artwork and recorded a decision against the same immutable proof. It did not use real identities, production artwork, a public endpoint, or a mobile browser.

Do not expose this fixture sign-in beyond loopback. The next decision is which existing managed identity and private media storage to use for a separate staging environment; avoid shipping password handling from this pilot. Require managed identities, revocation/expiry checks, upload decoding and sanitized re-encoding, private media read controls, and the real browser journey with two test identities before any invite to a customer.
