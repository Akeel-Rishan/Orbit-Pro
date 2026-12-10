# Step 27 — Spaceflight News endpoints

The product store exposes three typed discovery queries. They share Step 26’s anonymous HTTPS transport, memory cache, cancellation, timeout and retry handling. [Step 09 provider contract](../architecture/api-integration-specification.md#spaceflight-news-api-v4) · [Step 26 transport](step-26-discovery-query-infrastructure.md)

| RTK Query endpoint | SNAPI v4 request | Domain result |
|---|---|---|
| `publishers` | `GET /info/` | Validates `version` and the single, unpaginated `news_sites` array. Deduplicates exact names and preserves their spelling. The app represents All by omitting the publisher. |
| `listArticles` | `GET /articles/` with `limit`, `offset`, `ordering=-published_at`, and optional `search` and `news_site` | Trims search, preserves case, and requires a selected publisher to match a name in the store’s verified catalogue. Validates the page and projects `Page.items` with an optional forward continuation. |
| `articleDetail` | `GET /articles/{id}/` | Validates the canonical `ContentId` before transport. Maps one `Article` and requires its canonical ID to match the request. Its query is independent of the list cache. |

The list and detail share the positive safe integer to `snapi:<id>` conversion and nonblank title check. Optional text and publisher fields preserve their values when valid. Zoned dates normalize to UTC. Image and original-source URLs require absolute HTTP(S) with a host and no userinfo. Unusable optional values are omitted. A mixed page drops malformed rows and exposes only their count. A malformed envelope, a page with no usable rows from a nonempty wire array, or an inconsistent initial empty page yields `invalidResponse`. Genuine empty results yield an empty item array.

The list defaults to 20 items of the newest articles and uses a local limit range of 1–100. Offset starts at zero and is capped at the provider’s documented 10,000. Forward links must have the exact configured HTTPS articles path, a single canonical offset, and the active search, publisher, ordering and limit. A returned link must advance by one page. The client reconstructs the next request from validated parameters. A bad forward link reports a paging error beside usable items. Backward links are unused. A valid link beyond the offset ceiling ends traversal.

## Live evidence

On **10 December 2026 at 11:13 UTC**, the official schema reported OpenAPI 3.0.3 and SNAPI **4.38.0**, up from **4.37.1** in Step 09. The inspected paths, filter and page parameters, response envelopes and consumed field types matched Step 09. The schema marks article fields such as `summary`, `news_site`, dates and URLs as non-null strings. The sampled articles and detail contained no null consumed fields. List links are nullable, and the first and empty pages showed null links as expected. The domain continues to tolerate missing, null and malformed optional article fields via fixtures. [Official SNAPI schema](https://api.spaceflightnewsapi.net/v4/schema/?format=json) · [Official API docs](https://api.spaceflightnewsapi.net/v4/docs/)

At **11:17 UTC** and again on the final code at **11:21 UTC**, a host probe dispatched the production endpoints through `makeStore`. `/info/` returned 42 publisher values. The exact returned value **Spaceflight Now** filtered the first two articles, and both articles on the validated continuation at offset 2 matched the publisher. A second store began with an empty discovery cache and fetched **`snapi:41134`** directly. Its returned ID and publisher matched the list entry. A trimmed combined search with the same publisher returned a successful empty page. All five requests returned HTTP 200 on each run. The probe checked credential omission and recorded response categories and IDs without article bodies.

## Changes and verification

- [Endpoint registrations](../../src/features/discovery/index.ts), [domain contracts](../../src/features/discovery/contracts.ts), [query identity](../../src/features/discovery/queryIdentity.ts), [pagination](../../src/features/discovery/articlePaging.ts), [decoders](../../src/features/discovery/articleDecoding.ts), [URL validation](../../src/features/discovery/providerUrl.ts), and [failure reason](../../src/shared/contracts/failure.ts).
- [Deterministic verification](../../__tests__/spaceflightNews.test.ts) exercises the product store with Step 09 fixtures and controlled failures. It covers valid and empty pages, mixed and unusable records, optional-field fallbacks, publisher filtering, invalid continuations, canonical IDs and distinct detail 404, timeout and upstream outcomes.

`npm run verify` passed TypeScript, ESLint, Prettier and **132 tests across 12 suites**, including 21 new provider checks. The Step 26 transport and existing authentication, logout, and navigation tests passed in the same run.

Native requests and screen behavior remain unverified in this step. Home, Details and platform URL opening are later deliverables. Image display approval and durable retention remain open under OD-02.
