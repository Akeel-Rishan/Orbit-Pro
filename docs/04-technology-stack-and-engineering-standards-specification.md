# ORBIT PRO
## Technology Stack & Engineering Standards Specification

| Control | Value |
|---|---|
| Document ID | OP-TECH-001 |
| Sequence | 04 of 15 |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Proposed; implementation and compatibility gates not executed |
| Scope | Academic release (A), commercial discovery release (C) |
| Predecessors | OP-PROD-001 Product Vision; OP-PROD-002 PRD; OP-PROD-003 MVP Scope & Business Workflow |
| Academic index / deadline | 234012C / 2026-12-13 23:59 Sri Lanka time |
| Owners | Product owner and engineering owner (initially founder/student) |

## 1. Purpose and authority

This specification selects technologies and establishes engineering standards for a maintainable production-oriented astronomy discovery application. It does not redefine product scope, promise commercial readiness, or certify untested packages. PRD and workflow requirements remain governing: A = academic, C = commercial, P0 = blocking for the applicable release, P1 = deferrable with approval. Academic P0 takes precedence over optional A-P1 work near the deadline. C-P0 must pass before customer release. The assignment requires React Native, TypeScript, typed navigation, Redux Toolkit with asynchronous logic, secure token storage, Feather icons, persistent favourites, three meaningful tests, ESLint with zero errors and the Smart Search twist. React Native CLI is recommended, Expo is permitted. The production design uses one codebase with isolated authentication providers and release configurations. No payment, AI, sky-map or full learning infrastructure in this MVP.

The stack is a proposed engineering decision, not an assertion that prior drafts were approved. The framework version was checked against published release information on 2026-12-01; other dependency patches remain unresolved until a reproducible compatibility spike. No repository, installation, native builds, subscription or provider provisioning has been performed.

## 2. Technology decision matrix

| ID | Area | Selected baseline | Release | Rationale / alternatives |
|---|---|---|---|---|
| TS-01 | Framework | React Native Community CLI, RN 0.88.1 candidate | A/C | Native access and lecture alignment; Expo is valid but would change tooling; Flutter conflicts with assignment |
| TS-02 | Language | TypeScript strict; React version from RN template | A/C | Typed contracts and routing; no independent React upgrade |
| TS-03 | Runtime/build | Template Hermes, New Architecture, Metro, Babel, native Gradle/Xcode toolchains | A/C | Retain supported template defaults; no legacy fallback without review |
| TS-04 | Packages | npm; committed package-lock.json | A/C | Reproducible installs; no monorepo needed yet |
| TS-05 | Navigation | React Navigation 7, native-stack, bottom-tabs, screens, safe-area-context | A/C | Explicit typed auth/main flows; alternative Expo Router adds framework coupling |
| TS-06 | State | Redux Toolkit 2.x + React Redux 9.x candidate | A/C | Mandatory RTK; predictable shared state; Zustand alone would not meet assignment |
| TS-07 | Networking | RTK Query; fetchBaseQuery or narrowly wrapped fetch | A/C | Single request/cache layer; no parallel Axios/TanStack cache unless justified |
| TS-08 | Forms | React Hook Form 7.x + compatible resolvers; Zod 4.x candidates | A/C | Shared validation; verify resolver and TS compatibility |
| TS-09 | Credentials | react-native-keychain | A/C | OS-protected Keychain/Keystore; AsyncStorage and MMKV forbidden for tokens |
| TS-10 | Simple persistence | @react-native-async-storage/async-storage | A/C | Theme, A library; not a transactional multi-record database; no secrets |
| TS-11 | Transactional persistence | SQLite via compatible maintained native binding (candidate @op-engineering/op-sqlite) | C; A only if justified | Atomic library+outbox, migrations; binding choice and encryption spike required; avoid native complexity for A |
| TS-12 | Connectivity | @react-native-community/netinfo candidate + AppState | A-P1/C | Advisory signal; actual request outcomes authoritative |
| TS-13 | Content | Spaceflight News API v4 candidate | A/C | List, detail, search/filter provider; source rights/contract gate |
| TS-14 | A auth | DummyJSON | A only | Assignment requirement; registration simulated and disclosed |
| TS-15 | C backend | Supabase managed Postgres + Auth; @supabase/supabase-js 2.x candidate | C | Lower operations overhead than custom backend; RLS + SQL transactions; approval/spike required |
| TS-16 | C privileged operations | Supabase Edge Functions or transactional SQL RPC where appropriate | C | Server-verified identity, account deletion and sync; no service secret on client |
| TS-17 | UI | React Native StyleSheet, FlatList, Pressable, theme tokens, bundled Feather icons | A/C | Custom accessible UI; no large component library; select compatible Feather package |
| TS-18 | Animation | Built-in Animated/LayoutAnimation where appropriate; Reanimated/worklets optional | A-P1/C-P1 | Dark theme is A bonus; avoid unnecessary native dependency |
| TS-19 | Tests | Jest from template; compatible React Native Testing Library; Maestro | A/C | Unit/component/integration/E2E; Maestro install and host/device compatibility gate |
| TS-20 | Static quality | Template ESLint + TypeScript + Prettier | A/C | Consistent formatting and lint; optional Husky/lint-staged, CI authoritative |
| TS-21 | CI | GitHub Actions | A/C | Reproducible checks and Android artifacts; macOS runner for iOS |
| TS-22 | Observability | Structured redacted logger; Sentry candidate | A/C | A local diagnostics; C crash monitoring subject to privacy review |
| TS-23 | Product analytics | Minimal consent-aware event interface; PostHog candidate deferred | C-P1 unless needed for approved metrics | No analytics SDK by default in A; select only after privacy review |
| TS-24 | Release tooling | Native Gradle/Xcode; Fastlane optional after manual release proven | A/C | Avoid unnecessary automation until signing and distribution are verified |
| TS-25 | Design/docs | Figma optional, Markdown, Mermaid, Git ADRs | A/C | Lightweight living source of truth |

