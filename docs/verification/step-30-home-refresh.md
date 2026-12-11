# Step 30 — Home refresh and failure recovery

Home uses the native pull-to-refresh control to refetch its current first-page RTK Query subscription. Both the gesture and **Retry** use that same subscription, so they preserve its effective arguments. The live Home route currently uses an empty keyword and All publishers. Its cards stay mounted and tappable during refresh. RTK Query owns request coalescing, the last successful page, and its completion timestamp. On success, Home replaces the page, keeping the first occurrence of each canonical ID in provider order. A successful empty page shows **No articles available**. [Step 30 roadmap](../05-engineering-architecture-and-roadmap.md#phase-6--discovery-and-provider-integration-2630) · [WF-07](../03-mvp-scope-and-business-workflow-specification.md#wf-07--refresh-and-pagination-fr-disc-03-a-p1--c-p0)

| Acceptance | Result |
|---|---|
| **AC-11** | **Verified.** A fresh product store loaded Home, then received two pull events during one pending refresh. The requests shared one first-page fetch and the indicator ran while the cards stayed available. A controlled failure stopped the indicator, retained the original completion timestamp, and displayed inline feedback with that timestamp. A retained card still opened Details. After Back, Retry used the same URL, replaced the previous page with deduplicated provider-ordered results, cleared the error, and advanced the timestamp. |
| **AC-12** | **Deferred.** Home displays the first page. AC-12 requires a tested continuation request and deduplicated append. |
| **AC-13** | **Deferred.** AC-13 requires same-continuation retry, repeated-cursor protection, and evidence that late paging cannot append after refresh or a query change. |

Steps 31–34 still owe academic P0 evidence for scoped Favourites and Smart Search, and the schedule has no confirmed slot to implement and verify both pagination requirements. Revisit pagination after the G3 and G4 evidence is in place or before commercial discovery acceptance. The Step 27 continuation validation remains available for that work. [Academic deferral order](../decisions/decision-register.md#deadline-risk-and-deferral-order) · [Step 27 endpoint contract](step-27-spaceflight-news-endpoints.md)

## Verification

- **Fixtures.** A separate successful empty refresh stopped the indicator and replaced the old cards with the browse-empty state. A 429 retained the cards and freshness feedback and blocked gestures and Retry until the provider deadline. An eligible gesture then recovered. Initial empty, malformed response, failed load and Retry still passed. `npm run verify` passed TypeScript, ESLint, Prettier and all **162 tests in 14 suites**. `git diff --check` passed.
- **Android.** On 10 December 2026, the Android 16 x86_64 emulator ran the academic debug APK and the product Metro bundle. A pull on the live Home feed showed **Refreshing articles…** with the NASA card **NASA’s Space Station Research Advances Future Moon, Mars Infrastructure** still visible. With emulator connectivity temporarily disabled, a second pull produced **Couldn’t refresh articles**, kept the same card, and showed the last successful update and **Retry**. After restoring connectivity, Retry returned to the live feed and cleared the error.
- **Unverified.** Physical-phone and iOS gestures, TalkBack announcements, and a live 429. The real Home route has no active keyword or publisher controls at this step, so filtered refresh was outside the device walkthrough.

## Changed files

- [Home refresh control and recovery](../../src/navigation/HomeRoute.tsx)
- [Home integration tests and fixtures](../../__tests__/homeFeed.test.tsx)
