# Decision register

## 2026-12-01 — Phase 1, Step 05 architecture and deadline review

**Review date** 1 December 2026, Asia/Colombo (UTC+05:30). **Starting checkout** `main` at `bd3d291aa02a35c5f80bf1ccdb883bd4e7170a4a`, clean with no untracked project files. The first status showed one commit ahead of `origin/main`. The next snapshot showed the same HEAD aligned with its upstream. The seven starting files are documentation. HEAD adds the Step 03 ledger. The checkout has no app scaffold, manifests, lockfile, native projects, CI config or build/device evidence.

### Review baseline

| Source in the workspace | Evidence used |
|---|---|
| [docs/02-product-requirements-document.md][prd] | OP-PROD-002 v1.0, proposed. Release priorities (§4), functional requirements (§5), business rules (§6), quality (§9), assignment account (§11), release gates (§12) and decisions (§§13–15). |
| [docs/03-mvp-scope-and-business-workflow-specification.md][wf] | OP-PROD-003 v1.0, proposed. Scope (§2), screen and workflow criteria (§§4–10), scenarios (§12), release gates (§13) and OD/WD decisions (§16). |
| [docs/04-technology-stack-and-engineering-standards-specification.md][tech] | OP-TECH-001 v1.0, proposed. Candidate versions and G0 (§§2–3), networking/storage/auth (§§5–7), UI/testing (§§8, 10), and cost, gates and ADRs (§§13–15). |
| [docs/05-engineering-architecture-and-roadmap.md][arch] | OP-ARCH-001 v1.0, proposed. Navigation and session rules (§§7–8), discovery and sync design (§§9–10), roadmap and gates (§§13–16), and open decisions (§17). |
| [docs/verification/step-01-repository-and-specification-baseline.md][audit] | Unversioned audit. Governing sources and remaining Step 01 evidence. OP-PROD-001 v1.0 remains absent, so its original product scope and approval are unconfirmed. |
| [docs/product/step-02-product-baseline.md][step02] | Unversioned draft prepared for product-owner review. Release scope and review choices are recorded. |
| [docs/product/step-03-requirements-traceability-ledger.md][step03] | Unversioned ledger for the two v1.0 governing drafts. It records 30 defined FRs, the conflict on ordinary Back from Details, and scenario coverage gaps. |
| Step 04 full matrix and original IN3210 Assignment 2 PDF | Absent from the tracked and untracked workspace inventory. The proposed matrix path is `docs/assignment/assignment-traceability-matrix.md`. The roadmap references `IN3210_Assignment_2_React_Native(3).pdf`. |

**Step 04 evidence.** PRD §11 and roadmap §15 report nine base categories, including the compulsory twist, and an optional persistent dark-mode bonus. They interpret `234012C` as **1 → Smart Search** and **2 → Space & Science**, assuming the trailing `C` is excluded. They report a public repository with incremental history, README/screenshots, genuine key decisions and AI disclosure, and a narrated demo of at most three minutes. The drafts describe a release APK as optional. The standalone mapping from each PDF obligation to requirement, test and evidence is missing. The scope, category coverage, assessment details and submit package remain unverified against the original. Obtain the assignment PDF or an authoritative copy, confirm its index rule and coursework deadline, and complete and review Step 04 against the original pages. [PRD §11][prd11] · [PRD §12 A][prd12a] · [Workflow §13.2][wf132] · [Roadmap §15][arch15]

**Deadline evidence.** PRD §12 A and workflow §13.2 state **13 December 2026, 11:59 PM**. The technology document control and roadmap §14 explicitly give **23:59 Sri Lanka time (Asia/Colombo)**. Use that time for planning. Direct PDF evidence is unavailable for the date and cutoff. Record the course's authoritative timezone separately if the PDF does not specify it. [PRD §12 A][prd12a] · [Workflow §13.2][wf132] · [Technology document control][tech] · [Roadmap §14][arch14]

In this review, **assignment requirement (reported)** means the drafts attribute it to the PDF. **PRD requirement** means it governs the proposed product scope. **Proposed** identifies a candidate or recommendation. **Approved by owner** requires dated evidence naming the approved scope. **Verified** requires a check appropriate to the claim, such as device results for native compatibility. **Deferred** requires a revisit point and documented owner agreement for an A-P1 deferral. The available records contain no dated owner decision approving the academic scope, an ADR, or an A-P1 deferral. [PRD §14][prd14] · [Roadmap §§16][arch16] and [17][arch17]

### Architecture decisions

The starting ADR inventory is OP-TECH-001 §15 and OP-ARCH-001 §17. Each row records what the decision would commit, what remains to be demonstrated, and the latest point for that evidence. [Technology §15][tech15] · [Roadmap §17][arch17]