## 3. Version baseline and native toolchains

### 3.1 Verified facts and proposed baseline

React Native 0.88 was announced 2026-10-19; npm lists 0.88.1 as latest stable on the review date. The official release schedule lists 0.89 for 2026-12-07 (future as of this document). Do not upgrade solely because 0.89 becomes available during the assignment. Re-evaluate after submission and security review. RN 0.87 release notes raised toolchain requirements to Node 22, AGP 9, Kotlin 2.0+. Use the chosen RN template as the authority for compatible native dependency versions, not an older tutorial. [S01–S04]

| Component | Proposed version policy | Verification |
|---|---|---|
| RN | 0.88.1 exact candidate | Registry, RN release support, template and native spike |
| React / react-test-renderer if required | Exact RN template / matched React version | Peer dependencies, rendering and test suite |
| Node | 22 LTS line, current supported security patch meeting RN engines | Pin exact patch in .nvmrc and CI; npm metadata |
| npm | Exact version used in successful install | packageManager metadata + CI log |
| JDK | 17 candidate, validate template AGP/Gradle requirements | java -version, Gradle JVM, build; change only via ADR |
| Android | SDK platform/build-tools per template; commercial target at least API 36 as of review | Gradle config and Play requirements recheck |
| Android min SDK | Template minimum or explicitly approved higher value | Real device matrix; no unsupported promise |
| iOS | Deployment target from template or approved higher | Simulator/physical device; current App Store SDK rule |
| Xcode | Supported RN version satisfying Apple submission minimum; Xcode 26+ with iOS 26+ SDK as current store floor | macOS availability, RN compatibility, archive and submission recheck |
| Gradle / AGP / Kotlin / NDK / CMake | Exact template values and documented compatible patches | Gradle wrapper, native build, ABI and release checks |
| CocoaPods / Ruby | Template Gemfile and compatible lockfile if applicable | macOS clean pod install/build |
| Navigation | 7.x candidate; package family compatible | npm peers and both native builds |
| RTK / React Redux / RHF / Zod | Major lines in §2, exact patches TBD | registry and tests |
| Keychain / AsyncStorage / NetInfo / Feather / SQLite | Exact versions TBD, no invented compatibility guarantee | native support, release notes, actual runtime tests |
| Jest / RNTL / Maestro | exact versions TBD | template preset, React compatibility, E2E smoke |
| Supabase / monitoring | C-only exact versions TBD | C integration spike and security/privacy review |

Google Play currently requires new mobile apps and updates to target Android 16/API 36 or higher. Apple's rule effective 2026-04-28 requires Xcode 26+ and iOS 26+ SDK for iOS uploads. These are submission/target SDK requirements, not minimum supported device OS versions. Recheck at release. [S05–S06]

Android-first on Windows is a proposed sequencing decision. Install Android Studio, platform tools, emulator and compatible JDK; configure JAVA_HOME, ANDROID_HOME and PATH. Ensure hardware virtualization. Use one physical Android device and at least two emulator profiles. iOS cannot be built or signed natively on Windows: obtain compatible macOS/Xcode runner and physical iPhone access before claiming iOS readiness. The device/OS matrix remains open; do not promise support for all Android/iOS versions.

### 3.2 Baseline freeze gate (G0)

