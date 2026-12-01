# Step 03 — Orbit Pro requirements traceability ledger

**Status.** Complete as an inventory and bidirectional mapping of the requirements and workflow IDs defined in the inspected v1.0 drafts. Owner review and the scenario coverage questions below remain open. An AC is a specified scenario. Implementation, test execution and acceptance have yet to be verified.

## Sources and definition counts

| Source | Version and sections used |
|---|---|
| [docs/02-product-requirements-document.md][prd] | OP-PROD-002 v1.0, proposed. [§4][prd4] gives release context, [§§5.1–5.5][prd5] define FRs, [§6][prd6] defines BRs, and [§9][prd9] defines NFRs. [§§12][prd12] and [13][prd13] give release gates and unresolved decisions. |
| [docs/03-mvp-scope-and-business-workflow-specification.md][workflow] | OP-PROD-003 v1.0, proposed. [§2][wf2] defines SCs, [§4][wf4] defines SCRs, [§§5–10][wf5] define WFs, [§11][wf11] interprets PRD business rules, [§12][wf12] defines ACs, and [§16][wf16] lists open decisions. |
| [docs/04-technology-stack-and-engineering-standards-specification.md][tech] | OP-TECH-001 v1.0, proposed. [§6][tech6] clarifies release isolation and persistence. [§14][tech14] specifies evidence gates. |
| [docs/05-engineering-architecture-and-roadmap.md][roadmap] | OP-ARCH-001 v1.0, proposed. [§7.2][arch72] covers navigation, [§10.4][arch104] proposes C sync, [§13 Step 03][arch13] defines the ledger, and [§17][arch17] records open decisions. |
| [docs/verification/step-01-repository-and-specification-baseline.md][audit] and [docs/product/step-02-product-baseline.md][baseline] | Unversioned working records. Step 01 records missing sources and source disagreements. Step 02 is prepared for owner review. Neither is an approval record. |

The original OP-PROD-001 v1.0 and IN3210 Assignment 2 PDF remain unavailable. The missing vision limits reconciliation of product intent, especially learning scope. The missing PDF limits confirmation of academic obligations, including the Smart Search mapping and bonus boundaries. A labels here reflect the PRD and workflow. The two governing drafts are each represented by one copy in the current workspace. [Step 01 governing sources][audit-sources] · [Step 02 product baseline][baseline]

| Family | Definitions in the checkout | v1.0 cross-check in the brief |
|---|---:|---:|
| FR | 30 | 33 |
| NFR | 13 | 13 |
| BR | 10 | 10 |
| SC | 16 | 16 |
| WF | 16 | 16 |
| SCR | 10 | 10 |
| AC | 44 | 44 |

OP-PROD-002 v1.0 §5 contains 7 authentication, 2 navigation, 4 discovery, 2 Details, 5 Smart Search, 6 Favourites, 3 settings and 1 learning FR. The cross-check is three higher. The workspace has no second PRD copy or source identifying additional FRs. The ledger uses the 30 defined IDs. The ten BR codes are defined once in the PRD and elaborated under the same IDs in workflow §11. [PRD §5][prd5] · [Workflow §11][wf11]

## Reading the ledger

A is academic, C is commercial discovery, and F is future. P0 is release-blocking and P1 is deferrable with documented approval. NFR and BR priorities are unspecified. Their applicability reflects the PRD obligation and any stated release-specific qualifier. **Not applicable** means the obligation needs no link in that category. **No screen specified** denotes open screen placement. **No explicit scenario found** appears when the catalogue provides neither an explicit link nor a defensible behavioural scenario.

An unmarked relationship is explicit in the scope row, workflow heading or AC trace. **†** marks a relationship derived from described behaviour. The screen table describes behaviours without citing FR/NFR/BR codes, so its links are derived. The removal state in Details follows WF-08. The Favourites cloud links follow SCR-06’s C sync states. The derived FR-SRCH-02 link to AC-21 follows the reset-to-All behaviour. Backend and artifact evidence can have an explicit or derived scenario link without assigning a screen. Shared accessibility, responsiveness, Unicode and theme presentation link to every specified screen. Each screen remains subject to its own release scope and the theme’s A-P1/C-P0 priority. [Workflow §§2][wf2], [4][wf4] and [12][wf12] · [PRD §§5.5][prd55], [6][prd6] and [9][prd9]

The lookup expands shorthand only when the family is stated or unambiguous. For example, `AUTH-01,03` expands to `FR-AUTH-01` and `FR-AUTH-03`. `FR-FAV-01–03,06` expands to four IDs. A new family prefix starts a new group. All source trace tokens resolved to defined IDs. The open semantic mappings below still need review.

## Forward lookup

Follow a linked SC, WF, SCR or AC to its reverse entry. Read the coverage questions before treating any one AC as the full acceptance scope.

### Authentication and session

