# OP-ARCH-001 Step 09 — API integration specification

**Status** Provider contract evidence for review, 1 December 2026 (Asia/Colombo). This contract supports academic authentication at Step 23 and the discovery, search and library integration in Steps 26–34. The starting index and worktree were clean on `main` at `91c0a2cb236d6595395eb6fd740924126e822956`. The upstream initially showed one commit behind local `main`. A subsequent read showed alignment at the same HEAD. The repository had no existing provider fixture convention or equivalent API specification.

## Evidence and contract boundaries

| Source | Section and role |
|---|---|
| [Step 07 module contract][step07] and [build selection][step07build] | Features depend on injected ports. The A composition alone selects DummyJSON. Authentication and public-content clients are separate. |
| [Step 08 identity and ID validation][step08] and [Snapshot V1][step08v1] | Establish the canonical content ID, exact verified user scope and identifier-only academic library baseline. |
| [OP-TECH-001 §5][tech5] and [OP-ARCH-001 §§6][arch6], [8][arch8] and [9][arch9] | Preserve `ArticleProvider` (`list`, `detail`, `publishers`), `ArticleQuery` (`{ search: string, publisher?: string }`), `ContentId`, `UserScope` and the typed failure union. Keep DTOs in adapters. |
| [OP-TECH-001 §7.2][tech72] and [ADR-006 / OD-02][adrs] | Provider access, upstream source rights and approved display/cache fields are separate decisions. |
| [DummyJSON Auth][dummy-auth], [Users][dummy-users] and [OpenAPI][dummy-openapi] | Official HTTPS API at `https://dummyjson.com`. Auth pages, user-add documentation and OpenAPI reviewed 1 December 2026. OpenAPI 3.0.3 supplied the logout definition omitted by the Auth guide. |
| [Spaceflight News API v4 OpenAPI][snapi-schema], [interactive docs][snapi-docs], [SNAPI FAQ][snapi-faq] and [The Space Devs terms][tsd-terms] | Official public HTTPS API at `https://api.spaceflightnewsapi.net/v4`. The schema read on 1 December 2026 was OpenAPI 3.0.3, API 4.37.1. It lists anonymous access to articles, article detail and info. |

**Observation method.** Python issued bounded HTTPS requests against the two official hosts using TLS validation and a named probe user agent. DummyJSON’s published demo credentials were read in-process from its official Auth documentation. Requests used no cookie jar and credential-bearing calls followed no redirects. Recorded outputs were statuses, types, identity equality, selected public article IDs, query labels and aggregate counts. Passwords, raw tokens, cookies, raw profiles and article text were discarded in process. The initial sandboxed schema fetch failed with Windows socket permission error 10013, before HTTP. A first fetch of the DummyJSON docs returned a non-JSON HTTP 403 of unattributed origin before any authentication was attempted. Authorized network execution with an explicit probe user agent reached the official endpoints. Neither preliminary outcome is an auth or provider-contract result.

**Evidence status.** Verified live applies to the observed request and declared sample only. Documented only applies to the published contract without a probe here. Inconclusive applies where a sample could not establish a broader guarantee. Blocked applies to a probe that could not obtain provider evidence. Product/client behaviour below is proposed and has future verification identified separately.

## DummyJSON academic authentication

The Auth and Users guides expose both auth and user aliases. The academic adapter selects the canonical OpenAPI `/auth/*` routes plus `/users/add`. JSON POST calls use `Content-Type: application/json`. GET current user uses a bearer access token to that same HTTPS origin. Ignore cookie-based session handling in this A client. [DummyJSON Auth][dummy-auth] · [OpenAPI][dummy-openapi]

**Live run started 1 December 2026 at 12:05:32 UTC (17:35:32 Asia/Colombo).** Shape columns show only retained or relevant fields. Request values below are placeholders.