1. Review framework support, official template and supported Community CLI invocation. Verify registry version before installing; no nightly, RC or `--force` / `--legacy-peer-deps` to hide conflicts.
2. Capture `node --version`, `npm --version`, `java -version`, `adb version`, `npx react-native doctor`, and Gradle wrapper versions. For iOS record `xcodebuild -version`, Ruby and pod versions as applicable.
3. Scaffold using verified Community CLI and explicit RN version; keep initial commit separate. Example command shape (CLI version is a placeholder, not runnable as written): `npx @react-native-community/cli@<verified-version> init OrbitPro --version 0.88.1`.
4. Add only essential packages in batches: navigation, RTK, forms/validation, secure/nonsecret storage, icons, tests. Review peer ranges, supported native architectures, release history, security and licenses for each.
5. Pin exact direct dependency versions; commit lockfile, native wrapper/config files, `.nvmrc`, package manager version, and iOS lockfiles where applicable. `npm ci` from clean checkout must pass. Avoid unreviewed postinstall scripts.
6. Compile debug and release Android; launch on emulator and physical device; prove navigation, secure storage roundtrip, storage restart, icon rendering and mocked network query. iOS simulator/debug/release archive and real device smoke are separate required C gates; if unavailable for A record unverified.
7. Run lint, typecheck, unit/component tests, dependency and secret scan. Record environment and command outputs, package inventory and known risks in `docs/verification/technology-baseline.md` and a machine-readable dependency manifest.
8. Approve ADR with selected exact versions and commit SHA. Any failure blocks freeze; choose a supported alternative through ADR without weakening PRD obligations. Revalidate provider SDKs at C gate.

Suggested package inspection commands (not executed): `npm view react-native@0.88.1 engines peerDependencies --json`, `npm view <package>@<candidate> peerDependencies engines license --json`, `npm ls --all`, `npm ci`, `npm audit --omit=dev`. Audit output is evidence, not proof of absence of vulnerabilities. Do not commit registry credentials or private machine paths.

## 4. Architecture and boundaries

Use a single mobile app repository, modular feature slices, unidirectional data flow, and narrow adapters around external dependencies. Do not require a separate class/interface for every simple function. Enforce dependency direction: UI -> feature/application -> contracts/domain -> infrastructure implementations wired at composition root. Domain models must not depend on React, provider DTOs or native modules. Infrastructure maps validated provider responses to stable domain types. Avoid circular dependencies and deep imports across features; define intentional public exports. Shared code must have demonstrable reuse. Technical architecture will define precise module boundaries and contracts; this document establishes standards.

```mermaid
flowchart TD
  UI[Screens and design system] --> FE[Feature hooks and use cases]
  FE --> RTK[Redux Toolkit and RTK Query]
  FE --> CT[Domain contracts]
  RTK --> AD[Provider adapters]
  CT --> AD
  AD --> NEWS[Public content API]
  AD --> AUTH[Build-specific authentication]
  AD --> STORE[Local secure and nonsecret storage]
  AUTH --> A[Academic DummyJSON]
  AUTH --> C[Commercial Supabase Auth]
  AD --> SYNC[Commercial sync service]
  SYNC --> DB[Postgres and RLS]
```

The diagram describes logical responsibilities; dependency inversion is implemented through injected contracts, not by importing concrete provider code in domain modules. The C composition root must not include the A provider.

Proposed structure:

```text
orbit-pro/
  android/                     # Native build configuration
  ios/
  src/
    app/                       # Store, bootstrap, composition
    config/                    # Validated public environment settings
    navigation/                # Typed route lists and navigators
    features/
      auth/                    # Screens, use cases, state, validation, contracts
      discovery/               # Feed and details, domain models
      search/                  # Debounce, filters, query controls
      favourites/              # Library state and persistence contracts
      settings/                # Profile, theme, preferences
      sync/                    # C-only sync orchestration when implemented
    infrastructure/
      api/                     # HTTP, DTO mapping, error normalization
      auth/                    # Build-specific providers
      storage/                 # Keychain, AsyncStorage, C SQLite adapters
      observability/           # Redacted diagnostic interface
    shared/                    # Reusable utilities and accessible components
    theme/                     # Tokens and theme provider
  tests/                       # Integration fixtures and E2E; unit tests may colocate
  docs/                        # Product, architecture, decisions, verification
  .github/workflows/
  README.md
  AI_USAGE.md
  SECURITY.md
  .env.example
  package.json
  package-lock.json
```

Avoid monorepo, microservices, Kubernetes, custom auth server, event streaming infrastructure and speculative abstraction for the initial release. Reassess if measured load, operational constraints or new product scope require it.

## 5. State ownership, networking and search

| State | Authoritative owner | Persistence |
|---|---|---|
| Session credentials | Auth provider + Keychain adapter | OS protected only |
| Current identity/auth status | Auth state machine, Redux nonsecret projection | Restore from secure session, no persisted auth boolean |
| Server articles/details | RTK Query keyed by normalized provider query | In memory; explicit rights-approved snapshots only |
| Search text, selected source | Screen/feature state | Normally transient; preserve on ordinary navigation |
| Favourites A | Durable user-scoped repository, Redux projection | AsyncStorage nonsecret records |
| Favourites C | Postgres server + local SQLite projection/outbox | Durable local transaction; server reconciliation |
| Theme | Settings state | AsyncStorage |
| Transient form/animation | Component/local state | None; never retain passwords |

