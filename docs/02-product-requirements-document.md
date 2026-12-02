# ORBIT PRO
## Product Requirements Document (PRD)

**Discover. Understand. Explore.**

| Document control | Value |
|---|---|
| Document ID | OP-PROD-002 |
| Version | 1.0 |
| Status | Proposed overall. Step 16 academic design decisions are owner approved |
| Date | 30 November 2026 |
| Predecessor | OP-PROD-001 — Product Vision & Business Proposal v1.0 |
| Product | Orbit Pro |
| Platforms | Android and iOS |
| Market / language | Global / English-first |
| Business model | Free core; premium subject to validation |
| Academic milestone | IN3210 Assignment 2; index 234012C; due 13 December 2026, 11:59 PM |
| Owner | Product owner / founder |

## 1. Executive summary

Orbit Pro is an astronomy discovery and learning platform for people who want to follow space exploration, discover scientific developments and build their knowledge of the universe. Its long-term differentiation is a discovery-to-learning journey: discover an item, understand its context, explore related concepts and retain knowledge in a personal library.

The first release focuses on dependable space news discovery, smart search, article details and favourites. It establishes a reusable mobile foundation rather than attempting to launch the complete product ecosystem. The academic build uses DummyJSON as required by IN3210; a separate commercial configuration must use real authentication. No mock-authentication build is eligible for public commercial distribution.

## 2. Problem, objectives and non-goals

### 2.1 Customer problem hypotheses

Space information is fragmented across publishers, scientific terminology can discourage beginners, and saved discoveries are easily lost across services. The product assumes that a unified, trustworthy and approachable mobile experience can improve discovery and encourage repeated learning. These assumptions remain unvalidated.

### 2.2 Product objectives

- Make current space news and scientific discoveries easy to find and understand.
- Enable fast, relevant search and source filtering.
- Let users build a persistent personal library of discoveries.
- Establish a secure, accessible, maintainable cross-platform foundation.
- Validate repeat usage and the discovery-to-learning proposition before investing in premium functionality.

### 2.3 Non-goals

The initial releases will not include an AI chatbot, social networking, augmented reality, advanced sky maps, 3D simulations, user-generated public content, payments, full educational courses or institutional dashboards. Orbit Pro is not an authoritative scientific research database or an emergency/observational alert service.

## 3. Users and access model

| Persona | Primary need | Success outcome |
|---|---|---|
| Curious beginner | Approachable and reliable discoveries | Finds an interesting article and understands its basic subject |
| Astronomy enthusiast | Follow space developments efficiently | Finds relevant news, filters by source and saves discoveries |
| Student / independent learner | Revisit useful scientific material | Builds a personal library and returns to saved items |
| Educator | Supplement teaching resources | Future audience; not a dedicated MVP role |

| Role | Permissions |
|---|---|
| Unauthenticated visitor | Login, register and view authentication/help screens. No access to private favourites. |
| Academic authenticated user | Discover, search, read, save, change theme and log out using the assignment configuration. |
| Commercial authenticated user | Same core capabilities, real account management, privacy controls and cloud-synced favourites. |
| Product operator | Restricted operational access through provider/admin tooling; no in-app admin dashboard in scope. |

Guest browsing in a commercial release is an open product decision, not an MVP requirement. Children are not a specifically targeted launch segment; age and consent requirements must be reviewed before public release.

## 4. Release scope and priorities

A = academic release (IN3210); C = commercial discovery release; F = future. P0 = release-blocking for the indicated release; P1 = important but can be deferred with documented approval; P2 = exploratory/future. C inherits applicable A capabilities but replaces simulated authentication with real authentication.

| Capability | A | C | F |
|---|---|---|---|
| Validated registration, login, logout, secure session | P0; mock registration | P0; real accounts | — |
| Space news feed, details, source attribution | P0 | P0 | — |
| Debounced search, filter chips, no-results state | P0 | P0 | — |
| Persistent user-scoped favourites | P0; local | P0; cloud + local | — |
| Authenticated name and logout via Profile | P0 | P0 | — |
| Persistent Light/Dark theme | P1; selected enhancement, follows system by default | P0 | — |
| Pagination and pull-to-refresh | P1 | P0 | — |
| Persistent article caching | P1; deferred pending rights, retention and security approval. Core offline feedback and Retry remain required | P0 | — |
| Account recovery, deletion, privacy controls | Not required beyond logout | P0 | — |
| Monitoring, controlled beta and store readiness | Baseline diagnostics | P0 | — |
| Contextual learning experiment | — | P1; separately approved | P0 for learning release |
| Lessons, quizzes, events, sky maps, premium, AI | — | — | P2 |

