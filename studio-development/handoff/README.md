# Shared Athena–Ava sprint handoff

## Working agreement
Branch: nine-authority-studio. Use separate feature branches, plan before implementation, review before merging, and verify test evidence. Preserve the original creative runtime. Keep local-first defaults and optional cloud providers, with paid usage disabled by default. Never commit credentials, supplier prices, customer records, private brand assets, or other confidential data to this public repository.

## Milestone 0 — Foundation
- [x] Fork and dedicated branch
- [x] Development workflow, Mac readiness checks, print sizing prototype
- [x] Frontend build and TypeScript checks
- [x] Intel Mac browser launch
- [ ] Native Apple Silicon runtime and image/video smoke test (hardware-dependent)

## Milestone 1 — Local business workspace
Implemented locally; synchronized on branch athena-business-modules for review:
- [x] Brand profile CRUD and persistence
- [x] Wholesale quote and margin calculator
- [x] Campaign draft calendar
- [x] Asset reference library and production order board
- [x] Seven unit tests, production build, browser workflows passed
- [x] Review and commit generic source and tests to feature branch
- [x] Dashboard, SEO planning, backup/import prototypes; browser verification pending

## Milestone 2 — Model and creative workflows
- [x] Optional Qwen provider configured locally
- [ ] Verify free-only inference; currently disabled pending verified no-charge route
- [ ] Benchmark offline model on supported hardware
- [ ] Design import, vectorization, background removal, print export, image/video generation

## Milestone 3 — Business operations
- [ ] Wholesale catalog imports, private cost storage, quote-to-order workflow
- [ ] Production reporting and customer workflows
- [ ] SEO, campaign approval, authorized publishing, analytics
- [ ] Multi-brand isolation and release readiness

## Next sprint acceptance criteria
1. Dashboard summarizes and links all existing local modules.
2. SEO drafts validate title, description, slug and target keyword.
3. Workspace backup/export and import validate schema and require overwrite confirmation; exclude credentials.
4. Unit and browser smoke tests pass. Record commands and outcomes.
5. Preserve local work and review source before public push.

## Reference docs
- `nine-authority-overview.md`: what Nine Authority is, its brand, products, order loop, rules and the work done so far (public and sanitized; private details stay outside this repo).

## Handoff format
Sprint ID | Owner | Objective | Scope | Branch and commit | Completed tasks | Test evidence | Blockers | Next actions | Open decisions.

Mark work done only when verified. Coordinate changes through this folder and feature branches. Never claim native inference or publishing without end-to-end tests.

## Sprint log

Sprint ID | Owner | Objective | Scope | Branch and commit | Completed tasks | Test evidence | Blockers | Next actions | Open decisions
--- | --- | --- | --- | --- | --- | --- | --- | --- | ---
S1 Stabilize | Ava | Reconcile the iMac checkout and Milestone 1 modules into one reviewed, tested branch | See `studio-development/sprints/sprint-1-stabilize.md` | `sprint-1-stabilize` (see git log) | Branch created; private-data guard and tests; `studio-private/` ignored; acceptance criteria A1 to A11 written; cloud baseline run. PAUSED 2026-12-09 at the owner's request | Cloud workspace, Node 22, `npm ci --ignore-scripts`: `npm run typecheck` exit 0 (1m43s). `npm test`: 2509 files, 28733 pass, 1 fail, 205 skipped (13.5 min). The 1 failure was upstream's public-repo wording scan (`scripts/check-silent.mjs`) flagging a word in the guard, now fixed. One suite, `src/dev/__tests__/ssrf-fetch.test.ts`, cannot start in the cloud sandbox (no IPv6 loopback): environment, not code. `node --test studio-development/*.test.mjs`: 7 pass. `npm run build` and browser check not yet run | The Milestone 1 modules (brand profiles, quote and margin calculator, campaign calendar, asset library, production board, 7 tests) were never pushed from the iMac, and the iMac cannot be reached from the cloud workspace. The owner chose to build from what is on GitHub; those iMac modules must be reconciled later. `handoff/nine-authority-overview.md` lines 39 and 60 trip upstream's wording scan (a payment vendor's name and the phrase for a private purchase cost), which fails `src/lib/__tests__/silent-repo.test.ts` until reworded | On resume: reword the two overview lines; run `npm run build` and a browser check (A6, A7); build the studio workspace under `src/studio/` from GitHub code (pure domain logic with unit tests first, then a Studio view behind one new entry in `uiStore` View and `AppShell`); avoid dollar amounts and cost or margin phrases that upstream's wording scan blocks, or add scoped ALLOWED entries with a reason | Where local business data should live on the iMac (`studio-private/` inside the checkout, or a folder outside it); whether the studio lives inside the upstream app shell or as a separate page

Roadmap after Sprint 1: S2 revenue workflow (inquiry to fulfillment, with dashboard and backup/import), S3 marketing (content plans, SEO, calendars, captions, analytics; manual export), S4 creative production (import, mockups, background removal, vectorization, print export; graceful without a model).

## Athena synchronization — December 2026

Base: Ava’s sprint-1-stabilize at 2f1a1a6; review branch: athena-business-modules. The iMac source was classified as two generic UI link additions, sixteen static business-workspace files, and four synthetic unit-test files. No actual business records, local configuration or provider credentials were copied. Five Milestone 1 modules are included; the dashboard, SEO and backup prototypes are included as work in progress. The original app and creative engine are otherwise unchanged. The five tools do not use a model or require a network service; Qwen is not configured by this change.

Validation: Node test command `node --test studio-development/*.test.mjs studio-development/tests/*.test.mjs` passed 18/18; private-data guard passed for the copied code and tests. The repository wording scan is checked separately. Full integrated build and browser check must be verified before merging. Keep the current local browser preview running; review on this branch and do not publish any live website. Next sprint: align order stages, private pricing, separate approvals, deposit tracking and fulfillment with the business overview, then integrate workspace navigation and user-facing workflows.
