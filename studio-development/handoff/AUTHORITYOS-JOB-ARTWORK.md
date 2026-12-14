# Ava handoff: intake artwork follows the job

Apply the accompanying patch after the approved-proof-specifications patch in the static AuthorityOS studio. This is the original sandbox, not the separate design prototype.

- The sample proposal route passes image attachments from Athena's main intake to the quote. Before approval, starting the draft saves validated images in browser storage scoped to the ticket. Other file types and the fixture Teamwear Run do not transfer files.
- On the linked proof, select an image and exactly one garment. No automatic placement, approval, upload, cross-device sharing, or price display. Saved Canvas, direct proof uploads and fictional artwork remain available.
- Browser limits: four JPG/PNG/WebP images per ticket, 8 MB and 24 MP per image, 20 artwork jobs and 60 MB in the local artwork store. Content hashes prevent duplicate files and storage limits never evict other jobs.
- Fixed the PDF image list missing the plural jersey item key. Chromium at phone width verified a single intake upload, saved scope, explicit jersey assignment, untouched cap, and reopened proof. The two-page downloaded PDF embeds one image on the jersey page and labels the cap as missing artwork. 134 automated tests passed.

Next: add attachment removal/retention controls and test a narrow authenticated reviewer flow before designing a shared approvals pilot. No confidential data or production artwork is in this handoff.