Academic deadline does not waive the academic acceptance criteria. A deferred A-P1 requirement must not remove any compulsory PDF behaviour. Commercial launch is conditional on all C-P0 gates, not a calendar date.

## 5. Functional requirements

Each requirement below describes observable behaviour. Implementation choices and detailed contracts belong in subsequent architecture/API specifications.

### 5.1 Authentication and accounts

| ID | Release | Requirement and acceptance criteria |
|---|---|---|
| FR-AUTH-01 | A/C P0 | Login: validate required username/email (provider-dependent) and password; invalid input shows field-level errors without a network request. Valid credentials open authenticated navigation and display the user's name. |
| FR-AUTH-02 | A P0 | Simulated registration: validate name, username, email, password and confirmation; submit to DummyJSON; on success disclose simulation and return to login. Do not imply the new account can authenticate. Provide documented demo credentials in the academic build only. |
| FR-AUTH-03 | A/C P0 | Persist session tokens only in OS-protected Keychain/Keystore. On academic cold start, require successful online identity verification before private admission. Unresolved validity goes to neutral revalidation or Recovery. Safely clear invalid sessions before Login and preserve potentially usable credentials on transient failures. |
| FR-AUTH-04 | A/C P0 | Close private navigation immediately at logout intent, fence pending private work and clear local credentials and private memory. Acknowledge academic local success only after prior secure mutations settle or are discarded and authoritative readback confirms credential absence. A pre-durable-cutoff crash can lose the unacknowledged intent. Local completion and provider-confirmed remote revocation are distinct outcomes. |
| FR-AUTH-05 | C P0 | Real registration and account verification: create persistent accounts through selected provider; handle duplicate email, verification, expired links and resend; unverified users cannot access capabilities requiring verified identity. |
| FR-AUTH-06 | C P0 | Account recovery: provide password reset, session expiry/refresh handling and appropriate rate-limit feedback. Recovery responses must avoid unnecessary account enumeration. |
| FR-AUTH-07 | C P0 | Account deletion: require confirmation and appropriate reauthentication; initiate deletion of user-owned data, revoke sessions, provide status and disclose any legitimate retention exceptions. |

### 5.2 Navigation and discovery

| ID | Release | Requirement and acceptance criteria |
|---|---|---|
| FR-NAV-01 | A/C P0 | Separate auth and authenticated flows and provide Home and Favourites bottom tabs. Each opens the same typed Details experience using only the article ID. For A, these are the two tabs and a labelled Profile header action is available on private screens, including Details. |
| FR-NAV-02 | A/C P0 | Ordinary Details Back restores its originating tab, results, list scroll position and appropriate accessibility focus. For Home, also retain typed input, committed query and selected publisher. |
| FR-DISC-01 | A/C P0 | Home loads public space news and displays cards with title and summary/status. Show publisher and date where available. Academic image placeholders apply until provider-specific display rights are confirmed. Invalid or missing optional fields use safe fallbacks. |
| FR-DISC-02 | A/C P0 | Initial loading, empty results and request failure are distinct. Error includes retry; background refresh preserves usable content and visibly indicates refresh state. |
| FR-DISC-03 | A P1 / C P0 | Support pull-to-refresh and paginated feed browsing; prevent duplicate IDs and concurrent duplicate page requests; failed page requests can retry without discarding existing items. |
| FR-DISC-04 | A P1 deferred / C P0 | Academic persistent article caching awaits rights, retention and security approval. If approved, permitted offline content shows its last-updated indicator and reconnect enables refresh after applicable session revalidation. Core offline/unavailable feedback and Retry remain required for A. |
| FR-DET-01 | A/C P0 | Details independently requests data by article ID and shows available title, summary, publisher, publication date, image or placeholder, and favourite state. A uses image placeholders until provider-specific display rights are confirmed. Handle missing article, network failure and Retry. Eligible in-memory or approved cached data can supplement the independent fetch. |
| FR-DET-02 | A/C P0 | Original source opens through a safe HTTP(S) link; invalid or unsupported URLs fail gracefully. Do not represent an API summary as the full original article. |

