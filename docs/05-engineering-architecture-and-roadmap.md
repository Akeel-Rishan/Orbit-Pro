# ORBIT PRO
## Engineering Architecture & Implementation Roadmap

**Discover. Understand. Explore.**

| Document control | Value |
|---|---|
| Document ID | OP-ARCH-001 |
| File | `05-engineering-architecture-and-roadmap.md` |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Proposed — architecture and implementation gates not executed |
| Owner | Product owner / engineering owner (initially founder/student) |
| Governing documents | OP-PROD-001 Product Vision; OP-PROD-002 PRD; OP-PROD-003 MVP Scope & Business Workflow; OP-TECH-001 Technology Stack & Engineering Standards |
| Platforms | Android and iOS; Android-first execution |
| Academic milestone | IN3210 Assignment 2; 234012C; 2026-12-13 23:59 Asia/Colombo |
| Repository destination | `docs/architecture/05-engineering-architecture-and-roadmap.md` |

## 1. Purpose, authority and scope

This document establishes the logical system architecture, module responsibilities, dependency boundaries, runtime behaviour, security model, proposed data contracts, verification gates and ordered implementation plan for Orbit Pro. It is intended to guide a developer or coding agent from an empty or existing repository through a defensible academic release and then a customer-ready commercial discovery release.

The PRD defines what must be delivered; the workflow specification defines observable behaviour; the technology specification defines candidate tools and standards. This document elaborates those decisions rather than superseding them. No source document is assumed formally approved. Conflicts must be recorded and resolved before the affected work proceeds. The assignment PDF is authoritative for academic obligations. The trailing C in 234012C is assumed excluded from numerical mapping: domain 2 = Space & Science, twist 1 = Smart Search.

- **A:** Academic release. DummyJSON, simulated registration, local favourites, live discovery, smart search and mandatory submission evidence.
- **C:** Commercial discovery release. Real accounts, secure cloud sync, durable offline functionality, privacy and operational readiness. C inherits relevant A behaviour, not A mock authentication.
- **F:** Future releases. Learning expansion, events, advanced exploration, AI and monetisation are outside the initial critical path. FR-LEARN-01 is only a C-P1/F reviewed experiment.
- **P0:** Blocking for the applicable release. **P1:** Deferrable with explicit approval. Compulsory assignment behaviour remains required. A-P1 pagination and pull-to-refresh remain optional. Persistent Light/Dark is the selected A-P1 enhancement. Persistent article caching is deferred pending rights, retention and security approval.

The architecture retains its proposed status overall. The Step 16 academic design decisions are owner approved. Provider contracts, legal rights, exact dependency versions, device support and commercial offline admission and sync retain their corresponding verification and approval gates. [Step 16 owner decisions][step16]

## 2. Architecture drivers and design constraints

| Driver | Architectural response | Governing reference |
|---|---|---|
| Academic fidelity | DummyJSON A adapter, typed routes, Redux Toolkit + RTK Query, Feather, three meaningful tests minimum | Assignment pp. 1–3; PRD §11 |
| Secure identities | Separate composition roots, OS secure storage, generation checks, fail-closed private access | FR-AUTH-01–07; BR-01,03,04 |
| Smart Search | Normalised query key, trailing 500 ms debounce, one publisher plus All, stale-result guard | FR-SRCH-01–05; WF-09 |
| Durable library | A user-scoped serialized snapshot; C transactional local projection/outbox and server authority | FR-FAV-01–06; WF-10–12 |
| Data provider variability | DTO validation, stable domain IDs, typed errors, fallback content | FR-DISC-01–04; FR-DET-01–02 |
| Scientific integrity | Source attribution, verified links, content-rights review, no fabricated metadata | BR-06–07; NFR-13 |
| Responsive UX | Typed navigation, theme tokens, accessibility primitives, explicit UI states | NFR-03–04; FR-NAV-01–02 |
| Maintainability | Feature modules, dependency boundaries, single state ownership, CI | NFR-08–09,12 |
| Solo developer and deadline | Modular application, managed backend candidate, defer optional work | OD-10; OP-TECH-001 |

Use pragmatic modular architecture, not a distributed microservices system. Do not introduce a monorepo, Kubernetes, event broker, custom authentication server or redundant data fetching framework without an approved need. Abstractions must protect an actual boundary (auth, content provider, persistence, sync or telemetry), not create a class hierarchy for every function.

## 3. Selected technology baseline

This table carries forward OP-TECH-001; it does not assert current package compatibility or reverify its release-date claims. Exact resolved versions belong in the G0 dependency inventory and lockfile.

| Concern | Proposed baseline |
|---|---|
| Mobile | React Native Community CLI; RN 0.88.1 candidate; React, Hermes and New Architecture from compatible template |
| Language / build | TypeScript strict; npm lockfile; Metro, Babel, Gradle and Xcode template values |
| Host tools | Node 22 LTS and JDK 17 candidates; validate template engines and native compatibility; Android Studio; macOS/Xcode for iOS |
| Navigation | React Navigation 7; native-stack, bottom-tabs, screens, safe-area-context |
| State / networking | Redux Toolkit, React Redux, RTK Query, fetch-based requests |
| Forms | React Hook Form, Zod and compatible resolver |
| Secure credentials | react-native-keychain or approved equivalent OS-protected adapter |
| Local A | AsyncStorage for nonsecret favourites/preferences; explicit versioned records |
| Local C | SQLite maintained binding candidate for atomic projection/outbox; encryption assessment required; AsyncStorage for nonsecret preferences |
| Connectivity | NetInfo candidate and native AppState; network outcome remains authoritative |
| Content | Spaceflight News API v4 candidate; verify actual contracts and source rights |
| Auth A | DummyJSON only |
| Backend C | Supabase Auth/Postgres candidate; RLS; narrowly scoped Edge Functions or transactional SQL RPC |
| UI | React Native StyleSheet, FlatList, Pressable, Feather, central theme tokens |
| Tests | Jest, React Native Testing Library, Maestro, compatible template presets |
| Delivery | Git, GitHub Actions, signed native release builds |
| Diagnostics | Redacted logger; Sentry candidate for C; analytics SDK deferred pending privacy/value review |

Freeze compatible patches only after clean installation, dependency/license/security inspection and native smoke verification. No forced peer-dependency bypass or unreviewed upgrade before submission. If an A-compatible dependency fails, resolve through ADR rather than abandoning an assignment requirement. iOS build/device evidence is required before claiming iOS commercial readiness; Windows alone cannot establish that evidence.

## 4. System context and trust boundaries

```mermaid
flowchart LR
    U[User] --> APP[Orbit Pro mobile app]
    APP --> NEWS[Public Spaceflight News API]
    APP --> LINK[OS browser / original publisher]
    APP --> SEC[OS protected credential store]
    APP --> LOCAL[User scoped local persistence]
    APP --> A[DummyJSON auth — A only]
    APP --> C[Managed auth — C only]
    APP --> API[Commercial data interface — C only]
    C --> API
    API --> DB[(Postgres and RLS)]
    API --> PRIV[Privileged deletion / sync boundary]
    PRIV --> DB
    APP --> MON[Redacted monitoring — C only]
```