RTK Query middleware handles caching, deduplication, loading/error state and controlled invalidation; avoid duplicate copies of articles in Redux slices. Use serializable state, typed selectors and typed dispatch; no promises, timers, class instances, secrets or native handles in Redux. Reset private API state and cancel or logically invalidate pending work at logout/account change. Never persist the entire store blindly. Configure explicit focus/reconnect behavior for React Native AppState and NetInfo; browser-oriented defaults must be tested on native devices.

HTTP requirements: HTTPS, encoded query parameters, bounded request timeout (proposed 15s), normalized typed errors (validation, unauthorized, forbidden, not found, rate limit, timeout, transport, upstream, unknown), request cancellation where available and generation checks against obsolete responses. Retry transient idempotent reads only (proposed at most 2 retries with jitter; honor Retry-After). Do not blindly retry authentication or unsafe mutations. Mutations require stable idempotency keys when retrying C sync. Preserve usable current data during refresh with explicit indication; empty only after a successful empty response. Invalid optional fields use fallbacks; invalid required IDs/titles must not enter the domain silently. Redact sensitive request metadata and response bodies in diagnostics.

Search contract (FR-SRCH-01–05/WF-09): trailing-edge 500 ms debounce, trim input, one selected publisher plus All; combine search and publisher in query key; reset pagination on either change; use current query data or generation guard to avoid stale results; cancel timers on unmount; clear query restores browse, reset filters restores All; separate loading/no results/error; keyboard and accessible controls. Test rapid M/Ma/Mars input, filter change during in-flight search, late response, reset, failure and retry. API parameter limits, exact filtering semantics and supported source values must be verified in API specification. No fabricated publisher chips. A pagination is P1, C P0. De-duplicate by namespaced article ID and avoid concurrent page duplication. Provider IDs are opaque at domain boundary; map native numeric ID to a canonical namespaced representation.

## 6. Authentication, privacy and local data

### 6.1 Two builds, one codebase

A uses DummyJSON `/auth/login`, `/auth/me` and supported refresh operation after contract verification; registration uses simulated `/users/add` and clearly discloses that no persistent account is created. Academic demo credentials only in A documentation/configuration, never in C bundle. C uses managed Auth (Supabase candidate), real account verification, recovery, deletion and provider-appropriate session revocation. Do not simulate commercial success. Configure separate application IDs/bundle IDs, storage service names, deep link schemes and build-time composition. Native Gradle flavors/Xcode schemes are preferred; prove isolation, including release bundle inspection and forbidden-provider tests. Runtime flag alone is not sufficient. Separate C dev/staging/prod projects and keys. Production errors fail closed; never silently fall back to A.

Auth adapter exposes login, registration, restore/refresh, current identity, logout and capability-specific recovery/deletion. Return typed outcomes; tokens are internal to provider/secure storage, never UI. Use a single-flight refresh process and identity generation to prevent late refresh from recreating logged-out credentials. Bootstrap remains gated until identity is resolved. Treat invalid credentials distinctly from transient connectivity. Offline session admission is an explicit security ADR; until approved, unresolved identity must not expose private library or accept private mutations. Never treat cached profile as proof of identity.

Use react-native-keychain with platform-supported secure accessibility policy and explicit error handling; verify device security behavior, backup/restore and storage limits. Supabase JS must use a tested custom OS-protected storage adapter or equivalent approved secure mechanism, not default plaintext AsyncStorage session persistence. Verify session size, refresh rotation, foreground/background refresh and crash recovery. Never persist passwords, tokens, refresh tokens, recovery codes or service keys in Redux, AsyncStorage, SQLite plaintext, logs, screenshots, analytics or repository. Mobile publishable keys are not secrets and cannot authorize privileged access; backend secrets only in server secret manager. Use TLS and platform network security defaults, no disabling certificate checks. Do not use certificate pinning unless threat model and rotation plan justify it. [S08–S11]

Logout immediately blocks private navigation, invalidates in-flight work and clears credentials/private memory. Persist logout invalidation safely; if secure deletion fails, block restoration and offer recovery, not falsely report successful deletion. Remote revocation follows actual provider semantics; existing access tokens may remain usable until expiry unless additional enforcement is implemented. C sync must pause on logout and never run as another identity. Account deletion needs reauth, verified status, ownership enforcement, server cleanup, retention disclosure and prevention of stale replay. Detailed policies remain in security/architecture specs.

### 6.2 Local persistence and sync