### 5.3 Smart search — compulsory twist

| ID | Release | Requirement and acceptance criteria |
|---|---|---|
| FR-SRCH-01 | A/C P0 | Trim the effective keyword and use a trailing debounce after the latest meaningful edit. The interval is 500 ms for A and proposed at 500 ms for C. Rapid uncached typing within the delay produces one final effective search, excluding explicit retries or in-flight requests. |
| FR-SRCH-02 | A/C P0 | Provide All plus supported sources, show selected state and combine the selection with the committed keyword. A selects one publisher or All and applies publisher changes to the committed keyword while visibly pending input awaits its own commit. Changing either effective value resets pagination. |
| FR-SRCH-03 | A/C P0 | Distinct search-loading, error and no-results states. On a successful empty response display a clear message and action to clear search/filters; do not treat network failure as zero results. |
| FR-SRCH-04 | A/C P0 | Older responses cannot overwrite the active query. Clear text cancels debounce and clears the keyword while retaining the publisher. Reset publisher selects All and retains the committed keyword. Clear all cancels debounce and returns to empty keyword and All. |
| FR-SRCH-05 | A P1 / C P0 | Accessible input and filter labels; search results remain usable with keyboard open, large text and narrow screens. If offline search is unavailable, explicitly communicate the limitation rather than implying complete results. |

### 5.4 Favourites and personal library

| ID | Release | Requirement and acceptance criteria |
|---|---|---|
| FR-FAV-01 | A/C P0 | Add/remove favourites from both Home and Details. Changes update all visible instances consistently; one item appears at most once per user. |
| FR-FAV-02 | A/C P0 | Favourites lists saved articles, supports removal and opens Details by ID. Academic Favourites orders newest saved first with a deterministic canonical ID tie-break. Confirmed empty library offers a route back to discovery. |
| FR-FAV-03 | A/C P0 | Persist favourites across restarts scoped to the stable verified user identity. Academic entries contain canonical article IDs and save timestamps only until additional metadata retention rights are approved. Keep accounts isolated. Show storage failure and recovery before reporting durable success. |
| FR-FAV-04 | C P0 | Cloud synchronisation: authenticated users can retrieve their library on another device; backend enforces ownership for every read/write; sync retries safely without duplicate items. |
| FR-FAV-05 | C P0 | Offline changes: maintain durable pending operations and reconcile on reconnection. Proposed conflict policy: server-ordered accepted mutations, idempotent operation IDs and explicit removals; final sync semantics require architecture approval. Show pending/failed state where relevant. |
| FR-FAV-06 | A/C P0 | If a saved article is removed by provider, retain only permitted saved metadata and show unavailable status; allow removal. If no metadata retention is permitted, retain only allowed identifiers and an unavailable placeholder. |

### 5.5 Profile, settings and future learning

| ID | Release | Requirement and acceptance criteria |
|---|---|---|
| FR-SET-01 | A/C P0 | Display the actual authenticated user’s name and expose logout. In A, both are accessible through the labelled Profile header action on private screens, including Details. |
| FR-SET-02 | A P1 / C P0 | Persistent Light/Dark is the selected academic enhancement. Follow system preference by default. Apply the explicit choice across screens, navigation and system bars and restore it on restart. |
| FR-SET-03 | C P0 | Provide privacy policy, terms, contact/support and account deletion access. Optional analytics controls and consent are implemented according to applicable policy/legal requirements. |
| FR-LEARN-01 | C P1 / F | Test a small editorially reviewed contextual explanation linked to selected discoveries, with references. No AI-generated scientific claims or full lesson system required for initial releases. |

## 6. Business rules

