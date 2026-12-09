# Sprint 1 — Stabilize

Branch: `sprint-1-stabilize` (from `nine-authority-studio`). Not merged without the owner's approval.

## Objective
Bring the locally built business workspace (Milestone 1) and the current repository branch into one reviewed, tested feature branch, without changing the upstream creative runtime, and with a guard that keeps private data out of this public fork.

## Rules that apply to every sprint
- Local-first. Optional AI providers are off by default and never a build, test or runtime dependency.
- The Qwen provider stays disabled until a no-charge route is verified. No credits, subscriptions or paid keys.
- No credentials, customer records, supplier prices, private brand assets or other confidential data in this repository. Local data lives in `studio-private/` (git-ignored) or outside the checkout.
- Features that need a model degrade gracefully: the workflow still works by hand when no model is connected.
- The platform is multi-brand: no brand is hard-coded in source; brand data is user data.

## Scope
1. Reconcile the iMac checkout: list every local modification, classify it (generic source, tests, private data, local config), and move generic source and tests onto this branch.
2. Preserve functioning modules from Milestone 1: brand profiles, wholesale quote and margin calculator, campaign draft calendar, asset reference library, production order board.
3. Keep the optional Qwen provider behind a disabled-by-default switch.
4. Add the private-data guard (done in this branch, see below).
5. Record baseline and post-change test evidence; update the handoff.

Out of scope (moved to later sprints): dashboard, SEO planning and backup/import from the handoff's "next sprint" list. The dashboard and backup/import belong to Sprint 2's workflow work; SEO planning belongs to Sprint 3.

## Acceptance criteria (measurable)
| # | Criterion | How it is checked |
|---|-----------|-------------------|
| A1 | Every local modification on the iMac is listed and classified; nothing is left only on that machine except private data and local config. | `git status --porcelain` and `git diff --stat` output from the iMac recorded in the handoff; classification table in this file. |
| A2 | The five Milestone 1 modules are on this branch, with their tests. | `git log` shows a documented commit; the module files exist under `src/`. |
| A3 | Type checks pass. | `npm run typecheck` exits 0. |
| A4 | Unit tests pass, with at least the 7 Milestone 1 tests added to the upstream suite. | `npm test` exits 0; test count recorded before and after. |
| A5 | Studio helper tests pass. | `node --test studio-development/*.test.mjs` exits 0 (7 tests at the time of writing). |
| A6 | Production build succeeds. | `npm run build` exits 0. |
| A7 | Upstream features still work in a browser: the app opens, chat and image screens load. | Browser check of `npm run dev`, with screenshots; existing upstream unit tests unchanged and green. |
| A8 | The upstream creative runtime is untouched. | `git diff --stat origin/nine-authority-studio -- src-tauri third-party` is empty. |
| A9 | Optional AI provider is disabled by default and not required. | A unit test asserts the provider is off by default and makes no network call while off; A3 to A6 pass with no provider configured. |
| A10 | No private data or secrets in the branch. | `node studio-development/private-data-guard.mjs --base origin/nine-authority-studio` exits 0. |
| A11 | Handoff updated in the shared format, with commit hashes and the commands above and their results. | `studio-development/handoff/README.md`. |

## Progress
- [x] Feature branch created from `nine-authority-studio`.
- [x] Private-data guard with 4 tests; `studio-private/` git-ignored (A10).
- [x] Studio helper tests: 7 of 7 pass with Node 22 (A5).
- [x] Upstream dependencies installed in the cloud workspace; type check passes (A3).
- [x] Upstream unit suite: 28733 pass; the one failure (wording scan on the guard) is fixed. `ssrf-fetch` suite needs IPv6 loopback, which the cloud sandbox lacks (A4 baseline).
- [ ] Production build and browser check (A6, A7).
- [ ] iMac reconciliation (A1, A2, A9): the iMac cannot be reached; the owner chose to rebuild from GitHub code and reconcile the iMac modules later.

Status: PAUSED 2026-12-09 at the owner's request. See the sprint log in `handoff/README.md` for the resume steps.
- [ ] Handoff entry finalized with commit hashes (A11).

## Classification table for the iMac reconciliation
| Path | Kind (generic source / test / private data / local config) | Action |
|------|-------------------------------------------------------------|--------|
| _to be filled from the iMac's `git status`_ | | |