| Operation | Documented contract | Sanitized request shape | Observed status and shape | Status and implementation consequence |
|---|---|---|---|---|
| Login | `POST /auth/login`. OpenAPI requires `username` and `password`. Optional `expiresInMins` defaults to 60 in Auth docs | JSON `{ username, password }`, no cookie or expiry override | **200**. Integer `id`, string `firstName`, `lastName`, `accessToken`, `refreshToken`. No expiry field among the checked top-level keys | **Verified live.** Two-field body sufficed. The A form uses username and validates it and the password locally before sending |
| Current user | `GET /auth/me`, documented bearer or cookie auth | Header carries the in-memory access token to DummyJSON; no body | **200**. Integer `id` matched login. Both name fields were strings. Profile discarded | **Verified live.** Check identity and derive the display name from the validated current-user data |
| Missing bearer | `GET /auth/me`, OpenAPI documents unauthorized | One GET with no auth header or cookie | **401**, object with a string `message` indicating access token required | **Verified live.** Normalize authorization failure. The sample covers absence, not all expired/invalid token variants |
| Refresh and confirm identity | `POST /auth/refresh` accepts a refresh value in JSON or session cookies. Optional `expiresInMins` applies to the access token | JSON `{ refreshToken, expiresInMins: 7 }`, then one bearer `GET /auth/me` with returned access | **200** on refresh with both token strings and no top-level expiry field. **200** on the follow-up with the same integer `id` | **Verified live.** Replace secure credentials only for the current generation after validating the refreshed identity. Previous-token revocation and refresh rotation guarantees remain **inconclusive** |
| Invalid login | Login OpenAPI lists **400** for the error response | One validly shaped login with a deliberately incorrect synthetic password | **400**, object with `message: "Invalid credentials"` | **Verified live.** Map the recognized auth rejection to `unauthorised` with short local feedback; never expose upstream text verbatim by default |
| Simulated registration | `POST /users/add`, public simulated add. OpenAPI lists **201**; Users guide explains that add is not persisted | JSON `{ firstName, lastName, username, email }` with invented values; password and confirmation omitted | **201**, integer demo `id` **209**, string echoes for those four fields and no token fields | **Verified live** for the received response. Non-persistence is **documented only**. A confirms the simulation and returns to Login with no session |
| Logout | OpenAPI documents `POST /auth/logout`, bearer or cookie, no request body, **200** with `message` on success and **401** otherwise. It describes clearing auth cookies | No live call in this run | None. Schema documents cookie clearing and gives no JWT revocation guarantee | **Documented only.** Required A logout is local invalidation and verified secure clearing. Neither remote revocation nor old-token invalidation is established |

**Expiry.** The sampled login access JWT had a decoded `exp - iat` of 3,600 seconds. The refresh request specifying seven minutes produced a 420-second difference. These are in-memory observations of unverified JWT claims, consistent with the documented default and requested duration. Use them only as optional expiry hints if Step 10 adopts the policy. Never use a decoded claim alone to establish identity or admission. Expired/invalid session handling, generation fencing, secure storage failure and local logout recovery stay with Step 10 and Steps 24–25. [DummyJSON Auth][dummy-auth] · [Architecture §8][arch8]

### Academic request and DTO mapping

Login form validation requires a nonblank username and password before network IO. Trim the username as a form choice. Preserve password bytes. The A demo username and password come from the published official example and are referenced only by the academic flow. The response shown below is the minimized [login fixture][df-login], not the raw profile.

```json
{
  "username": "<INTERACTIVE_USERNAME>",
  "password": "<INTERACTIVE_PASSWORD>"
}
```

```json
{
  "id": 81001,
  "firstName": "Astra",
  "lastName": "Fixture",
  "accessToken": "<FIXTURE_ACCESS_TOKEN>",
  "refreshToken": "<FIXTURE_REFRESH_TOKEN>"
}
```

| Response field | Proposed mapping and validation |
|---|---|
| Login `id`, current-user `id` | Accept a positive safe integer. Require equality after login and refresh/current-user confirmation. Map the canonical base-10 string to `UserScope.subject`; composition supplies the A environment and provider token `dummyjson`. A mismatched subject blocks admission. |
| Current-user `firstName`, `lastName` | Compose the display name from validated nonblank Unicode name components. Require a usable provider name; show recovery for an unexpected unusable profile. Never substitute hardcoded demo display data. |
| Login/refresh `accessToken`, `refreshToken` | Require nonempty, usable strings. Treat them as opaque auth material and pass only into the secure adapter. Discard unrelated fields, cookie headers and raw DTOs. |
| User-add `id` | Validate a positive safe integer as the simulation response marker. No user scope is created and no registration echo becomes identity proof. |

The A registration form still validates proposed name, username, email, password and password confirmation. Map the validated name to `firstName` and `lastName` with username and email. The live request used two name strings. Step 23 should preserve Unicode and confirm any mapping that permits a blank or omitted surname. Password and confirmation are local checks in this simulated flow. The tested request succeeded without sending either value. On success show “Demo registration complete. Use the demo account to sign in.”, clear secret input and replace the route with Login. [PRD §5.1][prd51] · [DummyJSON Users][dummy-users]

Live auth credentials and raw provider profiles stay out of Redux actions, RTK Query, storage outside Keychain/Keystore, route params, fixtures and logs. Auth infrastructure resolves current user before admitting private navigation and verifies secure persistence. Logout immediately blocks private access, invalidates work, clears local credentials and private memory, and replaces the navigation tree. Clearing failure stays in blocked recovery. This native bearer design does not depend on a remote cookie-clear request. [Technology §6.1][tech61] · [Step 07 session boundaries][step07session]

