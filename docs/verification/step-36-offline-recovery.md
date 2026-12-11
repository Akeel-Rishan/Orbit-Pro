# Step 36 — Academic offline feedback and reconnect recovery

The academic build uses explicit offline feedback and Retry. Durable article snapshots remain deferred. [Step 36 roadmap](../05-engineering-architecture-and-roadmap.md#phase-8--reliability-testing-and-production-oriented-hardening-3640) · [WF-13](../03-mvp-scope-and-business-workflow-specification.md#9-offline-error-and-recovery-behaviour)

## Retention and admission

| Source | Step 36 policy |
|---|---|
| RTK Query | Existing article data can be read from memory for the exact provider, environment, endpoint and query or article ID. The last successful response supplies **Last updated**. The established 60-second eviction after the last subscriber and session cache reset still apply. The active entry can remain available while the process and admission continue. |
| Favourites | The account-scoped versioned library persists canonical IDs and save timestamps. The library stays usable while admission is established. Opening an ID may still need a connection. Only a confirmed provider removal changes the in-session availability marker. |
| Durable article snapshots | Deferred under OD-02. Approved snapshot fields, image handling, retention period, capacity, eviction and security review are still needed. A fresh process starts with an empty article query cache. |

Cold launch with stored credentials requires successful online identity verification. Unresolved validity goes through the neutral session gate. Reconnecting from Recovery leaves **Retry** available for the user to verify the session. A return from background first follows the existing identity revalidation path. Newly admitted screens fetch through their existing navigation entry points. [Step 08 storage contract](../architecture/data-model-and-database-specification.md) · [Step 09 rights and retention](../architecture/api-integration-specification.md#attribution-display-and-retention) · [Approved admission policy](../security/security-and-privacy-specification.md#a-wd-02-admission-policy)

## Recovery behavior

- NetInfo 11.5.2 supplies an OS connectivity hint, with no separate reachability probe. The provider response decides whether a fetch or an empty result succeeded. [NetInfo release history](https://github.com/react-native-netinfo/react-native-netinfo/releases/tag/v11.5.2)
- Uncached constrained Home queries show **Search unavailable offline**. The default feed and an uncached Details ID have their own offline messages and Retry. Back and local Favourites remain available during established admission. Exact in-memory results stay readable with their original retrieval time.
- A transition back online refreshes the focused Home query or Details ID once. An already-pending query continues through RTK Query. Publisher catalogue recovery on Home is independent of article results. Step 26 request timeouts, retry backoff and Retry-After apply. When a server wait is still in effect, the automatic attempt is skipped and Retry becomes available after that deadline.

## Verification

| Criterion | Real-store fixtures |
|---|---|
| AC-22 | An exact cached Mars response stays visible with its original retrieval time. Applying an uncached publisher hides those cards and shows **Search unavailable offline**. Retry uses the same keyword, publisher and first-page offset. Returning to All restores the exact memory entry. |
| AC-29, academic process-memory path | Repeated reconnect events and refresh gestures share the pending attempt for the focused query. A failed refresh leaves the prior result and timestamp intact. Retry replaces the result and advances the timestamp on success. Reconnecting from a saved Details screen fetches that ID once and leaves the hidden Home query alone. |
| Session and Favourites | Offline Details from a saved ID stays removable and never receives the provider-removal label. An offline cold start performs no content or library read before online identity verification. A delayed reconnect response from account A cannot replace account B's feed or scoped library. |
| AC-29, durable cache | Deferred. Durable snapshot restore, expiry, eviction and unreadable snapshot recovery require a separately approved cache contract. |

The regression scenarios use the real academic root, independent product stores, controlled native connectivity events and deterministic provider responses. [Home feed fixtures](../../__tests__/homeFeed.test.tsx) · [Library and session fixtures](../../__tests__/favouritesLibrary.test.tsx)

`npm run verify` passed TypeScript, lint, formatting and 208 tests across 17 suites. React Native and React Navigation emitted non-failing `act(...)` timing warnings. The academic Android arm64 debug build compiled and included the autolinked NetInfo module. iOS device behavior remains unverified on Windows.

### Android observations, 11 December 2026 (Asia/Colombo)

- **AC-22.** On the Samsung Galaxy A03s, the live Home feed retained its cards and **Last updated** after mobile data was disabled. An uncached Mars query showed **Search unavailable offline** and an enabled **Retry**, with the previous cards gone.
- **AC-29, reconnect.** Restoring mobile data automatically populated the still-selected Mars query without a Retry tap. The live result included “NASA’s Space Station Research Advances Future Moon, Mars Infrastructure.” Request-count and failed-refresh timestamp evidence came from fixtures.
- **Session and Favourites.** The local Favourites view was reachable in the same admitted process. Force-stopping Orbit Pro and launching while offline opened neutral session Recovery with Retry. The private tabs and cached feed were absent. After reconnecting, session Retry verified the stored identity and opened a newly fetched Home feed. The phone's original network settings were restored.

## Changed files

| Area | Files |
|---|---|
| Connectivity and refresh | `src/app/bootstrap/AppShell.tsx`, `src/app/hooks.ts`, `src/navigation/discoveryRecovery.ts` |
| Screens and focus | `src/navigation/HomeRoute.tsx`, `src/navigation/DetailsRoute.tsx`, `src/navigation/PrivateNavigator.tsx`, `src/navigation/RootNavigator.tsx` |
| Package and tests | `package.json`, `package-lock.json`, `jest.config.js`, `tests/fixtures/connectivity.ts`, `__tests__/homeFeed.test.tsx`, `__tests__/favouritesLibrary.test.tsx` |
| Handoff | `docs/verification/step-36-offline-recovery.md` |

## Commercial follow-up

Commercial offline admission, permitted persistent content and offline favourite mutation sync remain G6 work. The commercial design still needs authoritative ownership, an atomic outbox, idempotent replay, conflict and removal handling, and deletion safety. [Commercial repository and sync design](../architecture/data-model-and-database-specification.md#commercial-data-relationships-for-g6)
