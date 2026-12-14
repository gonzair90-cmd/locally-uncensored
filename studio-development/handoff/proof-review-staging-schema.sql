-- Candidate staging schema. Split into ordered one-statement migrations before publishing.
CREATE TABLE proof_review_snapshot (
 job TEXT NOT NULL, revision INTEGER NOT NULL CHECK (revision > 0),
 doc TEXT NOT NULL, digest TEXT NOT NULL CHECK (length(digest) = 64),
 PRIMARY KEY (job, revision)
);
CREATE TABLE proof_review_grant (
 session_hash TEXT PRIMARY KEY CHECK (length(session_hash) = 64),
 job TEXT NOT NULL, revision INTEGER NOT NULL, site_subject TEXT NOT NULL,
 expires INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0 CHECK (revoked IN (0,1)),
 FOREIGN KEY(job,revision) REFERENCES proof_review_snapshot(job,revision)
);
