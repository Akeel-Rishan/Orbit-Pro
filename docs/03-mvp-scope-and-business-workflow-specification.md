# ORBIT PRO
## MVP Scope & Business Workflow Specification

**Discover. Understand. Explore.**

| Document control | Value |
|---|---|
| Document ID | OP-PROD-003 |
| Version | 1.0 |
| Date | 1 December 2026 |
| Status | Proposed overall. Step 16 academic design decisions are owner approved |
| Owner | Product owner / founder |
| Predecessors | OP-PROD-001 Product Vision & Business Proposal v1.0; OP-PROD-002 PRD v1.0 |
| Platforms / language | Android and iOS / English-first |
| Academic milestone | IN3210 Assignment 2; index 234012C; 13 December 2026, 11:59 PM |
| Repository destination | `docs/product/03-mvp-scope-and-business-workflow-specification.md` |

## 1. Purpose and governing scope

This specification elaborates the broader proposed product direction and PRD into observable behaviours and testable user workflows. The Step 16 owner approval applies to the recorded academic design decisions. Backend selection, legal rights and implementation remain separate. FR and NFR identifiers refer to OP-PROD-002. WF, SCR and AC identify workflows, screens and scenarios. Resolve conflicts with the PRD or assignment through change control while preserving mandatory assignment requirements.

The MVP enables a curious beginner or space enthusiast to sign in, discover relevant space news, find articles through smart search, understand the available summary, open original sources and retain discoveries in a personal library. It validates the discovery and retention portion of the longer-term discovery-to-learning journey. It does not establish that users will pay for the future platform.

Sources: OP-PROD-002 v1.0 (sections 3–9, 11–15), Product Vision & Proposal v1.0 in the preceding conversation, and IN3210 Assignment 2, pages 1–3. Index 234012C uses last numerical digits 1 (smart search) and 2 (Space & Science). The trailing letter is assumed not to participate in mapping.

### 1.1 Release notation

A = academic release; C = commercial discovery release; F = future. P0 blocks the indicated release; P1 may be deferred with documented owner approval; P2 is exploratory. C inherits applicable A behaviours but replaces simulated account functionality. A-P1 dark mode is the selected bonus, not a mandatory base-mark feature. Proposed workflow defaults below remain subject to design/architecture review.

## 2. MVP scope baseline

| Scope ID | Capability | A | C | PRD reference |
|---|---|---|---|---|
| SC-01 | Login, secure session, logout, user identity | P0 | P0 | FR-AUTH-01,03,04; FR-SET-01 |
| SC-02 | Registration | P0 simulated | P0 real, verified | FR-AUTH-02,05 |
| SC-03 | Typed auth/main navigation, Home and Favourites tabs, Details | P0 | P0 | FR-NAV-01–02 |
| SC-04 | Discovery cards, source/date, loading/empty/error/retry | P0 | P0 | FR-DISC-01–02 |
| SC-05 | Pagination and pull-to-refresh | P1 | P0 | FR-DISC-03 |
| SC-06 | Cached content and offline recovery | Persistent article cache P1 deferred. Explicit offline feedback and Retry remain required | P0 | FR-DISC-04 |
| SC-07 | Independently fetched Details and original source link | P0 | P0 | FR-DET-01–02 |
| SC-08 | Debounced search, publisher chips, empty state, stale response protection | P0 | P0 | FR-SRCH-01–04 |
| SC-09 | Enhanced search accessibility/offline communication | P1 | P0 | FR-SRCH-05; NFR-03–04 still apply to A |
| SC-10 | Local favourites, user isolation, missing content handling | P0 | P0 | FR-FAV-01–03,06 |
| SC-11 | Cloud library and offline mutation reconciliation | — | P0 | FR-FAV-04–05 |
| SC-12 | Persistent light/dark mode | P1 bonus | P0 | FR-SET-02 |
| SC-13 | Real account recovery and deletion | — | P0 | FR-AUTH-06–07 |
| SC-14 | Privacy, terms, support and required consent | — | P0 | FR-SET-03 |
| SC-15 | Reviewed contextual learning experiment | — | P1 separately approved | FR-LEARN-01 |
| SC-16 | Engineering, accessibility, security and release gates | Required A gates | Required C gates | NFR-01–13, PRD §12 |

### 2.1 Explicit exclusions

No full learning course system, lesson progress, AI chatbot, AR, 3D solar system, interactive sky map, community feeds, public user-generated content, payments, premium entitlements, advertising SDKs, equipment marketplace, event notifications, institutional dashboards or dedicated in-app administrator console. No automatic publisher article scraping or full-text republication. No mandatory academic telemetry SDK. Guest browsing is unresolved (OD-09); baseline is authenticated access. The optional C contextual-learning experiment is not a prerequisite for discovery launch.

### 2.2 Minimum successful journey