A and C are alternatives, not simultaneous auth providers. The device is not a trusted authorisation boundary. A public content response is untrusted input; validate it. A local record is not proof of identity. For C, backend identity, RLS and privileged operation checks protect data even if the client is modified. Never ship a service-role credential. External browser destinations must be treated as external, not Orbit Pro content.

### 4.1 Release compositions

| Component | A | C |
|---|---|---|
| App identity / storage namespace | Distinct academic application ID, bundle ID and service names | Distinct commercial IDs and environment-specific namespaces |
| Composition root | Academic adapter, no commercial credential requirements | Commercial adapter only; no A demo/bypass code |
| Auth | DummyJSON provider-verified identity | Real provider identity and verification state |
| Private library | User-scoped local snapshot | Server-owned library + durable local projection/outbox |
| Observability | Local redacted diagnostics | Approved monitoring; telemetry minimisation |
| Environments | A local/test/release | C dev/staging/prod isolated projects, secrets and credentials |

Use build-time entrypoint/configuration selection with native Gradle flavors/Xcode schemes where verified. A runtime boolean alone is insufficient proof of isolation. Test C bundle/artifact and dependency graph for forbidden academic auth routes, demo credentials and fallback paths (AC-42). Fail closed on invalid/missing environment configuration. Do not silently fall back from C to A. C dev must not use live production user data.

## 5. Internal architecture and dependency direction

```mermaid
flowchart TD
    ROOT[Composition root / app bootstrap] --> UI[Navigation and screens]
    ROOT --> IMPL[Infrastructure implementations]
    UI --> FEAT[Feature hooks / application use cases]
    UI --> THEME[Theme and shared accessible UI]
    FEAT --> DOMAIN[Domain rules and contracts]
    FEAT --> STATE[Redux projections / RTK Query]
    STATE --> DOMAIN
    IMPL --> DOMAIN
    ROOT --> FEAT
    IMPL --> IO[Native storage / HTTP / backend]
```

The arrows in this diagram represent source dependency or wiring, not an instruction for domain modules to import infrastructure. Domain types and business rules are framework/provider-independent. Application hooks coordinate use cases and dispatch state changes; they depend on contracts. Infrastructure implements those contracts and maps provider DTOs. The composition root binds them. RTK Query endpoint modules may depend on injected adapters and validated mapping functions; they must not expose raw DTOs as domain models. Shared components are presentation-only except explicitly reusable hooks. Prefer narrow functional modules and typed interfaces to unnecessary inheritance.

### 5.1 Repository structure

```text
orbit-pro/
  android/                     # native Android build and flavor configuration
  ios/                         # native iOS build and scheme configuration
  src/
    app/
      bootstrap/               # startup, hydration, generation, lifecycle
      composition/             # build-specific dependencies / entry wiring
      store.ts                 # reducers, middleware and typed hooks
    config/                    # validated nonsecret build configuration
    navigation/                # root, auth, tabs, discovery and typed route lists
    features/
      auth/                    # screens, forms, session machine, contracts
      discovery/               # feed, details, article domain and API query hooks
      search/                  # debounce and query controls
      favourites/              # library, selectors, mutations, repository contract
      settings/                # profile, theme preference and settings
      sync/                    # C-only reconciliation and outbox orchestration
    infrastructure/
      api/                     # HTTP, DTO decoding, error mapping
      auth/                    # A and C provider implementations (isolated)
      storage/                 # Keychain, AsyncStorage, C SQLite adapters
      observability/           # diagnostics and approved monitoring adapters
    shared/                    # proven reusable UI, utilities and hooks
    theme/                     # tokens, theme provider and system bars
  tests/                       # integration fixtures and E2E; unit tests may colocate
  docs/
    product/
    architecture/
    assignment/
    decisions/
    verification/
    security/
    testing/
    operations/
  .github/workflows/
  README.md
  AI_USAGE.md
  SECURITY.md
  .env.example
  package.json
  package-lock.json
```

### 5.2 Module responsibilities

| Module | Owns | Must not own |
|---|---|---|
| `app` | Composition, app lifecycle, store, identity-generation coordination | Feature presentation and provider-specific business rules |
| `config` | Build-validated public config and environment identifiers | Server secrets or runtime mock fallback |
| `navigation` | Auth gating, typed routes, tab and origin history | Token persistence, network implementation |
| `auth` | Login/register/recovery forms, session decisions, identity projection | Direct native storage calls from UI, content cache |
| `discovery` | Feed/detail UI and article domain/query contracts | Credential handling, duplicate copy of RTK Query data |
| `search` | Raw input, debounce, selected publisher and query generation | Independent parallel article cache |
| `favourites` | Library operations, durable success state, item uniqueness | Direct provider auth, cross-user data access |
| `settings` | Name/profile presentation, preferences and legal/support entry | Storing tokens or changing authoritative identity |
| `sync` | C-only queue dispatch, reconciliation, retry and status | Arbitrary cross-account operations, UI-driven direct SQL |
| `infrastructure` | Provider calls, validated DTOs, storage, typed errors, logging | Screen navigation and product policy decisions |
| `shared` / `theme` | Reusable accessible UI, typography, spacing, colours and utilities | Feature-specific hidden global state |

Import through documented feature public exports; forbid circular dependencies and deep cross-feature imports. Auth and library coordination flows through app orchestration rather than direct cyclic imports. Add architecture boundary checks during foundation; require review of exceptions.

## 6. Domain and application contracts

The names below are proposed logical interfaces, not existing implementation files. Final signatures, error schemas and field limits belong in API/data/security specifications. Use explicit result unions and typed error categories; never put a raw provider response or stack trace in the UI.

```ts
// Conceptual contracts — not a compilable standalone source file.
type ContentId = string; // validated namespaced opaque ID, e.g. snapi:123
type UserScope = { environment: string; provider: string; subject: string };
type ArticleQuery = { search: string; publisher?: string };
type PageRequest = { query: ArticleQuery; continuation?: string };
type Article = {
  id: ContentId;
  title: string;
  summary?: string;
  publisher?: string;
  publishedAt?: string;
  imageUrl?: string;
  sourceUrl?: string;
};
type Page = { items: Article[]; continuation?: string };
type FailureKind = 'validation' | 'unauthorised' | 'forbidden' | 'notFound'
  | 'rateLimited' | 'timeout' | 'transport' | 'upstream' | 'storage'
  | 'invalidResponse' | 'unknown';
type AppFailure = { kind: FailureKind; retryable: boolean; retryAfterMs?: number };
type Result<T> = { ok: true; value: T } | { ok: false; error: AppFailure };
interface ArticleProvider {
  list(request: PageRequest, signal?: AbortSignal): Promise<Result<Page>>;
  detail(id: ContentId, signal?: AbortSignal): Promise<Result<Article>>;
  publishers(signal?: AbortSignal): Promise<Result<string[]>>;
}
interface FavouriteRepository {
  load(scope: UserScope): Promise<Result<FavouriteSnapshot>>;
  setSaved(scope: UserScope, id: ContentId, saved: boolean): Promise<Result<FavouriteSnapshot>>;
}
```

