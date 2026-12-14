# Ava handoff: native apparel proof image builder

Original studio source commit 9cac085139b8c444ec5494902f9f187c5df40902. Reuse the existing Creative Canvas. The new collapsed proof tool accepts two ready-made front/back mockups or an existing four-view strip with an optional cap, then creates a 2160 × 1280 PNG locally. It does not create garment artwork, call models or third-party editors, set manufacturing DPI, or save approvals. Avoid using real client imagery in published samples or GitHub; the demo is fictional original art.

Verified: 138 automated tests, phone-width preview at 375 px, input validation, a fictional two-up PNG download with actual dimensions checked, and a four-view user file loaded locally. No proof was sent or released.

Photopea has a documented browser messaging API, not a forkable full codebase. Evaluate PhotoCraft (MIT or Apache-2.0) for scoped Smart Object automation and Patchy (MIT app code) for hands-on PSD editing; neither is integrated. Acceptance fixture: change a synthetic mark on jersey and cap Smart Objects, save/reopen, compare masks, position, warp, dimensions and untouched fabric/shadows. Use no client files and do not enable optional cloud features. Files below are a sanitized code patch against the Sites checkout, not a sync of the sandbox's records.
