# Ava handoff: saved artwork controls

This patch layers onto the original static studio after the job-bound artwork handoff.

- The quote lists artwork stored with this job and offers a two-step removal with a clear effect. Cancel leaves the attachment untouched. Removing only the job's intake copy frees local storage; it does not change the approved quote or a proof where the artwork was already placed.
- The proof checks the current job store before using artwork, so an already-open chooser does not knowingly reuse a removed reference.
- Chromium at phone width verified cancel, removal on a fictional job and reopening the proof with the jersey reference unchanged. All 135 automated checks passed.
- Data still lives in one browser. No sync or live reviewer links are enabled. Before a customer pilot, validate job-scoped access, versioned review, revocation, and audit logging with fictional data first.