| ID | Observable obligation | Release / priority | Scope | Workflows | Screens | Scenarios | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <a id="id-fr-auth-01"></a> **FR-AUTH-01** | Validate login fields locally. Send a request only for valid input. On success enter authenticated navigation and show the actual user name. | A-P0 / C-P0 | [SC-01](#id-sc-01) | [WF-02](#id-wf-02) | [SCR-02](#id-scr-02)† | [AC-01](#id-ac-01), [AC-02](#id-ac-02), [AC-03](#id-ac-03) | [PRD §5.1][prd51] |
| <a id="id-fr-auth-02"></a> **FR-AUTH-02** | Validate registration fields and submit to DummyJSON. Disclose simulation and return to Login without creating a usable account. Document demo credentials for A. | A-P0 | [SC-02](#id-sc-02) | [WF-03](#id-wf-03) | [SCR-02](#id-scr-02)†, [SCR-03](#id-scr-03)† | [AC-04](#id-ac-04) | [PRD §5.1][prd51] |
| <a id="id-fr-auth-03"></a> **FR-AUTH-03** | Store tokens with OS protection. Resolve session before private access on launch. Return invalid sessions to Login and allow safe recovery from transient failure. | A-P0 / C-P0 | [SC-01](#id-sc-01) | [WF-01](#id-wf-01), [WF-02](#id-wf-02) | [SCR-01](#id-scr-01)† | [AC-02](#id-ac-02), [AC-05](#id-ac-05), [AC-06](#id-ac-06), [AC-41](#id-ac-41)† | [PRD §5.1][prd51] |
| <a id="id-fr-auth-04"></a> **FR-AUTH-04** | On logout clear credentials and private state, invalidate pending requests, and reset navigation. Accurately report C remote revocation. | A-P0 / C-P0 | [SC-01](#id-sc-01) | [WF-05](#id-wf-05), [WF-14](#id-wf-14)† | [SCR-07](#id-scr-07)† | [AC-07](#id-ac-07), [AC-08](#id-ac-08), [AC-36](#id-ac-36) | [PRD §5.1][prd51] |
| <a id="id-fr-auth-05"></a> **FR-AUTH-05** | Create a persistent C account, handle duplicate email, verification, resend and expired links, and gate verified capabilities. | C-P0 | [SC-02](#id-sc-02) | [WF-04](#id-wf-04) | [SCR-03](#id-scr-03)†, [SCR-08](#id-scr-08)† | [AC-30](#id-ac-30) | [PRD §5.1][prd51] |
| <a id="id-fr-auth-06"></a> **FR-AUTH-06** | Support C password reset and session expiry/refresh, including rate-limit feedback and responses that avoid account enumeration. | C-P0 | [SC-13](#id-sc-13) | [WF-04](#id-wf-04) | [SCR-02](#id-scr-02)†, [SCR-08](#id-scr-08)† | [AC-31](#id-ac-31) | [PRD §5.1][prd51] |
| <a id="id-fr-auth-07"></a> **FR-AUTH-07** | Confirm and reauthenticate C deletion. Initiate owned-data purge, revoke sessions and report status and retention exceptions. | C-P0 | [SC-13](#id-sc-13) | [WF-12](#id-wf-12)†, [WF-15](#id-wf-15) | [SCR-09](#id-scr-09)† | [AC-37](#id-ac-37), [AC-43](#id-ac-43) | [PRD §5.1][prd51] |

### Navigation, discovery and Details

| ID | Observable obligation | Release / priority | Scope | Workflows | Screens | Scenarios | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <a id="id-fr-nav-01"></a> **FR-NAV-01** | Separate auth and private flows. Provide Home and Favourites bottom tabs and a Home-to-Details stack. Type route params and pass only article ID to Details. | A-P0 / C-P0 | [SC-03](#id-sc-03) | [WF-08](#id-wf-08)† | [SCR-02](#id-scr-02)†, [SCR-03](#id-scr-03)†, [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)†, [SCR-06](#id-scr-06)† | [AC-14](#id-ac-14) | [PRD §5.2][prd52] |
| <a id="id-fr-nav-02"></a> **FR-NAV-02** | Open the same Details experience from Favourites and preserve the originating list and search state on ordinary Back. | A-P0 / C-P0 | [SC-03](#id-sc-03) | [WF-08](#id-wf-08), [WF-09](#id-wf-09)†, [WF-11](#id-wf-11)† | [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)†, [SCR-06](#id-scr-06)† | [AC-15](#id-ac-15) | [PRD §5.2][prd52] |
| <a id="id-fr-disc-01"></a> **FR-DISC-01** | Load live public space news on Home. Show title, summary or status, image or fallback, and known publisher/date. Tolerate bad optional fields. | A-P0 / C-P0 | [SC-04](#id-sc-04) | [WF-06](#id-wf-06) | [SCR-04](#id-scr-04)† | [AC-09](#id-ac-09) | [PRD §5.2][prd52] |
| <a id="id-fr-disc-02"></a> **FR-DISC-02** | Distinguish loading, successful empty and failed requests. Offer retry and retain usable data with visible progress during background refresh. | A-P0 / C-P0 | [SC-04](#id-sc-04) | [WF-06](#id-wf-06) | [SCR-04](#id-scr-04)† | [AC-10](#id-ac-10), [AC-11](#id-ac-11) | [PRD §5.2][prd52] |
| <a id="id-fr-disc-03"></a> **FR-DISC-03** | Support pull-to-refresh and pagination, deduplicate pages and IDs, and retry without losing current items. | A-P1 / C-P0 | [SC-05](#id-sc-05) | [WF-07](#id-wf-07) | [SCR-04](#id-scr-04)† | [AC-12](#id-ac-12), [AC-13](#id-ac-13) | [PRD §5.2][prd52] |
| <a id="id-fr-disc-04"></a> **FR-DISC-04** | Show permitted last-successful feed data offline with freshness timestamp and refresh on reconnect. | A-P1 / C-P0 | [SC-06](#id-sc-06) | [WF-13](#id-wf-13) | [SCR-04](#id-scr-04)† | [AC-22](#id-ac-22), [AC-29](#id-ac-29) | [PRD §5.2][prd52] |
| <a id="id-fr-det-01"></a> **FR-DET-01** | Independently fetch Details by ID even when cache is available. Show article metadata and favourite state. Handle missing items, failure and retry. | A-P0 / C-P0 | [SC-07](#id-sc-07) | [WF-08](#id-wf-08), [WF-11](#id-wf-11)† | [SCR-05](#id-scr-05)† | [AC-14](#id-ac-14), [AC-16](#id-ac-16) | [PRD §5.2][prd52] |
| <a id="id-fr-det-02"></a> **FR-DET-02** | Open the original through safe HTTP(S), handle invalid links gracefully and present the API summary as a summary. | A-P0 / C-P0 | [SC-07](#id-sc-07) | [WF-08](#id-wf-08) | [SCR-05](#id-scr-05)† | [AC-16](#id-ac-16) | [PRD §5.2][prd52] |

### Smart Search

| ID | Observable obligation | Release / priority | Scope | Workflows | Screens | Scenarios | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <a id="id-fr-srch-01"></a> **FR-SRCH-01** | Trim keyword and debounce after the latest keystroke. Proposed delay is 500 ms. Rapid typing produces one final request for an uncached term. | A-P0 / C-P0 | [SC-08](#id-sc-08) | [WF-09](#id-wf-09) | [SCR-04](#id-scr-04)† | [AC-17](#id-ac-17) | [PRD §5.3][prd53] |
| <a id="id-fr-srch-02"></a> **FR-SRCH-02** | Show supported publisher chips and All with selected/reset state. Combine publisher and keyword, resetting pagination on either change. | A-P0 / C-P0 | [SC-08](#id-sc-08) | [WF-09](#id-wf-09) | [SCR-04](#id-scr-04)† | [AC-18](#id-ac-18), [AC-21](#id-ac-21)† | [PRD §5.3][prd53] |
| <a id="id-fr-srch-03"></a> **FR-SRCH-03** | Distinguish search loading, failure and successful zero results. Offer clear/reset after zero results. | A-P0 / C-P0 | [SC-08](#id-sc-08) | [WF-09](#id-wf-09) | [SCR-04](#id-scr-04)† | [AC-20](#id-ac-20) | [PRD §5.3][prd53] |
| <a id="id-fr-srch-04"></a> **FR-SRCH-04** | Keep older responses from replacing newer results. Clearing restores browse and resetting filters selects All. | A-P0 / C-P0 | [SC-08](#id-sc-08) | [WF-09](#id-wf-09) | [SCR-04](#id-scr-04)† | [AC-19](#id-ac-19), [AC-21](#id-ac-21) | [PRD §5.3][prd53] |
| <a id="id-fr-srch-05"></a> **FR-SRCH-05** | Keep search controls labelled and usable with keyboard, large text and narrow displays. Explicitly communicate offline search limits. | A-P1 / C-P0 | [SC-09](#id-sc-09) | [WF-09](#id-wf-09), [WF-13](#id-wf-13) | [SCR-04](#id-scr-04)† | [AC-22](#id-ac-22), [AC-40](#id-ac-40)† | [PRD §5.3][prd53] |

### Favourites

| ID | Observable obligation | Release / priority | Scope | Workflows | Screens | Scenarios | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <a id="id-fr-fav-01"></a> **FR-FAV-01** | Add/remove from Home and Details. Update visible views together and keep at most one item per user. | A-P0 / C-P0 | [SC-10](#id-sc-10) | [WF-10](#id-wf-10) | [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)† | [AC-23](#id-ac-23), [AC-24](#id-ac-24) | [PRD §5.4][prd54] |
| <a id="id-fr-fav-02"></a> **FR-FAV-02** | List and remove saves in Favourites. Open Details by ID and provide a discovery action in an empty library. | A-P0 / C-P0 | [SC-10](#id-sc-10) | [WF-10](#id-wf-10), [WF-11](#id-wf-11) | [SCR-06](#id-scr-06)† | [AC-15](#id-ac-15)†, [AC-23](#id-ac-23) | [PRD §5.4][prd54] |
| <a id="id-fr-fav-03"></a> **FR-FAV-03** | Restore locally persisted favourites for the same stable identity after restart. Isolate accounts and show recoverable storage failure. | A-P0 / C-P0 | [SC-10](#id-sc-10) | [WF-01](#id-wf-01), [WF-10](#id-wf-10), [WF-11](#id-wf-11) | [SCR-01](#id-scr-01)†, [SCR-06](#id-scr-06)† | [AC-05](#id-ac-05), [AC-24](#id-ac-24), [AC-25](#id-ac-25), [AC-26](#id-ac-26) | [PRD §5.4][prd54] |
| <a id="id-fr-fav-04"></a> **FR-FAV-04** | Retrieve the cloud library on another device. Enforce ownership on every server read/write and make retry duplicate-safe. | C-P0 | [SC-11](#id-sc-11) | [WF-12](#id-wf-12) | [SCR-06](#id-scr-06)† | [AC-32](#id-ac-32), [AC-34](#id-ac-34), [AC-35](#id-ac-35)† | [PRD §5.4][prd54] |
| <a id="id-fr-fav-05"></a> **FR-FAV-05** | Queue offline changes durably and reconcile on reconnect. Display pending/failed states. Ordering, idempotent operation IDs and explicit removals are proposed. | C-P0 | [SC-11](#id-sc-11) | [WF-12](#id-wf-12), [WF-13](#id-wf-13)† | [SCR-06](#id-scr-06)† | [AC-33](#id-ac-33), [AC-34](#id-ac-34), [AC-36](#id-ac-36), [AC-43](#id-ac-43) | [PRD §5.4][prd54] |
| <a id="id-fr-fav-06"></a> **FR-FAV-06** | Keep only permitted metadata or identifiers for provider-removed articles, show unavailable status and allow removal. | A-P0 / C-P0 | [SC-10](#id-sc-10) | [WF-08](#id-wf-08)†, [WF-11](#id-wf-11) | [SCR-05](#id-scr-05)†, [SCR-06](#id-scr-06)† | [AC-27](#id-ac-27) | [PRD §5.4][prd54] |

### Settings and learning

| ID | Observable obligation | Release / priority | Scope | Workflows | Screens | Scenarios | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <a id="id-fr-set-01"></a> **FR-SET-01** | Display the actual authenticated user name in the header or profile and expose logout. | A-P0 / C-P0 | [SC-01](#id-sc-01) | [WF-02](#id-wf-02), [WF-05](#id-wf-05)†, [WF-14](#id-wf-14) | [SCR-04](#id-scr-04)†, [SCR-07](#id-scr-07)† | [AC-02](#id-ac-02) | [PRD §5.5][prd55] |
| <a id="id-fr-set-02"></a> **FR-SET-02** | Persist explicit light/dark selection and restore it across screens, navigation and system bars after restart. | A-P1 / C-P0 | [SC-12](#id-sc-12) | [WF-01](#id-wf-01), [WF-14](#id-wf-14) | [SCR-01](#id-scr-01)†, [SCR-02](#id-scr-02)†, [SCR-03](#id-scr-03)†, [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)†, [SCR-06](#id-scr-06)†, [SCR-07](#id-scr-07)†, [SCR-08](#id-scr-08)†, [SCR-09](#id-scr-09)†, [SCR-10](#id-scr-10)† | [AC-28](#id-ac-28) | [PRD §5.5][prd55] |
| <a id="id-fr-set-03"></a> **FR-SET-03** | Provide C privacy policy, terms, support and deletion access, and applicable consent or analytics controls. | C-P0 | [SC-14](#id-sc-14) | [WF-15](#id-wf-15) | [SCR-07](#id-scr-07)†, [SCR-09](#id-scr-09)†, [SCR-10](#id-scr-10)† | [AC-38](#id-ac-38) | [PRD §5.5][prd55] |
| <a id="id-fr-learn-01"></a> **FR-LEARN-01** | If separately approved, test short editorially reviewed context for selected discoveries with references. Keep full lessons and AI claims outside this experiment. | C-P1 / F (see [PRD §4][prd4]) | [SC-15](#id-sc-15) | [WF-16](#id-wf-16) | No screen specified | [AC-39](#id-ac-39) | [PRD §5.5][prd55] |

### Non-functional requirements

| ID | Observable obligation | Release / priority | Scope | Workflows | Screens | Scenarios | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <a id="id-nfr-01"></a> **NFR-01** | Keep persisted tokens protected and shipped secrets absent, resolve known exploitable critical vulnerabilities and pass C authorisation negatives. | A/C, C authorisation negatives. Priority unspecified | [SC-16](#id-sc-16) | Not applicable | Not applicable | [AC-35](#id-ac-35), [AC-41](#id-ac-41) | [PRD §9][prd9] |
| <a id="id-nfr-02"></a> **NFR-02** | Minimise personal data, document purpose, retention and deletion, and keep credentials and excess personal data out of C telemetry. | A/C, C telemetry controls. Priority unspecified | [SC-13](#id-sc-13)†, [SC-14](#id-sc-14)†, [SC-16](#id-sc-16) | [WF-15](#id-wf-15)† | [SCR-09](#id-scr-09)†, [SCR-10](#id-scr-10)† | [AC-37](#id-ac-37)†, [AC-41](#id-ac-41) | [PRD §9][prd9] |
| <a id="id-nfr-03"></a> **NFR-03** | Meet 48 dp Android / 44 pt iOS touch targets and 4.5:1 normal / 3:1 large-text contrast targets. Label controls and verify focus, non-colour states and large text. | A/C, platform targets where applicable. Priority unspecified | [SC-09](#id-sc-09), [SC-16](#id-sc-16) | [WF-02](#id-wf-02)†, [WF-09](#id-wf-09)†, [WF-14](#id-wf-14)† | [SCR-01](#id-scr-01)†, [SCR-02](#id-scr-02)†, [SCR-03](#id-scr-03)†, [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)†, [SCR-06](#id-scr-06)†, [SCR-07](#id-scr-07)†, [SCR-08](#id-scr-08)†, [SCR-09](#id-scr-09)†, [SCR-10](#id-scr-10)† | [AC-40](#id-ac-40) | [PRD §9][prd9] |
| <a id="id-nfr-04"></a> **NFR-04** | Verify small/large Android and iOS viewports and keyboard access. Use Feather icons and central theme tokens. | A/C, supported platform viewports. Priority unspecified | [SC-09](#id-sc-09), [SC-16](#id-sc-16) | Not applicable | [SCR-01](#id-scr-01)†, [SCR-02](#id-scr-02)†, [SCR-03](#id-scr-03)†, [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)†, [SCR-06](#id-scr-06)†, [SCR-07](#id-scr-07)†, [SCR-08](#id-scr-08)†, [SCR-09](#id-scr-09)†, [SCR-10](#id-scr-10)† | [AC-40](#id-ac-40) | [PRD §9][prd9] |
| <a id="id-nfr-05"></a> **NFR-05** | Measure release-mode startup on the named physical Android device. Proposed median is ≤3 s to usable shell. Record p95 and network readiness separately. | A/C, Android reference measurement. Priority unspecified | [SC-16](#id-sc-16) | Not applicable | [SCR-01](#id-scr-01)† | [AC-44](#id-ac-44) | [PRD §9][prd9] |
| <a id="id-nfr-06"></a> **NFR-06** | Measure frame drops and memory in lists, Details and search against the 60 Hz target. Bound list and cache growth. | A/C. Priority unspecified | [SC-16](#id-sc-16) | Not applicable | [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)†, [SCR-06](#id-scr-06)† | [AC-44](#id-ac-44) | [PRD §9][prd9] |
| <a id="id-nfr-07"></a> **NFR-07** | Recover safely from network, data, session and storage failures without restart data loss. Measure the C 99.9% post-launch crash-free target with adequate samples. | A/C, crash-free target is C post-launch. Priority unspecified | [SC-16](#id-sc-16) | [WF-01](#id-wf-01)†, [WF-02](#id-wf-02)†, [WF-13](#id-wf-13) | [SCR-01](#id-scr-01)† | [AC-03](#id-ac-03), [AC-22](#id-ac-22)†, [AC-25](#id-ac-25)†, [AC-29](#id-ac-29)†, [AC-44](#id-ac-44) | [PRD §9][prd9] |
| <a id="id-nfr-08"></a> **NFR-08** | Use strict TypeScript, feature modules and clear layer separation. Require clean type and ESLint checks. | A/C. Priority unspecified | [SC-16](#id-sc-16) | Not applicable | Not applicable | [AC-44](#id-ac-44) | [PRD §9][prd9] |
| <a id="id-nfr-09"></a> **NFR-09** | Use at least three meaningful Jest or Maestro tests in A and integration, component, E2E and isolation checks in C. Proposed line coverage is ≥80% overall and ≥90% for critical logic. | A/C, distinct suites by release. Priority unspecified | [SC-16](#id-sc-16) | Not applicable | Not applicable | [AC-44](#id-ac-44) | [PRD §9][prd9] |
| <a id="id-nfr-10"></a> **NFR-10** | Choose supported OS versions from compatibility evidence. Verify Android release physically and require an actual iOS build and device check for iOS C. | A/C, Android release and iOS C verification. Priority unspecified | [SC-16](#id-sc-16) | Not applicable | Not applicable | [AC-44](#id-ac-44) | [PRD §9][prd9] |
| <a id="id-nfr-11"></a> **NFR-11** | Use redacted structured errors and feasible request correlation. Verify C crash reporting, alert ownership and the recovery runbook. | A/C, C crash and operations evidence. Priority unspecified | [SC-16](#id-sc-16) | [WF-13](#id-wf-13)† | Not applicable | [AC-44](#id-ac-44) | [PRD §9][prd9] |
| <a id="id-nfr-12"></a> **NFR-12** | Reproduce locked clean installs/builds, enforce CI lint/types/tests, isolate environments, protect signing, version releases and plan rollback. | A/C. Priority unspecified | [SC-16](#id-sc-16) | Not applicable | Not applicable | [AC-42](#id-ac-42)†, [AC-44](#id-ac-44) | [PRD §9][prd9] |
| <a id="id-nfr-13"></a> **NFR-13** | Attribute discovery and Details, use reviewed references for learning content, avoid misleading claims and provide C reporting/correction. | A/C discovery, C correction and C-P1/F editorial use when delivered. Priority unspecified | [SC-15](#id-sc-15)†, [SC-16](#id-sc-16) | [WF-16](#id-wf-16)† | [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)† | [AC-09](#id-ac-09)†, [AC-39](#id-ac-39)† | [PRD §9][prd9] |

### Business rules

| ID | Observable obligation | Release / priority | Scope | Workflows | Screens | Scenarios | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <a id="id-br-01"></a> **BR-01** | Isolate A and C authentication configurations. Keep DummyJSON auth, demo credentials and academic bypass out of C artifacts. | A/C isolation, artifact check applies to C. Priority unspecified | [SC-16](#id-sc-16)† | Not applicable | Not applicable | [AC-42](#id-ac-42) | [PRD §6][prd6] |
| <a id="id-br-02"></a> **BR-02** | Identify favourites by user and namespaced content ID. Repeated add is idempotent. | A/C. Priority unspecified | [SC-10](#id-sc-10)† | [WF-10](#id-wf-10)†, [WF-12](#id-wf-12)† | [SCR-06](#id-scr-06)† | [AC-23](#id-ac-23)† | [PRD §6][prd6] |
| <a id="id-br-03"></a> **BR-03** | Enforce C data ownership in trusted backend policy. | C. Priority unspecified | [SC-11](#id-sc-11)† | [WF-12](#id-wf-12)†, [WF-15](#id-wf-15)† | Not applicable | [AC-35](#id-ac-35), [AC-43](#id-ac-43)† | [PRD §6][prd6] |
| <a id="id-br-04"></a> **BR-04** | Restore local favourites only for the same verified identity and hide private data on logout. Purge C local/server data on deletion under policy. | A/C, deletion applies to C. Priority unspecified | [SC-01](#id-sc-01)†, [SC-10](#id-sc-10)†, [SC-13](#id-sc-13)† | [WF-01](#id-wf-01)†, [WF-05](#id-wf-05), [WF-11](#id-wf-11)†, [WF-12](#id-wf-12)†, [WF-15](#id-wf-15)† | [SCR-01](#id-scr-01)†, [SCR-06](#id-scr-06)† | [AC-05](#id-ac-05)†, [AC-07](#id-ac-07), [AC-26](#id-ac-26), [AC-37](#id-ac-37)†, [AC-43](#id-ac-43)† | [PRD §6][prd6] |
| <a id="id-br-05"></a> **BR-05** | Keep empty, error, loading and stale/offline states distinct. | A/C. Priority unspecified | [SC-04](#id-sc-04)†, [SC-06](#id-sc-06)†, [SC-08](#id-sc-08)† | [WF-06](#id-wf-06)†, [WF-09](#id-wf-09)†, [WF-13](#id-wf-13)† | [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)†, [SCR-06](#id-scr-06)† | [AC-10](#id-ac-10)†, [AC-11](#id-ac-11)†, [AC-20](#id-ac-20)†, [AC-22](#id-ac-22)†, [AC-29](#id-ac-29)† | [PRD §6][prd6] |
| <a id="id-br-06"></a> **BR-06** | Store and show attribution. Use only known authors, dates and scientific facts. | A/C. Priority unspecified | [SC-04](#id-sc-04)†, [SC-07](#id-sc-07)† | [WF-06](#id-wf-06)†, [WF-08](#id-wf-08)† | [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)† | [AC-09](#id-ac-09)† | [PRD §6][prd6] |
| <a id="id-br-07"></a> **BR-07** | Review C display and caching rights. Treat publisher full text and image rights as separate from API access. | A/C content boundary, C rights review. Priority unspecified | [SC-06](#id-sc-06)† | [WF-11](#id-wf-11)†, [WF-13](#id-wf-13)† | [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)†, [SCR-06](#id-scr-06)† | [AC-22](#id-ac-22)†, [AC-29](#id-ac-29)† | [PRD §6][prd6] |
| <a id="id-br-08"></a> **BR-08** | Use English-first UI and preserve Unicode in user and source data. | A/C. Priority unspecified | Not applicable | Not applicable | [SCR-01](#id-scr-01)†, [SCR-02](#id-scr-02)†, [SCR-03](#id-scr-03)†, [SCR-04](#id-scr-04)†, [SCR-05](#id-scr-05)†, [SCR-06](#id-scr-06)†, [SCR-07](#id-scr-07)†, [SCR-08](#id-scr-08)†, [SCR-09](#id-scr-09)†, [SCR-10](#id-scr-10)† | No explicit scenario found | [PRD §6][prd6] |
| <a id="id-br-09"></a> **BR-09** | Exclude premium entitlements, payment collection and advertising SDKs from initial releases. | A/C initial releases. Priority unspecified | Not applicable | Not applicable | Not applicable | No explicit scenario found | [PRD §6][prd6] |
| <a id="id-br-10"></a> **BR-10** | Keep secrets out of public source and redact personal data and tokens from logs, screenshots, analytics and crash reports. | A/C. Priority unspecified | [SC-16](#id-sc-16)† | Not applicable | Not applicable | [AC-41](#id-ac-41) | [PRD §6][prd6] |

## Reverse lookup

Each entry links back to the governing obligation. Section references identify the catalogue or scope table. The WF names link to their individual source headings.

### Scope items · [Workflow §2][wf2]

| ID | Behaviour | Requirements |
| --- | --- | --- |
| <a id="id-sc-01"></a> **SC-01** | Login, secure session, logout, user identity | [FR-AUTH-01](#id-fr-auth-01), [FR-AUTH-03](#id-fr-auth-03), [FR-AUTH-04](#id-fr-auth-04), [FR-SET-01](#id-fr-set-01), [BR-04](#id-br-04)† |
| <a id="id-sc-02"></a> **SC-02** | Registration | [FR-AUTH-02](#id-fr-auth-02), [FR-AUTH-05](#id-fr-auth-05) |
| <a id="id-sc-03"></a> **SC-03** | Typed auth/main navigation, Home and Favourites tabs, Details | [FR-NAV-01](#id-fr-nav-01), [FR-NAV-02](#id-fr-nav-02) |
| <a id="id-sc-04"></a> **SC-04** | Discovery cards, source/date, loading/empty/error/retry | [FR-DISC-01](#id-fr-disc-01), [FR-DISC-02](#id-fr-disc-02), [BR-05](#id-br-05)†, [BR-06](#id-br-06)† |
| <a id="id-sc-05"></a> **SC-05** | Pagination and pull-to-refresh | [FR-DISC-03](#id-fr-disc-03) |
| <a id="id-sc-06"></a> **SC-06** | Cached content and offline recovery | [FR-DISC-04](#id-fr-disc-04), [BR-05](#id-br-05)†, [BR-07](#id-br-07)† |
| <a id="id-sc-07"></a> **SC-07** | Independently fetched Details and original source link | [FR-DET-01](#id-fr-det-01), [FR-DET-02](#id-fr-det-02), [BR-06](#id-br-06)† |
| <a id="id-sc-08"></a> **SC-08** | Debounced search, publisher chips, empty state, stale response protection | [FR-SRCH-01](#id-fr-srch-01), [FR-SRCH-02](#id-fr-srch-02), [FR-SRCH-03](#id-fr-srch-03), [FR-SRCH-04](#id-fr-srch-04), [BR-05](#id-br-05)† |
| <a id="id-sc-09"></a> **SC-09** | Enhanced search accessibility/offline communication | [FR-SRCH-05](#id-fr-srch-05), [NFR-03](#id-nfr-03), [NFR-04](#id-nfr-04) |
| <a id="id-sc-10"></a> **SC-10** | Local favourites, user isolation, missing content handling | [FR-FAV-01](#id-fr-fav-01), [FR-FAV-02](#id-fr-fav-02), [FR-FAV-03](#id-fr-fav-03), [FR-FAV-06](#id-fr-fav-06), [BR-02](#id-br-02)†, [BR-04](#id-br-04)† |
| <a id="id-sc-11"></a> **SC-11** | Cloud library and offline mutation reconciliation | [FR-FAV-04](#id-fr-fav-04), [FR-FAV-05](#id-fr-fav-05), [BR-03](#id-br-03)† |
| <a id="id-sc-12"></a> **SC-12** | Persistent light/dark mode | [FR-SET-02](#id-fr-set-02) |
| <a id="id-sc-13"></a> **SC-13** | Real account recovery and deletion | [FR-AUTH-06](#id-fr-auth-06), [FR-AUTH-07](#id-fr-auth-07), [NFR-02](#id-nfr-02)†, [BR-04](#id-br-04)† |
| <a id="id-sc-14"></a> **SC-14** | Privacy, terms, support and required consent | [FR-SET-03](#id-fr-set-03), [NFR-02](#id-nfr-02)† |
| <a id="id-sc-15"></a> **SC-15** | Reviewed contextual learning experiment | [FR-LEARN-01](#id-fr-learn-01), [NFR-13](#id-nfr-13)† |
| <a id="id-sc-16"></a> **SC-16** | Engineering, accessibility, security and release gates | [NFR-01](#id-nfr-01), [NFR-02](#id-nfr-02), [NFR-03](#id-nfr-03), [NFR-04](#id-nfr-04), [NFR-05](#id-nfr-05), [NFR-06](#id-nfr-06), [NFR-07](#id-nfr-07), [NFR-08](#id-nfr-08), [NFR-09](#id-nfr-09), [NFR-10](#id-nfr-10), [NFR-11](#id-nfr-11), [NFR-12](#id-nfr-12), [NFR-13](#id-nfr-13), [BR-01](#id-br-01)†, [BR-10](#id-br-10)† |

### Workflows · [Workflow §§5–10][wf5]

| ID | Behaviour | Requirements |
| --- | --- | --- |
| <a id="id-wf-01"></a> **WF-01** | [Cold start and session restoration][source-wf-01] | [FR-AUTH-03](#id-fr-auth-03), [FR-FAV-03](#id-fr-fav-03), [FR-SET-02](#id-fr-set-02), [NFR-07](#id-nfr-07)†, [BR-04](#id-br-04)† |
| <a id="id-wf-02"></a> **WF-02** | [Login][source-wf-02] | [FR-AUTH-01](#id-fr-auth-01), [FR-AUTH-03](#id-fr-auth-03), [FR-SET-01](#id-fr-set-01), [NFR-03](#id-nfr-03)†, [NFR-07](#id-nfr-07)† |
| <a id="id-wf-03"></a> **WF-03** | [Academic simulated registration][source-wf-03] | [FR-AUTH-02](#id-fr-auth-02) |
| <a id="id-wf-04"></a> **WF-04** | [Commercial registration, verification and recovery][source-wf-04] | [FR-AUTH-05](#id-fr-auth-05), [FR-AUTH-06](#id-fr-auth-06) |
| <a id="id-wf-05"></a> **WF-05** | [Logout][source-wf-05] | [FR-AUTH-04](#id-fr-auth-04), [FR-SET-01](#id-fr-set-01)†, [BR-04](#id-br-04) |
| <a id="id-wf-06"></a> **WF-06** | [Browse the discovery feed][source-wf-06] | [FR-DISC-01](#id-fr-disc-01), [FR-DISC-02](#id-fr-disc-02), [BR-05](#id-br-05)†, [BR-06](#id-br-06)† |
| <a id="id-wf-07"></a> **WF-07** | [Refresh and pagination][source-wf-07] | [FR-DISC-03](#id-fr-disc-03) |
| <a id="id-wf-08"></a> **WF-08** | [Article details and source link][source-wf-08] | [FR-NAV-01](#id-fr-nav-01)†, [FR-NAV-02](#id-fr-nav-02), [FR-DET-01](#id-fr-det-01), [FR-DET-02](#id-fr-det-02), [FR-FAV-06](#id-fr-fav-06)†, [BR-06](#id-br-06)† |
| <a id="id-wf-09"></a> **WF-09** | [Search and publisher filtering][source-wf-09] | [FR-NAV-02](#id-fr-nav-02)†, [FR-SRCH-01](#id-fr-srch-01), [FR-SRCH-02](#id-fr-srch-02), [FR-SRCH-03](#id-fr-srch-03), [FR-SRCH-04](#id-fr-srch-04), [FR-SRCH-05](#id-fr-srch-05), [NFR-03](#id-nfr-03)†, [BR-05](#id-br-05)† |
| <a id="id-wf-10"></a> **WF-10** | [Save/remove and persistence][source-wf-10] | [FR-FAV-01](#id-fr-fav-01), [FR-FAV-02](#id-fr-fav-02), [FR-FAV-03](#id-fr-fav-03), [BR-02](#id-br-02)† |
| <a id="id-wf-11"></a> **WF-11** | [Restore library and unavailable content][source-wf-11] | [FR-NAV-02](#id-fr-nav-02)†, [FR-DET-01](#id-fr-det-01)†, [FR-FAV-02](#id-fr-fav-02), [FR-FAV-03](#id-fr-fav-03), [FR-FAV-06](#id-fr-fav-06), [BR-04](#id-br-04)†, [BR-07](#id-br-07)† |
| <a id="id-wf-12"></a> **WF-12** | [Commercial cloud synchronisation][source-wf-12] | [FR-AUTH-07](#id-fr-auth-07)†, [FR-FAV-04](#id-fr-fav-04), [FR-FAV-05](#id-fr-fav-05), [BR-02](#id-br-02)†, [BR-03](#id-br-03)†, [BR-04](#id-br-04)† |
| <a id="id-wf-13"></a> **WF-13** | [Connectivity and cache][source-wf-13] | [FR-DISC-04](#id-fr-disc-04), [FR-SRCH-05](#id-fr-srch-05), [FR-FAV-05](#id-fr-fav-05)†, [NFR-07](#id-nfr-07), [NFR-11](#id-nfr-11)†, [BR-05](#id-br-05)†, [BR-07](#id-br-07)† |
| <a id="id-wf-14"></a> **WF-14** | [Theme and profile][source-wf-14] | [FR-AUTH-04](#id-fr-auth-04)†, [FR-SET-01](#id-fr-set-01), [FR-SET-02](#id-fr-set-02), [NFR-03](#id-nfr-03)† |
| <a id="id-wf-15"></a> **WF-15** | [Commercial privacy and deletion][source-wf-15] | [FR-AUTH-07](#id-fr-auth-07), [FR-SET-03](#id-fr-set-03), [NFR-02](#id-nfr-02)†, [BR-03](#id-br-03)†, [BR-04](#id-br-04)† |
| <a id="id-wf-16"></a> **WF-16** | [Optional contextual learning experiment][source-wf-16] | [FR-LEARN-01](#id-fr-learn-01), [NFR-13](#id-nfr-13)† |

### Screens · [Workflow §4][wf4]

| ID | Behaviour | Requirements |
| --- | --- | --- |
| <a id="id-scr-01"></a> **SCR-01** | Launch/session (A/C). Resolve session and hydrate permitted local state. | [FR-AUTH-03](#id-fr-auth-03)†, [FR-FAV-03](#id-fr-fav-03)†, [FR-SET-02](#id-fr-set-02)†, [NFR-03](#id-nfr-03)†, [NFR-04](#id-nfr-04)†, [NFR-05](#id-nfr-05)†, [NFR-07](#id-nfr-07)†, [BR-04](#id-br-04)†, [BR-08](#id-br-08)† |
| <a id="id-scr-02"></a> **SCR-02** | Login (A/C). Validate sign-in and provide registration and C recovery entry. | [FR-AUTH-01](#id-fr-auth-01)†, [FR-AUTH-02](#id-fr-auth-02)†, [FR-AUTH-06](#id-fr-auth-06)†, [FR-NAV-01](#id-fr-nav-01)†, [FR-SET-02](#id-fr-set-02)†, [NFR-03](#id-nfr-03)†, [NFR-04](#id-nfr-04)†, [BR-08](#id-br-08)† |
| <a id="id-scr-03"></a> **SCR-03** | Register (A/C). A simulation or C account creation. | [FR-AUTH-02](#id-fr-auth-02)†, [FR-AUTH-05](#id-fr-auth-05)†, [FR-NAV-01](#id-fr-nav-01)†, [FR-SET-02](#id-fr-set-02)†, [NFR-03](#id-nfr-03)†, [NFR-04](#id-nfr-04)†, [BR-08](#id-br-08)† |
| <a id="id-scr-04"></a> **SCR-04** | Home (A/C). Live feed, search, filters, name/profile entry and favourite actions. | [FR-NAV-01](#id-fr-nav-01)†, [FR-NAV-02](#id-fr-nav-02)†, [FR-DISC-01](#id-fr-disc-01)†, [FR-DISC-02](#id-fr-disc-02)†, [FR-DISC-03](#id-fr-disc-03)†, [FR-DISC-04](#id-fr-disc-04)†, [FR-SRCH-01](#id-fr-srch-01)†, [FR-SRCH-02](#id-fr-srch-02)†, [FR-SRCH-03](#id-fr-srch-03)†, [FR-SRCH-04](#id-fr-srch-04)†, [FR-SRCH-05](#id-fr-srch-05)†, [FR-FAV-01](#id-fr-fav-01)†, [FR-SET-01](#id-fr-set-01)†, [FR-SET-02](#id-fr-set-02)†, [NFR-03](#id-nfr-03)†, [NFR-04](#id-nfr-04)†, [NFR-06](#id-nfr-06)†, [NFR-13](#id-nfr-13)†, [BR-05](#id-br-05)†, [BR-06](#id-br-06)†, [BR-07](#id-br-07)†, [BR-08](#id-br-08)† |
| <a id="id-scr-05"></a> **SCR-05** | Details (A/C). Shared Details by ID from Home or Favourites. Article source and favourite state. | [FR-NAV-01](#id-fr-nav-01)†, [FR-NAV-02](#id-fr-nav-02)†, [FR-DET-01](#id-fr-det-01)†, [FR-DET-02](#id-fr-det-02)†, [FR-FAV-01](#id-fr-fav-01)†, [FR-FAV-06](#id-fr-fav-06)†, [FR-SET-02](#id-fr-set-02)†, [NFR-03](#id-nfr-03)†, [NFR-04](#id-nfr-04)†, [NFR-06](#id-nfr-06)†, [NFR-13](#id-nfr-13)†, [BR-05](#id-br-05)†, [BR-06](#id-br-06)†, [BR-07](#id-br-07)†, [BR-08](#id-br-08)† |
| <a id="id-scr-06"></a> **SCR-06** | Favourites (A/C). Saved library, removal, Details entry and C sync state. | [FR-NAV-01](#id-fr-nav-01)†, [FR-NAV-02](#id-fr-nav-02)†, [FR-FAV-02](#id-fr-fav-02)†, [FR-FAV-03](#id-fr-fav-03)†, [FR-FAV-04](#id-fr-fav-04)†, [FR-FAV-05](#id-fr-fav-05)†, [FR-FAV-06](#id-fr-fav-06)†, [FR-SET-02](#id-fr-set-02)†, [NFR-03](#id-nfr-03)†, [NFR-04](#id-nfr-04)†, [NFR-06](#id-nfr-06)†, [BR-02](#id-br-02)†, [BR-04](#id-br-04)†, [BR-05](#id-br-05)†, [BR-07](#id-br-07)†, [BR-08](#id-br-08)† |
| <a id="id-scr-07"></a> **SCR-07** | Profile/settings (A/C). Name, logout, theme if delivered, and C account/support entry. Screen placement is flexible. | [FR-AUTH-04](#id-fr-auth-04)†, [FR-SET-01](#id-fr-set-01)†, [FR-SET-02](#id-fr-set-02)†, [FR-SET-03](#id-fr-set-03)†, [NFR-03](#id-nfr-03)†, [NFR-04](#id-nfr-04)†, [BR-08](#id-br-08)† |
| <a id="id-scr-08"></a> **SCR-08** | Verification/recovery (C). Account verification, resend and password recovery. | [FR-AUTH-05](#id-fr-auth-05)†, [FR-AUTH-06](#id-fr-auth-06)†, [FR-SET-02](#id-fr-set-02)†, [NFR-03](#id-nfr-03)†, [NFR-04](#id-nfr-04)†, [BR-08](#id-br-08)† |
| <a id="id-scr-09"></a> **SCR-09** | Account deletion (C). Confirmation, reauthentication and deletion state. | [FR-AUTH-07](#id-fr-auth-07)†, [FR-SET-02](#id-fr-set-02)†, [FR-SET-03](#id-fr-set-03)†, [NFR-02](#id-nfr-02)†, [NFR-03](#id-nfr-03)†, [NFR-04](#id-nfr-04)†, [BR-08](#id-br-08)† |
| <a id="id-scr-10"></a> **SCR-10** | Legal/support (C). Privacy notices, terms, support and applicable consent. | [FR-SET-02](#id-fr-set-02)†, [FR-SET-03](#id-fr-set-03)†, [NFR-02](#id-nfr-02)†, [NFR-03](#id-nfr-03)†, [NFR-04](#id-nfr-04)†, [BR-08](#id-br-08)† |

### Acceptance scenarios · [Workflow §12][wf12]

The release column reproduces the catalogue’s scope. C scenario priorities follow the linked requirement. A-P1 applies only when that work is delivered.

#### Accounts, discovery and Details

| ID | Release | Behaviour | Requirements |
| --- | --- | --- | --- |
| <a id="id-ac-01"></a> **AC-01** | A/C | Blank required login fields → submit → inline errors, zero network calls | [FR-AUTH-01](#id-fr-auth-01) |
| <a id="id-ac-02"></a> **AC-02** | A/C | Valid credentials → login → secure persistence, Home and actual user name | [FR-AUTH-01](#id-fr-auth-01), [FR-AUTH-03](#id-fr-auth-03), [FR-SET-01](#id-fr-set-01) |
| <a id="id-ac-03"></a> **AC-03** | A/C | Invalid credentials / 429 / timeout → login → distinct safe feedback, no private access | [FR-AUTH-01](#id-fr-auth-01), [NFR-07](#id-nfr-07) |
| <a id="id-ac-04"></a> **AC-04** | A | Valid simulated registration → success → clear simulation notice and Login. No invented session | [FR-AUTH-02](#id-fr-auth-02) |
| <a id="id-ac-05"></a> **AC-05** | A/C | Valid session + saved item → restart → correct identity and favourite restored | [FR-AUTH-03](#id-fr-auth-03), [FR-FAV-03](#id-fr-fav-03), [BR-04](#id-br-04)† |
| <a id="id-ac-06"></a> **AC-06** | A/C | Expired session or transient restore failure → launch → appropriate invalid vs recovery path | [FR-AUTH-03](#id-fr-auth-03) |
| <a id="id-ac-07"></a> **AC-07** | A/C | Logout with late private response → Back/restart → no prior private access | [FR-AUTH-04](#id-fr-auth-04), [BR-04](#id-br-04) |
| <a id="id-ac-08"></a> **AC-08** | A/C | Secure store clear fails → logout → private access blocked and retry. No false success | [FR-AUTH-04](#id-fr-auth-04) |
| <a id="id-ac-09"></a> **AC-09** | A/C | Live feed response → Home → cards and attribution. Missing image fallback | [FR-DISC-01](#id-fr-disc-01), [NFR-13](#id-nfr-13)†, [BR-06](#id-br-06)† |
| <a id="id-ac-10"></a> **AC-10** | A/C | Initial loading / empty / network error → Home → distinct states and retry | [FR-DISC-02](#id-fr-disc-02), [BR-05](#id-br-05)† |
| <a id="id-ac-11"></a> **AC-11** | A/C | Usable feed + failed refresh → refresh → content retained with error/freshness feedback | [FR-DISC-02](#id-fr-disc-02), [BR-05](#id-br-05)† |
| <a id="id-ac-12"></a> **AC-12** | A-P1 / C | Repeated end-of-list calls → one continuation request, deduplicated merge | [FR-DISC-03](#id-fr-disc-03) |
| <a id="id-ac-13"></a> **AC-13** | A-P1 / C | Next page fails / cursor repeats → no duplicate/unbounded request. Retry available | [FR-DISC-03](#id-fr-disc-03) |
| <a id="id-ac-14"></a> **AC-14** | A/C | Tap card → typed ID route and independent Details fetch. No whole object route | [FR-NAV-01](#id-fr-nav-01), [FR-DET-01](#id-fr-det-01) |
| <a id="id-ac-15"></a> **AC-15** | A/C | Saved item → Details → back → originating library/search state preserved | [FR-NAV-02](#id-fr-nav-02), [FR-FAV-02](#id-fr-fav-02)† |
| <a id="id-ac-16"></a> **AC-16** | A/C | Missing detail / bad URL → unavailable or error. Invalid link not opened | [FR-DET-01](#id-fr-det-01), [FR-DET-02](#id-fr-det-02) |

#### Smart Search and local library

| ID | Release | Behaviour | Requirements |
| --- | --- | --- | --- |
| <a id="id-ac-17"></a> **AC-17** | A/C | Uncached M/Ma/Mars within 500 ms → advance timer → one final effective query | [FR-SRCH-01](#id-fr-srch-01) |
| <a id="id-ac-18"></a> **AC-18** | A/C | Search term + publisher chip → combined query, pagination reset | [FR-SRCH-02](#id-fr-srch-02) |
| <a id="id-ac-19"></a> **AC-19** | A/C | Old query resolves after new query → old result cannot overwrite current | [FR-SRCH-04](#id-fr-srch-04) |
| <a id="id-ac-20"></a> **AC-20** | A/C | Zero matches vs timeout → empty CTA vs retry error | [FR-SRCH-03](#id-fr-srch-03), [BR-05](#id-br-05)† |
| <a id="id-ac-21"></a> **AC-21** | A/C | Clear text/reset chips → correct browse state, no stale timer restoring old search | [FR-SRCH-02](#id-fr-srch-02)†, [FR-SRCH-04](#id-fr-srch-04) |
| <a id="id-ac-22"></a> **AC-22** | A-P1 / C | Search offline → permitted stale exact-query result or explicit unavailable message | [FR-DISC-04](#id-fr-disc-04), [FR-SRCH-05](#id-fr-srch-05), [NFR-07](#id-nfr-07)†, [BR-05](#id-br-05)†, [BR-07](#id-br-07)† |
| <a id="id-ac-23"></a> **AC-23** | A/C | Add from Home and Details → consistent shared state and single library item | [FR-FAV-01](#id-fr-fav-01), [FR-FAV-02](#id-fr-fav-02), [BR-02](#id-br-02)† |
| <a id="id-ac-24"></a> **AC-24** | A/C | Rapid toggles and slow persistence → final accepted intent retained | [FR-FAV-01](#id-fr-fav-01), [FR-FAV-03](#id-fr-fav-03) |
| <a id="id-ac-25"></a> **AC-25** | A/C | Storage write/read failure → visible recovery, no false durable success or empty overwrite | [FR-FAV-03](#id-fr-fav-03), [NFR-07](#id-nfr-07)† |
| <a id="id-ac-26"></a> **AC-26** | A/C | Account A saves → logout → B login → no A records. A relogin restores if retained | [FR-FAV-03](#id-fr-fav-03), [BR-04](#id-br-04) |
| <a id="id-ac-27"></a> **AC-27** | A/C | Provider removes saved article → permitted placeholder, remove still works | [FR-FAV-06](#id-fr-fav-06) |

#### Theme, offline content and commercial lifecycle

| ID | Release | Behaviour | Requirements |
| --- | --- | --- | --- |
| <a id="id-ac-28"></a> **AC-28** | A-P1 / C | Theme toggle → restart → selected theme restored across screens | [FR-SET-02](#id-fr-set-02) |
| <a id="id-ac-29"></a> **AC-29** | A-P1 / C | Network disconnect/reconnect → labelled permitted cache then controlled refresh | [FR-DISC-04](#id-fr-disc-04), [NFR-07](#id-nfr-07)†, [BR-05](#id-br-05)†, [BR-07](#id-br-07)† |
| <a id="id-ac-30"></a> **AC-30** | C | Register/verify including expired link and resend → only verified privileges granted | [FR-AUTH-05](#id-fr-auth-05) |
| <a id="id-ac-31"></a> **AC-31** | C | Recovery request/expired reset link → safe non-enumerating recovery | [FR-AUTH-06](#id-fr-auth-06) |
| <a id="id-ac-32"></a> **AC-32** | C | Device A save → server accepted → B refresh → same library | [FR-FAV-04](#id-fr-fav-04) |
| <a id="id-ac-33"></a> **AC-33** | C | Offline save/remove → restart → reconnect → durable queue and no duplicates | [FR-FAV-05](#id-fr-fav-05) |
| <a id="id-ac-34"></a> **AC-34** | C | Conflicting device mutations and duplicate replay → converge per approved policy | [FR-FAV-04](#id-fr-fav-04), [FR-FAV-05](#id-fr-fav-05) |
| <a id="id-ac-35"></a> **AC-35** | C | B attempts read/write A records → denied by backend, no leakage | [FR-FAV-04](#id-fr-fav-04)†, [NFR-01](#id-nfr-01), [BR-03](#id-br-03) |
| <a id="id-ac-36"></a> **AC-36** | C | Logout while sync/remote revocation fails → local blocked, uncertainty shown | [FR-AUTH-04](#id-fr-auth-04), [FR-FAV-05](#id-fr-fav-05) |
| <a id="id-ac-37"></a> **AC-37** | C | Delete cancel / request failure / accepted / completed → accurate states and purge evidence | [FR-AUTH-07](#id-fr-auth-07), [NFR-02](#id-nfr-02)†, [BR-04](#id-br-04)† |
| <a id="id-ac-38"></a> **AC-38** | C | Legal/support and applicable consent → reachable, documented and functional | [FR-SET-03](#id-fr-set-03) |

#### Learning, cross-cutting quality and release evidence

| ID | Release | Behaviour | Requirements |
| --- | --- | --- | --- |
| <a id="id-ac-39"></a> **AC-39** | C-P1 / F | Reviewed contextual explanation → references visible. Unreviewed absent | [FR-LEARN-01](#id-fr-learn-01), [NFR-13](#id-nfr-13)† |
| <a id="id-ac-40"></a> **AC-40** | A/C | Small/large layout, keyboard, text scale, screen reader → accessible controls, no clipped essentials | [FR-SRCH-05](#id-fr-srch-05)†, [NFR-03](#id-nfr-03), [NFR-04](#id-nfr-04) |
| <a id="id-ac-41"></a> **AC-41** | A/C | Inspect storage and logs → no plaintext persisted tokens, secrets or prohibited personal data | [FR-AUTH-03](#id-fr-auth-03)†, [NFR-01](#id-nfr-01), [NFR-02](#id-nfr-02), [BR-10](#id-br-10) |
| <a id="id-ac-42"></a> **AC-42** | C | Build artifact inspection → no DummyJSON auth route, demo credentials or mock bypass | [NFR-12](#id-nfr-12)†, [BR-01](#id-br-01) |
| <a id="id-ac-43"></a> **AC-43** | C | Deleted account with old pending sync operation → operation cannot recreate data | [FR-AUTH-07](#id-fr-auth-07), [FR-FAV-05](#id-fr-fav-05), [BR-03](#id-br-03)†, [BR-04](#id-br-04)† |
| <a id="id-ac-44"></a> **AC-44** | A/C | Clean build, lint, types, tests and reference-device performance runs → documented results | [NFR-05](#id-nfr-05), [NFR-06](#id-nfr-06), [NFR-07](#id-nfr-07), [NFR-08](#id-nfr-08), [NFR-09](#id-nfr-09), [NFR-10](#id-nfr-10), [NFR-11](#id-nfr-11), [NFR-12](#id-nfr-12) |

## Coverage gaps and questions to resolve

| Finding | Evidence and uncovered behaviour | Question to resolve |
|---|---|---|
| Missing reference — FR inventory | [PRD §5][prd5] defines 30 FRs. The brief’s count of 33 has no corresponding definitions in this checkout. | Is there another PRD revision with the three additional definitions? Supply it with its version if it exists. |
| Source conflict — ordinary Back | [FR-NAV-02](#id-fr-nav-02) and [WF-08](#id-wf-08) require preserving the originating context during ordinary navigation. [Roadmap §7.2][arch72] adds “where practical.” [AC-15](#id-ac-15) starts from a saved item. It gives no separate Home Smart Search return example. | Keep the PRD obligation for both origins. Confirm whether the catalog should add distinct Home search/filter and Favourites return checks or whether the roadmap wording needs a formal change. |
| Source conflict — academic identity and optional theme | [PRD §4][prd4] groups profile, settings and theme under A-P1. [FR-SET-01](#id-fr-set-01) and [FR-AUTH-04](#id-fr-auth-04) require actual name display and logout at A-P0. [FR-SET-02](#id-fr-set-02) and [AC-28](#id-ac-28) cover the A-P1 bonus and C-P0 theme. AC-28 names screens and restart, with no explicit navigation/system-bar assertion. | Confirm the A-P0 name/logout baseline regardless of Profile placement and whether to extend AC-28 to navigation and system-bar restoration. |
| Partial scenario coverage — auth and session | [AC-04](#id-ac-04) only states successful A simulation. [AC-05](#id-ac-05) and [AC-06](#id-ac-06) cover restore and invalid/transient resolution. [AC-07](#id-ac-07) covers late results and reboot, while [AC-08](#id-ac-08) covers failed clearance. Their combination of failed clearance plus reboot is unspecified. [AC-30](#id-ac-30) and [AC-31](#id-ac-31) cover C verification and expired reset, with no direct duplicate-email, successful reset or rate-limit assertions. [Workflow §5][wf5] | Which additional cases should be specified for invalid/failed simulation, durable logout after a clear failure, duplicate registration and complete C reset/refresh? Resolve offline identity admission and logout durability under WD-02. |
| Partial scenario coverage — routing and Details | [AC-14](#id-ac-14) asserts ID-only routing and a fetch from a card. It leaves auth/main tree and tab contract, Favourites ID routing, and an independent attempt with warm cache implicit. [AC-16](#id-ac-16) exercises missing detail or a bad URL. Safe original-link success and retry after a transient Details failure are unspecified. [PRD §5.2][prd52] · [Workflow §§4][wf4] and [6][wf6] | Should route structure, both origins, warm-cache fetch, safe link success and retry be recorded as separate assertions? |
| Partial scenario coverage — refresh and offline feed | [AC-11](#id-ac-11) is the A/C core failed-refresh preservation case. [AC-12](#id-ac-12) and [AC-13](#id-ac-13) address continuation. Successful pull-to-refresh replacement with a refreshed first page lacks an explicit case. [AC-29](#id-ac-29) exercises reconnect and stale display for optional A/required C cache. [WF-07](#id-wf-07) · [WF-13](#id-wf-13) | Should the catalogue add first-page replacement and successful refresh assertions when pull-to-refresh is delivered? What payload and retention are permitted after the provider/publisher rights review (OD-02)? |
| Partial scenario coverage — Smart Search | [AC-17](#id-ac-17) names one effective uncached query at the proposed 500 ms delay, without an explicit trim and network-count assertion. [AC-18](#id-ac-18) covers combined query and reset, but does not explicitly check both trigger types and supported chip selection. [AC-19](#id-ac-19) covers out-of-order display, [AC-20](#id-ac-20) contrasts zero with failure, and [AC-21](#id-ac-21) covers clear/reset. AC-20 does not directly assert in-progress search feedback. [WF-09](#id-wf-09) | Confirm the WD-01 defaults and which assertions should be added for trim, network count, either reset trigger, selected chip and loading. |
| Partial scenario coverage — local library | [AC-23](#id-ac-23) checks add from Home and Details. [AC-24](#id-ac-24), [AC-25](#id-ac-25) and [AC-26](#id-ac-26) cover ordering, failure and isolation, while [AC-27](#id-ac-27) covers removal of an unavailable item. Ordinary removal from each entry point and the empty-library action lack explicit assertions. A-P0 restart persistence is in [AC-05](#id-ac-05) and remains separate from A-P1 content cache. [Workflow §8][wf8] | Which assertions should explicitly verify ordinary remove, shared state update and the empty Favourites return to Home? |
| Ambiguous mapping and partial scenario coverage — commercial ownership and replay | [AC-26](#id-ac-26) tests client account switching. [AC-35](#id-ac-35) tests direct backend read/write ownership. It says “records” without naming a resource. Its connection to the library is derived from the cloud scope and WF-12. It does not enumerate unauthenticated access, sync and deletion surfaces. [AC-32](#id-ac-32)–[AC-34](#id-ac-34) describe cross-device and queued sync. [AC-37](#id-ac-37) covers purge states and [AC-43](#id-ac-43) covers stale replay after deletion. These cases leave expiry/retention boundaries and deactivated-account ordering open. [Tech §§6][tech6] and [14][tech14] · [Roadmap §10.4][arch104] | Agree the OD-03 backend, WD-02 private offline admission and OD-06 ordering/idempotency/retention, then define which ownership and replay cases are needed for G6. |
| Partial scenario coverage — build and credential isolation | [AC-42](#id-ac-42) inspects the C artifact for DummyJSON auth, demo credentials and bypass. It does not explicitly check invalid runtime configuration and fail-closed behaviour. [AC-41](#id-ac-41) inspects storage and logs. It does not explicitly inspect source, screenshots, crash or analytics payloads or prove device protection. [PRD §§6][prd6] and [9][prd9] · [Tech §6][tech6] | Which build, device and data surfaces will supply direct evidence for release isolation, token protection and redaction? |
| Partial scenario coverage — accessibility and layout | [AC-40](#id-ac-40) is the A/C baseline for small/large layouts, keyboard, text scale and screen-reader checks. It leaves explicit touch target, contrast, icon/theme token and full viewport criteria unstated. Its derived link to [FR-SRCH-05](#id-fr-srch-05) covers search layout and controls when exercised. [AC-22](#id-ac-22) covers offline search. [Workflow §2 SC-09][wf2] preserves A-P1/C-P0 enhanced search and retains baseline [NFR-03](#id-nfr-03) and [NFR-04](#id-nfr-04) for A. | Specify screen and platform assertions for the baseline. Which should also exercise enhanced search if delivered for A? |
| Partial scenario coverage — quality and operational evidence | [AC-44](#id-ac-44) explicitly links NFR-05 through NFR-12, but its build/lint/types/tests/performance summary leaves exact startup timing/percentiles, compatibility devices, failure modes, CI/environment/signing, monitoring/rollback and coverage criteria unspecified. [AC-09](#id-ac-09) and [AC-39](#id-ac-39) support attribution and reviewed references by derivation. [AC-22](#id-ac-22) and [AC-29](#id-ac-29) assume permitted cache; they do not establish rights. No AC checks the content correction workflow, English/Unicode round trip or excluded billing/ads/entitlements. [PRD §§6][prd6], [9][prd9] and [12][prd12] | Which items should get explicit QA, rights, content or release-artifact checks, and which are appropriately verified outside the AC catalogue? |
| Missing reference — learning placement | [FR-LEARN-01](#id-fr-learn-01), [SC-15](#id-sc-15), [WF-16](#id-wf-16) and [AC-39](#id-ac-39) define the C-P1/F experiment. No SCR is specified for the editorial explanation. PRD §4 calls this P0 only for a possible learning release. [PRD §§4][prd4] and [5.5][prd55] · [Workflow §10][wf10] | If the experiment is separately approved, decide where it appears and how to measure comprehension. Keep A and C discovery launch scope as written. |

## Verification

A read-only Python check compared canonical definitional rows and headings in the two governing files with primary entries in both lookup directions. It independently expanded source abbreviations and checked 139 primary entries, 49 source links, and the release labels of all 30 FRs and 44 ACs. The manual review covered release-specific auth/session, Details, search, library, layout, theme, ownership and deletion semantics.

| Family | Source IDs | Ledger primary IDs | Missing | Duplicate | Unknown referenced |
|---|---:|---:|---:|---:|---:|
| FR | 30 | 30 | 0 | 0 | 0 |
| NFR | 13 | 13 | 0 | 0 | 0 |
| BR | 10 | 10 | 0 | 0 | 0 |
| SC | 16 | 16 | 0 | 0 | 0 |
| WF | 16 | 16 | 0 | 0 | 0 |
| SCR | 10 | 10 | 0 | 0 | 0 |
| AC | 44 | 44 | 0 | 0 | 0 |

All 328 forward and reverse pairs matched, including 152 explicit and 176 derived pairs. `git status --porcelain=v1 --branch --untracked-files=all`, `git rev-parse HEAD` and `Get-FileHash -Algorithm SHA256` confirmed the ledger as the sole project-file change. Staged and unstaged `git diff --check` and the ledger’s whitespace check passed. No application build or runtime tests were run.

[prd]: ../02-product-requirements-document.md
[workflow]: ../03-mvp-scope-and-business-workflow-specification.md
[tech]: ../04-technology-stack-and-engineering-standards-specification.md
[roadmap]: ../05-engineering-architecture-and-roadmap.md
[audit]: ../verification/step-01-repository-and-specification-baseline.md
[baseline]: step-02-product-baseline.md
[prd4]: ../02-product-requirements-document.md#4-release-scope-and-priorities
[prd5]: ../02-product-requirements-document.md#5-functional-requirements
[prd51]: ../02-product-requirements-document.md#51-authentication-and-accounts
[prd52]: ../02-product-requirements-document.md#52-navigation-and-discovery
[prd53]: ../02-product-requirements-document.md#53-smart-search--compulsory-twist
[prd54]: ../02-product-requirements-document.md#54-favourites-and-personal-library
[prd55]: ../02-product-requirements-document.md#55-profile-settings-and-future-learning
[prd6]: ../02-product-requirements-document.md#6-business-rules
[prd9]: ../02-product-requirements-document.md#9-non-functional-requirements
[prd12]: ../02-product-requirements-document.md#12-verification-and-release-gates
[prd13]: ../02-product-requirements-document.md#13-dependencies-risks-and-unresolved-decisions
[wf2]: ../03-mvp-scope-and-business-workflow-specification.md#2-mvp-scope-baseline
[wf4]: ../03-mvp-scope-and-business-workflow-specification.md#4-navigation-and-screen-inventory
[wf5]: ../03-mvp-scope-and-business-workflow-specification.md#5-authentication-and-session-workflows
[wf6]: ../03-mvp-scope-and-business-workflow-specification.md#6-discovery-and-detail-workflows
[wf8]: ../03-mvp-scope-and-business-workflow-specification.md#8-favourites-and-personal-library-workflows
[wf10]: ../03-mvp-scope-and-business-workflow-specification.md#10-settings-and-account-lifecycle
[wf11]: ../03-mvp-scope-and-business-workflow-specification.md#11-business-invariants-and-data-boundaries
[wf12]: ../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue
[wf16]: ../03-mvp-scope-and-business-workflow-specification.md#16-open-decisions-and-approval-checklist
[tech6]: ../04-technology-stack-and-engineering-standards-specification.md#6-authentication-privacy-and-local-data
[tech14]: ../04-technology-stack-and-engineering-standards-specification.md#14-requirement-traceability-and-acceptance-gates
[arch72]: ../05-engineering-architecture-and-roadmap.md#72-navigation-topology
[arch104]: ../05-engineering-architecture-and-roadmap.md#104-commercial-sync-protocol-proposal-g6-approval-required
[arch13]: ../05-engineering-architecture-and-roadmap.md#13-engineering-implementation-roadmap--50-ordered-steps
[arch17]: ../05-engineering-architecture-and-roadmap.md#17-open-decisions-change-control-and-repository-documents
[audit-sources]: ../verification/step-01-repository-and-specification-baseline.md#governing-sources
[source-wf-01]: ../03-mvp-scope-and-business-workflow-specification.md#wf-01--cold-start-and-session-restoration-fr-auth-03-fr-fav-03-fr-set-02
[source-wf-02]: ../03-mvp-scope-and-business-workflow-specification.md#wf-02--login-fr-auth-0103-fr-set-01
[source-wf-03]: ../03-mvp-scope-and-business-workflow-specification.md#wf-03--academic-simulated-registration-fr-auth-02
[source-wf-04]: ../03-mvp-scope-and-business-workflow-specification.md#wf-04--commercial-registration-verification-and-recovery-fr-auth-0506
[source-wf-05]: ../03-mvp-scope-and-business-workflow-specification.md#wf-05--logout-fr-auth-04-br-04
[source-wf-06]: ../03-mvp-scope-and-business-workflow-specification.md#wf-06--browse-the-discovery-feed-fr-disc-0102
[source-wf-07]: ../03-mvp-scope-and-business-workflow-specification.md#wf-07--refresh-and-pagination-fr-disc-03-a-p1--c-p0
[source-wf-08]: ../03-mvp-scope-and-business-workflow-specification.md#wf-08--article-details-and-source-link-fr-det-0102-fr-nav-02
[source-wf-09]: ../03-mvp-scope-and-business-workflow-specification.md#wf-09--search-and-publisher-filtering-fr-srch-0105
[source-wf-10]: ../03-mvp-scope-and-business-workflow-specification.md#wf-10--saveremove-and-persistence-fr-fav-0103
[source-wf-11]: ../03-mvp-scope-and-business-workflow-specification.md#wf-11--restore-library-and-unavailable-content-fr-fav-020306
[source-wf-12]: ../03-mvp-scope-and-business-workflow-specification.md#wf-12--commercial-cloud-synchronisation-fr-fav-0405
[source-wf-13]: ../03-mvp-scope-and-business-workflow-specification.md#wf-13--connectivity-and-cache-fr-disc-04-fr-srch-05-nfr-07
[source-wf-14]: ../03-mvp-scope-and-business-workflow-specification.md#wf-14--theme-and-profile-fr-set-0102
[source-wf-15]: ../03-mvp-scope-and-business-workflow-specification.md#wf-15--commercial-privacy-and-deletion-fr-set-03-fr-auth-07
[source-wf-16]: ../03-mvp-scope-and-business-workflow-specification.md#wf-16--optional-contextual-learning-experiment-fr-learn-01-c-p1f