| Decision | Proposal and present status | Governing scope and trade-off | Evidence still needed and latest gate |
|---|---|---|---|
| **ADR-001** Mobile foundation | **Proposed.** React Native Community CLI with RN 0.88.1 candidate, TypeScript strict and supported template defaults. | React Native and TypeScript are reported assignment requirements. The drafts describe CLI as recommended and Expo as allowed. CLI gives direct native control and adds host/toolchain setup. [PRD §11][prd11] · [Technology §§1][tech1] and [3][tech3] | **G0.** Check supported template and CLI invocation, exact RN/React pairing and native peer ranges. Produce a locked clean install, Android debug/release builds and native smoke evidence before freezing. [Step 06 evidence][g0-adr-001] |
| **ADR-002** Reproducible toolchain (OD-05) | **Proposed.** Node 22 and JDK 17 candidates, npm with exact direct dependencies and a committed lockfile. Native versions follow the verified template. | NFR-08, NFR-10 and NFR-12 require maintainable, compatible and reproducible delivery. Pinning reduces drift and makes template/JDK mismatches visible. [PRD §9][prd9] · [Technology §3.2][tech32] | **G0.** Record host, Node/npm, JDK, SDK and Gradle/AGP versions, template engines and package compatibility/licences. Prove a clean locked install, smoke checks and reproducibility. Record the selected versions, deviations and evidence with the approval. [Step 06 evidence][g0-adr-002] |
| **ADR-003** Navigation, state and module boundaries | **Proposed mechanism.** React Navigation 7, Redux Toolkit and RTK Query in feature modules. | FR-NAV-01 protects typed ID-only routes and separate auth/main flows. FR-NAV-02 requires ordinary Back to preserve the originating context from Home and Favourites. Roadmap §7.2 weakens it with “where practical.” FR-DET-01 requires an independent fetch even with cached detail. Redux Toolkit with async logic is reported assignment scope. RTK Query is the chosen mechanism and the drafts also report thunks or Saga as options. One query cache simplifies state ownership and needs proof of native lifecycle behaviour. [PRD §§5.2][prd52] and [11][prd11] · [Technology §5][tech5] · [Roadmap §7.2][arch72] | **G0** for typed navigation and mocked query smoke. **Step 07/G1** for boundaries and both route origins. **G3** for independent ID fetch with warm cache, source context on Back and active-query correctness. Use the PRD behaviour pending any approved change. |
| **ADR-004** Credentials, lifecycle and build isolation (WD-02, WD-04) | **Proposed design.** Use OS-protected Keychain/Keystore through a candidate adapter, isolated A/C composition and identity namespaces, and durable invalidation on logout. | A-P0 FR-AUTH-01 through FR-AUTH-04 cover validated DummyJSON login, disclosed simulated registration returning to Login, gated restore and no private Back after logout. Secure native storage adds failure and restore cases. BR-01 requires release isolation. C real accounts and revocation introduce separate decisions. [PRD §§5.1][prd51] and [6][prd6] · [Workflow §5][wf5] · [Technology §6.1][tech61] | **G0** secure-store round trip. **Step 10 and before G2** resolve A expiry/recovery and logout durability. Show invalid versus transient restore, storage clear failure plus reboot, account switching and late-result handling. Block private admission while identity is unresolved. **G6** for C offline admission, revocation and composition policy. **G7/G8** for lifecycle and C artifact isolation evidence, including absence of A auth and demo credentials. [Step 10 proposed decision][step10-wd02] |
| **ADR-005** Library persistence (OD-06, WD-03) | **Proposed.** A namespaced nonsecret AsyncStorage snapshot with serialised writes. C transactional SQLite projection and outbox, binding open. | FR-FAV-01 through FR-FAV-03 and FR-FAV-06 require reliable A add/remove, user-scoped restart persistence and unavailable-item handling. An A snapshot is simpler and needs evidence for interrupted writes and recovery. Durable C changes and cross-device reconciliation (FR-FAV-04 and FR-FAV-05) need transactions and approved conflict semantics. [PRD §5.4][prd54] · [Workflow §8][wf8] · [Technology §6.2][tech62] · [Roadmap §10.4][arch104] | **G0** storage restart smoke. **Step 08/before G4** define A namespace, allowed fields and write/failure policy. At G4 prove restart, account switch, rapid changes and read/write failure recovery. **G6** demonstrate SQLite binding support, transaction interruption and ordering/replay evidence, then approve the C protocol. |
| **ADR-006** Content provider and permissions (OD-02, WD-01) | **Proposed.** Spaceflight News API v4 with a validated adapter. Display/cache rights and exact contracts remain open. | FR-DISC-01, FR-DISC-02, FR-DET-01, FR-DET-02 and FR-SRCH-01 through FR-SRCH-04 require usable live data, independent detail, source attribution, combined publisher search and stale-response protection. One provider simplifies the adapter and concentrates contract and availability risk. BR-06 and BR-07 govern attribution and permitted payloads. [PRD §§5.2][prd52], [5.3][prd53] and [6][prd6] · [Technology §7.2][tech72] | **Step 09 before provider integration/G3.** Obtain sanitised live responses for list, detail, search and publisher filters, error fixtures and documented permissible A display/image and saved metadata use. Approve cache bounds before any durable content cache. **G6/G8** agree C rights and recheck launch use. |
| **ADR-007** Commercial backend (OD-03, OD-07) | **Deferred to C.** Supabase Auth/Postgres remains a candidate, with backend ownership policies and narrowly scoped deletion/sync operations. | FR-AUTH-05 through FR-AUTH-07, FR-FAV-04, FR-FAV-05 and BR-03 require real account lifecycle and backend-enforced ownership. Managed service reduces operations work and adds vendor, pricing and lifecycle dependencies. [PRD §§5.1][prd51], [5.4][prd54] and [13][prd13] · [Technology §§7.1][tech71] and [13][tech13] | **G6 before C implementation.** Verify region, cost/quotas and account/email lifecycle. Use staging evidence for cross-user/anonymous denial, transactions, replay/deletion safety and backup/restore policy. Seek product and architecture approval with a budget. |
| **ADR-008** Platform sequencing (OD-05) | **Proposed.** Android first on the Windows workspace. C iOS qualification awaits macOS/Xcode and a physical iPhone. | NFR-10 and the project A release gate require physical Android verification. Android-first focuses deadline work on one native path and leaves iOS compatibility unverified. [PRD §§9][prd9] and [12 A][prd12a] · [Technology §3.1][tech31] | **G0** confirm Android SDK/emulator and named physical device access and record build/OS smoke results. Repeat with the release candidate at **G5**. Record iOS limitations at G0 and actual archive/device evidence before any iOS launch at **G8**. [Step 06 evidence][g0-adr-008] |
| **ADR-009** Presentation and optional features (WD-01, WD-03, OD-10) | **Proposed.** Central theme tokens, Feather and accessible primitives. Persistent dark mode is the selected A-P1 bonus and C-P0. Keep Reanimated, analytics SDK and Fastlane outside the academic critical path. | NFR-03 and NFR-04 protect baseline touch, keyboard-safe forms/search, narrow screens, large text and accessibility. FR-SET-01 requires actual user name and logout access at A-P0. A separate Profile tab is a layout choice. FR-SET-02 theme effort competes with testing and must include restart if delivered. WD-01's 500 ms delay and single-publisher choice are proposed defaults. [PRD §§5.3][prd53], [5.5][prd55] and [9][prd9] · [Workflow §§4][wf4] and [16][wf16] · [Technology §8][tech8] | **G0/G1** prove Feather renders and accessible primitives work. **G3** agree WD-01 and test one final uncached query, combined filters, reset, no results and older-response rejection. **G4** verify name/logout and bonus restart if included. **Step 37/G5** log build/device/viewport, keyboard, text scaling and screen-reader results. Mockups alone establish design intent. |
| **ADR-010** Quality, CI and diagnostics | **Proposed implementation.** Risk-based Jest/Maestro checks, reproducible CI and redacted diagnostics. C monitoring provider and spend remain open. | The drafts report at least three meaningful academic tests, zero ESLint errors and submission evidence. NFR-07 through NFR-12 and the academic project gate add negative cases, clean builds, device/coverage/performance evidence and delivery checks. Deterministic tests are fast, with separate live and physical-device checks needed for native and provider behaviour. [PRD §§9][prd9], [11][prd11] and [12 A][prd12a] · [Technology §§10][tech10] and [14][tech14] | **G0/G1** establish supported test/lint/CI chain. **G5** record regression, failure paths, reference-device and release/submission evidence. **G6** choose a C monitoring approach and budget. **G7/G8** prove redaction, alerts, incident response and recovery in staging before launch. |

