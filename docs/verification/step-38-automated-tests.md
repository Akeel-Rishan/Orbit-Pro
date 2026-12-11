# Step 38 — Academic automated tests and coverage

The assignment minimum is three meaningful automated tests. This step extends the real-store Jest and React Native Testing Library suite for authentication, favourite writes, Smart Search and recovery. The feature baseline includes persistent appearance and in-process offline recovery. Durable article snapshots and Home pagination remain deferred. [Roadmap Phase 8](../05-engineering-architecture-and-roadmap.md#phase-8--reliability-testing-and-production-oriented-hardening-3640) · [Step 14 test configuration](step-14-testing-and-ci.md) · [Step 36 offline handoff](step-36-offline-recovery.md) · [Step 37 audit](step-37-accessibility-and-responsive-layout.md)

## Risk and assertion map

| Risk | Existing evidence credited | Step 38 addition |
|---|---|---|
| Invalid or double-submitted forms | Login and Register checked field errors and zero provider calls for invalid input. Login already covered duplicate keyboard and button dispatch and retained the exact password on transient failure. Register covered email, confirmation, safe payload and return to Login. | Assert the rendered Login error copy and one corrected provider call. With Register's adapter response held, fire keyboard Done and the button in the same batch. Assert one normalized call, busy state, and signed-out Login after the simulated completion. [Form tests](../../__tests__/authForms.test.tsx) |
| Lost, duplicated or cross-account favourite writes | AC-23–25 and AC-26 covered idempotent saves, overlapping Save → Remove → Save, failed writes, exact-key reread, and late A writes and reads after switching to B. | Reject valid JSON with duplicate IDs, reversed timestamp order, an impossible date or prohibited saved metadata. Assert the stored bytes remain intact and mutations stay disabled until reread. Reconcile a conflicting valid snapshot after a rejected write without replaying the queued reversal. Verify that optional V1 display fields are suppressed and the next confirmed write stores IDs and timestamps only. [Write tests](../../__tests__/favourites.test.tsx) · [Library tests](../../__tests__/favouritesLibrary.test.tsx) |
| Premature or stale search | AC-17 already proved the 499 ms and 500 ms boundaries after the final edit, cancellation on clear and unmount, and cache reuse. AC-18–21 covered combined arguments, a filter change during pending typing, late success and rejection, and the distinct Clear search, Reset publisher and Clear all actions. | Retain those scenarios and give each Home test a fresh timer lifecycle and explicit subtree cleanup before cache reset. [Home tests](../../__tests__/homeFeed.test.tsx) |
| Misleading empty results, recovery and retention | Home proves zero matches separately from timeout, exact-query Retry and failed refresh preserving cards and retrieval time. A transient Details failure keeps the saved entry. Offline cache miss, reconnect and account fencing were already covered. | Exercise reconnect and taps before the provider's Retry-After, then Retry at the exact deadline and verify the same Mars, publisher and first page. Check valid and malformed numeric hosts at the actual Details source control using a mocked OS opener. [Home tests](../../__tests__/homeFeed.test.tsx) · [Details tests](../../__tests__/articleDetails.test.tsx) |
| Optional settings or paging regressions | Appearance already covered System default, guarded persistence and Retry, and restoration through a fresh root. The article API covers valid and invalid continuations without claiming Home paging. | Confirm a committed appearance preference by readback when the write acknowledgement fails. The selected theme updates without a second write or an error. [Appearance tests](../../__tests__/appearance.test.tsx) · [Article API tests](../../__tests__/spaceflightNews.test.ts) |

Tests use fresh product stores, inert fixture identities, controlled promises, provider stubs and local storage doubles. The changed component suites release their rendered trees and reset RTK Query state. Home and Details also clear fake timers after each case. The runs use no device, live provider, real credentials or Jest snapshots.

## Coverage rules and commands

Coverage uses the unchanged Step 14 Jest collector. It instruments `App.tsx`, all three checked-in JS entry points and eligible JS, JSX, TS and TSX under `src/`, including unimported eligible files and the fail-closed commercial entry. Declarations, test files, nested test directories, fixtures, tooling and the G0 spike contain no shipped academic implementation. Native Android and iOS modules require native verification. Assets are non-executable, dependencies are third-party code, and generated files would count built copies of source. Jest's test-discovery exclusions also keep fixtures, native directories, dependencies and generated output from being discovered as suites. Type-only source and re-export barrels contribute zero executable lines when Istanbul reports them that way. No file, branch or line was waived for Step 38.

Critical coverage sums executable lines across the fixed groups below. All other eligible source, including the appearance bonus and presentation-only modules, is counted in the overall result. [Coverage reporter](../../tools/summarize-coverage.cjs)

- **Authentication and protected storage** includes all files in `src/features/auth/` and `src/infrastructure/auth/`, plus `src/navigation/AuthForm.tsx`.
- **Favourites and scoped persistence** includes all files in `src/features/favourites/`, plus `src/infrastructure/storage/academicFavourites.ts`.
- **Discovery, query ownership and recovery** includes all files in `src/features/discovery/` and `src/shared/contracts/`, plus `src/navigation/DetailsRoute.tsx`, `HomeRoute.tsx`, `discoveryRecovery.ts`, `routes.ts` and `useRetryWait.ts`.
- **Build and session boundaries** includes all files in `src/config/`, plus `src/app/bootstrap/AppShell.tsx`, `src/app/composition/academic.tsx`, `src/app/store.ts` and `src/navigation/RootNavigator.tsx`.

```powershell
# Baseline on the Step 37 checkout
npm test -- --ci --runInBand --watch=false --coverage

# Final, including TypeScript, ESLint, Prettier and the complete Jest suite
npm run verify -- --coverage
node tools/summarize-coverage.cjs
git diff --check
```

Jest writes the JSON summary and LCOV report to `coverage/`. Pass a saved `coverage-summary.json` path to the reporter to calculate the same groups for the baseline from this checkout.

## Results

| Executable lines | Baseline | Final | Target |
|---|---:|---:|---|
| Overall | 1471/1588 (92.63%) | 1486/1588 (93.58%) | 80% · Pass |
| Critical total | 1117/1202 (92.93%) | 1132/1202 (94.18%) | 90% · Pass |
| Authentication and protected storage | 437/465 (93.98%) | 437/465 (93.98%) | |
| Favourites and scoped persistence | 175/191 (91.62%) | 181/191 (94.76%) | |
| Discovery, query ownership and recovery | 377/411 (91.73%) | 386/411 (93.92%) | |
| Build and session boundaries | 128/135 (94.81%) | 128/135 (94.81%) | |

The baseline had 209 passing tests. The final coverage run had **221 passing, 0 failing and 0 skipped tests** in **17 passing suites** with 0 snapshots. TypeScript, ESLint, Prettier and `git diff --check` passed. React emitted non-failing `act(...)` timing warnings in existing component coverage. The new assertions passed against the existing production code. Neither coverage denominator changed.

Remaining coverage gaps include direct controller calls with invalid input or an unavailable provider, some storage recovery guards for invalid scopes, uncommon transport failure branches, and native scroll and focus callbacks. Device journeys, live-provider checks and end-to-end execution are outside this run. [Step 37 native gaps](step-37-accessibility-and-responsive-layout.md)

Changed files are `__tests__/authForms.test.tsx`, `__tests__/favourites.test.tsx`, `__tests__/homeFeed.test.tsx`, `__tests__/articleDetails.test.tsx`, `__tests__/appearance.test.tsx`, `tools/summarize-coverage.cjs` and this report.