`FavouriteSnapshot` is a versioned domain projection defined in the data specification. An implementation may use `fetchBaseQuery` directly behind a narrow validated endpoint instead of creating a wrapper per method. The contract expresses responsibility, not an obligation to duplicate RTK Query. Use `AuthProvider` operations for login, registration, restore/refresh, current identity and logout; verification, recovery and deletion are capability-specific C extensions. Return nonsecret identity/outcome data to feature state. Keep credentials internal to the auth infrastructure; do not pass them in Redux actions or persist them through generic store middleware. If using RTK Query for auth-related requests, ensure credential-bearing payloads cannot enter its cached results/action metadata or DevTools; a direct provider adapter for login is preferred.

Namespaced content IDs must round-trip through the provider adapter; reject malformed/unsupported IDs without issuing arbitrary URLs. Stable user scope comes from provider-verified subject, not username, email or a caller-supplied unverified ID. Server C operations derive identity from verified auth context, never trust `UserScope` as authority.

## 7. Runtime lifecycle and navigation

### 7.1 App startup

```mermaid
stateDiagram-v2
    [*] --> Resolving
    Resolving --> SignedOut: no credentials / confirmed invalid
    Resolving --> Recovery: transient failure / unreadable store
    Resolving --> Verified: identity established
    Recovery --> Resolving: retry
    Recovery --> SignedOut: safe reset / sign in
    SignedOut --> Authenticating: valid form submit
    Authenticating --> SignedOut: rejected / failure
    Authenticating --> Verified: secure persistence and verified identity
    Verified --> SigningOut: logout / confirmed invalidation
    Verified --> Recovery: unresolved identity
    SigningOut --> SignedOut: safe local invalidation
    SigningOut --> Recovery: local invalidation uncertain
```

1. Validate configuration and initialise redacted diagnostics; allocate an identity generation.
2. Hydrate nonsecret theme independently; resolve logout invalidation marker and OS-protected credentials.
3. Determine identity through provider restore/refresh/current-user logic. Distinguish missing/invalid credentials from transient transport and storage failures.
4. Only after approved admission, mount authenticated navigation and hydrate the correct user's library. Library hydration failure does not erase data or report an empty library.
5. Use AppState and network changes for bounded refresh/reconnect. If identity becomes unresolved, protect private routes and mutations according to approved policy.

The approved A WD-02 design requires successful online identity verification before cold-start private admission. When validity is unresolved, show neutral revalidation or Recovery and close private views and operations. The proposed five-minute foreground allowance is deferred. C offline library operations require a separate approved admission policy. [Step 16 owner decisions][step16]

### 7.2 Navigation topology

```mermaid
flowchart TD
    R[Root: bootstrap and auth gate] --> AUTH[Auth stack]
    R --> MAIN[Authenticated tabs]
    AUTH --> LOGIN[Login]
    AUTH --> REG[Register]
    AUTH --> REC[Verification and recovery C only]
    MAIN --> HOME[Home stack: feed/search]
    MAIN --> FAV[Favourites stack]
    MAIN --> SET[Profile and settings]
    HOME --> D1[Details by ID]
    FAV --> D2[Details by ID — same component]
    SET --> DEL[Account deletion C only]
    SET --> LEG[Legal/support C only]
```

Both Details routes use the same implementation and accept only a typed canonical article ID. The two academic bottom tabs, Home and Favourites, retain independent stacks. Ordinary Back restores the originating tab, results, scroll position and accessibility focus, plus Home’s committed query, typed input and selected publisher. A labelled Profile header action is available on private screens, including Details. Logout closes the old tree and private Back history at intent. Restart protection begins at the confirmed durable cutoff. C verification and reset links require strict scheme/path validation and provider-verified token handling with secrets excluded from route logs. General sharing remains outside A scope. [Step 16 owner decisions][step16]

## 8. Authentication and isolation design

### 8.1 A login and registration

```mermaid
sequenceDiagram
    participant U as User
    participant F as Auth form/use case
    participant P as A provider
    participant K as Secure store
    participant R as Root navigation
    U->>F: Submit credentials
    F->>F: Validate locally
    F->>P: Login request
    P->>P: Validate response and resolve identity
    P->>K: Persist credentials securely
    K-->>P: Success or failure
    P-->>F: Nonsecret outcome
    F->>R: Admit verified session only on success
```

Invalid input produces zero API calls. A uses DummyJSON required auth endpoints and simulated `/users/add` after API verification. Registration success explicitly states no persistent account has been created and returns to Login; never create a local fake user that can pass login. Document verified demo credentials in A only. Disable duplicate submissions while pending. Map 401, 429, timeout and provider failures to distinct recoverable feedback. Do not send passwords to diagnostic systems.

### 8.2 Session and refresh concurrency

Auth infrastructure is the only credential owner. Use single-flight refresh for one active identity and generation; all dependent requests share the outcome. A generation counter invalidates pending operations after logout/account switch. Check the generation before storing refreshed credentials or committing a private result. Serialize credential writes/clears and invalidate before waiting on remote revocation. Preserve a nonsecret durable logout invalidation state where necessary; validate interruption and storage failure recovery. No persisted `isLoggedIn=true` flag. Keychain/Keystore storage policy, access behaviour, restore across backup, token size, rotation and device security require real-device evidence. Never persist passwords or credentials in AsyncStorage/MMKV, SQLite plaintext, logs, analytics or generic Redux persistence.

### 8.3 Logout and deletion

Immediately block private navigation and queued private work; discard late results; clear nonsecret private memory and credential storage; verify local invalidation. Retained library data may only be reopened by the same verified identity under BR-04. If secure clear fails, show recovery, prevent restoration and do not claim success. C remote revocation may fail or leave access tokens valid until expiry; communicate uncertainty accurately. Deletion is a separate C operation requiring confirmation, reauthentication, server-derived identity, durable status and approved retention rules. Do not allow delayed requests from a deleted account to recreate data; enforce a server-side account admission/deletion check independent of client cleanup. Account deletion and remote session policy are C-P0 and must pass AC-37/43.

## 9. Discovery, search and API architecture

### 9.1 Query model

RTK Query owns network article data, keyed by provider/environment, endpoint and normalized query. Search is trimmed and publisher represented by a supported value or undefined for All; avoid altering case/semantics unless provider contract confirms equivalence. Screen/feature state owns raw input and selected publisher. The 500 ms trailing debounce operates only on input changes; explicit retry/refresh and filter selection are distinct events. On filter change combine the selected filter with the current effective debounced term, with a defined pending-input indication; cancel/reset continuations and ensure a stale term cannot appear as results for the newer query. Reset both inputs cancels pending timer and returns browse mode. Publisher choices are supported provider values, not fabricated examples.

```mermaid
sequenceDiagram
    participant U as User
    participant S as Search controls
    participant Q as RTK Query
    participant P as Article provider
    U->>S: Type M, Ma, Mars
    S->>S: Restart trailing 500ms timer
    S->>Q: Effective query Mars + publisher
    Q->>P: Request current query
    U->>S: Change publisher
    S->>Q: New key, reset pagination
    Q->>P: Request new key
    P-->>Q: Older result
    Q->>Q: Cache only under old key; no current display overwrite
    P-->>Q: Current result
    Q-->>S: Render current data or typed failure
```

