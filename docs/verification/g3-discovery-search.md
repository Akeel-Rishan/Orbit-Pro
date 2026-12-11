# G3 — Academic discovery and Smart Search

**Gate assessment · PARTIALLY VERIFIED.** The academic discovery and compulsory search behaviors have fixture and provider evidence. Android confirms ordinary return to Home with the same query and selection. Screen-reader focus restoration and scroll-position restoration deep in a long list still need device evidence for AC-15. The table records the remaining limits per check. [G3 roadmap and exit criteria](../05-engineering-architecture-and-roadmap.md#phase-7--smart-search-library-and-settings-3135) · [Academic acceptance catalogue](../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue)

Home reads the validated publisher catalogue independently of article search. **All** omits `news_site`; each publisher chip selects its exact catalogue value. A chip change applies to the committed keyword while a draft continues on its existing 500 ms deadline. The results come from the RTK Query cache entry for the active keyword and publisher. Visible cards from the committed query are labelled as previous results while a draft is pending. **Clear search**, **Reset publisher** and **Clear all** provide separate ways to broaden a query. [WF-09](../03-mvp-scope-and-business-workflow-specification.md#7-smart-search-workflow-mandatory-twist) · [Step 27 provider query contract](step-27-spaceflight-news-endpoints.md)

| Criterion | Automated and provider evidence | Android evidence |
|---|---|---|
| **AC-09, AC-10 · Live feed** | Validated page, ordered attributed cards, image fallback, genuine empty, typed failure and same-query Retry. | Step 28 observed a live European Spaceflight article with attribution and a placeholder. [Step 28 feed evidence](step-28-live-home-feed.md) |
| **AC-11 · Refresh recovery** | Failed refresh retains the current cards and last successful timestamp. Retry replaces the page. Step 34 repeated recovery for a combined query. | Step 30 reproduced offline refresh failure and live recovery on Android. [Step 30 refresh evidence](step-30-home-refresh.md) |
| **AC-14, AC-16 · Details and source** | Independent ID-only fetch with an empty list cache and from a card. Invalid ID, missing article, transient retry and unsafe source link cases passed. | Step 29 opened live NASA Details, opened the publisher in Chrome, and used Back to return. [Step 29 Details evidence](step-29-article-details.md) |
| **AC-15 · Return to context** | The real navigator opens canonical-ID Details and returns to the same Home keyword, selection and results. Favourites origin was verified in Step 32. | Android Back restored the Mars input, NASA selection and the same live result. Deep scroll, TalkBack focus and combined search after external-browser session revalidation remain unverified. [Step 32 return evidence](step-32-favourites-library.md) |
| **AC-17 · Trailing debounce** | The M → Ma → Mars fixture sent zero keyword requests at 799 ms and one first-page Mars request at 800 ms. | Step 33 verified rapid input and live Mars results. The exact timing uses the fake clock. [Step 33 timing and device evidence](step-33-keyword-search.md) |
| **AC-18 · Combined query** | Verified exact catalogue value and offset zero. A chip tap during typing used the committed keyword, preserved its deadline and then queried the new keyword with the latest publisher. Catalogue failure kept keyword search and All usable. Retry reloaded only the catalogue. | Selected NASA from the live catalogue and searched for Mars. A temporary counter confirmed one successful request with `search=Mars`, `news_site=NASA` and `offset=0`. |
| **AC-19 · Stale responses** | A late success or transport rejection left B’s cards and status intact. A late success also left B’s current error intact. | Response ordering exercised with controlled fixtures. |
| **AC-20 · Empty versus timeout** | The same combined query had distinct empty and timeout states in independent stores. The empty CTA broadened the query. Timeout Retry kept the keyword, publisher and first page. | Timeout and zero matches exercised with controlled fixtures. |
| **AC-21 · Clear actions** | Clear search retained the selected publisher. Reset publisher retained the committed keyword and pending deadline. Clear all at 499 ms restored the cached default page and the pending term made no request. | Clear all emptied the input, reset the publisher and returned to the live default feed. |

Pagination **AC-12 and AC-13** remains deferred under Step 30. Persistent article caching and provider image rights remain outside this implementation. Live cards use the approved bundled placeholder and V1 saved records retain only IDs and timestamps. Physical Android and iOS were outside this verification.

## Step 34 run

On 11 December 2026, the Android 16 x86_64 emulator used the academic debug APK and the Step 34 Metro bundle. The combined query opened **NASA’s Space Station Research Advances Future Moon, Mars Infrastructure** and showed the publisher’s summary in Details. The temporary emulator-only counter also counted one keyword transport attempt outside the combined query and retained no term for it. Fixture AC-17 supplies the exact timing and request-count evidence. The counter was removed after the walkthrough.

`npm run verify` passed TypeScript, ESLint, Prettier and all **198 tests in 16 suites**. `git diff --check` passed.

## Changed files

- [Home search and publisher filters](../../src/navigation/HomeRoute.tsx)
- [Product-store acceptance tests](../../__tests__/homeFeed.test.tsx)
- [Favourites integration fixture](../../__tests__/favouritesLibrary.test.tsx) now answers the independent catalogue request without consuming the held feed response.