## Spaceflight News API v4

All selected calls are anonymous GETs over the public API origin. Enforce separate client and headers. Never attach DummyJSON credentials, bearer headers or auth cookies to SNAPI or an external publisher. No live publisher pages or image URLs were requested. [SNAPI OpenAPI][snapi-schema] · [Technology §7.2][tech72]

**Live run started 1 December 2026 at 12:06:28 UTC (17:36:28 Asia/Colombo).** Article-list requests used `limit=5&ordering=-published_at` unless stated. Counts are mutable observations. The seed article ID was **41012**. Its publisher was **SpaceNews** and the sampled keyword from the article was **Engineering**. **NASA** supplied the alternate publisher control. Both appeared in the official catalogue.

| Operation | Documented contract | Sanitized request shape at the v4 base | Observed status and shape | Status and implementation consequence |
|---|---|---|---|---|
| Browse | `GET /articles/`. `limit`, `offset` and `ordering` documented. Envelope specifies required `count` and `results` and nullable paging links | `/articles/?limit=5&ordering=-published_at` | **200**, `count=37061`, 5 rows, string `next`, null `previous`. Rows in descending published time | **Verified live.** Validate the envelope and map supported rows |
| Details | `GET /articles/{id}/`, integer path ID, returns `Article` | `/articles/41012/` independently of list | **200**, one object, integer id 41012 matched list and mapped to `snapi:41012` and back | **Verified live.** Independently request each valid new Details entry |
| Missing detail | Detail endpoint uses integer path parameter; schema success does not define every error body | One bounded GET `/articles/2000000000/` | **404**, JSON object with a string `detail` | **Verified live.** On this validated detail route, classify the expected provider 404 as missing article |
| Publishers | `GET /info/` returns `version` and string array `news_sites` | `/info/` | **200**, version string **4.37.1**, 42 distinct names | **Verified live.** Populate chips from validated catalogue names. All omits `news_site` |
| Keyword only | `search` string searches titles or summaries | `search=Engineering` | **200**, 368 matches, 5 rows. Seed present. All sampled rows matched in title or summary | **Verified live** for this term. Broader ranking, Unicode behaviour and tokenization remain unverified |
| Publisher only | `news_site` is a case-insensitive list of names separated by commas | `news_site=SpaceNews` | **200**, 12,913 matches, 5 rows, all SpaceNews, seed present | **Verified live.** Send one catalogue value for a selected chip |
| Combined filter | `search` and `news_site` may accompany each other on the list endpoint | `search=Engineering&news_site=SpaceNews` | **200**, 61 matches, 5 rows, seed present. All sampled rows matched both constraints | **Verified live** for the examined values and controls |
| Combined publisher control | Publisher constraint can change while keeping search constant | `search=Engineering&news_site=NASA` | **200**, 242 matches, 5 NASA rows, seed absent, search condition held in sample | **Verified live.** Publisher had a measurable effect even with keyword held constant |
| Empty and combined keyword control | Valid list query may return an empty envelope | `search=orbitprobeziqmkp20261201`, repeated with `news_site=SpaceNews` | **200** each. `count=0`, `results=[]`, both links null | **Verified live.** Changing keyword alone in the combined query removed the original matches. Empty is a successful result |
| Continuation | Links can be null. Offset is documented up to 10,000 | Validated first `next` had HTTPS, the exact articles endpoint, and `limit=5&offset=5&ordering=-published_at` | **200**, next 5 rows, same count, string `previous` and `next`. No duplicate IDs within or across the two pages. All 10 in descending published time | **Verified live** for two pages only. No snapshot, global uniqueness across pages or stable tie ordering guarantee established |

**Encoding and matching follow-up at 12:07:46 UTC (17:37:46 Asia/Colombo).** The catalogue listed `Spaceflight Now`. Requests with `news_site=Spaceflight%20Now` and `news_site=spaceflight%20now` each returned **200**, count **3368**, and three rows with the catalogue spelling. Of five keyword-only `Engineering` results, four contained the term in the summary without it appearing in the title. Use a query encoder such as `URLSearchParams`. Preserve the selected catalogue value on screen and trim only the user’s search input. Provider documentation covers title-or-summary search and case-insensitive publisher membership. The probes do not establish phrase tokenization or a stable ranking guarantee. [SNAPI OpenAPI][snapi-schema] · [SNAPI FAQ][snapi-faq]

### Query and identity rules