### Open questions by decision point

#### Before Phase 1 closes or G0 begins

| Decision needed | Why it changes the next action | Resolver and smallest credible evidence | Revisit |
|---|---|---|---|
| Confirm the original brief and full Step 04 traceability. | Controls what the A build and submission must demonstrate, including index rule, required behaviours, nine categories, bonus and deadline. | Student supplies the original PDF/authoritative brief and any course deadline notice. Review a page-cited Step 04 matrix, including the index and submission artefacts. | Phase 1 exit, before Step 06 in the ordered roadmap. [Roadmap §13 Phase 1][phase1] |
| Confirm A scope, interpretation of ordinary Back, and permission to test the candidates. | Avoids freezing ambiguous priority or weakening A-P0 before a spike. The Step 02 product baseline and Step 03 cross-reference exist for review. | Owner records dated A scope and test-only authority. Keep ordinary Back and A-P0 identity/logout. Confirm whether another PRD revision exists for the reported 33 FRs. Review the actual 30 definitions if v1.0 is governing. | Phase 1 exit. Any documentation numbering approval can be recorded separately. [Step 02 release scope][step02scope] · [Step 03 gaps][step03gaps] · [Roadmap §17][arch17] |

#### During G0 or before the affected A gate

| Decision needed | Why it matters | Resolver and smallest credible evidence | Revisit |
|---|---|---|---|
| OD-05/OD-10 host, device and capacity. | Native smoke and the release check depend on actual hardware and time. Build compatibility needs measured results. | Engineering confirms a named Android device/OS and emulator access plus availability for two checks. Run the isolated G0 candidate spike when authorised. Owner confirms available development and demo time. | Device/capacity confirmation early in G0 scheduling. Candidate freeze at G0 and device release evidence at G5. [Technology §3.2][tech32] · [Roadmap §14][arch14] |
| WD-02/WD-04 A login and session rules. | Unresolved identity or failed credential clearance can affect restart and account isolation. Provider form and rate-limit policies govern errors. | Engineering/security use the Step 09 DummyJSON contract responses and a Step 10 recovery decision, then reproduce cold start, expired session, failed logout plus reboot and a late response on Android. | Steps 09–10, before G2. [Workflow §§5][wf5] and [16][wf16] [Step 10 evidence and owner decision][step10-wd02] |
| OD-02/WD-01 labels and live content contract. | Required search and attribution need actual filters and rights for A display. Durable cache needs a separate retention decision. | Engineering captures representative provider payloads and failure fixtures. Product reviews the provider/publisher terms for the minimum display/saved fields and signs off the proposed publisher chips and debounce. | Step 09 before integration/G3. Cache policy before any A-P1 cache work. [Technology §§5][tech5] and [7.2][tech72] |
| WD-03 persistence and presentation. | Storage failure and switching accounts can undermine A-P0. Profile placement and theme defaults affect UI effort. | Engineering/data verify the per-user write and restore behaviour on a device. Owner/UX review where name and logout appear and whether persistent theme fits the schedule. | Step 08 before G4 for data design. G1/G4 for placement, bonus and deferral evidence. [Workflow §§4][wf4] and [16][wf16] · [Roadmap §17][arch17] |