AsyncStorage is unencrypted [S09]. Store versioned nonsecret A favourite snapshot with user/environment namespace, deterministic ordering and serialized writes. Validate on hydration; distinguish missing, malformed and read failure; never replace unreadable records with empty automatically. Add/remove idempotently, one entry per identity/content; pending UI before write, confirmed only after durable write. Recover from interruption; if storage guarantees cannot meet required durability, adopt transactional store after approval. No cross-account display. Cache only permitted metadata, not full text; images may have separate rights. Use explicit size/TTL policy approved in data/API specs. Cached content must indicate retrieval time and stale status. Theme preference is nonsecret; default system with persistent explicit light/dark override.

For C, recommend SQLite transactional storage for favourite materialization and durable outbox because AsyncStorage multi-key operations are not a substitute for DB transactions. Choose binding only after maintenance, RN architecture, transaction, migration, backup and encryption assessment. Store minimum user data and use OS protection/approved encrypted DB where threat model requires; no auth tokens in this DB. Atomically commit local intent + unique operation ID, owner, content ID, desired action and pending state; show locally saved/pending separately from synced. Sync endpoint authenticates owner, deduplicates operation IDs and records server ordering/revision; retries of same operation must not become fresh mutations. Explicit removals/tombstones prevent resurrection; retention and conflict policy require architecture approval. On reconnect sync only current verified identity; bounded backoff, permanent failure states, deletion generation/purge. No naive set union or client clock last-write-wins. Test two devices, reordered/replayed requests, interruptions and deleted account replay. The conceptual schema and migration details are deferred to data specification.

## 7. Commercial backend and content providers

### 7.1 Backend evaluation

| Candidate | Benefits | Trade-offs | Decision |
|---|---|---|---|
| Supabase | Managed Auth, SQL transactions, Postgres RLS, low initial operational burden | Provider dependence, auth/email configuration, sync design still required | Recommended C candidate |
| Firebase | Mature mobile ecosystem and managed services | Document model/security rules and read-cost model differ from relational sync requirements | Alternative if spike fails |
| Custom Node/NestJS + Postgres | Maximum service control | More auth/security/hosting/operations and release overhead | Defer until proven need |
| No backend | Simple A implementation | No real persistent accounts, device sync or server ownership | A only |

Postgres RLS and least-privilege grants are mandatory on exposed C user tables; verify policies for select/insert/update/delete, ownership and RPC paths using separate real identities and anonymous client. Never trust owner ID passed by mobile client; derive from verified auth context. SQL migrations committed and applied in controlled order; generated types are build artifacts reviewed with schema changes. Use unique constraints and atomic transactions for library and idempotency records. Privileged Edge Functions verify auth, validate input, authorize operation, enforce limits and redact logs. If using SECURITY DEFINER SQL, review fixed search_path, grants and ownership; prefer invoker where possible. Service/secret keys bypass RLS and must never ship in the mobile client [S10–S11]. Separate staging data from production; backups, restore drills, region, quotas, email deliverability and deletion retention are launch gates. Do not provision paid services without approval.

### 7.2 External astronomy data

Spaceflight News API v4 candidate for A/C discovery. Verify list/detail/search/publisher source contracts, pagination, rate limits, data freshness, attribution, allowed commercial display/cache and image rights. Do not assume upstream API grants publishers' rights. Domain adapter maps source ID/title/summary/date/link/image/status without fabricating content. Reject malformed/unsafe URLs; open approved HTTP(S) source links externally, prefer HTTPS; do not render arbitrary remote HTML. Provider 404/410 only after validated response can mark unavailable, not timeout. Store rights-approved minimal snapshots. Public content and auth endpoints have separate base URLs and auth headers; never send user tokens to public publishers. Future NASA APOD, Launch Library 2 and Exoplanet Archive are not baseline dependencies; evaluate when corresponding modules approved. If API rights conflict with C offline requirements, block C or approve an explicit product/provider change.

## 8. UI and accessibility standards

Use centralized semantic theme tokens (background, surface, text, muted, primary, danger, success, focus), spacing, typography, radius and elevation; StyleSheet and reusable AppButton, AppInput, ArticleCard, FilterChip, LoadingState, ErrorState, EmptyState, OfflineBanner, FavouriteButton. No magic hex colors scattered through features. Theme follows system initially, user override persists; update navigation and status bars. Feather for every application icon (choose maintained compatible package, bundle only necessary assets, verify font rendering and licenses). Decorative images have no redundant labels; meaningful imagery/text fallback has accessible label; icon-only actions have role and state. Minimum targets 48 dp Android/44 pt iOS, contrast target WCAG AA (4.5:1 normal text, 3:1 large text/nontext where applicable), text scaling, logical focus, keyboard-safe forms, safe areas, landscape/narrow layout and screen-reader announcements. Do not disable font scaling or depend on color alone. Use FlatList stable keys, appropriate image sizing, bounded caches, no nested same-axis scroll misuse. Measure before memoizing. Respect reduced motion; Reanimated optional and only with matching worklets/RN compatibility [S07]. Dark mode is the chosen A bonus, not animation. UX specification determines exact components and tokens.

