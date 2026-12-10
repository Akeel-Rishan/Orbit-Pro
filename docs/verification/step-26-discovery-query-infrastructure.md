# Step 26 — Discovery RTK Query infrastructure

The academic entry passes its validated HTTPS content configuration into `makeStore`. The store registers one discovery reducer and middleware. Its memory cache is scoped by provider, environment, endpoint, and normalized query arguments. The search helper trims outer whitespace and preserves case and publisher spelling. An omitted publisher represents All and omits the request parameter. Step 26 uses only test-injected endpoints. Step 27 owns the production list, detail and catalogue endpoints. [Phase 6 roadmap](../05-engineering-architecture-and-roadmap.md#phase-6--discovery-and-provider-integration-2630) · [Step 09 query and transport contract](../architecture/api-integration-specification.md#query-and-identity-rules)

The public client builds relative URLs on the approved HTTPS base, encodes parameters, and requests credential omission and no HTTP storage. It supplies no account headers. It passes parsed JSON as `unknown` to endpoint decoders. The page probe publishes only validated IDs and titles, with separate outcomes for malformed JSON, invalid shape and successful empty. RTK Query retains the previous data on a failed same-key refresh. The cache expires 60 seconds after the last subscription ends. Departure from an admitted session resets and cancels discovery immediately. [State ownership and networking](../04-technology-stack-and-engineering-standards-specification.md#5-state-ownership-networking-and-search)

## Timing and error policy

Each attempt has a 15-second deadline through the response body. Automatic retries apply only to GET queries. There are at most two further attempts, with jittered delays of 250–499 ms and 500–999 ms. For a valid Retry-After of at most five seconds, wait the larger of that value and the jittered delay. The configured upper bound is 55 seconds while timers run normally. The 60-second eviction default and five-second Retry-After cap are Step 26 implementation choices. [Step 09 failure mapping](../architecture/api-integration-specification.md#failure-mapping-retries-and-user-feedback)

| Outcome | Automatic retry |
|---|---|
| Deadline or HTTP 408, transport failure, HTTP 500/502/503/504 | Up to two further GET attempts. Honor a valid 503 Retry-After within the cap. |
| HTTP 429 | Use the bounded policy. When Retry-After exceeds the cap, return the rate-limit error and its delay immediately. |
| Invalid request, malformed JSON, invalid shape, or redirect | None. The invalid-response reason distinguishes JSON, shape and redirect errors. |
| HTTP 401/403/404, other permanent failures, or unknown | None. A public 401 leaves the DummyJSON session and refresh flow alone. |
| Cancelled request or wait | None. The query error helper normalizes RTK Query's AbortError to the separate cancelled outcome. |
| Unsafe method or mutation | One attempt. |

The infrastructure emits only normalized failure data to Redux. It supplies no raw request/response metadata or diagnostic logs. Abort cancels active fetch and backoff. When subscriptions share a request, a caller can unsubscribe without cancelling work still needed by another subscriber.

## Changed files and verification

- [App entry](../../App.tsx), [academic composition](../../src/app/composition/academic.tsx), [composition dependencies](../../src/app/bootstrap/authConfiguration.ts), and [store](../../src/app/store.ts) wire configuration, middleware and session cleanup.
- [Discovery API](../../src/features/discovery/index.ts), [query identity](../../src/features/discovery/queryIdentity.ts), [public transport](../../src/features/discovery/publicDiscoveryBaseQuery.ts), and [failure contract](../../src/shared/contracts/failure.ts) implement the shared infrastructure.
- [Discovery verification](../../__tests__/discoveryApi.test.ts) uses the product store, controlled responses, fake timers and the Step 09 fixtures.

`npm run verify` passed TypeScript, ESLint, Prettier and all 111 tests in 11 suites. The 23 discovery checks cover concurrent deduplication, late publisher responses, cache isolation and eviction, decoding, exact retry counts, deadlines, cancellation, rate limits, retained refresh data, credential omission, and logout reset. The existing authentication, refresh, and late-request tests passed in the same run.

Live provider behavior, native redirect/cancellation behavior, and focus or reconnect refetch behavior remain unverified. Native focus/reconnect refetch is disabled at this step. No durable content cache is enabled.
