# Step 33 — Debounced keyword search

Home exposes **Search articles** through the shared accessible input. The field keeps the text as typed. A timer commits the trimmed, case-preserving keyword after 500 ms without a meaningful edit. Clearing the field or entering only whitespace returns to browse immediately. The committed keyword selects the first-page RTK Query subscription. Retry and pull-to-refresh reuse it directly.

Prior cards are labelled **Previous results** while a new keyword is pending. After the keyword commits, only the current cache entry supplies cards. A successful zero-match search shows **No discoveries found** and **Clear text**. Ordinary Details Back keeps the mounted Home list and its search state. The feature sends the committed keyword to the news provider and adds no search analytics. [WF-09 and AC-17](../03-mvp-scope-and-business-workflow-specification.md#7-smart-search-workflow-mandatory-twist) · [Step 17 interaction handoff](../design/step-17-interaction-handoff.md) · [Step 27 provider query](step-27-spaceflight-news-endpoints.md)

## AC-17 fixture evidence

The test settled the initial browse request in an independent product store before starting the fake clock.

| Time | Field and transport observation |
|---|---|
| 0 ms | Typed `M`. The field immediately showed `M` and Home labelled the existing cards as previous results. |
| 150 ms | Typed `Ma`. The field immediately showed `Ma`. |
| 300 ms | Typed `Mars`. The field immediately showed `Mars`. |
| 799 ms | No keyword request had been sent. |
| 800 ms | Exactly one first-page request had decoded keyword `Mars` and offset `0`. Earlier cards were absent while the new request loaded. |

Fixtures also verified immediate clearing to browse, cancellation on unmount, whitespace-equivalent edits with the original deadline, and a cached keyword becoming active without a new fetch. A delayed response for a retired keyword did not replace the active results. Retry and refresh during a pending edit repeated the committed keyword. An independent Details request used the result’s canonical ID, and Back restored the same input and result.

## Live Android

On 10 December 2026, the Android 16 x86_64 emulator ran the academic debug APK with the Step 33 product Metro bundle. Rapid input entered `M`, `Ma`, and `Mars`. A temporary emulator-only counter observed three first-page transport attempts for `Mars` and zero attempts for other keywords. One attempt succeeded. The count includes transport retries under the existing read-retry policy. The counter was removed after the walkthrough. [Discovery retry policy](step-26-discovery-query-infrastructure.md#timing-and-error-policy)

Opened **NASA’s Space Station Research Advances Future Moon, Mars Infrastructure**, saw the publisher’s summary in Details, and pressed Android Back. Home showed `Mars` in the field and the same result. The fake-timer test supplies the exact 500 ms evidence. Physical Android, iOS, TalkBack and deeply scrolled list restoration remain unverified.

## Verification and files

`npm run verify` passed TypeScript, ESLint, Prettier, and all **188 tests in 16 suites**. `git diff --check` passed.

- [Home search and feed states](../../src/navigation/HomeRoute.tsx)
- [Product-store and fake-timer tests](../../__tests__/homeFeed.test.tsx)