#### Before commercial architecture or launch

| Decision needed | Why it matters | Resolver and smallest credible evidence | Revisit |
|---|---|---|---|
| OD-03/OD-05/OD-07 and WD-05 backend, operational costs, platform and data lifecycle. | Determines real account and deletion capability, regions, budget, privacy and supported distribution. | Product, engineering and privacy/security use vendor capability and cost estimates, a staging auth/recovery/deletion trial, documented retention and reauth rules, and a device/signing plan. | G6 policy and budget, G7 working lifecycle, G8 device/operational proof. [PRD §13][prd13] · [Roadmap §13 Phase 10][phase10] |
| OD-02/OD-06 and WD-02 C content, offline admission, SQLite and sync. | Durable offline mutations need verified identity, atomic storage, conflict/replay rules and permitted content. | Architecture/security verify an allowed-field/retention list and a minimal local interruption and two-device staging test for ownership, duplicate/reordered replay and post-deletion rejection. | Approve policy and demonstrate feasibility at G6, exercise it at G7, recheck rights at G8. [Technology §6][tech6] · [Roadmap §§10.4][arch104] and [17][arch17] |
| OD-04/OD-09 brand and guest access, and C monitoring. | Changes commercial design and launch scope. Monitoring handles user data and requires a real operating owner. | Owner supplies a brand review and a recorded guest-browsing decision. Engineering/privacy supply a redacted sample event, alert owner and staging alert/recovery drill. | Guest access before C design freeze, monitoring policy G6 and proof G7/G8, brand before G8. [PRD §§12][prd12] and [13][prd13] · [Roadmap §13 Phase 10][phase10] |
| OD-01/OD-08 learning and premium. | Engagement and comprehension evidence inform expansion. | Product uses the Step 02 interview/beta plan and a separately approved learning experiment, with documented results before major investment. | Before expansion beyond discovery. Pricing remains future work. [Step 02 validation plan][step02study] · [PRD §13][prd13] |

### Deadline risk and deferral order

On 1 December the roadmap allocates Steps 01–06 to scope/traceability review and starting G0. The checkout contains review documents and the ledger. The missing Step 04 evidence and unexecuted G0 put the 2 December foundation target at risk. The calendar reserves 10–11 December for regression and 12 December for release checks and the demo, with 13 December as submission contingency. Device access and developer capacity are still unknown. [Roadmap §14][arch14]

**Academic critical path** — verified toolchain → secure login, restore and logout → live feed and independently fetched Details → durable same-user Favourites and compulsory Smart Search → regression and physical Android release verification → README/screenshots and narrated demo → submission. Start genuine README/AI usage notes and evidence capture during implementation to reduce final packaging work. The drafts attribute core features, UI conventions, test minimum and submission items to the assignment. Physical Android release evidence, the clean build/CI chain, coverage targets and measured performance are also specified in the project's quality gates. Treat those targets as project criteria until checked against the PDF. [PRD §§9][prd9], [11][prd11] and [12 A][prd12a] · [Workflow §13][wf13] · [Roadmap §13 Phase 9][phase9]