| ID | Rule |
|---|---|
| BR-01 | Academic and commercial authentication configurations are isolated. Commercial build contains no DummyJSON auth path, test credentials or academic bypass. |
| BR-02 | A favourite is uniquely identified by user ID and namespaced content ID; adding an existing favourite is idempotent. |
| BR-03 | User identity and ownership are enforced by trusted backend policy for commercial data, not client-side filtering alone. |
| BR-04 | Local favourites survive restart. On logout, private data is hidden and isolated; retained local records may only be reopened by the same verified identity. Commercial deletion purges local and server data according to policy. |
| BR-05 | Empty, error, loading and stale/offline states are semantically distinct. |
| BR-06 | Store and show source attribution; never fabricate author, publication date or scientific facts. |
| BR-07 | Source access does not grant permission to redistribute full text or images. Commercial caching and display require rights review. |
| BR-08 | English is the first UI language; Unicode user data and source text remain supported. |
| BR-09 | No premium entitlements, payment collection or advertising SDKs in the initial releases. |
| BR-10 | No secrets in public source control. Personal data and tokens must be redacted from logs, screenshots, analytics and crash reports. |

## 7. Core user journeys

| Journey | Main flow | Exceptions / recovery |
|---|---|---|
| First access | Launch → session check → login/register → Home | Invalid credentials, validation, unavailable network; retry safely |
| Discover | Home → article card → Details → original source | Missing images or removed item; fallback/error |
| Search | Enter term → debounce → select publisher → results → Details | No match → clear; failed request → retry; older response ignored |
| Save | Home/Details → favourite → Library → restart → verify saved item | Duplicate prevented; storage failure reported |
| Return offline | Cold launch or unresolved session → neutral Recovery → reconnect and verify identity online → Home | Expose Retry and preserve recoverable credentials. Persistent article caching and the proposed foreground allowance are deferred for A |
| Commercial sync | Device A saves → pending/accepted → Device B retrieves → both converge | Conflict/retry handled without duplicate rows |
| Exit | Profile → logout → auth screen | Revocation uncertainty recorded; private access removed locally |
| Delete (commercial) | Settings → confirmation → reauthenticate → deletion status | Failed request remains retryable; no false deletion confirmation |

## 8. Data and integration requirements

Conceptual entities only; detailed schema and storage design are deferred to OP-DATA specification.

| Entity | Essential attributes / purpose |
|---|---|
| User | Stable provider ID, display name, email where necessary, account state |
| Session | Secure token material and expiry metadata; provider-managed where possible |
| Article | Namespaced ID, title, summary, image URL, publisher, source URL, dates |
| Favourite | User ID, content ID, saved timestamp, permitted display snapshot |
| Preferences | User or device scope, theme and future interests |
| Cache record | Query identity, retrieved timestamp, permitted payload, expiry metadata |
| Sync operation (C) | Operation ID, user/content reference, mutation type, pending status |

Primary external content provider is proposed as Spaceflight News API, subject to current contract, availability and rights checks. Required operations: paginated list, search, publisher filters, source metadata and detail lookup by ID. The academic authentication provider is DummyJSON. Commercial authentication/database provider remains subject to architecture approval (Supabase is a candidate).

All external calls must have bounded timeouts, validated response shapes, documented error mapping and safe retry behaviour. Retry only appropriate transient failures, honour rate-limit guidance and avoid unbounded retry loops. Credentials privileged to a server must never ship with the mobile app. Cache retention/TTL and data deletion rules must be specified before the commercial release.

## 9. Non-functional requirements

Targets are proposed, not measured claims. Test devices, datasets, network profiles and test methods must be documented in the QA plan before sign-off.