- Build the list query from the current `ArticleQuery`. Omit `search` if the committed trimmed input is empty. Omit `news_site` for All. Use a single validated catalogue value when selected. Keep the publisher catalogue separate from results, so a narrow query cannot erase the available chips. If catalogue load fails, use known-valid in-session names if available, or All and catalogue retry. A name present in the catalogue can yield zero articles for the effective query.
- SNAPI’s observed wire ID is a positive integer. Enforce a positive safe integer in JavaScript and format it as a canonical base-10 string under Step 08’s `snapi` namespace. Details validates the brand at runtime, including prefix, nonempty canonical decimal segment, no signs or leading zeroes, and safe range prior to lookup. Reject malformed or inactive namespace IDs such as `snapi:`, `snapi:001` or `other:1001` locally as validation failures with zero network requests. A returned detail ID must match the requested ID. Saved IDs and both typed Details routes use the same mapping. [Step 08 identity validation][step08] · [Step 07 typed routes][step07routes]
- Validate each continuation as HTTPS, same configured effective origin, exact `/v4/articles/` path, no credentials or fragment, and one bounded forward integer offset. Retain the effective search, publisher, ordering and limit. Reject mismatches, repeated continuations and off-origin destinations and rebuild the next URL from validated fields. Follow no upstream redirects outside policy. Stop at exhaustion or the documented offset ceiling. Keep existing results if a page fails, allow a safe retry when the continuation is valid, and merge by `ContentId`. A live feed can change between pages.
- Discovery uses RTK Query memory keyed by provider/environment, endpoint, effective search and publisher. Step 33 tests the proposed 500 ms trailing debounce with fake timers and uncached queries. Step 34 verifies changing either effective constraint resets pagination, All and clear cancel stale pending work, and late responses cannot override the new active list. Use provider calls for server-contract smoke only. Cached detail is supplemental and each valid new Details entry still attempts its independent fetch. [Technology §5][tech5] · [Architecture §9][arch9]

### Wire DTOs and domain mapping

The minimized [list fixture][sf-page] and [detail fixture][sf-detail] share synthetic ID `1001`, mapped to `snapi:1001`. The example shows the consumed fields from the detail fixture; the fixture also carries synthetic unused pipeline fields. `url` is the original publisher URL. It is distinct from `image_url`.

```json
{
  "id": 1001,
  "title": "Fixture: orbital workshop opens",
  "summary": "Synthetic fixture summary about a fictional workshop.",
  "news_site": "Orbit Desk",
  "published_at": "2026-11-30T08:30:00Z",
  "image_url": "https://images.example.invalid/orbital-workshop.png",
  "url": "https://publisher.example.invalid/orbital-workshop"
}
```

| Wire field | Documented vs sampled | Proposed adapter rule |
|---|---|---|
| `count`, `results`, `next`, `previous` | OpenAPI requires integer `count` and array `results`; link properties can be strings or null. Both links were present on each observed response | Require nonnegative safe-integer count and a genuine array. Treat absent/null links as no continuation. Trap a malformed non-null link as a paging error. An initial genuine empty result is `count: 0` with `results: []`; inconsistent counts or malformed payloads must not display “No results” |
| `id`, `title` | Required integer and string, respectively. Both non-null in all first-page rows and detail | Reject the item for an invalid or noncanonical ID or a blank/invalid title. An invalid detail item or nonempty page with no usable rows returns `invalidResponse`. If some rows are usable, render them with a redacted invalid-row count |
| `summary`, `news_site` | Schema requires non-null strings; each of five first-page rows and one detail returned strings. Empty values were not exercised | Valid summary is optional domain text and is shown only under the field policy. Missing/bad summary gives a neutral fallback. Map validated publisher to `publisher`, preserving spelling. For invalid publisher show that the source is unavailable and avoid inventing attribution |
| `published_at` | Required date-time string, observed as string in the sample | Validate and normalize a timestamp with timezone to UTC. Missing/malformed date gives an optional absence, not a fabricated date |
| `image_url`, `url` | Required URI strings, observed as strings and non-null for the sampled list/detail. File type, access and image rights were not probed | Accept only safe parsed absolute URLs. Use placeholders for absent/invalid or unapproved image URLs. Require safe HTTP(S) with hostname and no userinfo for source links. Prefer HTTPS and open via the OS browser. A missing/unsafe link disables the original-source action with an explanation |
| `authors`, `updated_at`, `launches`, `events`, `featured` | First page and detail carried arrays, date string and boolean as applicable | Ignore unused fields. Display no data inferred from them |
| `news_sites`, `version` | Official info endpoint produced a string array and a string version | Validate nonblank Unicode names, preserve spelling, deduplicate and use one supported name per chip. Malformed catalogue data does not fabricate sources |