Use current-query data rather than prior argument data unless explicitly labelled stale for the same query; abort obsolete work where available and use request/generation guards for side effects. Do not search on every keystroke. Test debounce using fake timers and uncached terms, and stale-result handling with controlled promises. Cached queries may produce no new network call, which is acceptable; test the required behaviour under uncached conditions.

### 9.2 Feed, paging and detail

List cards contain validated IDs/titles, summary/status, publisher and date when available, and image fallback. Provider DTO decoding validates required fields; invalid items are excluded with redacted diagnostic counts or response classified invalid if unusable. Never mislabel an entirely invalid response as an empty success. Details independently requests its item by ID (cached detail may render during refresh); do not rely on the list payload. HTTP(S) links are parsed, validated and opened via OS browser; reject unsupported schemes and malformed destinations. Show original source attribution, not an invented full article.

A-P1/C-P0 pagination uses one continuation request per query generation, merges unique IDs, stops on exhausted/repeated/invalid continuation and preserves loaded data if next page fails. Do not follow arbitrary `next` URLs from an upstream payload: constrain to configured provider origin and approved endpoint or parse validated continuation fields. Reset paging on effective search/filter change. Pull-to-refresh reloads the current query and indicates status without clearing good content unnecessarily.

### 9.3 Network and cache policies

Proposed defaults from OP-TECH-001: 15-second bounded request timeout; at most two jittered retries on transient idempotent reads; honor valid `Retry-After` within documented limits or surface rate limit. Never blindly retry unsafe mutations or authentication attempts. Distinct errors: invalid response, validation, 401, 403, 404, 429, timeout, transport, upstream and unknown. Native connectivity is advisory; requests are authoritative. Configure AppState and NetInfo explicitly; test reconnect and foreground behavior. Limit RTK Query cache lifetime/list growth in API specification; no generic permanent cache of all responses. Durable content snapshot fields, image policy, TTL and purge depend on rights approval. When unavailable, show explicit limitation rather than fake results. Never label stale cache fresh.

| UI state | Meaning | Action |
|---|---|---|
| Initial loading | No usable current-query data, request pending | Skeleton/progress, no false empty |
| Ready | Successful valid nonempty current-query result | Cards and normal controls |
| Empty | Successful valid zero matches | Clear search/filters or retry browse |
| Error | Request/validation failure, no usable result | Safe message and retry |
| Refreshing | Current usable data while updating | Retain data, indicate progress |
| Stale/offline | Permitted prior data only | Last updated label, reconnect/retry |
| Page error | Existing items plus continuation failure | Retry next page without discarding items |
| Unavailable detail | Confirmed removed/not found | Explain, allow removal from library |

## 10. Data architecture and persistence

### 10.1 State ownership

| Data | Authority | Local representation |
|---|---|---|
| Credentials | Auth provider + secure store | Keychain/Keystore only |
| Session and current identity | Auth state machine | Nonsecret Redux projection, not persisted admission |
| Articles and queries | Public provider | RTK Query memory; rights-approved snapshots only |
| Raw input and selection | Search UI/feature | Transient, preserve on ordinary navigation |
| A favourites | User-scoped durable repository | AsyncStorage versioned nonsecret snapshot + Redux projection |
| C favourites | Server accepted state | SQLite local projection and durable outbox |
| Theme | Local settings | AsyncStorage, system default until selection |
| Sync progress | C sync orchestrator | Durable queue statuses plus nonsecret projection |
| Form/animation values | Component | Transient; no stored passwords |

### 10.2 A local library

Choose a deterministic scope encoding using build environment/provider/verified subject; validate identity boundaries and schema version. In A, store only canonical article ID and save timestamp until additional retention rights are approved. Order newest saved first with an ascending canonical ID tie-break under WD-03. Use a per-scope serialized read/modify/write pipeline with idempotent set-saved intent. All views read the same projection. Show pending changes and confirm success only after an awaited durable write. If the adapter falls short of the required interruption guarantees, document the limitation and use a verified stronger persistence mechanism. On failure preserve the last known state, expose Retry and protect unreadable storage from an empty overwrite. Check generation on queued completions. On restart load only the online-verified user’s library. Provider-confirmed unavailable articles remain removable. [Step 16 owner decisions][step16]

### 10.3 Proposed commercial conceptual schema (not executable DDL)

| Entity | Purpose / key | Invariants |
|---|---|---|
| Managed auth identity | Provider subject | Server verified, not client-created profile proof |
| Account/profile | Subject primary key, minimal profile/lifecycle fields | Active/verification/deletion admission checked by privileged operations |
| Favourite state | Unique `(user_id, content_id)` | User ownership, server sequence/version, explicit saved/removed state as needed |
| Mutation receipt | Unique `(user_id, operation_id)` | Stable request fingerprint and accepted result; replay safe |
| Change stream or revision | Per-user monotonic cursor / revision | Ordered reconciliation; deletion/tombstones not lost during paging |
| Local library projection | Local scope + content ID | Never cross scope; pending versus accepted state distinguished |
| Local outbox | Scope + operation ID | Stable intent, retry status, atomic write with projection |

Data specification must define SQL types, constraints, foreign keys, indexes, migrations, retention, transaction isolation and cleanup; no database is provisioned by this document. Provider/publisher content rights may require storing IDs without article metadata. Do not introduce a full article warehouse, learning tables or analytics database for the initial release without scope approval.

### 10.4 Commercial sync protocol proposal (G6 approval required)

```mermaid
sequenceDiagram
    participant U as User
    participant L as Local SQLite repository
    participant S as Sync worker
    participant B as Backend transaction
    U->>L: Set saved or removed
    L->>L: Atomic projection + outbox commit
    L-->>U: Locally saved, sync pending
    S->>L: Read pending operation for active identity
    S->>B: Operation ID + content ID + explicit intent
    B->>B: Verify identity, admission, deduplicate and assign revision
    B-->>S: Accepted revision / typed failure
    S->>L: Atomic receipt + merge + queue update
    L-->>U: Synced or retry needed
```

Proposed semantics: server-ordered accepted mutations determine canonical saved/removed state, not device timestamps. For a user, serialize accepted operations through a transactionally maintained ordering mechanism; do not assume wall-clock timestamps or auto-increment allocation alone establish commit order. Retried operation IDs with identical intent return the same receipt; different payload under same ID is rejected. A lost response after server commit can replay safely. A local change and outbox insert are one transaction; no acknowledged local success if either fails. Read sync changes using a stable revision cursor and approved tombstone retention; provide full resync when cursor expires without losing pending local intent. Apply server snapshot/delta and receipt atomically, preserving newer pending local operations as overlays. Queue processing is single-flight per scope, bounded backoff on transient failure, auth pause on expiry, permanent errors visible. Do not replay as a different subject. Test add/remove races, two devices, restart mid-operation, lost response, duplicate IDs, expired cursor and deletion during replay. Document and test receipt/tombstone retention against maximum supported offline window; never silently forget a replay protection guarantee.