## 9. Coding and repository standards

- TypeScript `strict: true`, no unreviewed `any`, use `unknown` at boundaries and runtime schemas. Do not cast invalid API payloads into valid domain objects. Consider `noUncheckedIndexedAccess` / `exactOptionalPropertyTypes` only after compatible template review; no suppression to make broken code pass.
- Naming: PascalCase components/types, camelCase functions/variables, `useX` hooks; feature-specific `*.api.ts`, `*.slice.ts`, `*.test.ts` or consistent agreed equivalent. Follow RN native conventions for Kotlin/Swift. Prefer named exports except where framework expects default.
- Components render and delegate; side effects in hooks/use cases/adapters with cleanup; no HTTP or credential access in presentational components. Pure reducers and domain logic, typed actions/selectors; avoid unnecessary abstractions. Document nonobvious invariants, not every line.
- Lint and format from compatible template; add rules for hooks and import boundaries if supported. No lint-disable without narrow justification. No `console.log` of personal data. Remove dead code, placeholder bypasses, debug menus and test endpoints from C. No unrelated changes bundled with feature work.
- Conventional commits (`feat(auth): ...`, `fix(search): ...`, `test(favourites): ...`, `docs: ...`). Commit actual features incrementally across assignment period; no fabricated or backdated history. Short-lived branches, reviewed diffs, green CI before merge; solo author self-review checklist and recorded evidence. Protect main where plan allows.
- Secrets ignored; `.env.example` contains public configuration keys/placeholders, not secret values. Build-time environment variables embedded in mobile bundles are public. No prod tokens in tests or screenshots. Public academic repo may disclose A demo credentials only as mock public data; review history before publishing.
- ADRs: record context, alternatives, decision, status, trade-offs, security implications, impacted FR/WF/AC IDs, review date and evidence. Do not silently change scope/priority. AI_USAGE.md records actual AI use, real correction and verification; student understands submitted code. README includes required screenshots, setup, architecture, RTK choice and at least three Key decisions in student's own words.

## 10. Testing and acceptance standards

Use Jest with template preset and compatible React Native Testing Library; native modules mocked only for unit/component tests, actual native persistence and secure storage verified on devices. Maestro black-box tests for navigation and critical flows; platform support/setup must be confirmed; emulator/device smoke may supplement, not replace required automated evidence. Keep network fixtures deterministic and sanitized; separate live provider contract checks from normal CI to avoid flaky external dependencies.

| Level | Required evidence |
|---|---|
| Unit | validation, reducer/unique favourites, debounce fake timers, error mapping, ID normalization |
| Component | loading/error/retry/empty, filter chip selected/accessibility, favourite pending/failure, theme |
| Integration | RTK query changes, late responses, persistence hydration and failure, logout generation, provider contract fixtures |
| Native device | secure storage roundtrip, restart, account switching, offline/online, touch/text scaling, icons, release build |
| E2E | login -> feed -> detail -> favourite -> restart -> favourite retained -> search/filter/no results -> logout |
| C backend | RLS two-user/anonymous negative tests, auth recovery/deletion, outbox dedup/reorder, sync failures, restore drill |

Targets preserved from PRD: zero TypeScript/ESLint errors and failing required tests; at least 3 meaningful Jest/Maestro tests for A; proposed 80% overall line and 90% critical logic line coverage with reviewed exclusions; zero known unresolved critical exploitable vulnerabilities. C adds broader integration/component/E2E coverage. Coverage is not proof of correctness. Prioritize AC-01–44 from workflow spec according to A/C applicability. Performance target median cold startup ≤3 sec on defined representative device, release build, measured across repeated cold starts; document hardware, OS, sample size, p50/p95 and network conditions. Target smooth rendering on supported devices; collect frame metrics, memory and network use. C crash-free sessions target 99.9%, not launch claim before meaningful observation. No absolute guarantees. Detailed device matrix and acceptance thresholds belong in QA spec.

Suggested npm scripts (define after scaffold): `lint`, `format:check`, `typecheck` (`tsc --noEmit`), `test`, `test:coverage`, `verify` (lint + typecheck + tests), `android`, `ios`. CI must use actual scripts; no placeholder commands claimed passing. Publish sanitized evidence, not secrets. Record failing/blocked checks with reasons; no silently waived P0.

## 11. Environments, CI/CD and releases

| Environment | Provider/data | Distribution / guard |
|---|---|---|
| A development | DummyJSON + test fixtures/content API | Local debug; A identity namespace |
| A release | DummyJSON + public content API | Academic signed APK optional; no real personal data |
| C local | Local/sandbox backend, fixtures | Debug only, test identities |
| C staging | Separate managed project, synthetic data | Internal testers, preprod config |
| C production | Separate real project, restricted operational access | Signed store release only, no mock path |