| ID | Quality requirement / measurable acceptance |
|---|---|
| NFR-01 | Security: zero plaintext token persistence; zero known unresolved critical exploitable vulnerabilities; no embedded production secrets; commercial authorisation negative tests pass. |
| NFR-02 | Privacy: collect only data needed for features; document purpose, retention and deletion; commercial telemetry excludes credentials and unnecessary personal information. |
| NFR-03 | Accessibility: touch targets >=48 dp Android / 44 pt iOS; WCAG AA contrast targets (4.5:1 normal text, 3:1 large text); labelled controls, usable screen-reader focus, no colour-only status and no clipped essential content at supported large text settings. |
| NFR-04 | Responsiveness: test agreed small/large Android and iOS viewports; no horizontal overflow, inaccessible controls or keyboard-covered required inputs. Feather icons and central theme tokens required. |
| NFR-05 | Startup: proposed median cold start <=3 seconds to usable local shell on a named mid-range physical Android device in release mode; record p95 and separately measure network-dependent readiness. |
| NFR-06 | Performance: target smooth scrolling at 60 Hz on reference devices; measure frame drops and memory during long lists, repeated detail navigation and search. No unbounded list/cache growth. |
| NFR-07 | Reliability: timeout, malformed response, offline, 429, 5xx, expired session and storage failure scenarios have safe recovery; no data loss on normal restart. Commercial post-launch crash-free session target 99.9%, subject to measured sample size. |
| NFR-08 | Maintainability: TypeScript strict mode, feature-based modules, separation of UI/state/API/storage, consistent code conventions; no TypeScript or ESLint errors. |
| NFR-09 | Testing: at least three meaningful Jest and/or Maestro tests for A; proposed >=80% lines overall and >=90% lines for critical domain/validation/security logic, with exclusions reviewed; C includes integration, component, E2E and isolation tests. Coverage never substitutes for critical scenario tests. |
| NFR-10 | Compatibility: supported OS versions selected from verified framework/dependency compatibility. Android physical-device release verification required; iOS commercial release requires actual iOS build and device verification. |
| NFR-11 | Observability: structured redacted errors and request correlation where feasible; commercial crash reporting, alert ownership and recovery runbook tested. |
| NFR-12 | Delivery: reproducible clean install/build, dependency lockfile, CI lint/type/test gates, environment separation, protected signing credentials, versioned releases and rollback procedure. |
| NFR-13 | Scientific integrity: source attribution on discovery/details, no misleading claims, reviewed references for original educational content; content reporting/correction process before commercial publishing. |

## 10. Product analytics and validation

North Star: weekly meaningfully engaged users (unique users performing at least one qualifying discovery save or, in a later learning release, lesson completion within seven days). Define events and deduplicate before measurement. No mandatory telemetry SDK in the academic build.

| Metric | Proposed benchmark / definition |
|---|---|
| Validation interviews | 20 target-segment interviews before major expansion |
| Closed beta | Target 100 invited/consenting participants; measure actual participation |
| Activation | Target 50% of new users save first discovery within 24 hours of first successful sign-in |
| Day-7 retention | Target 25% of activated cohort returns on day 7 |
| Day-30 retention | Target 10% of activated cohort returns on day 30 |
| Search success | Baseline successful searches with nonempty results and subsequent detail opens; set target after beta |
| Crash-free sessions | Target 99.9% for commercial release monitoring |
| Paid conversion | Future hypothesis: 3% of monthly active users; not an MVP gate |

Proposed event names: sign_in_success, discovery_feed_loaded, search_completed, article_opened, favourite_added, favourite_removed, sync_failed, theme_changed. Do not log raw search terms, tokens or email by default. Collect only approved events, respect consent where required and document retention. Define release learning questions and review actual cohort data before expanding scope. Revenue/pricing in OP-PROD-001 is illustrative only.

## 11. Assignment traceability

Source: IN3210 Mobile Applications Development, Assignment 2, pages 1–3. Index 234012C is interpreted using its last two numerical digits: 1 = Smart Search, 2 = Space & Science.

| PDF requirement / marks | PRD mapping | Required evidence |
|---|---|---|
| Authentication & validation / 15 | FR-AUTH-01–04, FR-SET-01 | Login/registration validation, secure storage and logout checks |
| Navigation / 10 | FR-NAV-01–02, FR-DET-01 | Auth flow, tabs, typed ID route, details screen |
| API integration & display / 15 | FR-DISC-01–02, FR-DET-01–02 | Live data and loading/error/retry/empty demonstration |
| State management & persistence / 15 | FR-FAV-01–03, NFR-08 | Redux Toolkit + async logic, persisted favourites after restart |
| Smart search twist / 10 | FR-SRCH-01–04 | Debounce test, filter chips, empty state |
| UI/UX / 10 | NFR-03–04 | Central tokens, Feather icons, responsive UI/touch targets |
| Code quality & testing / 15 | NFR-08–09, NFR-12 | TypeScript, feature folders, ESLint, >=3 meaningful tests |
| Git history & README / 5 | Release gates A | Incremental commits, screenshots, architecture, key decisions, AI disclosure |
| Demo / 5 | Release gates A | Narrated video <=3 minutes: app flow and code walkthrough |
| Bonus / up to 5 | FR-SET-02 | Persistent dark mode demonstrated after restart |