This is a proposed protocol, not an approved conflict policy or a proven Supabase implementation. G6 must prove transaction/RLS guarantees, deletion race exclusion, secure local storage and offline admission before C functionality proceeds. Default fail-closed on unresolved identity. If no safe policy meets C requirements, redesign rather than release an insecure feature.

## 11. Security, privacy and scientific integrity

| Threat / failure | Control | Evidence |
|---|---|---|
| Token disclosure | OS-protected storage only, redacted diagnostics, no token-bearing Redux cache | Inspect native storage/logs and artefacts (AC-41) |
| Account A data visible to B | Verified stable subject, namespaced repositories, generation invalidation | AC-07,26,35; two-user tests |
| Modified client bypass | C RLS for every operation, server-derived identity, deny by default | Direct client cross-user tests including insert/update/delete/RPC |
| Privileged key leakage | Server secret store only, separate environments, secret scanning | Bundle/repo scans, deployment config review |
| Late refresh after logout | Serialized secure operations, single-flight refresh, durable invalidation | Delayed-response and interrupted-logout tests |
| Sync duplicate/replay | Transactional receipt, canonical sequence, explicit intent | Lost-response/replay and deletion-race tests |
| Untrusted upstream payload | Schema validation, bounded payload/cache, safe link parsing | Malformed-response and unsafe-URL fixtures |
| Unsafe network traffic | TLS/platform defaults, no certificate validation bypass | Release config and network tests |
| Unlicensed content | Source attribution, permitted cache fields/TTL, rights review | OD-02 documented permission matrix |
| Excessive personal data | Minimal collection, approved retention/consent/deletion; no raw search terms by default | Privacy review, telemetry schema and payload inspection |
| Mock authentication in C | Build-time isolation and forbidden-artifact checks | AC-42 |

RLS is not a substitute for trusted privileged operation design. Review SQL RPC/Edge Function execution privileges, policy coverage, definer rights and fixed search path where relevant; no unrestricted mutation that bypasses ownership. Check all exposed tables/views/functions and alternate access paths. C deletion blocks access and new mutations before cleanup, with recovery/status and backup retention handled under approved policy. Apply source credibility and correction procedures to any original educational content. Review current store and applicable privacy/age rules before release, not as assumed legal compliance.

## 12. UI, quality, observability and delivery architecture

Use reusable accessible components (AppButton, AppInput, ArticleCard, SearchBar, FilterChip, LoadingState, ErrorState, EmptyState, OfflineBanner), Feather icons and central theme tokens. UI must reflect semantic states and not use colour alone. Touch targets >=48 dp Android / 44 pt iOS; contrast targets 4.5:1 normal and 3:1 large text; screen-reader labels, focus and usable large text/keyboard layouts. Use FlatList with stable namespaced keys, bounded images and measured rendering performance. Theme uses system until explicit preference, persists across screens/navigation/system bars when delivered. Do not claim design or accessibility verification from mockups alone.

Diagnostics: structured event name, safe error category, build version, environment and optional request correlation; no credentials, raw body, email or raw search by default. C crash monitoring candidate must pass privacy review, redaction and test-event verification. Define alert owner, incident severity, support and rollback procedures before launch. Product event interfaces can remain no-op until approved telemetry; do not add an analytics SDK by default in A.

CI pipeline: clean locked install -> lint -> typecheck -> unit/component/integration tests -> dependency and secret scans -> native build on appropriate runners -> E2E/physical-device evidence -> signed release (protected environment only). Keep signing keys outside public source; no secrets exposed to untrusted pull requests. Pin action dependencies and review upgrades. Store sanitised reports with commit SHA, dependency inventory, host/device/OS, build variant, command, expected/actual outcome and limitations. Rollback plan must consider forward-compatible data migrations; an older binary is not always safe to reintroduce. C production data migration, backup/restore and incident drills require staging evidence. Use native Gradle/Xcode initially; Fastlane optional later.

Quality targets inherited from PRD/OP-TECH-001: zero lint/type errors, zero required failing tests, >=80% overall line and >=90% critical logic coverage (review exclusions), zero unresolved exploitable critical vulnerabilities, median cold startup <=3 s to usable local shell on defined physical release-mode device, record p95 and network readiness separately; measure frame drops/memory during lists/search. Crash-free 99.9% is a commercial post-launch target requiring measured sample size, not a prelaunch result. Three meaningful automated tests are the assignment minimum, not the production definition of done.

## 13. Engineering implementation roadmap — 50 ordered steps

This is the proposed canonical Orbit Pro roadmap v1.0. It consolidates the earlier 50-step concept with the actual PRD, workflows and G0–G8 gates. Steps 01–45 lead to A; 46–50 are commercial work packages requiring their own design and verification substeps. The ordinal order is intentional; record any reordering or deferral through the decision register. Research/design may overlap when safe, but no implementation may rely on an unapproved blocking contract. A-P1 work must never compromise A-P0 or the deadline.

Each step lists the outcome, governing reference and minimum exit evidence. Every step is initially NOT STARTED / NOT VERIFIED; the existing draft specifications are inputs, not evidence of completion.

### Phase 1 — Product baseline and traceability (01–05)

| Step | Engineering outcome | Required exit evidence |
|---|---|---|
| 01 | Inventory repository, files and current implementation; reconcile Product Vision, PRD, workflow and stack | Actual repository tree/commit or confirmed empty baseline; conflict list; no fabricated existing work |
| 02 | Record target customer hypotheses, non-goals, A/C scope and validation plan | Owner-reviewed product baseline; OD-01 validation plan, not a claim of market validation |
| 03 | Establish stable FR/NFR/BR/SC/WF/SCR/AC identifiers and priorities | Cross-reference ledger; A-P0 and C-P0 distinguished; gaps/change requests recorded |
| 04 | Produce assignment traceability matrix mapping all PDF obligations and marks to tests, planned files and submission artefacts | Complete matrix, index mapping 1/2, bonus optional, all nine assessment categories accounted for |
| 05 | Review architecture baseline and decision register; approve only scoped decisions | Signed-off or explicitly conditional decisions, A deadline risks and P1 deferral policy |

**Gate:** Approved A scope and traceability. No assumption that commercial provider or content rights are approved.

### Phase 2 — Technical design and technology freeze (06–10)

| Step | Engineering outcome | Required exit evidence |
|---|---|---|
| 06 | Execute G0 compatibility spike: candidate RN/template, host/native tools, essential packages, clean install and Android native smoke | Exact versions, lockfile, native logs, storage/icon/query smoke, clean tests, device evidence, ADR-001/002/008; iOS limitations explicit |
| 07 | Review module dependencies, composition roots, typed contracts and route topology | Architecture review, A/C build isolation design, ownership table, public interfaces |
| 08 | Specify domain data, user namespaces, A snapshot schema and migration/recovery policy | Data dictionary, validation examples, persistence failure tests planned; C design conceptual only |
| 09 | Verify Spaceflight News and DummyJSON endpoint contracts; specify DTOs, pagination/search, timeout and error mapping | Sanitised live probe evidence and fixtures; approved provider fields; source terms/cache policy or explicit limitations |
| 10 | Specify security and privacy model, auth lifecycle, offline admission, logout invalidation, environment config and QA strategy | Threat model, WD-02 decision for A, secure storage contract and negative tests; C open decisions preserved |

