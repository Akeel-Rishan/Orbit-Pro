# Step 32 — Favourites, restart and account isolation

Favourites renders the verified account’s V1 library in newest-saved-first order, with canonical ID as the tie-break. It can show a title already available in the in-memory discovery cache. Otherwise it identifies the saved article by its canonical ID. Selecting a row fetches Details by ID through the Favourites stack. Opening the library issues no per-row network requests. The confirmed-empty action is **Explore articles**. Failed reads offer **Retry saved articles** against the same scoped key. [SCR-06](../design/ux-user-flows-and-design-system.md#scr-06-favourites) · [WF-11 and library requirements](../03-mvp-scope-and-business-workflow-specification.md#8-favourites-and-personal-library-workflows) · [Step 31 storage](step-31-favourite-writes.md)

HTTP 404 and 410 from the current Details request mark the saved row unavailable in memory for the admitted session. A later successful detail response clears the marker. Transient errors leave both the bookmark and availability unchanged. The user's remove action uses the same serialized repository as Home and Details. V1 continues to persist only the canonical ID and saved timestamp.

## Acceptance evidence

| Criterion | Automated product-store fixtures | Observed Android |
|---|---|---|
| **AC-05** | Saved an article, unmounted the app, and launched a fresh store against the same backing session and library. Online identity verification preceded library admission. The same saved ID appeared while the feed response was held, with one total library write. | On Android 16 x86_64, saved `snapi:41159` as demo account A, force-stopped Orbit Pro without clearing app data, and relaunched with a different process ID. The verified account and its single saved article returned. Native snapshot readback matched the pre-stop record. |
| **AC-15** | Tapping a saved row issued the independent Details request with the saved ID. Back returned to the selected Favourites tab with its list still visible. | Opened the restored NASA article from Favourites, read its publisher summary in Details, and used Android Back to return to the same saved row. |
| **AC-26** | Held A’s library read and kept B’s own read pending through the account switch. B showed loading without A’s items or an empty action. Tested both success and rejection of A’s late read after B saved a different article. Signing back into A restored only A’s item. | On the same installation, switched from demo A to B. B saw an empty library, then saved `snapi:41158`. Returning to A showed only `snapi:41159`. Native readback confirmed one distinct saved ID in each account’s snapshot. |
| **AC-27** | A 410 left a removable **Article unavailable** row. Explicit removal persisted across a fresh launch. A transient 503 kept the item saved and available to retry without an unavailable marker. A 404 received during hydration appeared on the row once its saved reference was confirmed. | Provider removal and transient failure used controlled responses. |

A failed storage read followed by an explicit same-key Retry recovered to confirmed empty without a replacement write. **Explore articles** selected Home only after that read completed.

## Verification and files

`npm run verify` passed TypeScript, ESLint, Prettier, and all **181 tests in 16 suites**. `git diff --check` passed.

Android used the existing academic debug APK with the Step 32 product Metro bundle and the native AsyncStorage database. Device checks used public DummyJSON demo identities and live Spaceflight News content. A final cold launch confirmed both records remained intact and only the active account’s row appeared. The delayed read and provider removal were tested with fixtures. Physical Android, iOS, TalkBack focus, and pixel-level restoration of a deeply scrolled library remain unverified. [Public demo user documentation](https://dummyjson.com/docs/users)

- [Favourites route](../../src/navigation/FavouritesRoute.tsx), [private navigator](../../src/navigation/PrivateNavigator.tsx), and [navigation-test preview](../../src/navigation/ArticleRoutes.tsx)
- [Shared favourite controls](../../src/navigation/FavouriteControls.tsx), [Details route](../../src/navigation/DetailsRoute.tsx), and [accessible action labels](../../src/theme/ui/Actions.tsx)
- [Availability handling](../../src/app/store.ts), [favourites state](../../src/features/favourites/state.ts), and [feature exports](../../src/features/favourites/index.ts)
- [Favourites acceptance tests](../../__tests__/favouritesLibrary.test.tsx)
