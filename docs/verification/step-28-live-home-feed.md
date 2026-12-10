# Step 28 — Live Home feed

After admission, the product Home keeps its **Home** header and labelled **Profile** action. The feed shows the active account name and **Discoveries**. It subscribes to the Step 27 first page with an empty keyword and All publishers and uses the provider’s newest-first ordering. RTK Query holds the results. A virtualized `FlatList` uses canonical article IDs and keeps the mounted feed through ordinary Details Back. [SCR-04 and WF-06](../03-mvp-scope-and-business-workflow-specification.md#6-discovery-and-detail-workflows) · [Step 17 handoff](../design/step-17-interaction-handoff.md) · [Step 27 queries](step-27-spaceflight-news-endpoints.md)

Each card shows a wrapping title, the supplied summary or **Summary unavailable**, and available publisher and publication date. The feed credits Spaceflight News API / The Space Devs. Under OD-02, the academic route supplies no remote image URL, so the locally bundled Feather image placeholder is displayed. A fixture verifies that the card also falls back if a permitted image fails. Decorative imagery stays out of the accessibility tree. The accessible action includes the headline, available attribution and summary. A press sends only the canonical ID to the existing Details route. [Step 09 attribution and retention](../architecture/api-integration-specification.md#attribution-display-and-retention)

## Acceptance evidence

| Scenario | Controlled product-store evidence | Android observation |
|---|---|---|
| AC-09 · live cards, attribution and image fallback | Signed-in identity, ordered cards, publisher/date and summary, no remote image for missing or disallowed images, failed-image fallback and intact action, wrapping headline, one ID-only navigation after two rapid presses and Back with the same feed. | On 10 December 2026, the Android 16 x86_64 emulator used the academic debug APK and normal product Metro entry. Public demo sign-in opened Home with its verified identity and live articles. **European Spaceflight** displayed **ESA to Redesign Space Rider Recovery System Following Failed Drop Test**, dated December 10, 2026. The card opened `snapi:41137` in the existing Details route. Android Back returned to the same card. At 135% text scale the headline wrapped across three lines, the publisher, date and bundled image placeholder were visible, and navigation and Back still worked. |
| AC-10 · loading, empty, failure and Retry | Busy first load, valid zero-item result, malformed response error, network retry exhaustion and successful manual Retry using the same URL, failed refresh retaining its cards and retrieval time, and a 429 blocking repeated taps through its provider deadline. | The shared loading state rendered before live data. Empty, rate-limit and failure states were verified with fixtures. |

The Home feed uses the transport’s absolute retry deadline, so rerenders leave Retry unavailable until the provider delay ends. The existing attempt limits still apply. The Step 20 navigation fixture retains its prototype search context for earlier navigation tests.

`npm run verify` passed TypeScript, ESLint, Prettier and **139 tests in 13 suites**, including seven new Home feed checks.

## Changed files

- [Home route](../../src/navigation/HomeRoute.tsx) and [article card](../../src/navigation/FeedArticleCard.tsx).
- [App entry](../../App.tsx), [shell](../../src/app/bootstrap/AppShell.tsx), [root navigator](../../src/navigation/RootNavigator.tsx), [private navigator](../../src/navigation/PrivateNavigator.tsx), and [fixture route](../../src/navigation/ArticleRoutes.tsx).
- [Discovery query hooks](../../src/features/discovery/index.ts), [public transport](../../src/features/discovery/publicDiscoveryBaseQuery.ts), [failure contract](../../src/shared/contracts/failure.ts), and [retry timing hook](../../src/navigation/useRetryWait.ts).
- [Feed tests](../../__tests__/homeFeed.test.tsx), [discovery store fixture](../../tests/fixtures/discovery-store.ts), [auth form tests](../../__tests__/authForms.test.tsx), [DummyJSON tests](../../__tests__/dummyJsonAuth.test.tsx), and [transport tests](../../__tests__/discoveryApi.test.ts).

iOS and TalkBack behavior, and the native remote-image error path, remain unverified. Details content, pull-to-refresh, paging, favourites and Smart Search controls remain in their scheduled steps.
