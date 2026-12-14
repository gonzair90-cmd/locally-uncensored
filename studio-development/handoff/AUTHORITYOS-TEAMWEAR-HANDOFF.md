# Ava handoff: guided teamwear quote

## Build record
- Keep the original AuthorityOS studio. The separate visual prototype is not a replacement and was not merged.
- Scope: carry eligible pullover counts into the existing quote as proposed jersey quantities, retain the original brief, and require confirmation of product, missing cap count, reviewed jersey unit price, tax, and delivery. Existing cap pricing is a fictional rate; jersey pricing is not guessed.
- Reopening an older unpriced draft can recover the jersey count on the same ticket. Existing quantities, priced drafts and approvals are preserved. Switching jobs clears old form values.
- Existing internal quote approval and linked proof still use the same ticket and revision. No outbound send, payment, or production release.

## Verification
- 128 automated tests passed. New tests cover positive and invalid prices, quantity ranges, hoodie exclusions, and legacy draft recovery.
- Chrome at phone width: reopened a legacy brief, retained its jersey count, added a separate cap count and a fictional price, saved both quote lines to the same ticket, and reached the linked proof after internal approval. Final artwork rendering and production validation were not part of this change.

## Ava: next
1. Carry confirmed garment color, cap construction, and artwork selections into the linked proof as structured fields, without guessing.
2. Add a regression for mixed team/sponsor variants and keep approved quote revisions immutable.
3. Reuse the current pricing handoff. Live inventory, external sending, production release, and permission changes stay out of this sprint.

This handoff contains only implementation notes and fictional fixtures. Keep private data, approved business pricing, and customer artwork out of this repository.