**G0:** Technology freeze after successful step 06, with no unresolved A compatibility blocker. Phase exit: A contracts reviewed and executable. The compatibility spike is isolated from product implementation until approved; retain or reproduce its verified scaffold in phase 3 rather than silently promoting experiments.

### Phase 3 — Repository and engineering foundation (11–15)

| Step | Engineering outcome | Required exit evidence |
|---|---|---|
| 11 | Establish RN project from verified template; initialise repository and native configuration | Separate scaffold commit, clean install and Android launch; no duplicate project if existing valid scaffold |
| 12 | Enforce TypeScript strict, ESLint, formatting, npm scripts, secret-safe Git ignores | Zero lint/type errors; committed lockfile; package and tool inventory; example config only |
| 13 | Establish feature folders, module boundaries, app/store bootstrap and typed Redux hooks | Dependency checks, store smoke, no secrets in store, minimal infrastructure contracts |
| 14 | Configure Jest/RNTL and GitHub Actions for locked install, lint/types/tests/scans/build | Passing reproducible CI evidence; sanitised reports; native E2E execution plan |
| 15 | Implement validated configuration and A composition; establish distinct C entry boundary, identifiers and storage namespaces | Invalid config fails closed; A smoke, no C fallback; C full bundle proof deferred to G8 |

**Gate:** Reproducible engineering baseline, no broken or speculative dependencies. A uses only verified essential dependencies.

### Phase 4 — UX, design system and navigation (16–20)

| Step | Engineering outcome | Required exit evidence |
|---|---|---|
| 16 | Define primary user journeys and information architecture aligned to SCR-01–07 | **OWNER APPROVED — DESIGN VERIFIED, RUNTIME VERIFICATION PENDING.** 41 academic state rows and one commercial-only reference. [Step 16 owner decisions][step16] |
| 17 | Produce wireframes and interaction specifications for normal, loading, empty, error, offline and recovery states | Screen/state mapping, keyboard and accessibility plan, clear A/C differences |
| 18 | Implement semantic design tokens, typography, spacing, colour and Feather icon integration | Theme token inventory, contrast checks and native icon rendering |
| 19 | Implement reusable accessible UI primitives and status components | Component tests, labelled controls, touch target evidence, small/large layout checks |
| 20 | Implement typed root/auth/tab and Home/Favourites Details stack shells | FR-NAV-01–02; mocked auth navigation, typed ID route, back behavior and no private route admission during bootstrap |

**G1:** Foundation, design system, typed navigation and CI verified. UI shells alone do not imply finished authentication or API features.

### Phase 5 — Academic authentication and accounts (21–25)

| Step | Engineering outcome | Required exit evidence |
|---|---|---|
| 21 | Implement auth provider contract, session state machine, safe error mapping and generation guard | Unit tests for state transitions, no raw tokens in projections, explicit recovery states |
| 22 | Implement validated Login/Register forms and safe submission controls | AC-01,03; field validation, zero requests on invalid input, keyboard and duplicate-submit tests |
| 23 | Integrate live DummyJSON login/current-user and simulated registration | AC-02,04; verified demo credentials A-only, simulation notice, actual profile identity |
| 24 | Implement secure credential storage, startup restore, refresh and failure recovery | AC-05,06,41; native secure storage, restart, expiry/network scenarios; library portion rechecked at G4 |
| 25 | Implement logout, navigation reset, cancellation/invalidation and account-switch isolation foundation | AC-07,08; late refresh blocked, secure clear failure safe, no private back navigation |

**G2:** A account lifecycle passes. No real account claim, no fake registered user, no plaintext token persistence. Full library isolation reverified once implemented.

### Phase 6 — Discovery and provider integration (26–30)

| Step | Engineering outcome | Required exit evidence |
|---|---|---|
| 26 | Implement RTK Query infrastructure, timeout/retry policy, typed error normalization and validated responses | Mocked request tests, no unsafe retries, correct query keys and redacted diagnostics |
| 27 | Integrate verified Spaceflight News list/detail/publisher contracts | Live contract probes, DTO fixtures, malformed/optional data handling, canonical ID roundtrip |
| 28 | Build live Home feed with cards, fallback images, attribution and identity header | AC-09,10; physical/emulator UI, live data, loading/error/empty/retry tests |
| 29 | Implement independently loaded Details screen and safe original-source links | AC-14,16; ID-only route, own fetch, invalid link rejected, unavailable state |
| 30 | Add consistent refresh/error states; implement paging if A-P1 capacity permits | AC-11; AC-12,13 if delivered; explicit paging deferral otherwise; current items retained on failure |

**Phase gate:** Discovery and details work with actual API, not static mock articles. G3 completes after smart search in phase 7.

### Phase 7 — Smart Search, library and settings (31–35)

| Step | Engineering outcome | Required exit evidence |
|---|---|---|
| 31 | Implement durable A library repository, favourites state/selectors and add/remove across Home and Details | AC-23–25; idempotent set-saved, serialized writes, no false durable success |
| 32 | Implement Favourites tab, hydration and user-scoped restart persistence; unavailable article handling | AC-05,15,26,27; restart and two-account isolation evidence; no silent empty overwrite |
| 33 | Implement 500 ms trailing debounce and effective keyword search | AC-17; fake-timer and live-query checks, no per-keystroke calls |
| 34 | Implement supported publisher filter chips, combined query, query reset, stale guards and no-results action | AC-18–21; G3 search/discovery exit, delayed old response cannot overwrite new |
| 35 | Complete profile and persistent theme (A-P1 selected bonus); review current library/setting states | FR-SET-01; AC-28 if delivered; G4 durable library and A optional deferral record |

**G3:** Required discovery/details and all compulsory smart-search behaviours pass. **G4:** Local library, account isolation, profile and delivered settings pass. If schedule threatens A-P0, defer the bonus rather than claiming incomplete persistence works.

### Phase 8 — Reliability, testing and production-oriented hardening (36–40)

| Step | Engineering outcome | Required exit evidence |
|---|---|---|
| 36 | Provide explicit offline/unavailable and reconnect recovery. Keep A-P1 persistent article caching deferred until rights, retention and security approval | AC-22/29 as applicable. Explicit Retry and no misleading empty state. Cache evidence required only if later approved |
| 37 | Audit responsive layouts, screen-reader labels, touch targets, keyboard, contrast and Feather use | AC-40; reference device/viewport matrix; fix blockers |
| 38 | Expand unit/component tests for auth validation, reducers/repository, debounce, filters and error states | At least 3 meaningful tests plus risk-based suite; coverage report and reviewed exclusions |
| 39 | Execute integration/E2E for login, feed, detail, save, restart, smart search, logout and failures | AC-01–29 applicable scenarios; Maestro/Jest evidence, live provider checks separated from deterministic tests |
| 40 | Measure release-mode startup/list performance, audit storage/logs/dependencies and resolve blockers | AC-41,44; p50/p95 startup, memory/frame measurements, secret/security review, actual results not targets |