| Observed condition or unknown | Obligation at risk | Trigger and mitigation | Latest action point |
|---|---|---|---|
| Step 04 and original PDF absent. | Confirmed assignment scope, index mapping and valid submission. | If the brief is still missing at scope review, request it from the student/course source immediately and reconcile the full matrix before closing the gate. | Phase 1 exit. [Roadmap Phase 1][phase1] |
| No native scaffold or G0 results. | Reproducible foundation needed for every A feature. | If toolchain peers or a native smoke build fail, isolate the first incompatibility and test a supported, assignment-permitted alternative under the same evidence gate. Use the 2 December foundation target as a replanning trigger. | G0 before baseline freeze. [Technology §3.2][tech32] · [Roadmap §14][arch14] |
| Physical Android access and release availability unconfirmed. | Keychain, Favourites restart, viewport checks and academic release proof. | If no named device is confirmed for smoke and release, secure access to one and reserve a release retest slot. Emulator checks can aid diagnosis. | Arrange for G0, verify the release by the planned 12 December check. [PRD §12 A][prd12a] · [Technology §3.2][tech32] |
| Live provider and rights evidence absent. | DummyJSON validation and live details, permitted A display, supported publisher filtering. | If Step 09 responses or permissions fail a required behaviour, record fixtures and the failing assumption. Resolve the provider or mapping before feature integration. Retain attribution and scope and move optional caching first. | Step 09, before auth/discovery integration and G3. [Roadmap §13 Phase 2][phase2] · [Technology §7.2][tech72] |
| No persisted library or failure-path tests exist yet. | A-P0 read/write failure, restart, user separation, logout, and old search responses. | If durability or late-response cases fail, pause optional features. Use deterministic storage/query fault cases and rerun restart and switching on the named Android device. | Auth at G2, search at G3, library at G4, integrated regression by 10–11 December target. [Workflow §12][wf12] · [Roadmap §14][arch14] |
| No build or public submission evidence in the checkout. Recording time unknown. | Screenshot set, public-safe repo and narrated demo before cutoff. | If a release rehearsal misses the planned recording slot or the demo exceeds three minutes, drop bonus footage and rehearse the required end-to-end flow and code walkthrough. Verify repository access and the submission package before using 13 December contingency. | Steps 43–45, demo target 12 December, submit before 13 December 23:59 Asia/Colombo. [Workflow §13.2][wf132] · [Roadmap §§13 Phase 9][phase9] and [14][arch14] |

**Proposed A-P1 deferral order if A-P0 work or the recording slot is threatened.** Keep C-only work and optional tooling outside this academic schedule.

1. Defer durable last-successful feed caching and enhanced offline/search work (FR-DISC-04 and the enhanced portion of FR-SRCH-05). Users may need connectivity for news and search. Keep explicit offline/error and retry feedback, core keyboard/large-text accessibility, and persistent local Favourites.
2. Defer pagination and pull-to-refresh (FR-DISC-03). A can use the first page. Preserve query reset semantics and core initial loading, successful empty, retry and usable-data preservation on failed refresh (FR-DISC-02).
3. Defer persistent dark mode (FR-SET-02) if its restart, contrast and device checks would consume A-P0 time. Forego the selected bonus while keeping Feather, theme tokens, accessibility, actual name and logout.

For each deferral the owner records the specific requirement, reason and consequence, with revisit after A or before the corresponding C-P0 work. Protect validated auth, secure storage, typed routes, live Details/discovery, distinct states, local persistence, Smart Search, the test minimum and submission evidence. [PRD §§4][prd4] and [5][prd5] · [Workflow §§2][wf2] and [13.2][wf132] · [Technology §14][tech14]

### Documentation verification

The read-only review matched all 10 ADRs, resolved 56 cited requirement, OD/WD and gate IDs and 57 source links, and checked that all 10 open questions have a resolver and revisit point and all six risks have a trigger. The A/C/P0/P1 classifications were rechecked against the PRD and workflow. The original PDF remains absent. Git status with untracked files, HEAD and project-file SHA-256 comparison found this register as the sole project-file addition. Staged and unstaged diff checks and the register’s whitespace check passed. Application builds and runtime tests were outside this review.

### Recommended decisions now

1. **Confirm the academic scope and decision authority.** Carry forward the Step 02 A scope and Step 03 canonical IDs, with ordinary Back preserving list/search context and A-P0 name/logout. Confirm the proposed deferral order for use if a trigger occurs. Each actual deferral needs its own decision.
2. **Provide the assignment PDF and confirm the deadline source, then review the full Step 04 matrix.** This establishes the assignment obligations and closes the current traceability gap. Preserve historical filenames and confirm the future documentation index only if adopting the roadmap's numbering.
3. **Conditionally authorise Step 06 to test the academic candidates after Phase 1 closure.** Approve a time-boxed, isolated Android spike once A scope and the PDF-backed matrix are reviewed. Ask engineering to confirm device access and capacity when scheduling it. Test authority leaves versions open until G0 evidence and a freeze decision exist.

