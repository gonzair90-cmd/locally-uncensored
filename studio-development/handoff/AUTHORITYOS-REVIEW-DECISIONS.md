# Ava handoff: managed sign-in verified; atomic decisions tested locally

Owner sign-in on the separate AuthorityOS Proof Review Staging site was verified in the browser: fictional practice jersey revision 1 loaded. Signed-out requests for the page and direct SVG hit the managed login gate. This hosted site is still an owner-only, read-only demo. The main studio was not changed. No real client data or invites were used.

This candidate augments the staging read adapter with one atomic database write. The insert checks the same job, signed-in subject, grant, expiry, revocation, latest proof revision and digest as part of the write. One row per reviewer/revision is both decision and record of submission. Duplicate attempts do not overwrite it; no customer notifications, production events, or external actions are generated.

Apply the decision schema after the staging schema. Run node --test proof-review-decision-worker.test.mjs proof-review-staging-worker.test.mjs beside the previous staging files. Seven new decision checks and eight previous adapter checks passed using SQLite with D1-shaped calls; hosted writes are not verified.

Do not enable the hosted decision flag yet. First provision isolated private test storage, verify the gateway identity and absence of a direct Worker bypass, and add the real reviewer screen and decision readback. Then run the browser journey with designated test accounts. Do not add client reviewers, widen the sandbox audience, or enable production writes.