**Phase gate:** Required scenario evidence and quality gates pass; exceptions documented and approved only where not A-P0. No coverage metric substitutes for scenario tests.

### Phase 9 — Academic release and submission (41–45)

| Step | Engineering outcome | Required exit evidence |
|---|---|---|
| 41 | Reconcile full assignment traceability, A-P0 acceptance and outstanding defects | Requirement-by-requirement PASS/FAIL/BLOCKED/DEFERRED with artefact references; no waived compulsory items |
| 42 | Execute clean checkout regression, verify release configuration, dependency inventory and CI | `npm ci`, lint, typecheck, tests and native build logs tied to commit |
| 43 | Complete public-safe README, setup, required screenshots, architecture, state rationale and genuine AI_USAGE | Login/Home/Details/Favourites/twist screenshots, ≥3 key decisions in student's own words, real AI correction; meaningful Git history |
| 44 | Build and test Android release on physical device, package optional APK, verify repository link | Device/OS and release SHA, safe config, restart/critical path proof; iOS unverified if not executed; APK optional for assignment |
| 45 | Record narrated demo ≤3 minutes, verify submission package and submit before deadline | Flow and code walkthrough, valid public GitHub link, submission confirmation if available, release tag and known limitations |

**G5 — Academic release:** All A-P0 and compulsory PDF requirements satisfied; optional work explicitly deferred if needed. Release is clearly academic/non-commercial. No guarantee of marks or public store readiness.

### Phase 10 — Commercial release engineering (46–50)

These are larger work packages, not five single-day coding tasks. Expand them into reviewed implementation tickets after G5. No customer-facing launch until G8. No spend, provisioning or publishing without owner approval.

| Step | Engineering outcome | Required exit evidence |
|---|---|---|
| 46 | Resolve C architecture, provider/cost/licensing/brand/privacy/OS decisions; design Postgres migrations, RLS, secure session and transactional sync | **G6:** Approved OD-02/03/05/06/07 and WD-02/05; staging proof of provider capabilities, RLS negatives, idempotency/deletion ordering; secure SQLite and content policy; approved budget |
| 47 | Implement C environment/backend and real account lifecycle, cloud library and durable offline reconciliation | FR-AUTH-05–07, FR-FAV-04–05; AC-30–37,43; C migration/rollback, ownership, two-device/offline replay, recovery/deletion evidence; mock A adapter excluded |
| 48 | Complete C-P0 inherited P1 work (paging, cache, theme, accessible search), legal/support and privacy controls; integrate approved monitoring | **G7:** All C-P0 workflows, AC-38,41–44 applicable checks, source rights, verified telemetry redaction; incident/support runbooks and staging monitoring |
| 49 | Conduct closed beta and release security/reliability review on Android and iOS; fix blocking issues | Actual feedback, retention baseline if approved, physical-device release tests, backup/restore rehearsal, security and store readiness evidence; no fabricated users or crash metrics |
| 50 | Verify signed commercial release, configuration, no academic artifacts, store declarations, operational budget, rollback and approval; publish only when authorized | **G8:** C release checklist and owner sign-off; store links/status only if actually published; alert owner and post-launch monitoring plan |

## 14. Delivery calendar and critical path

The roadmap is an ordered dependency model, not a guarantee of delivery within 13 days. The assignment deadline is fixed: **13 December 2026, 23:59 Sri Lanka time**. The following planning allocation assumes work begins December 1, available tools/devices and rapid decisions. It is a proposed schedule, not a commitment or evidence of completed work. Preserve required work and explicitly drop A-P1 work first if blocked.

| Date (2026, Asia/Colombo) | Critical outcome | Roadmap |
|---|---|---|
| Dec 1 | Scope/traceability review; begin G0 compatibility spike | 01–06 |
| Dec 2 | Complete A contracts and reproducible foundation | 06–15 |
| Dec 3 | Design tokens, reusable controls, typed navigation | 16–20 |
| Dec 4–5 | DummyJSON login/register, secure restore and logout | 21–25 |
| Dec 6 | Live discovery and independent Details | 26–30 |
| Dec 7 | Durable favourites and restart/account isolation | 31–32 |
| Dec 8 | Compulsory smart search, filters and stale handling | 33–34 |
| Dec 9 | Profile, bonus if feasible, core reliability | 35–36 |
| Dec 10–11 | Accessibility, automated tests, release smoke, security and performance | 37–42 |
| Dec 12 | Documentation, release-device verification and narrated video | 43–45 |
| Dec 13 | Submission contingency; verify and submit well before 23:59 | 45 |

This allocation is aggressive for one developer and depends heavily on G0 succeeding. If native setup or API access is blocked, diagnose and resolve quickly via an ADR using compatible tools allowed by the assignment. Do not remove mandatory secure storage, typed routes, Redux, smart search, persistence or testing to recover time. If necessary defer optional pagination/offline cache, theme bonus, C setup and ancillary tooling. No commercial sprint should compete with the A deadline. Commercial dates are deliberately not fixed before capacity, provider and validation review.

## 15. Traceability and verification matrix

The following summary complements the full matrix required by step 04. It does not replace per-requirement evidence, and marks are quoted from the assignment rather than estimates.

| Academic assessment | Marks | Primary requirements / scenarios | Implementation steps | Evidence |
|---|---:|---|---|---|
| Authentication and validation | 15 | FR-AUTH-01–04, FR-SET-01; AC-01–08,41 | 21–25,35 | Forms, real DummyJSON calls, native secure storage, restore/logout |
| Navigation | 10 | FR-NAV-01–02; AC-14–15 | 20,29,32 | Typed ID routes, separate flows, tabs, back behavior |
| API and data display | 15 | FR-DISC-01–02, FR-DET-01–02; AC-09–11,14,16 | 26–30 | Live feed/details, status/retry, fallback and attribution |
| State and persistence | 15 | FR-FAV-01–03,06; AC-23–27 | 13,31–32 | RTK/RTK Query, durable restart, account isolation |
| Smart Search twist | 10 | FR-SRCH-01–04; AC-17–21 | 33–34 | Fake timer, combined filters, no-result, stale-response tests |
| UI/UX and responsiveness | 10 | NFR-03–04; AC-40 | 18–20,37 | Theme tokens, Feather, touch targets, native layout/accessibility |
| Code quality and tests | 15 | NFR-08–09,12; AC-44 | 12–14,38–42 | TypeScript, lint, feature boundaries, >=3 tests, CI logs |
| Git history, README, key decisions | 5 | PRD §12 A; PDF pp. 2–3 | 01–45,43 | Incremental commits, required screenshots, docs and decisions |
| Demo video | 5 | PRD §12 A; PDF p. 3 | 45 | <=3 min narrated app flow and technical explanation |
| **Base total** | **100** | | | No guaranteed grade |
| Bonus: persistent dark mode | up to 5 | FR-SET-02; AC-28 | 35 | Toggle, restart and consistent theme; optional for A |

C traceability: FR-AUTH-05–07 / AC-30,31,37,43 map to steps 46–47; FR-FAV-04–05 / AC-32–36,43 map to 46–47; C-P0 DISC-03–04, SRCH-05, SET-02–03 / AC-12,13,22,28,29,38 map to 48; security, observability, compatibility, delivery and scientific integrity NFRs map to 46–50. FR-LEARN-01 / AC-39 remains C-P1/F and is not a commercial launch blocker. Validate every applicable FR and NFR individually in the full traceability matrix.

