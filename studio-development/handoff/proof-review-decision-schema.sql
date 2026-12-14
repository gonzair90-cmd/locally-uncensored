-- Apply after the staging snapshot and grant migrations.
CREATE TABLE proof_review_decision (
 job TEXT NOT NULL,
 revision INTEGER NOT NULL,
 site_subject TEXT NOT NULL,
 digest TEXT NOT NULL CHECK (length(digest) = 64),
 choice TEXT NOT NULL CHECK (choice IN ('approve','request_changes')),
 note TEXT NOT NULL,
 created INTEGER NOT NULL,
 PRIMARY KEY(job,revision,site_subject),
 FOREIGN KEY(job,revision) REFERENCES proof_review_snapshot(job,revision),
 CHECK (length(note) <= 500),
 CHECK (choice <> 'request_changes' OR length(trim(note)) > 0)
);