The sample verified field presence and basic types. It does not establish that future strings are nonempty, dates well formed or URLs displayable. Preserve source attribution when present and distinguish a provider summary from the linked full article. No HTML execution or broad DTO persistence is part of the adapter contract. [SNAPI OpenAPI][snapi-schema] · [PRD §5.2][prd52]

## Failure mapping, retries and user feedback

Keep the existing `AppFailure` categories. An unresolved session is an admission state, with the underlying failure mapped as below. Preserve raw provider messages, profiles and headers only in the transient transport layer when needed to classify, and emit safe categories and counts to diagnostics. [Architecture §§6 and 9][arch6] · [Technology §5][tech5]

| Outcome | Evidence here | App failure and proposed handling |
|---|---|---|
| Local invalid input or malformed route ID | Proposed guard | `validation`. Field feedback or safe unavailable screen with Back. Zero request for invalid input |
| Invalid demo login | **400**, JSON `message` observed | `unauthorised` in the verified login error case. “Check your username and password.” Avoid echoing upstream message or assuming every HTTP 400 means bad credentials |
| No bearer / unable to restore | **401** missing bearer observed. OpenAPI documents refresh **401/403** | A provider-confirmed invalid session is `unauthorised`; clear unusable credentials and return to Login after safe local invalidation. Missing credential at startup follows the signed-out path. Transport, upstream or unexpected restore responses stay in recovery with private admission blocked. Recovery policy is finalized at Step 10 |
| Forbidden | Documented refresh **403**; no live 403 from a provider operation | `forbidden`. Leave admission blocked where applicable. No automatic repeated request |
| Confirmed article missing | **404** JSON `detail` from validated detail endpoint | `notFound`. “Article unavailable.” Preserve the saved reference and allow removal. A wrong route, proxy response or generic network failure cannot establish article removal |
| Rate limited | Constructed **429** case | `rateLimited`. Respect a valid `Retry-After` delta or HTTP date. Expose retry timing or defer rather than sending earlier than instructed |
| Timeout or native network/TLS failure | Constructed runtime examples; preliminary socket restriction was host policy | `timeout` for deadline, `transport` for DNS/TLS/connectivity. Preserve recoverable state. Abort for superseded work separately from a timeout |
| Upstream fault | Constructed **503** case | `upstream`. Preserve usable same-query data if present. Bounded retry for eligible reads |
| Invalid JSON, field/envelope shape or subject/ID mismatch | Constructed invalid cases | `invalidResponse`. Safe error/retry. Malformed nonempty results are never successful empty. Identity mismatch blocks private admission |
| Unexpected unmapped result | Proposed defensive fallback | `unknown`. Show a generic recoverable error with a redacted category |

Use the proposed **15-second per-attempt timeout** and **at most two jittered retries** for eligible transient idempotent public reads within a bounded operation budget. Respect valid Retry-After within that budget and otherwise defer until a later retry is appropriate. Retry no unsafe or validation/authorization failures blindly. Login, refresh and simulated registration get one request per explicit attempt/use-case decision. Current-user admission follows the bounded auth recovery policy and performs no implicit refresh loop. UI search supersession clears obsolete retries. Tests simulate rate limits or outages locally.

| UI state | Short message and action |
|---|---|
| Invalid login | “Check your username and password.” Keep the user on Login and allow correction |
| Simulated registration success | “Demo registration complete. Use the demo account to sign in.” Return to Login |
| Initial feed/search loading | Accessible “Loading articles” status until the first usable result |
| Successful empty search | “No matching articles.” Allow clearing search and filters |
| Failed search | “Couldn’t load articles.” Retry the same active query |
| Unavailable article | “Article unavailable.” Offer Back and removal when saved |
| Failed refresh with current data | Keep the same results visible and show “Couldn’t refresh. Retry.” Display freshness where applicable |

Keep feedback in-line, announced to assistive technology, readable with wrapping at large text sizes and reachable on narrow/keyboard-open layouts. Device verification is planned for Step 37 under AC-40. RTK Query uses in-memory result lifetime and eviction. Measure query retention and paging growth in Steps 30 and 40 before choosing a product cache budget. Persistent offline feed remains approval-dependent. [Workflow §9][wf9] · [Acceptance scenarios][wf12] · [Technology §8][tech8]

Step 26 uses 60 seconds of in-memory retention after the last subscription ends. Each public request attempt has a 15-second deadline, including reading the body. An eligible GET query can make two further attempts with 250–499 ms and 500–999 ms backoff. Honor Retry-After up to five seconds by waiting the larger of the provider delay and backoff. A larger delay is returned to the caller. The configured maximum is three attempt budgets and two waits, or 55 seconds while timers run normally. [Step 26 verification](../verification/step-26-discovery-query-infrastructure.md)