## 16. Gate registry and definition of done

| Gate | Required condition | Evidence location (proposed) |
|---|---|---|
| G0 | Compatible technology baseline and native smoke | `docs/verification/technology-baseline.md` |
| G1 | Reproducible foundation, CI, typed navigation and UI primitives | `docs/verification/g1-foundation.md` |
| G2 | Academic auth and session lifecycle | `docs/verification/g2-auth.md` |
| G3 | Live discovery, Details and compulsory smart search | `docs/verification/g3-discovery-search.md` |
| G4 | Durable library, user isolation, profile/settings | `docs/verification/g4-library-settings.md` |
| G5 | All academic obligations and submission evidence | `docs/verification/g5-academic-release.md` |
| G6 | Approved C architecture, security, provider and sync design | `docs/verification/g6-commercial-architecture.md` |
| G7 | C account/data/feature behaviour and staging verification | `docs/verification/g7-commercial-functionality.md` |
| G8 | Commercial release readiness and owner approval | `docs/verification/g8-commercial-release.md` |

Gate states: NOT STARTED, IN PROGRESS, BLOCKED, PARTIALLY VERIFIED, PASS, FAIL. A documented P1 deferral is not PASS for that feature. A PASS is limited to tested variants, commit, environments and devices. An AI-generated report is never sufficient without reproducible underlying evidence.

For every step: (1) identify source requirements and exclusions; (2) review plan, contracts and affected files; (3) implement minimal coherent scope; (4) run targeted and regression tests; (5) review security, accessibility and dependency risks; (6) record actual evidence and known limitations; (7) create a meaningful feature-based commit; (8) obtain owner review when gate/decision requires it. Never claim unexecuted tests passed. Do not add secrets or personal information to verification artefacts. Update README/AI_USAGE and decision register contemporaneously, not solely at submission.

### Step verification record template

```markdown
# Step NN — <title>
Status: NOT STARTED | IN PROGRESS | BLOCKED | PARTIALLY VERIFIED | PASS | FAIL
Commit / branch:
Build variant and environment:
Requirements and acceptance scenarios:
Scope implemented / explicitly excluded:
Design decisions and changes:
Files changed:
Commands executed (actual):
Results (actual, expected vs observed):
Device / OS / toolchain:
Security, accessibility and dependency review:
Remaining defects / blockers / deferrals:
Evidence references:
Owner decision and next allowed step:
```

No step may move to PASS if its applicable P0 criterion is untested, failed or blocked. Record any P1 deferrals with impacted requirements, owner decision and target revisit. A build passing does not establish feature correctness; mock provider tests do not establish live-provider compatibility; Android verification does not establish iOS readiness.

## 17. Open decisions, change control and repository documents

| Decision | Current proposal / blocker | Resolve by |
|---|---|---|
| ADR-001/002, OD-05 | RN candidate, exact toolchains, dependency versions, devices and CI unverified | G0; iOS before G8 |
| ADR-003 | Feature boundaries, Redux/RTK Query, typed navigation | Phase 2/G1 |
| ADR-004, WD-02 | Secure session, logout durability, offline admission and account isolation | A before G2; C before G6 |
| ADR-005, OD-06 | AsyncStorage A; SQLite C; transactional sync and conflict policy pending proof | A before G4; C before G6 |
| ADR-006, OD-02 | Provider contracts, content fields, caching and image licensing | A before provider/caching work; C before G6/G8 |
| ADR-007, OD-03 | Supabase candidate, operating costs and provider approval | G6 |
| ADR-008 | Android-first, macOS/iOS access and native release support | G0/G8 |
| ADR-009, WD-01/03 | Debounce, single publisher, library order, theme system default; bonus priority | Relevant A implementation steps |
| WD-04 | Form limits, rate limiting, safe error mapping | A API/security review; C before G6 |
| WD-05, OD-07 | Deletion status, retention, recovery, privacy, age/consent | G6–G8 |
| OD-01,04,08,09 | Demand, brand clearance, monetisation, guest browsing | Before corresponding commercial decisions; no MVP premium scope |
| OD-10 | Capacity and deadline | Continuous; protect A-P0 |

Use stable decision IDs from OP-TECH-001 and existing workflow/PRD registers. Do not renumber requirement IDs. Change record includes current/proposed decision, rationale, alternatives, affected requirements, test impact, schedule/security risk, owner approval and date. Do not overwrite historical drafts to hide discrepancies.

This file intentionally combines architecture and engineering roadmap at the requested filename/sequence 05, instead of the earlier plan that placed the standalone Assignment Traceability Matrix at sequence 05 and the architecture and roadmap at separate later numbers. **The matrix is not omitted:** step 04 requires it, and section 15 provides initial coverage. Detailed data/schema, API integration, UX/design, security/privacy, QA, deployment/release and decision records remain required elaborations. Update the documentation index and final filenames with owner approval before treating the new sequence as canonical.

Suggested accompanying artefacts (names proposed, sequence not frozen):

- `docs/assignment/assignment-traceability-matrix.md`
- `docs/architecture/data-model-and-database-specification.md`
- `docs/architecture/api-integration-specification.md`
- `docs/design/ux-user-flows-and-design-system.md`
- `docs/security/security-and-privacy-specification.md`
- `docs/testing/testing-and-quality-assurance-plan.md`
- `docs/operations/deployment-and-release-specification.md`
- `docs/decisions/decision-register.md`
- `docs/verification/step-NN-verification.md` for each applicable step

## 18. Approval and immediate next action

Review the A/C boundary, module ownership, query/persistence contracts, security controls, proposed sync semantics, 50-step sequence and G0–G8 exit criteria. Approve A-specific architecture decisions separately from unresolved commercial decisions. The next executable work is **Step 01: repository and specification baseline audit**, followed by the full assignment mapping and G0 technology spike; do not skip directly to feature screens or provision commercial services. Steps are an ordered plan, not proof of implementation. If an existing repository already satisfies a step, verify evidence rather than recreate it.

### Source register

- `IN3210_Assignment_2_React_Native(3).pdf`, pp. 1–3 — index mapping, required behaviours, technology constraints, assessment, deliverables and deadline.
- OP-PROD-001 Product Vision & Business Proposal v1.0 — preceding conversation; product purpose, scope and long-term strategy; no separate source file inspected for this document.
- `02-product-requirements-document.md`, v1.0 — FR/NFR/BR requirements, priorities, product metrics, traceability and release gates.
- `03-mvp-scope-and-business-workflow-specification.md`, v1.0 — SC/WF/SCR/AC identifiers, workflow defaults, dependencies and open decisions.
- `04-technology-stack-and-engineering-standards-specification.md`, v1.0 — candidate stack, G0–G8 gates, architecture standards and ADRs. Its official technical references are carried forward; no new package compatibility or current policy verification was executed for this architecture document.

**End of specification.**

[step16]: decisions/decision-register.md#2026-12-02--phase-4-step-16-owner-review-closure