Launch → authenticate → discover live content → search/filter → open Details by ID → save → open Favourites → restart → restore same user's favourite. Users can recover from failures and sign out without another account accessing private data.

## 3. Actors and access control

| Actor | Allowed actions | Prohibited / unavailable |
|---|---|---|
| Unauthenticated | Login/register; public auth help; C recovery/legal entry points | Private tabs, library, authenticated settings |
| Academic authenticated | Discovery/search/details, original link, local library, theme if delivered, logout | Commercial account recovery/deletion, server library, premium |
| Commercial unverified | Verification/resend, logout, applicable support/recovery | Verified-user private capabilities pending verification |
| Commercial verified | Shared core flows, cloud library, pending operations, account settings, deletion | Other users' data, privileged provider operations |
| Product operator | Approved provider tooling, incident response and content correction | In-app administrative role; unrestricted production user data access |

Identity is the provider's stable user identifier plus provider/environment namespace, never editable username/email alone. Client navigation guards improve UX; server-side authorisation is mandatory in C. An expired or unresolved session does not confer private access. Do not ship C with an academic bypass or credentials.

## 4. Navigation and screen inventory

```mermaid
flowchart TD
  L[Launch / session resolution] -->|No valid session| A[Auth stack]
  L -->|Verified session| M[Authenticated tabs]
  L -->|Transient failure| R[Session recovery]
  R --> L
  A --> I[Login]
  A --> G[Registration]
  G -->|A simulated success| I
  G -->|C verification| V[Verify account]
  V --> L
  I --> L
  M --> H[Home]
  M --> F[Favourites]
  M --> P[Profile / Settings]
  H --> D[Details by article ID]
  F --> D
  D --> O[Original source]
  P -->|Logout| A
  P -->|C only| X[Account deletion / privacy]
```