## Attribution, display and retention

The Space Devs’ general terms expressly cover SNAPI data, describe broad use of the data they provide, ask users to add value and encourage attribution. The SNAPI documentation describes a free API. Those sources give no field-specific publisher license, approved offline cache duration or image-reuse grant for Orbit Pro. API reachability establishes access and shape. Preserve the source publisher and original link in allowed live views and credit “Spaceflight News API / The Space Devs.” Treat linked articles and images as upstream material. [The Space Devs terms][tsd-terms] · [SNAPI documentation][snapi-docs] · [SNAPI FAQ][snapi-faq]

**OD-02 remains open.** Confirm which provider and publisher fields Orbit Pro may display in the academic app, demo, screenshots and optional APK. Decide whether remote images may be shown, cached or redistributed, and which titles, summaries, metadata or thumbnails may be retained, under what attribution and expiry. Revisit the same questions for commercial distribution. Use an image placeholder pending approval and retain identifier plus save timestamp only in the academic V1 library. Keep query results in memory subject to the approved use. Do not enable durable feed caching or publish upstream example content in fixtures. [PRD BR-06/07][prd6] · [Decision register ADR-006][adrs] · [Step 08 Snapshot V1][step08v1]

**11 December 2026 · Reviewed image for academic display.** The live SNAPI record `snapi:41163` points to NASA Science's *Galaxies in the Furnace* APOD and its `2000x1321NGRST_Fornax.jpg` image. The page's credit matches NASA's Roman Fornax A release. The academic app may display that exact asset with the published image and processing credits under the credited institutions' media guidance. The runtime matches the article ID, source URL and image URL together. Other images remain subject to the existing review and placeholder policy. [APOD article](https://science.nasa.gov/image-article/apod-2026-december-11-galaxies-in-the-furnace/) · [NASA release and credit](https://science.nasa.gov/asset/roman/fornax-a/) · [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/) · [STScI policy](https://www.stsci.edu/copyright) · [Caltech/IPAC policy](https://www.ipac.caltech.edu/page/image-use-policy)

**11 December 2026 · Expanded academic image review.** Seven more exact article and image pairs from the 20-item browse page have verified credit and reuse evidence. The same registry drives Home and Details. Each approved display URL returned a JPEG. The SpaceNews thumbnail returned 404, so Orbit Pro displays DVIDS's matching public-domain photo by its VIRIN instead. Two large NASA photos use the original site's reduced-width rendition. Images with pending or missing rights and failed downloads use the shared fallback. New feed entries require review because SNAPI does not supply image license fields. [SNAPI schema](https://api.spaceflightnewsapi.net/v4/docs/)

| SNAPI ID | Image evidence |
|---|---|
| `41164`, `41136` | NASA Earth Observatory's credited cyclone image and groundwater map. [Twin Cyclones](https://science.nasa.gov/earth/earth-observatory/twin-cyclones-opposite-spin/) · [Four Corners](https://science.nasa.gov/earth/earth-observatory/a-wet-turnaround-for-the-four-corners/) · [NASA Earth Science reuse](https://science.nasa.gov/earth/faq/#h-may-i-reuse-imagery-that-is-on-your-site) |
| `41159`, `41158`, `41138` | NASA credits the ISS and Langley photos to NASA and attributes the replica spacesuit photo to Aubrey Gemignani. [ISS research](https://www.nasa.gov/missions/station/iss-research/nasas-space-station-research-advances-future-moon-mars-infrastructure/) · [Spacesuit replica](https://www.nasa.gov/image-article/replica-spacesuit-at-embassy-of-italy/) · [HiCAM](https://www.nasa.gov/centers-and-facilities/langley/nasas-hicam-project-advances-aircraft-manufacturing-technologies/) · [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/) |
| `41135` | The Galactic Center APOD credits the same NASA, STScI and Caltech/IPAC team as NASA's Roman release. [APOD](https://science.nasa.gov/image-article/apod-2026-december-10-toward-the-galactic-center-with-roman/) · [Galactic Center release and credits](https://science.nasa.gov/asset/roman/galactic-center/) |
| `41142` | The SpaceNews image URL identifies VIRIN `261208-F-AT849-5349`, and its caption names the DVIDS photographer. The app displays the DVIDS copy with the published photographer credit and non-endorsement disclaimer. [SpaceNews article](https://spacenews.com/space-force-targets-budget-and-procurement-rules-in-next-phase-of-reforms/) · [DVIDS photo and public-domain marking](https://www.dvidshub.net/image/10143239/guardian-development-day-builds-connections-strengthens-combat-readiness) · [DVIDS reuse terms](https://www.dvidshub.net/about/copyright) |

**13 December 2026 · Image fallback and current academic feed.** Home and Details show the bundled Apollo 11 Moon photo with a visible illustration credit while an approved article image loads, when loading fails, and when an article lacks an approved image. After a successful download, the exact article image replaces the illustration and shows its own credit. The Moon photo is NASA image `AS11-44-6667`. Exact NASA aeronautics diagrams for `snapi:41402` through `snapi:41411` were matched against the image on each original NASA guide page. All ten URLs returned decodable JPEGs. The registry credits these diagrams to NASA under its educational and informational media guidelines. The exact-ID and URL checks still apply. [Apollo 11 photo record](https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/a11_h_44_6667.html) · [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/) · [NASA guide to aerodynamics](https://www.nasa.gov/aeronautics/aeronautics-stem/beginners-guide-to-aeronautics/)

## Fixture inventory and verification handoff

Location is `tests/fixtures/providers/`. “Sanitized observed” means the relevant wire shape or envelope derives from live evidence, with omitted fields or synthetic values. All identities, article copy and publisher names in the fixtures are invented. Placeholder tokens are inert. Error message wording is representative unless the tested string is explicitly named in the evidence table. HTTP status lives in this manifest for bare body fixtures. These fixtures support deterministic tests without network access.

| Fixture folder / file | Provenance and use |
|---|---|
| `dummyjson/login-success.json` | Sanitized observed **200** login subset. Numeric demo ID, synthetic name and placeholder tokens |
| `dummyjson/current-user-success.json` | Sanitized observed **200** profile subset. Same synthetic ID and Unicode-capable name shape |
| `dummyjson/refresh-success.json` | Sanitized observed **200**. Replacement credential strings are placeholders |
| `dummyjson/missing-bearer.json` | Sanitized observed **401**. Message field only |
| `dummyjson/invalid-login.json` | Sanitized observed **400**. Invalid-credentials shape |
| `dummyjson/registration-success.json` | Sanitized observed **201**. Synthetic response ID and echoes, no token fields |
| `spaceflight-news/articles-page.json` | Sanitized observed **200** envelope and row. Synthetic content under a one-item-page continuation |
| `spaceflight-news/article-detail.json` | Sanitized observed **200**. Same synthetic ID as the list, one object |
| `spaceflight-news/info.json` | Sanitized observed **200** shape. Catalogued-name stand-ins are fixture-only |
| `spaceflight-news/articles-empty.json` | Sanitized observed **200** zero results and both links null |
| `spaceflight-news/article-missing.json` | Sanitized observed **404**. String detail field |
| `spaceflight-news/article-optional-fields.json` | Constructed valid domain ID/title with missing/null or invalid optional display fields; tests fallbacks |
| `spaceflight-news/articles-unusable.json` | Constructed **200** with an unusable article row. Tests `invalidResponse` in place of empty |
| `spaceflight-news/transport-cases.json` | Constructed harness cases, including 403, 429 with Retry-After, 503, timeout, network and non-JSON. Contains expectations, not wire payloads |

A local live smoke uses the named official URLs and no credentials for SNAPI. For example, PowerShell can reproduce the safe combined query using `curl.exe --silent --show-error --fail --get --max-time 15 --data-urlencode "limit=5" --data-urlencode "ordering=-published_at" --data-urlencode "search=Engineering" --data-urlencode "news_site=SpaceNews" "https://api.spaceflightnewsapi.net/v4/articles/" | ConvertFrom-Json | Select-Object count,@{Name='PageSize';Expression={$_.results.Count}}`. For auth, use one in-memory process with TLS validation and redirects/cookie storage disabled. Read the published demo example or take credentials through a hidden prompt, issue the verified shapes in order, and print statuses and allowlisted type/equality summaries only. Keep these live smoke commands manual or separately scheduled. Ordinary CI uses the committed fixtures and stubs.

| Requirement and priority | Evidence and remaining proof |
|---|---|
| FR-AUTH-01 · A/C P0 | A username login, invalid 400 and current user verified live. Step 23 integration and actual displayed identity. C provider excluded from this contract |
| FR-AUTH-02 · A P0 | Simulated 201 and token absence verified live; non-persistence documented only. Step 23 verifies the form, disclosure and return to Login |
| FR-AUTH-03 · A/C P0 | A bearer/refresh verified live. Step 10 resolves session policy and Step 24 verifies secure persistence/recovery |
| FR-AUTH-04 · A/C P0 | DummyJSON cookie clearing documented only. A logout, failure recovery and generation invalidation to verify in Step 25 |
| FR-DISC-01 and FR-DISC-02 · A/C P0 | Live list and data shape. Fixtures distinguish initial, empty and error cases. Steps 26–28 test fallback, rendering and retry. Rights approval remains open |
| FR-DISC-03 · A P1 / C P0 | Two-page continuation verified live. Step 30 tests duplicate/racing/failed pages and refresh if delivered in A |
| FR-DISC-04 · A P1 / C P0 | Rights/TTL for durable feed cache remain unresolved. Step 36 verifies permitted stale and reconnect behaviour if delivered |
| FR-DET-01 and FR-DET-02 · A/C P0 | Independent ID detail and expected 404 verified live. Step 29 verifies both origins, independent fetch, safe link and invalid route guard. Step 32 verifies removable unavailable saves |
| FR-SRCH-01 · A/C P0 | Server keyword verified live. Step 33 tests 500 ms debounce on uncached input |
| FR-SRCH-02 · A/C P0 | Catalogue, publisher and controlled combined search verified live. Step 34 tests selected chip, reset and pagination reset |
| FR-SRCH-03 and FR-SRCH-04 · A/C P0 | Successful empty verified live. Steps 33–34 test result state, retry and stale-response suppression deterministically |
| FR-SRCH-05 · A P1 / C P0 | Accessibility, keyboard and offline communication remain client/device checks in Steps 34, 36 and 37 where applicable |

**Artifact checks.** A local Python check parsed all 14 fixture bodies and all three JSON DTO examples. The checks matched the login/current-user synthetic ID and the list/detail synthetic `snapi:1001` round trip, validated the fixture continuation and compared the DTO examples with their fixtures. A fixture scan verified the permitted placeholder token values, invented profile fields, reserved example hosts and synthetic article text. The live evidence summaries, 15 PRD requirement IDs and priorities and 22 local link targets/fragments were checked against their sources. The final workspace comparison found just this specification and the 14 fixtures, with all 66 starting tracked files byte-identical. These checks establish the evidence and fixture shapes. Product adapter behaviour remains for the listed implementation and verification steps.

[step07]: step-07-module-build-and-navigation-contracts.md#module-boundaries-for-step-13
[step07build]: step-07-module-build-and-navigation-contracts.md#build-selection-for-step-15
[step07routes]: step-07-module-build-and-navigation-contracts.md#typed-routes-and-admission-for-step-20
[step07session]: step-07-module-build-and-navigation-contracts.md#session-boundaries
[step08]: data-model-and-database-specification.md#identity-and-id-validation
[step08v1]: data-model-and-database-specification.md#snapshot-v1-and-decoder
[tech5]: ../04-technology-stack-and-engineering-standards-specification.md#5-state-ownership-networking-and-search
[tech61]: ../04-technology-stack-and-engineering-standards-specification.md#61-two-builds-one-codebase
[tech72]: ../04-technology-stack-and-engineering-standards-specification.md#72-external-astronomy-data
[tech8]: ../04-technology-stack-and-engineering-standards-specification.md#8-ui-and-accessibility-standards
[arch6]: ../05-engineering-architecture-and-roadmap.md#6-domain-and-application-contracts
[arch8]: ../05-engineering-architecture-and-roadmap.md#8-authentication-and-isolation-design
[arch9]: ../05-engineering-architecture-and-roadmap.md#9-discovery-search-and-api-architecture
[adrs]: ../decisions/decision-register.md#architecture-decisions
[prd51]: ../02-product-requirements-document.md#51-authentication-and-accounts
[prd52]: ../02-product-requirements-document.md#52-navigation-and-discovery
[prd6]: ../02-product-requirements-document.md#6-business-rules
[wf9]: ../03-mvp-scope-and-business-workflow-specification.md#9-offline-error-and-recovery-behaviour
[wf12]: ../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue
[dummy-auth]: https://dummyjson.com/docs/auth
[dummy-users]: https://dummyjson.com/docs/users
[dummy-openapi]: https://dummyjson.com/openapi.json
[snapi-schema]: https://api.spaceflightnewsapi.net/v4/schema/?format=json
[snapi-docs]: https://api.spaceflightnewsapi.net/v4/docs/
[snapi-faq]: https://github.com/TheSpaceDevs/Tutorials/blob/main/faqs/faq_SNAPI.md
[tsd-terms]: https://github.com/TheSpaceDevs/Tutorials/blob/main/faqs/faq_TSD.md#terms-of-use
[df-login]: ../../tests/fixtures/providers/dummyjson/login-success.json
[sf-page]: ../../tests/fixtures/providers/spaceflight-news/articles-page.json
[sf-detail]: ../../tests/fixtures/providers/spaceflight-news/article-detail.json