Public config schema validates build variant, provider endpoints and environment on startup/build. Production rejects A/localhost/unapproved endpoints. Use separate app IDs/storage and credentials. Do not allow remote config to enable auth bypass. GitHub Actions PR gate: clean checkout -> pinned Node/npm -> npm ci -> typecheck/lint/format -> unit/component/integration -> coverage -> dependency/license/secret review -> Android debug build on appropriate runner. Release candidate gate: native release compile/sign via protected secrets, artifact SHA, version and build numbers, dependency/SBOM evidence, physical-device/E2E smoke and approval. macOS job for iOS; do not claim iOS if no runner/device. Pin actions by reviewed commit SHA, restrict workflow permissions, do not expose secrets to fork PRs; avoid untrusted code in privileged jobs. Signing keys/passwords remain outside repository, least privilege, documented backup/recovery. Build provenance and artifact retention policy in deployment spec. Use manual controlled release first; Fastlane optional after signing/build path proven. A public repository and ≤3 minute narrated demo are required; APK optional. C store privacy disclosures, age rating, account deletion, content rights, accessibility, current target SDK and support contact must be verified. Rollout staged, monitor, stop on severe regression, server migration compatible with previous app versions; app rollback generally requires a new store update, not instant revert.

## 12. Security, observability and dependencies

Perform lightweight threat modelling (assets, trust boundaries, abuse, likelihood/impact, mitigation, verification). Key risks: exposed session credentials, provider response injection, cross-user library, replayed sync mutations, debug auth in C, dependency compromise, content rights, deletion failure and leaked telemetry. Follow OWASP MASVS as reference, not certification. Validate inputs, use established crypto/platform APIs, deny by default, minimize permissions; no camera/location/contacts needed for A/C discovery MVP. Review Android backup rules and iOS keychain accessibility, prevent credential restoration across wrong environment/identity. No custom encryption algorithms. Security incident process: contain, assess, rotate/revoke, fix and test, communicate as required; document in SECURITY.md without exposing credentials.

A diagnostics: structured event categories, safe error codes, timings, provider status; no passwords, tokens, full query URLs, raw user search text, email or personal identifiers by default. C Sentry candidate: privacy review, scrub request headers and PII, disable unnecessary replay/screenshots, sample events, restricted access and retention. Add release/build/environment tags and source maps with protected upload; test redaction and synthetic crash before launch. Analytics event interface only after purpose, consent/legal and retention review; no advertising SDK in MVP. Measure activation, retention, qualified engagement and crash-free sessions without overcollecting. Do not treat analytics as source of auth truth. Sentry/PostHog are not yet selected contracts or provisioned services.

Dependency governance: review package provenance, maintainer/activity, release notes, peer/native compatibility, license and vulnerabilities before adoption; use minimal dependencies and remove unused packages. Record direct/transitive licenses and notices, check image/font/content rights separately. Automated audits and dependency updates are triage inputs; block exploitable critical vulnerabilities and document high-risk review. Prefer supported security patches, weekly review after release, controlled batch updates with CI/native device regression. No automatic major upgrades or arbitrary `npm audit fix --force`. Document exception owner, mitigation, expiry and release impact. Commercial provider ToS, DPA, region, backup, email, telemetry and data retention require review before activation.

## 13. Operational cost and licensing policy

A development should avoid paid backend or telemetry; existing device/emulator and public APIs/mock fixtures suffice if permitted. Actual hardware, connectivity and CI quotas vary. C cost model must include managed database/auth, backups, compute/egress, email verification/recovery provider, monitoring, macOS build minutes/device access, developer accounts, domains/support and contingency. Supabase offers Free/Pro/Team/Enterprise plans; do not equate free tier with production SLA, sufficient backup or unlimited quota [S12]. Use current quote/pricing and forecast actual workload before selecting paid plan. Provider pricing and license terms can change. Initial commercial budget ceiling, region, plan and expected traffic are open business decisions. No spending or provisioning authorized by this document. Check API/publisher commercial use and cache rights; open-source library licenses/attribution and assets must be reviewed. Public source repository license decision belongs to owner; public visibility is not automatic permission for reuse. Document SBOM and attribution for shipped assets.

## 14. Requirement traceability and acceptance gates