The diagram shows logical journeys. The academic topology approved at Step 16 uses two bottom tabs, Home and Favourites, with Smart Search in Home. A labelled Profile header action on private screens, including Details, opens Profile. Actual authenticated name and logout remain A-P0. Both tabs have their own Details history and pass only the canonical article ID. Ordinary Back restores the originating tab, applicable query, typed input, publisher selection, results, scroll position and accessibility focus. [Owner-approved UX contract](design/ux-user-flows-and-design-system.md#information-architecture)

| Screen ID | Screen / release | Required contents and interactions | State requirements |
|---|---|---|---|
| SCR-01 | Launch/session (A/C) | Resolve secure credentials, identity, applicable preference hydration; retry/sign in when needed | Resolving, recovery, unauthenticated, authenticated |
| SCR-02 | Login (A/C) | Provider-specific identity input, password, submit, registration, password visibility; C recovery | Idle, invalid, submitting, error, rate limited |
| SCR-03 | Register (A/C) | Name, identity fields, password confirmation as applicable, submit, return | Invalid, submitting, A simulation success, C verification, error |
| SCR-04 | Home (A/C) | User name or profile entry; cards, search, publisher chips, favourite actions | Initial load, content, empty, error, refresh; optional A / required C paging and offline |
| SCR-05 | Details (A/C) | Title, fallback/image, summary, publisher/date when present, favourite, original source | Load by ID, ready, unavailable, error/retry, permitted stale content |
| SCR-06 | Favourites (A/C) | Saved items, remove, open Details, empty CTA to Home | Hydrating, ready, empty, storage error, unavailable item; C sync states |
| SCR-07 | Profile/settings (A/C) | Authenticated name, logout; theme if delivered; C account/privacy/support | Ready, persistence error, logout in progress/recovery |
| SCR-08 | Verification/recovery (C) | Verification instructions, resend, reset request/completion | Pending, expired, invalid, throttled, success/error |
| SCR-09 | Account deletion (C) | Consequences, confirmation, reauthentication, request status | Cancelled, pending, rejected, accepted, completed |
| SCR-10 | Legal/support (C) | Privacy, terms, contact, consent controls where applicable | Loaded, unavailable, retry or safe alternative |

All essential controls use accessible labels, Feather icons, central theme tokens, touch targets of at least 48 dp Android / 44 pt iOS, adequate contrast and non-colour-only states. Keyboard and text scaling must not hide essential content. Visual layouts belong to the UX/UI specifications.

## 5. Authentication and session workflows

### WF-01 — Cold start and session restoration (FR-AUTH-03, FR-FAV-03, FR-SET-02)

Start at neutral session resolution. Check the protected logout guard before resolving the stored credential. A requires successful online verification of the stable identity before cold-start private admission. Load only that verified identity’s private records and restore the selected theme when implemented. Confirm a clean slot or safely clear a definitively invalid session before Login. Transient transport or storage failures enter neutral revalidation or Recovery with Retry and a safe account-switch path. Keep the previous name and library hidden while access is unresolved. The academic five-minute foreground allowance is deferred. C offline admission requires its own approved session policy.

### WF-02 — Login (FR-AUTH-01,03, FR-SET-01)

1. User enters provider-appropriate credentials; trim identifier as appropriate, do not silently alter passwords.
2. Validate required fields locally; focus relevant invalid input, show accessible feedback, send no request on invalid form.
3. Submit once; prevent duplicate concurrent submissions. Show loading without exposing passwords.
4. On valid response, securely persist credential material and establish identity. Resolve private store only for that user; display actual name and enter Home.
5. On invalid credentials, show safe feedback without leaking account existence; on rate limit respect provider guidance; on network/service failure preserve safe form context and allow retry. A secure-storage write failure must not be represented as durable login success; roll back or resolve partial session safely.
6. Late results after leaving screen, logout or newer identity must not reopen an old session.

Exact length and format limits depend on provider contract; proposed registration validation should reject blank names, malformed email, missing passwords and mismatched confirmation. Do not apply new-registration password policy to existing valid login credentials.

### WF-03 — Academic simulated registration (FR-AUTH-02)

Validate name, username, email, password and confirmation. Submit to DummyJSON with only required fields. On successful response show explicit message: “Demo registration submitted. This service does not create a permanent account. Use the provided demo account to sign in.” Return to Login; never generate a fake token or allow locally invented credentials to bypass provider login. Do not persist entered passwords. On rejection or transport failure, remain on form and show retryable error. Academic demo credentials documented only in A. Test actual provider response in integration phase.

### WF-04 — Commercial registration, verification and recovery (FR-AUTH-05–06)

Register through selected real provider; duplicate/invalid email or credentials receive provider-safe guidance. If verification required, route to pending verification; resend is throttled and expired/invalid link has recovery action. On completion re-resolve identity and only grant verified capabilities when trusted provider state permits. Recovery request uses non-enumerating feedback; valid reset link enables password change through approved flow; invalid/expired link allows restart. Refresh/expiry failures distinguish temporary service unavailability from invalid session. Provider link routing, session revocation and recovery rate limits require architecture/security review; no fixed expiry or resend duration assumed.

### WF-05 — Logout (FR-AUTH-04, BR-04)

Confirm only if there is meaningful unsynced work or a destructive choice. At logout intent immediately close the private tree and Back history, retire the current generation, cancel or ignore pending private work and clear private memory. Keep retained favourites isolated for the same future verified identity. A reports local completion only after prior secure mutations settle or are discarded and authoritative readback confirms credential absence. Attempt and verify the guard before deletion where possible. Guard-only success protects restart but leaves local completion pending. Uncertain clearance stays blocked with Retry. A crash before either durable cutoff can lose the unacknowledged intent and allow normal online restoration of a still-valid old record. C reports local cutoff independently of provider-confirmed remote revocation, discloses uncertainty and keeps pending operations scoped to their owner.

### Session states (proposed logical model)

| Current | Event | Next / invariant |
|---|---|---|
| Resolving | Valid verified session | Authenticated; hydrate correct identity only |
| Resolving | No/invalid session | Unauthenticated; clear unusable session |
| Resolving | Transient failure | Recoverable; no unresolved private access |
| Unauthenticated | Valid submit | Authenticating |
| Authenticating | Credentials stored and identity established | Authenticated or Verification pending (C) |
| Authenticating | Failure or abandoned request | Unauthenticated; late result ignored |
| Verification pending | Trusted verification succeeds | Resolve then Authenticated |
| Authenticated | Token nearing expiry/401 | Refreshing; private calls controlled |
| Refreshing | Success / definitive invalid / transient error | Authenticated / Unauthenticated / Recoverable according to policy |
| Any active session | Logout intent | Logging out; private views blocked |
| Logging out | Local clearance complete | Unauthenticated; remote outcome tracked separately |
| Logging out | Local clearance fails | Blocked recovery; retry clearance |

## 6. Discovery and detail workflows

### WF-06 — Browse the discovery feed (FR-DISC-01–02)

Academic Home starts browsing with empty keyword and All publishers. Request space news from the configured provider. Render validated items with ID, title and summary/status, showing publisher and date where available. Use image placeholders for A until provider-specific display rights are confirmed. Sort/order follows provider contract and approved query policy, proposed newest-first where supported. Exclude unusable records without stable identity. Malformed responses that cannot be interpreted safely enter error recovery. Record query identity and retrieval time if caching is approved.

Initial pending → loading placeholder; successful nonempty → cards; successful zero → browse empty; failed without usable data → error with retry. Retry uses the same current query. With usable data and refresh failure, keep cards and show nonblocking failure and age. Rate limiting is distinct and retry must respect guidance. No indefinite spinner. Cards navigate by content ID; favourite action does not accidentally open Details.

### WF-07 — Refresh and pagination (FR-DISC-03; A P1 / C P0)

Pull-to-refresh requests first page of current query, retaining previously usable data until success; replace list on successful refresh, reconcile duplicates by namespaced ID. Load next page only when a provider continuation exists, no same-page request is active and query identity matches. Merge valid new items without duplicates, preserve current scroll where practical. Ignore late responses from prior query generations. Next-page errors retain existing items, show inline retry for same continuation. Stop at end; never issue infinite requests for repeated cursor or invalid continuation. Exact page sizes, limits and caching policy belong in API/architecture specs.

### WF-08 — Article details and source link (FR-DET-01–02, FR-NAV-02)

Open Details from Home or Favourites by typed article ID only. Each valid entry independently attempts retrieval and may show eligible same-ID data from memory or an approved cache while it loads. Render the provider title, summary, source and available date. Label the text as a summary. A uses image placeholders until provider-specific display rights are confirmed. Favourite state comes from the shared scoped library. A confirmed missing item stays removable if saved. Transient failure preserves prior availability. Open only valid HTTP(S) source links through the OS browser, preferably HTTPS. Invalid or missing URLs disable opening with an explanation. A browser-open error keeps Details available. Ordinary Back restores the originating tab, applicable query, typed input, publisher, results, scroll position and appropriate accessibility focus.

## 7. Smart search workflow (mandatory twist)

### WF-09 — Search and publisher filtering (FR-SRCH-01–05)

1. User types a keyword into Home search input. Maintain immediate visible raw text separately from effective query.
2. Trim the search term. For A, trailing-edge debounce is 500 ms after the latest meaningful input. Cancel the prior timer on new input or unmount. Rapid typing within the interval produces one effective query for the final term, excluding existing requests, explicit retries or cache reuse.
3. Publisher chips contain All and provider-supported names. Show active selection visually and semantically. A selects one supported publisher or All. Apply publisher changes to the committed keyword and keep pending input visibly pending until it commits. When effective keyword or publisher changes, reset pagination and create a new query generation. Show results only for the active query.
4. Query identity includes normalized keyword, publisher and pagination context. Deduplicate identical requests where appropriate; accept/display results only for the active generation and identity.
5. During debounce/loading, show searching feedback; if displaying old items, explicitly label them as previous results rather than matching the pending term. New query failure exposes retry. Successful zero results shows “No discoveries found” with clear search and/or reset filters actions.
6. Clear text cancels debounce and immediately restores unsearched browse for the current publisher. Reset publisher selects All while retaining the committed keyword. Pending text stays pending until it commits. Clear all cancels debounce and resets both inputs. Details Back restores the originating query, typed input, publisher, results, position and appropriate focus. Exclude raw search terms from analytics by default.
7. For A, persistent article caching is deferred. Show explicit offline search limitations and Retry while admitted. If validity is unresolved, use neutral Recovery and require online identity verification before private work resumes. C exact-query cached results require permission and must show freshness.

| Event | Effective query | Expected UI |
|---|---|---|
| Type M → Ma → Mars rapidly | Mars after debounce | Searching then Mars results |
| Select SpaceNews while committed Mars | Mars + SpaceNews | Selected chip and page reset |
| Change to NASA while prior response active | Mars + NASA | Older SpaceNews response ignored for display |
| Clear keyword | Empty + NASA | Browse NASA |
| Reset filters | Existing term + All | Unfiltered publisher search |
| Clear all | Empty + All | Default discovery |
| Successful zero response | Same current query | Empty with recovery |
| Timeout/429/5xx | Same current query | Error/throttle, not empty |

### Search state model

Idle/browse → Debouncing → Loading(query, generation) → Results / Empty / Error. A new query invalidates the earlier generation, regardless of physical request cancellation. Retry remains bound to current query. A cache hit may skip a network call according to approved freshness rules; debounce tests must use uncached inputs when asserting request counts. Refresh and load-more are separate substates and do not change the effective query.

## 8. Favourites and personal library workflows

### WF-10 — Save/remove and persistence (FR-FAV-01–03)

Preconditions are an authenticated stable identity and a canonical article ID. Add a unique favourite by identity and namespaced content ID. In A, persist only the ID and save timestamp until metadata retention is approved. The same action from Home or Details updates the shared state and Favourites. A repeated add is idempotent, and removing an absent item succeeds as a no-op. While persistence is outstanding, show pending status. A confirms a save only after a durable local write. C retains its durable pending-operation contract. On write failure retain the last known durable state or clearly mark unsaved and offer Retry. Serialize rapid changes so the last accepted intent wins. Remove across all views. Destructive clear-all is outside MVP scope.

### WF-11 — Restore library and unavailable content (FR-FAV-02–03,06)

After verified admission, hydrate only the current user’s records. Show hydration until a read completes. Failed reads preserve storage and offer Retry without an empty-library action or writes. A orders items newest saved first, breaking ties by canonical article ID. Confirmed empty offers Home. Open Details by ID and fetch independently. Provider-confirmed removal marks an item unavailable and leaves it removable. A stores only canonical ID and save timestamp pending metadata retention approval. Connectivity failure preserves the prior availability state. Logout hides the library. The same verified identity can restore retained records after restart, and other identities see only their own data.

### WF-12 — Commercial cloud synchronisation (FR-FAV-04–05)

C requires server-enforced ownership for every read and mutation. Hydrate local permitted library and fetch authoritative server snapshot/delta under current identity. For local change, atomically persist intended change and durable pending operation before reporting locally saved; operation contains unique ID, owner, namespaced content ID and add/remove intent. If online submit with authenticated owner; server accepts idempotently; record acknowledgement/revision and reconcile. If offline, show pending sync and retry on recovery with bounded backoff. Rejected or permanently failed operations retain explicit status and safe recovery; no endless retries for invalid auth/permission. Proposed conflict policy is server-ordered accepted mutations with explicit removals; server revision/order, dedup retention, tombstones, queue durability and cross-device ordering require architecture approval. Do not resurrect a removed item by blindly merging sets or replaying an acknowledged stale mutation. A repeated retry of same operation ID must not become a fresh later write. Logout pauses/isolates pending work; deletion must revoke access and purge/disable pending operations to prevent resurrection.

| Favourite state | User-visible meaning | Transition |
|---|---|---|
| Absent | Not saved | Add → writing |
| Writing | Persistence in progress | Success → locally saved; failure → previous state/error |
| Locally saved (A) | Saved on device | Remove → writing |
| Pending sync (C) | Durable on device; not yet confirmed by server | Accepted → synced; transient → pending; rejection → failed |
| Synced (C) | Server confirmed | Local mutation → pending |
| Sync failed (C) | Needs recovery | Retry/reconcile according to policy |
| Unavailable | Saved reference, content unavailable | Remove remains possible |

Unavailable content status is orthogonal to persistence/sync status; it is not equivalent to deletion of a favourite.

## 9. Offline, error and recovery behaviour

### WF-13 — Connectivity and cache (FR-DISC-04, FR-SRCH-05, NFR-07)

Connectivity is advisory. A shows explicit offline/unavailable feedback and Retry. Unresolved validity goes to neutral revalidation or Recovery before private work resumes. The academic foreground allowance and persistent article caching are deferred. Core error recovery and scoped restart-persistent favourites remain mandatory. C local favourite operations require a durable queue and a safe session policy. When admitted after reconnect, refresh the current query once with normal deduplication and backoff. Reconcile pending operations only for their verified owner. Cache rights, TTL, capacity and eviction need separate approval. Any approved stale data carries a retrieval-time label.

| Failure | Presentation | Recovery |
|---|---|---|
| Invalid form | Inline accessible validation | Edit; no request |
| Invalid credentials | Safe authentication message | Retry or C recovery |
| 401/expired session | Session recovery or sign-in | Bounded refresh; clear invalid session |
| 403 | Access denied | No automatic repeated retry |
| 404 detail | Unavailable article | Back/remove favourite; verify provider semantics |
| 429 | Rate-limited feedback | Respect retry guidance |
| Timeout, offline, 5xx | Retryable service/connectivity error | Retry current operation with bounded policy |
| Malformed response | Data unavailable/error | Log redacted diagnostic, retry safely |
| Image error | Accessible fallback | Content remains usable |
| Local storage error | Persistence failure | Retry/repair; do not claim success or overwrite blindly |
| Source link error | Cannot open original | Stay in Details |
| Sync conflict | Pending/reconciled or explicit failure | Approved ordering and idempotent retry |

## 10. Settings and account lifecycle

### WF-14 — Theme and profile (FR-SET-01–02)

Show the actual authenticated user’s name and logout in Profile through the labelled academic header action. Both remain A-P0. Persistent Light/Dark is the selected A-P1 enhancement and C-P0. A follows system preference by default. Apply the explicit choice across screens, navigation and system bars, persist it on device and restore it on restart. If a write fails, show that the choice could not be retained and offer Retry. Verify contrast and readable content in both themes.

### WF-15 — Commercial privacy and deletion (FR-SET-03, FR-AUTH-07)

Provide accessible current privacy notice, terms, support and applicable consent controls. User requests deletion → sees consequences and retention exceptions → confirms → reauthenticates → submits one idempotent request or uses provider-supported equivalent. Cancelling before acceptance leaves account intact. On accepted deletion block affected account use and revoke sessions according to approved design; clear local user data and pending operations; backend deletes owned data subject to documented legitimate retention. Show submitted/pending versus completed as distinct states. If request fails before acceptance, offer retry without claiming deletion. If response ambiguous, reconcile status before retrying destructive action. After acceptance give a safe status/support route that does not require access to deleted private data. Reauthentication, deletion deadlines, backup retention, support/status mechanism and verification evidence are required before C launch, not specified here. Academic build must not imply simulated users can be deleted remotely.

### WF-16 — Optional contextual learning experiment (FR-LEARN-01; C P1/F)

If separately approved, selected discoveries link to a short human-reviewed explanation of the scientific concept with references and review date. Clearly distinguish editorial explanation from source news. No explanation → omit section; outdated or unverified content is not published. No AI-generated claims or full lesson system in initial scope. Evaluate engagement before expanding.

## 11. Business invariants and data boundaries

| Rule | Operational interpretation |
|---|---|
| BR-01 | Build variants isolated; C binary/config never enables mock provider, academic credentials or bypass. |
| BR-02 | Stable namespaced article ID + user identity uniquely identifies a favourite; add/remove idempotent. |
| BR-03 | C ownership enforced on trusted backend for read/write/sync/delete; negative tests mandatory. |
| BR-04 | Logout hides and isolates library; same verified user may restore; account deletion follows purge policy. |
| BR-05 | Loading, empty, error, stale and pending states distinguishable; never misrepresent data freshness. |
| BR-06 | Display known source facts only; include publisher attribution and source link when valid. |
| BR-07 | Cache/display only rights-approved fields; no implied full-text licensing. |
| BR-08 | English-first interface with Unicode user/source data preserved. |
| BR-09 | No billing, ads or premium entitlements in initial releases. |
| BR-10 | No credentials/secrets or unnecessary personal data in source, screenshots, logs or telemetry. |

Conceptual data only: User (provider identity, display name, account status); Session (OS-secured tokens/expiry); Article (namespaced ID, title, summary, source, dates, optional image); Favourite (owner, content ID, timestamp, permitted snapshot); Preferences (theme); Cache (query identity, retrieval/expiry, permitted payload); C SyncOperation (ID, owner, content, action, state). Schema, storage keys, migrations, encryption, retention and API contracts are deferred. Public provider candidate is Spaceflight News API; A auth is DummyJSON; C backend/auth provider not chosen. Do not put server-privileged secrets in mobile configuration.

## 12. Acceptance scenario catalogue

These are proposed minimum behavioural scenarios, not executed tests. P0 failures block the relevant release; optional A features must pass their applicable tests if included. Use deterministic fixtures/mocks for fault injection plus live-provider smoke checks. Track actual device, build, commit, result and evidence in QA records.

| ID | Release | Given / When / Then | Trace |
|---|---|---|---|
| AC-01 | A/C | Blank required login fields → submit → inline errors, zero network calls | AUTH-01 |
| AC-02 | A/C | Valid credentials → login → secure persistence, Home and actual user name | AUTH-01,03; SET-01 |
| AC-03 | A/C | Invalid credentials / 429 / timeout → login → distinct safe feedback, no private access | AUTH-01; NFR-07 |
| AC-04 | A | Valid simulated registration → success → clear simulation notice and Login; no invented session | AUTH-02 |
| AC-05 | A/C | Valid session + saved item → restart → correct identity and favourite restored | AUTH-03; FAV-03 |
| AC-06 | A/C | Expired session or transient restore failure → launch → appropriate invalid vs recovery path. A mounts private routes only after successful online verification. | AUTH-03 |
| AC-07 | A/C | Logout with late private response closes Back access at intent. For A, after confirmed guard or credential cutoff, restart cannot restore the old session. A pre-cutoff crash can lose unacknowledged intent and permit restoration only after successful online verification. | AUTH-04; BR-04 |
| AC-08 | A/C | Secure-store clearance uncertain → private access blocked with Retry. A local success requires settled prior secure work and authoritative credential absence. | AUTH-04 |
| AC-09 | A/C | Live feed response → Home → cards and attribution; missing image fallback | DISC-01 |
| AC-10 | A/C | Initial loading / empty / network error → Home → distinct states and retry | DISC-02 |
| AC-11 | A/C | Usable feed + failed refresh → refresh → content retained with error/freshness feedback | DISC-02 |
| AC-12 | A P1/C | Repeated end-of-list calls → one continuation request, deduplicated merge | DISC-03 |
| AC-13 | A P1/C | Next page fails / cursor repeats → no duplicate/unbounded request; retry available | DISC-03 |
| AC-14 | A/C | Tap card → typed ID route and independent Details fetch; no whole object route | NAV-01; DET-01 |
| AC-15 | A/C | Home search result or saved item → Details → Back → restore originating tab, applicable query/input/publisher, results, scroll and accessibility focus | NAV-02 |
| AC-16 | A/C | Missing detail / bad URL → unavailable or error; invalid link not opened | DET-01–02 |
| AC-17 | A/C | Uncached M/Ma/Mars within 500 ms → advance timer → one final effective query | SRCH-01 |
| AC-18 | A/C | Search term + publisher chip → combined query, pagination reset | SRCH-02 |
| AC-19 | A/C | Old query resolves after new query → old result cannot overwrite current | SRCH-04 |
| AC-20 | A/C | Zero matches vs timeout → empty CTA vs retry error | SRCH-03 |
| AC-21 | A/C | Clear text/reset chips → correct browse state, no stale timer restoring old search | SRCH-04 |
| AC-22 | A P1 cache deferred / C | Search offline → explicit unavailable message for A, or permitted stale exact-query result under the applicable approved policy | SRCH-05; DISC-04 |
| AC-23 | A/C | Add from Home and Details → consistent shared state and single library item | FAV-01–02 |
| AC-24 | A/C | Rapid toggles and slow persistence → final accepted intent retained | FAV-01,03 |
| AC-25 | A/C | Storage write/read failure → visible recovery, no false durable success or empty overwrite | FAV-03 |
| AC-26 | A/C | Account A saves → logout → B login → no A records; A relogin restores if retained | FAV-03; BR-04 |
| AC-27 | A/C | Provider removes saved article → permitted placeholder, remove still works | FAV-06 |
| AC-28 | A P1/C | Theme toggle → restart → selected theme restored across screens | SET-02 |
| AC-29 | A P1 cache deferred / C | If cache is approved, disconnect/reconnect → labelled permitted cache then controlled refresh after applicable identity revalidation | DISC-04 |
| AC-30 | C | Register/verify including expired link and resend → only verified privileges granted | AUTH-05 |
| AC-31 | C | Recovery request/expired reset link → safe non-enumerating recovery | AUTH-06 |
| AC-32 | C | Device A save → server accepted → B refresh → same library | FAV-04 |
| AC-33 | C | Offline save/remove → restart → reconnect → durable queue and no duplicates | FAV-05 |
| AC-34 | C | Conflicting device mutations and duplicate replay → converge per approved policy | FAV-04–05 |
| AC-35 | C | B attempts read/write A records → denied by backend, no leakage | BR-03; NFR-01 |
| AC-36 | C | Logout while sync/remote revocation fails → local blocked, uncertainty shown | AUTH-04; FAV-05 |
| AC-37 | C | Delete cancel / request failure / accepted / completed → accurate states and purge evidence | AUTH-07 |
| AC-38 | C | Legal/support and applicable consent → reachable, documented and functional | SET-03 |
| AC-39 | C P1/F | Reviewed contextual explanation → references visible; unreviewed absent | LEARN-01 |
| AC-40 | A/C | Small/large layout, keyboard, text scale, screen reader → accessible controls, no clipped essentials | NFR-03–04 |
| AC-41 | A/C | Inspect storage and logs → no plaintext persisted tokens, secrets or prohibited personal data | NFR-01–02; BR-10 |
| AC-42 | C | Build artifact inspection → no DummyJSON auth route, demo credentials or mock bypass | BR-01 |
| AC-43 | C | Deleted account with old pending sync operation → operation cannot recreate data | AUTH-07; FAV-05 |
| AC-44 | A/C | Clean build, lint, types, tests and reference-device performance runs → documented results | NFR-05–12 |

Trace abbreviations AUTH/DISC/etc. refer to corresponding FR-* IDs in the PRD. Scenario catalogue supplements, not replaces, non-functional testing and detailed assignment traceability.

## 13. Quality gates and release workflow

### 13.1 Engineering acceptance

- Zero TypeScript and ESLint errors; no failed required tests; feature-based code and reviewed incremental commits.
- A minimum three meaningful Jest and/or Maestro tests; proposed 80% overall line coverage and 90% critical logic line coverage with reviewed exclusions. Include debounce timing, favourite reducer/persistence and validation; add scenario tests beyond minimum. C adds component/integration/E2E/ownership tests.
- Keychain/Keystore token protection; no plaintext token persistence; zero known unresolved critical exploitable vulnerabilities; documented privacy and diagnostics.
- Responsive/accessibility checks using agreed physical devices and screen sizes. Proposed median cold start ≤3 seconds on named mid-range Android release device; record p95, network readiness and scrolling/memory observations. No unbounded cache/list growth. These are targets, not measured outcomes.
- Android release tested physically; actual iOS build and device verification before iOS commercial distribution. Current supported OS versions/dependency compatibility remain to be selected.

### 13.2 Academic release gate (A)

All A-P0 and PDF obligations verified; optional A-P1 documented as delivered or deferred. Bonus dark mode if delivered must persist across restart. Public GitHub source repository, feature-based commits, README setup, Login/Home/Details/Favourites/twist screenshots, architecture and state-management explanation, at least three genuine key decisions in student's own words, AI_USAGE.md with actual correction and reason. Narrated video ≤3 minutes: about 1 minute login → list → details → favourite → restart → favourites → twist, and about 2 minutes code walkthrough including navigation, state, API, storage, tests and twist. Release APK optional per PDF. Submit by 13 December 2026, 11:59 PM. No commercial distribution of academic auth build.

### 13.3 Commercial release gate (C)

All C-P0 passed; verified real account lifecycle, isolation, sync and deletion; no demo credentials. Approved content/image rights, brand availability, privacy/age/retention, current app-store compliance, support channel and operating cost budget. Physical-device tests for distributed platforms, signed reproducible CI artifacts, crash reporting, incident owner, tested recovery/rollback, closed beta findings reviewed. Proposed 99.9% crash-free sessions monitored after launch with adequate sample size; not a prelaunch measured guarantee. No unresolved release blockers; document accepted non-blocking defects. Commercial launch date depends on evidence, not university deadline.

## 14. Delivery order and dependency gates

This is a workflow implementation dependency outline, not a replacement for the proposed master engineering roadmap.

| Stage | Deliverable | Exit evidence |
|---|---|---|
| 1 | Baseline proposal/PRD/MVP and assignment mapping | Owner decisions recorded; no compulsory requirement lost |
| 2 | Architecture, API/data, security, UX and QA design | Provider compatibility, contracts, session/cache policy, screen designs reviewed |
| 3 | Engineering foundation and design system | Reproducible build, CI, typed navigation, accessibility primitives |
| 4 | A account lifecycle | Validation, DummyJSON, secure storage, logout and identity isolation |
| 5 | Discovery/details | Live provider integration and failure paths |
| 6 | Library and smart search | Persistence, debounce, filters and stale-response tests |
| 7 | A quality and submission | A gate evidence; optional work only after P0 secure |
| 8 | C backend/account/sync | Real accounts, ownership, reliable durable sync and deletion |
| 9 | C launch readiness | Rights, privacy, monitoring, beta, signed builds and rollback |

Protect the December 13 deadline by prioritising A-P0 and deferring A-P1 with documented approval. Do not start premium or C-only work that threatens A unless all required gates remain achievable.

## 15. Product measurement and operating workflow

Preserve PRD §10 targets: 20 interviews, target 100 invited/consenting beta participants, activation = first save within 24 hours of first successful sign-in (target 50%), day-7/day-30 return targets 25%/10% of activated cohort. North Star is weekly unique meaningfully engaged users with qualifying save (future lesson completion also qualifies). Define deduplication, time windows and event eligibility before measurement. No invented market/usage results. Proposed analytics events: sign_in_success, discovery_feed_loaded, search_completed, article_opened, favourite_added/removed, sync_failed, theme_changed. No raw searches, tokens or email by default. C analytics only with approved data collection and consent policy. Support/content correction process must route source inaccuracies and technical failures to an accountable operator; no in-app admin dashboard needed.

## 16. Open decisions and approval checklist

| ID | Decision required | Owner / timing |
|---|---|---|
| OD-01 | Validate discovery-to-learning customer demand | Product; before major expansion |
| OD-02 | Provider/publisher content rights, allowed snapshot/image fields, cache TTL | Product/legal + architecture; before C; respect source terms in A |
| OD-03 | C authentication/database provider (Supabase candidate only) | Architecture; before C implementation |
| OD-04 | Brand/trademark/domain/store name clearance | Product; before public launch |
| OD-05 | Framework/dependency versions, OS/device matrix, iOS/macOS access, CI/signing | Engineering; before platform commitments |
| OD-06 | Server ordering, idempotency, tombstones, queue durability, retry and deletion semantics | Architecture/security; before C sync |
| OD-07 | Privacy jurisdictions, age/consent, local/server retention and deletion/status policy | Product/legal/security; before C launch |
| OD-08 | Premium willingness to pay, pricing, payments | Product; after validation; outside MVP |
| OD-09 | Guest browsing and verification gating UX | Product; before C design freeze |
| OD-10 | Deadline capacity and optional A-P1 deferrals | Product/engineering; continuously |
| WD-01 | A design approved at Step 16 for 500 ms trailing debounce, single publisher plus All, pending-input handling and clear/reset semantics | Runtime evidence at G3 |
| WD-02 | A design approved for online cold-start admission and durable local logout boundary. Foreground allowance deferred. Commercial policy open | A runtime evidence at G2 and G4. C decision at G6 |
| WD-03 | A design approved for Profile header entry, system-first persistent theme and newest-saved-first library ordering with deterministic ID ties | Runtime evidence in the applicable navigation, settings and library steps |
| WD-04 | Form validation limits, safe error mapping and rate limit policies | API/security review |
| WD-05 | C deletion state/status route, reauthentication and backup retention | Product/security; before C account deletion |

The [Step 16 owner-review closure](decisions/decision-register.md#2026-12-02--phase-4-step-16-owner-review-closure) records the approved academic design decisions and deferrals. The broader A/C split, scope SC-01–16, workflows WF-01–16, non-goals and release gates retain their existing review status. Implementation, runtime verification and commercial readiness remain separate.

**Next document: OP-PROD-004 — Assignment Traceability Matrix.** Map every PDF obligation to requirements, workflow/screen identifiers, test cases, code artifacts and submission evidence; then proceed to technical architecture.