Assignment mandates Redux Toolkit with RTK Query, thunks or Saga; RTK Query is the proposed choice. React Native CLI is recommended by the PDF; Expo is allowed, but CLI remains the proposed foundation. These technical selections will be confirmed in architecture review. Total base marks: 100; bonus up to 5. No grade is guaranteed.

## 12. Verification and release gates

### A — Academic release gate

- All A-P0 requirements and compulsory assignment requirements pass, with test evidence and known limitations documented; bonus attempted without jeopardising core scope.
- Android release build tested on a physical device; iOS status explicitly documented if not tested.
- Public GitHub source repository with feature-based commits, setup guide, screenshots (Login, Home, Details, Favourites, Smart Search), architecture and state-management rationale, and at least three key decisions in the student's own words.
- AI_USAGE.md states actual AI usage and at least one genuine correction with rationale; no invented evidence.
- Narrated demo <=3 minutes covers login → list → details → favourite → restart → persistent favourite → twist, then technical walkthrough of navigation, state, API, storage, testing and twist. Release APK optional per PDF.
- Deadline: 13 December 2026, 11:59 PM; submit before deadline. Academic build clearly identified as non-commercial.

### C — Commercial release gate

- All C-P0 requirements pass, including real account lifecycle, user isolation, sync and deletion; no mock auth configuration in distributable build.
- Security/privacy reviews, source-specific content rights, brand availability and current app-store policies completed; required notices and permissions in place.
- Physical-device release tests for each distributed platform; critical E2E paths pass; no unresolved release-blocking defects; known non-blocking defects formally accepted.
- CI and signed release artifacts verified; production configuration, crash monitoring, incident ownership, recovery and rollback tested.
- Closed beta feedback reviewed; support route and operating cost budget approved. No claim of production readiness until evidence exists.

## 13. Dependencies, risks and unresolved decisions

| ID | Risk / decision | Required resolution |
|---|---|---|
| OD-01 | Product demand and differentiation unvalidated | Interview users; test discovery-to-learning prototype before expanding |
| OD-02 | Content/image rights and caching | Review actual provider and publisher terms; define allowed fields and TTL |
| OD-03 | Commercial backend/auth provider | Verify functionality, cost, availability, security and integration; approve architecture |
| OD-04 | Brand availability | Trademark, domain and app-store name checks before public launch |
| OD-05 | Platform support and CI | Verify dependency versions, signing, macOS/iOS access and device matrix |
| OD-06 | Sync/conflict policy | Approve protocol, server ordering, deletion and offline retry semantics |
| OD-07 | Privacy/age/retention | Determine jurisdictions, audience rules, retention and consent requirements |
| OD-08 | Monetisation | Validate willingness to pay; defer pricing and payments until evidence |
| OD-09 | Guest browsing / onboarding | Evaluate conversion and privacy trade-offs before commercial design freeze |
| OD-10 | Deadline and capacity | Prioritise A-P0, defer A-P1 when needed; no premature commercial release |

## 14. Governance and change control

Requirements and their IDs are stable once approved. Changes must record reason, affected requirements, release/priority, acceptance criteria, impact on assignment traceability and owner approval. Keep evidence in verification records; do not mark requirements implemented or verified solely based on an AI-generated report. The PRD defines product behaviour; the MVP workflow, technical architecture, database/API, UX, security, QA and release documents elaborate it without silently changing scope.

## 15. Approval and next deliverable

Status: the Step 16 academic design decisions are owner approved. Wider product approval, implementation, testing and market validation remain separate.

The approved 500 ms academic search debounce, selected persistent theme enhancement and related design decisions are recorded in the [Step 16 owner-review closure](decisions/decision-register.md#2026-12-02--phase-4-step-16-owner-review-closure). The broader release split, discovery-first scope, commercial cloud library, quality and analytics targets, and deferred learning experiment retain their existing review status. Current technical and legal constraints remain subject to their respective specifications.

Next document: OP-PROD-003 — MVP Scope & Business Workflow Specification. It will specify the exact release boundaries, screen journeys, state transitions, business exceptions and detailed acceptance workflows. Follow with assignment traceability and technical architecture before implementation.

**Repository destination:** `docs/product/02-product-requirements-document.md`