### Decisions deferred

- Verify and freeze toolchain and essential packages at G0. Resolve A policy, provider, storage and presentation defaults at Steps 07–10 and the related G1–G4 gates, against native and contract evidence.
- Revisit C backend, SQLite, rights, offline admission, conflict rules, privacy/retention, monitoring and operating budget at G6 when staging and cost evidence is available. Verify functionality at G7 and release readiness at G8.
- Revisit final documentation numbering after owner approval of the index. Reopen product intent if OP-PROD-001 or a different PRD version supplies conflicting scope.

### Gate assessment

**Phase 1 evidence is blocked for closure, with the architecture review ready for owner consideration.** The exact missing items are the original IN3210 Assignment 2 PDF or authoritative equivalent, the full Step 04 matrix checked against it, and a dated owner approval of A scope/traceability. The original Product Vision is a separate source gap. **Owner approval:** none recorded. **G0:** unexecuted and unverified. Progression under the ordered roadmap is recommended only after Phase 1 closes. [Roadmap §13 Phase 1][phase1] · [Roadmap §§16][arch16] and [17][arch17]

## 2026-12-01 — Phase 2, Step 06 G0 evidence

**G0 PARTIALLY VERIFIED.** The Android engineering checks passed. The selected baseline awaits dated owner approval. The source identity and artifact hashes are recorded in the [technology baseline](../verification/technology-baseline.md). The [dependency inventory](../verification/g0-dependencies.json) records the exact direct versions and their verification status.

### ADR-001 — Mobile foundation