| Gate | Related PRD/workflow | Evidence and owner |
|---|---|---|
| G0 Technology freeze | OD-05, NFR quality/platform | exact inventory, clean install, native smoke, approved ADR; engineering |
| G1 Foundation | SC-03, SC-16 | typed navigation, store, theme, lint/typecheck/CI and dependency boundaries |
| G2 Auth | FR-AUTH-01–04, WF-01–05, BR-01 | DummyJSON demo, secure native storage, restore/logout, no back navigation/private leaks |
| G3 Discovery/search | FR-DISC-01–04, FR-DET-01–02, FR-SRCH-01–05 | valid API mapping, independent details fetch, retry/no-results, fake timer and stale response evidence |
| G4 Library/settings | FR-FAV-01–03,06, FR-SET-01–02 | durable restart, failure/account isolation, theme persistence; A-P1 deferrals explicitly recorded |
| G5 Academic release | PRD §12 A, workflow §13.2 | all A-P0, required tests, docs/commits/video, physical Android release check; optional APK |
| G6 C architecture | OD-02/03/06/07, WD-02 | provider, rights, session policy, schema/RLS, sync transaction and conflict ADRs |
| G7 C functionality | FR-AUTH-05–07, FR-FAV-04–05, FR-SET-03 | real account flow, ownership negatives, recovery/deletion, sync across devices/offline |
| G8 C release | PRD §12 C, workflow §13.3 | staging beta, rights/privacy, current store compliance, iOS/Android native evidence, monitoring/restore/incident readiness |

A gates must be scheduled before 2026-12-13. If optional A-P1 (pagination/offline enhancements/theme bonus) threatens P0, record approved deferral; do not omit mandatory empty/error/loading, favourites persistence, validation, secure storage, smart search or testing. C gates have no fixed launch date. Each gate records commit SHA, environment, commands, test result, artifact, reviewer and exceptions. A pass does not imply C pass. No gate executed yet.

## 15. Proposed decisions and next work

| ADR proposal | Decision / open condition |
|---|---|
| ADR-001 | RN CLI 0.88.1 candidate; supported template defaults; freeze only after G0 |
| ADR-002 | npm exact dependencies/lockfile; Node 22 candidate, JDK/template compatibility check |
| ADR-003 | React Navigation 7 + RTK Query + feature-based modular architecture |
| ADR-004 | Keychain-only session persistence; separate A/C composition and identity namespaces |
| ADR-005 | A AsyncStorage nonsecret library/theme; C transactional SQLite candidate and outbox |
| ADR-006 | Spaceflight News provider subject to verified API/content rights |
| ADR-007 | Supabase recommended C provider, pending product/architecture approval and proof |
| ADR-008 | Android-first execution; iOS commercial verification requires macOS/device access |
| ADR-009 | Persistent theme A bonus; defer Reanimated, analytics SDK and Fastlane unless value demonstrated |
| ADR-010 | Risk-based test gates, CI and redacted monitoring; no paid infrastructure without approval |

Unresolved: exact dependency/CLI/React/Node/npm/JDK/native versions and device OS floors; SQLite binding/security; Supabase provider and costs; cache rights and TTL/limits; offline session admission/logout durability; server ordering/idempotency/retention; privacy age/consent; brand availability; iOS environment and signing. Product priorities and scope remain unchanged. Review and approve proposed choices; complete assignment traceability (OP-PROD-004, document sequence 05) and technical architecture (sequence 06). Perform G0 compatibility spike before feature implementation; maintain evidence. Do not defer mandatory academic development merely to produce speculative commercial documentation.

## 16. Reference register

Sources reviewed 2026-12-01 for external technology facts. Links below are official project/vendor sources unless stated. Versions and platform rules must be rechecked at freeze/release.

- [S01] React Native release schedule: https://reactnative.dev/releases/overview
- [S02] React Native 0.88 release: https://reactnative.dev/blog/2026/10/19/react-native-0.88 ; npm version listing: https://www.npmjs.com/package/react-native?activeTab=versions
- [S03] React Native 0.87 toolchain changes: https://reactnative.dev/blog/2026/08/11/react-native-0.87
- [S04] RN environment setup: https://reactnative.dev/docs/set-up-your-environment ; use matching template/version instructions (versioned 0.88 page could not be retrieved in this review).
- [S05] Play target API: https://developer.android.com/google/play/requirements/target-sdk
- [S06] Apple SDK minimum requirements: https://developer.apple.com/support/upcoming-requirements/requirement-20260428a ; Xcode host requirements: https://developer.apple.com/xcode/system-requirements/
- [S07] React Navigation 7 setup: https://reactnavigation.org/docs/7.x/getting-started/ ; Reanimated compatibility: https://docs.swmansion.com/react-native-reanimated/docs/guides/compatibility/
- [S08] Keychain project: https://github.com/oblador/react-native-keychain
- [S09] AsyncStorage project: https://github.com/react-native-async-storage/async-storage
- [S10] Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- [S11] Supabase API keys: https://supabase.com/docs/guides/getting-started/api-keys ; secure data: https://supabase.com/docs/guides/database/secure-data
- [S12] Supabase pricing: https://supabase.com/pricing

Internal sources inspected: `02-product-requirements-document.md`, `03-mvp-scope-and-business-workflow-specification.md`, IN3210 Assignment 2 PDF requirements as supplied in conversation. Other libraries in selection matrix are engineering proposals, not externally verified exact dependency combinations. No actual app builds, dependency resolutions, store submissions, security certification or paid services were completed in authoring this document.
