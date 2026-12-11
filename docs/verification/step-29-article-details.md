# Step 29 — Independently fetched Details and original-source links

Both existing Details stack routes render the same screen. A route accepts exactly one canonical `snapi:<id>` and starts `GET /v4/articles/{id}/` when entered. The endpoint verifies that the response matches the requested ID. A fresh request can display the last successful copy of that same article from memory while reloading. The screen labels that copy and shows its retrieval time when available. It renders the publisher's summary, available publisher and date, provider attribution, and the bundled placeholder required by the current image policy. [SCR-05](../design/ux-user-flows-and-design-system.md#scr-05-details) · [WF-08](../03-mvp-scope-and-business-workflow-specification.md#6-discovery-and-detail-workflows)

| Acceptance | Product-store fixture evidence |
|---|---|
| AC-14 · Independent Details | A fresh store loaded Details by ID with zero list requests. Opening a Home card displayed the dedicated Details response with a different summary. A delayed response for A left B's title and summary state intact. |
| AC-16 · Missing or failed Details | HTTP 404 and 410 displayed **Article unavailable**, including after a successful cached result. Exhausted timeouts and a mismatched response ID produced an error and recovered through **Retry** on the same URL. Invalid route parameters made zero requests. An exhausted transport failure kept the labelled cached article visible and offered a retry. |
| AC-16 · Original source | The OS mock received the exact provider URL once per successful activation. Missing, malformed, relative, unsupported, and user-info URLs made zero opener calls. A failed OS call kept the article readable and allowed another open attempt without refetching. SNAPI supplies one source URL. The app preserves that URL and uses HTTPS whenever supplied. |
| Return to origin | The real navigator preserved the Home fixture's typed query, publisher and results on Back. Hardware Back from Favourites Details returned to its saved row and selected tab. A simulated browser foreground event reran online verification and then restored the same Details with a Back path to the Home card. |

Ordinary Back keeps the originating list mounted. For the browser handoff, the app holds the active navigation state and available scroll offsets in memory through the existing neutral session check. It restores that state after successful verification of the same subject in the same session generation. The discovery cache follows its existing session boundary, so the app fetches live content again if the check cleared the cache.

`npm run verify` passed TypeScript, ESLint, Prettier, and all 160 tests in 14 suites. `git diff --check` passed.

## Android observation

On 10 December 2026, an Android 16 x86_64 emulator ran the academic debug APK with the product Metro entry. After public demo sign-in, Home displayed **Replica Spacesuit at Embassy of Italy**. Details rendered the title, **NASA**, **Dec 10, 2026**, Spaceflight News API attribution, and the publisher's summary about the replica at Italian Space Day. **Open original source in browser** brought Chrome to `nasa.gov`. Android Back returned to the same article in Orbit Pro. A second Back returned to **Discoveries** with the originating NASA card visible. The debug session logged a generic JavaScript warning during the walkthrough. The article and the two return steps remained functional. [DummyJSON demo account documentation](https://dummyjson.com/docs/auth)

Android device evidence covers that live journey. Invalid destinations, forced request failures and OS opener rejection were exercised with fixtures. Physical-phone behavior, iOS, TalkBack focus, and a pixel-level comparison of deep scroll positions remain unverified. Live filtered Home and persisted Favourites are scheduled separately.

## Changed files

- [Details route](../../src/navigation/DetailsRoute.tsx), [private navigator](../../src/navigation/PrivateNavigator.tsx), [former route placeholder](../../src/navigation/ArticleRoutes.tsx), and [scroll frame](../../src/navigation/RouteFrame.tsx).
- [Home origin](../../src/navigation/HomeRoute.tsx), [browser return state](../../src/navigation/browserReturn.ts), and [root navigator](../../src/navigation/RootNavigator.tsx).
- [Shared article visual and byline](../../src/navigation/ArticleVisual.tsx) and [Home card](../../src/navigation/FeedArticleCard.tsx).
- [Provider URL validator](../../src/features/discovery/providerUrl.ts), [article decoder](../../src/features/discovery/articleDecoding.ts), [discovery exports](../../src/features/discovery/index.ts), and [public transport status mapping](../../src/features/discovery/publicDiscoveryBaseQuery.ts).
- [Details fixtures](../../__tests__/articleDetails.test.tsx), [Home detail and browser tests](../../__tests__/homeFeed.test.tsx), and [navigation fixtures](../../__tests__/navigation.test.tsx).