Technically verified for the isolated Android diagnostic. React Native and the Community Template are **0.88.1**, Community CLI is **20.2.0**, and React is **19.3.0**. Hermes and the New Architecture remained enabled. The pinned dependencies supported the clean install, both APK builds and the release navigation, query, forms, storage and static Feather checks. [Build and check evidence](../verification/technology-baseline.md#clean-install-code-checks-and-builds)

### ADR-002 — Reproducible toolchain

Technically verified on Windows 11 x64 with Node **22.22.0**, npm **10.9.4**, Temurin **17.0.21.1+2**, Gradle **9.4.1**, AGP **9.2.1**, Kotlin **2.2.0**, Android SDK Platform **37.0**, build-tools **37.0.0**, NDK **27.1.12297006** and CMake **3.22.1**. A disposable source copy reproduced the unchanged lockfile and all static checks and tests. The report records the Windows CMake correction and precise SDK settings. [Environment and reproduction](../verification/technology-baseline.md#tested-environment-and-selection)

### ADR-008 — Platform sequencing

Technically verified for Android release on the Pixel 8 and Pixel 4 emulator profiles (Android 16, API 36.1) and the Samsung Galaxy A03s (SM-A037M, Android 12, API 31). Each target passed release runtime and the two storage persistence and cleanup checks. The Pixel 8 profile also passed the narrow large-text keyboard check. iOS remains unverified and requires separate commercial verification. [Device evidence](../verification/technology-baseline.md#device-results)

## 2026-12-01 — Phase 2, Step 10 academic session decision

**WD-02 / ADR-004 · Step 10 proposal.** Deny private admission on cold start or unresolved identity. Preserve usable credentials during transient recovery. The proposed five-minute allowance would have let an already verified foreground A session use loaded data and eligible same-scope local favourite actions. Step 16 superseded this proposal for A. Commercial offline admission and revocation remain G6 decisions. [Step 16 owner review](#2026-12-02--phase-4-step-16-owner-review-closure)

**Proposed local logout contract.** Fence the current generation and replace its private route tree immediately. Confirm a protected restore-denial guard before deleting the old credential where possible. Report local success only when all prior secure mutations have settled or been discarded and an authoritative read confirms credential absence. A confirmed guard blocks restart even when deletion fails. A process restart cannot recover a logout intent for which neither durable change succeeded. [Ordered logout and failure cases](../security/security-and-privacy-specification.md#durable-local-logout)

**Verified evidence and open proof.** G0 established completed Android synthetic Keychain write/read/clear around ordinary process restart. Step 09 verified matching identity on DummyJSON login and refresh. The OpenAPI documents cookie clearing, and prior-token revocation remains unverified. Step 25 must prove guard precedence after real force-stop with the old credential still present, along with native absence/error mapping and late-refresh fencing. Repeat account isolation with real library IO at Step 32. The design-level WD-02 approval below precedes that runtime evidence. [Step 06 device results](../verification/technology-baseline.md#device-results) · [Step 09 DummyJSON evidence](../architecture/api-integration-specification.md#dummyjson-academic-authentication) · [Step 10 QA matrix](../testing/testing-and-quality-assurance-plan.md#academic-session-and-logout-matrix)

## 2026-12-02 — Phase 4, Step 16 owner-review closure

**OWNER APPROVED — DESIGN VERIFIED, RUNTIME VERIFICATION PENDING.** The owner approved the academic UX contract on 2 December 2026 (Asia/Colombo). Step 17 wireframes can use it. [Step 16 UX contract](../design/ux-user-flows-and-design-system.md)

### Owner approved for academic design

| Decision | Approved outcome |
|---|---|
| **ADR-003 / ADR-009 / WD-03 · Navigation and Profile** | Use Home and Favourites as the two bottom tabs. A labelled Profile header action on private screens, including Details, opens Profile with the actual authenticated name and logout, both A-P0. Ordinary Details Back restores the original tab, committed query, typed input, selected publisher, results, scroll position and accessibility focus as applicable. |
| **WD-01 / ADR-006 · Smart Search** | Use a 500 ms trailing debounce and one supported publisher plus All. Show typed input immediately. A publisher change while typing uses the committed term, with pending input visibly pending until commit. Clear text cancels debounce and clears the keyword while retaining the publisher. Reset publisher selects All and keeps the committed keyword. Clear all cancels debounce and clears both. Reset paging and guard against obsolete results when the effective query changes. |
| **WD-02 / ADR-004 · Admission and logout** | Require successful online identity verification before cold-start private admission. Route unresolved validity to neutral revalidation or Recovery. At logout intent close the private tree immediately and fence prior work. Acknowledge local sign-out only after prior secure mutations settle or are discarded and authoritative readback confirms credential absence. A confirmed guard prevents old restoration but is insufficient to acknowledge local clearance on its own. |
| **WD-02 / ADR-004 · Restart and revocation boundary** | A crash before either durable cutoff can lose the unacknowledged intent. If the old record still exists without a guard, it can be admitted only through normal successful online verification. Distinguish local sign-out from remote token revocation. DummyJSON bearer revocation remains unverified. Commercial revocation remains governed by the future approved provider. |
| **OD-02 / ADR-006 · Interim content restrictions** | Use image placeholders until provider-specific display rights are confirmed. Persist only canonical article IDs and save timestamps in academic favourite entries until additional retention fields are approved. |
| **WD-03 / OD-10 · Library order and A-P1 scope** | Order newest saved first, breaking equal timestamps by ascending canonical ID byte order per Step 08. Include persistent Light/Dark as the selected A-P1 enhancement and follow system preference by default. Retain pagination and pull-to-refresh as optional A-P1 scope for later steps. |

### Deferred

- The five-minute academic offline foreground admission allowance. An unresolved session stays behind the neutral gate. Resume private work after successful online revalidation.
- Persistent article caching pending rights, retention and security approval. Retain explicit offline/unavailable feedback, Retry and restart-persistent scoped favourites.

### Still unresolved

- **OD-02** provider-specific image/display rights, additional saved fields and cache retention. Provider access and response shape are the verified evidence.
- **WD-04** exact auth form limits, registration name mapping and provider rate-limit details. Keep safe inline validation and retry states in the wireframes.
- Native guard precedence, authoritative readback on each supported adapter, late-result fencing, scoped library durability and both Details Back and focus paths require runtime evidence. Commercial provider admission and remote revocation remain G6 decisions.

Closure reran the four document walkthroughs and confirmed **41 academic catalogue rows** plus **one commercial-only revocation reference**. The walkthroughs cover registration, Back from Details, failed library hydration and logout at the approved cutoff. This is design approval. G1 and the runtime gates retain their own evidence requirements. [Step 16 walkthroughs](../design/ux-user-flows-and-design-system.md#document-walkthroughs)

## 2026-12-11 — Academic Profile tab

The owner requested Profile in the bottom navigation. The academic tabs are **Home**, **Favourites** and **Profile**. The labelled Profile tab uses the Feather `user` icon and is available while viewing Details. Selecting an article tab resumes its existing screen and list context. Android Back at the Profile tab root selects Home. Profile continues to show the authenticated name, appearance settings and sign-out. This updates the academic Profile placement approved during Step 16. [UX contract](../design/ux-user-flows-and-design-system.md#information-architecture)

[step10-wd02]: #2026-12-01--phase-2-step-10-academic-session-decision

[g0-adr-001]: #adr-001--mobile-foundation
[g0-adr-002]: #adr-002--reproducible-toolchain
[g0-adr-008]: #adr-008--platform-sequencing

[prd]: ../02-product-requirements-document.md
[wf]: ../03-mvp-scope-and-business-workflow-specification.md
[tech]: ../04-technology-stack-and-engineering-standards-specification.md
[arch]: ../05-engineering-architecture-and-roadmap.md
[audit]: ../verification/step-01-repository-and-specification-baseline.md
[step02]: ../product/step-02-product-baseline.md
[step03]: ../product/step-03-requirements-traceability-ledger.md
[prd4]: ../02-product-requirements-document.md#4-release-scope-and-priorities
[prd5]: ../02-product-requirements-document.md#5-functional-requirements
[prd51]: ../02-product-requirements-document.md#51-authentication-and-accounts
[prd52]: ../02-product-requirements-document.md#52-navigation-and-discovery
[prd53]: ../02-product-requirements-document.md#53-smart-search--compulsory-twist
[prd54]: ../02-product-requirements-document.md#54-favourites-and-personal-library
[prd55]: ../02-product-requirements-document.md#55-profile-settings-and-future-learning
[prd6]: ../02-product-requirements-document.md#6-business-rules
[prd9]: ../02-product-requirements-document.md#9-non-functional-requirements
[prd11]: ../02-product-requirements-document.md#11-assignment-traceability
[prd12]: ../02-product-requirements-document.md#12-verification-and-release-gates
[prd12a]: ../02-product-requirements-document.md#a--academic-release-gate
[prd13]: ../02-product-requirements-document.md#13-dependencies-risks-and-unresolved-decisions
[prd14]: ../02-product-requirements-document.md#14-governance-and-change-control
[wf2]: ../03-mvp-scope-and-business-workflow-specification.md#2-mvp-scope-baseline
[wf4]: ../03-mvp-scope-and-business-workflow-specification.md#4-navigation-and-screen-inventory
[wf5]: ../03-mvp-scope-and-business-workflow-specification.md#5-authentication-and-session-workflows
[wf8]: ../03-mvp-scope-and-business-workflow-specification.md#8-favourites-and-personal-library-workflows
[wf12]: ../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue
[wf13]: ../03-mvp-scope-and-business-workflow-specification.md#13-quality-gates-and-release-workflow
[wf132]: ../03-mvp-scope-and-business-workflow-specification.md#132-academic-release-gate-a
[wf16]: ../03-mvp-scope-and-business-workflow-specification.md#16-open-decisions-and-approval-checklist
[tech1]: ../04-technology-stack-and-engineering-standards-specification.md#1-purpose-and-authority
[tech3]: ../04-technology-stack-and-engineering-standards-specification.md#3-version-baseline-and-native-toolchains
[tech31]: ../04-technology-stack-and-engineering-standards-specification.md#31-verified-facts-and-proposed-baseline
[tech32]: ../04-technology-stack-and-engineering-standards-specification.md#32-baseline-freeze-gate-g0
[tech5]: ../04-technology-stack-and-engineering-standards-specification.md#5-state-ownership-networking-and-search
[tech6]: ../04-technology-stack-and-engineering-standards-specification.md#6-authentication-privacy-and-local-data
[tech61]: ../04-technology-stack-and-engineering-standards-specification.md#61-two-builds-one-codebase
[tech62]: ../04-technology-stack-and-engineering-standards-specification.md#62-local-persistence-and-sync
[tech71]: ../04-technology-stack-and-engineering-standards-specification.md#71-backend-evaluation
[tech72]: ../04-technology-stack-and-engineering-standards-specification.md#72-external-astronomy-data
[tech8]: ../04-technology-stack-and-engineering-standards-specification.md#8-ui-and-accessibility-standards
[tech10]: ../04-technology-stack-and-engineering-standards-specification.md#10-testing-and-acceptance-standards
[tech13]: ../04-technology-stack-and-engineering-standards-specification.md#13-operational-cost-and-licensing-policy
[tech14]: ../04-technology-stack-and-engineering-standards-specification.md#14-requirement-traceability-and-acceptance-gates
[tech15]: ../04-technology-stack-and-engineering-standards-specification.md#15-proposed-decisions-and-next-work
[arch72]: ../05-engineering-architecture-and-roadmap.md#72-navigation-topology
[arch104]: ../05-engineering-architecture-and-roadmap.md#104-commercial-sync-protocol-proposal-g6-approval-required
[arch14]: ../05-engineering-architecture-and-roadmap.md#14-delivery-calendar-and-critical-path
[arch15]: ../05-engineering-architecture-and-roadmap.md#15-traceability-and-verification-matrix
[arch16]: ../05-engineering-architecture-and-roadmap.md#16-gate-registry-and-definition-of-done
[arch17]: ../05-engineering-architecture-and-roadmap.md#17-open-decisions-change-control-and-repository-documents
[phase1]: ../05-engineering-architecture-and-roadmap.md#phase-1--product-baseline-and-traceability-0105
[phase2]: ../05-engineering-architecture-and-roadmap.md#phase-2--technical-design-and-technology-freeze-0610
[phase9]: ../05-engineering-architecture-and-roadmap.md#phase-9--academic-release-and-submission-4145
[phase10]: ../05-engineering-architecture-and-roadmap.md#phase-10--commercial-release-engineering-4650
[step02scope]: ../product/step-02-product-baseline.md#d-release-scope
[step02study]: ../product/step-02-product-baseline.md#c-product-hypotheses-and-validation-plan
[step03gaps]: ../product/step-03-requirements-traceability-ledger.md#coverage-gaps-and-questions-to-resolve
