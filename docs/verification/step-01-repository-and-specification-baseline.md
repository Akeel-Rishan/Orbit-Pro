# Step 01 — Repository and specification baseline

**Status: PARTIALLY VERIFIED.** The workspace baseline is established and four available governing drafts were read in full. OP-PROD-001 v1.0 and the original IN3210 Assignment 2 PDF are absent, so the product vision and assignment obligations could not be reconciled against their primary sources.

**Audit date:** 1 December 2026 (Asia/Colombo). **Scope:** Phase 1, Step 01 of OP-ARCH-001 v1.0. Audited `C:\Users\ROG STRIX G15\Desktop\Orbit Pro`. At the start, Git reported that the folder was outside a repository. Repository root, branch or detached state, commit and Git working-tree status were inapplicable. The starting filesystem inventory is the four files below.

**Final Git state:** A hidden `.git/` directory appeared during the audit. The reported repository root is the workspace, with branch `main`, no commits and all five project files untracked. The audit issued no Git initialization command. The source of this metadata change is unverified.

## Governing sources

| Source | Actual project-relative path | ID and version | Status as written | Directly read |
|---|---|---|---|---|
| Product Vision & Business Proposal | Absent | OP-PROD-001 v1.0, cited by the [PRD] document control and [Roadmap] source register | Unknown | No |
| Product Requirements Document | `docs/02-product-requirements-document.md` | OP-PROD-002 v1.0 | Proposed — pending product owner approval | Yes |
| MVP Scope & Business Workflow Specification | `docs/03-mvp-scope-and-business-workflow-specification.md` | OP-PROD-003 v1.0 | Proposed — pending product owner approval | Yes |
| Technology Stack & Engineering Standards Specification | `docs/04-technology-stack-and-engineering-standards-specification.md` | OP-TECH-001 v1.0 | Proposed; implementation and compatibility gates not executed | Yes |
| Engineering Architecture & Implementation Roadmap | `docs/05-engineering-architecture-and-roadmap.md` | OP-ARCH-001 v1.0 | Proposed — architecture and implementation gates not executed | Yes |
| Original IN3210 Assignment 2 PDF | Absent. The [Roadmap] source register names `IN3210_Assignment_2_React_Native(3).pdf`. | Assignment 2, cited as pp. 1–3. Version unknown. | Unknown | No |

The inventory found one copy of each present source and no root-level copy of the PRD. The destinations written in the [PRD] and [Workflow] (`docs/product/`) and in the [Roadmap] (`docs/architecture/`) differ from the files’ actual location under `docs/`. The audit uses the observed paths.

## Observed workspace

| Evidence category | Initial finding |
|---|---|
| Documentation | `docs/` contained the four Markdown specifications in the source inventory. No separate assignment matrix or documentation index was present. |
| Application source | No entry point, source folder, screen files, assets, `android/` or `ios/` folders. No implementation to inspect. |
| Configuration | No package manifest, lockfile, native build configuration or CI workflows. Dependencies named in the drafts are proposals. There are no declared dependencies or build evidence in the workspace. |
| Tests | No test files, fixtures or test-runner configuration. The workflow’s acceptance scenarios describe planned checks. |
| Existing verification records | No prior audit, build or CI logs, test results, release artifacts, or device/viewport evidence. Responsive behaviour, keyboard support and accessibility are unverified. |

## Specification reconciliation

| Topic | Source evidence | Finding | Consequence |
|---|---|---|---|
| Purpose and users | [PRD] document control, §§1–4 and 5.5. [Workflow] §§1–2 and WF-16. [Roadmap] §§1–3. | The drafts agree on English-first astronomy discovery and learning on Android and iOS, with Android-first execution proposed. Beginners, enthusiasts and students or independent learners are the core audience. The initial journey is discover → understand the summary → open the source → save. Educators are a future audience and contextual learning is a separately approved experiment. | Step 02 can carry these hypotheses forward. Direct comparison with the original vision and confirmation of its scope and approval await OP-PROD-001. |
| Academic and commercial accounts and favourites | [PRD] §§4, 5.1, 5.4 and 6. [Workflow] WF-01–05 and WF-10–12. [Tech] §§6.1–6.2. [Roadmap] §§4.1 and 10. | Agreement. Academic (A) login uses DummyJSON and registration is simulated, discloses that no persistent account is created and returns to Login. A favourites persist locally under a stable user identity. Commercial (C) uses isolated real accounts, verification, recovery and deletion, plus server-enforced library ownership, cloud sync and a durable local queue. Both require OS-protected token storage. AsyncStorage for A and transactional SQLite for C are implementation proposals. | Preserve the release boundary and account isolation. Release and storage behaviour still require implementation evidence. |
| Navigation and Details | [PRD] §5.2 (FR-NAV-01–02, FR-DET-01). [Workflow] §4 and WF-08. [Roadmap] §§7.2 and 9.2. | Agreement on separate auth and authenticated flows, Home and Favourites bottom tabs, a Home-to-Details stack, and access to the same Details experience from Favourites. Both routes pass a typed article ID only. Details makes its own fetch attempt, with cache as a supplement. The proposed stacks elaborate the workflow. Roadmap §7.2 says list and search context is preserved “where practical,” which is weaker than FR-NAV-02’s requirement during ordinary navigation. | Step 07 and Step 20 should use FR-NAV-02 for ordinary back navigation. Any relaxation requires a recorded change under [PRD] §14 and [Roadmap] §17. |
| Smart Search | [PRD] §5.3 (FR-SRCH-01–05) and §15. [Workflow] WF-09 and §16 (WD-01). [Tech] §5. [Roadmap] §9.1. | Agreement on trimming the keyword, proposed trailing-edge 500 ms debounce, supported publisher chips with All, combined keyword/filter query, paging reset and distinct loading, error and no-results states. An older response cannot overwrite the active query. Query keys and generation guards elaborate that rule. Single publisher selection and handling a filter change while typing are design details. | Step 09 checks provider filters and query behaviour. Steps 33–34 verify timing with uncached input and use controlled response order to check stale-result protection. |
| A-P0, A-P1 and bonus | [PRD] §§4, 5.2–5.5 and 9. [Workflow] §§1.1–2 and WF-13–14. [Tech] §14. [Roadmap] §13 (Steps 30–36). | Agreement on A-P0 persistent user-scoped favourites, core loading/error/empty/retry, and display of actual user name with logout access. Pagination/pull-to-refresh, last-successful offline content caching and persistent dark mode are A-P1 and C-P0. Dark mode is the selected academic bonus. Baseline accessibility and responsive requirements still apply to A. | Preserve restart persistence and identity/logout when considering optional work. Record owner-approved A-P1 deferrals. Step 35’s theme deferral applies to FR-SET-02. |
| Index, twist, domain and deadline | [PRD] document control, §§11–12. [Workflow] §1 and §13.2. [Tech] document control. [Roadmap] §1, §§14–15 and source register. | The files record index `234012C` and interpret the last two numerical digits as `1` = Smart Search and `2` = Space & Science, assuming the trailing `C` is excluded. They state 13 December 2026 at 11:59 PM, with the technology specification and roadmap specifying Sri Lanka time (Asia/Colombo). This is draft evidence. The original PDF was not available for direct confirmation of the rule, official deadline/time zone, marks or submission obligations. | Use the stated date for provisional planning. Step 04 needs direct PDF citations for the mapping, compulsory and bonus boundaries, marks and submission deliverables. |
| Technology candidates and version freeze | [Tech] §§2–3 and 14–16. [Roadmap] §§3, 13 (Step 06) and 16. | React Native Community CLI and RN 0.88.1, Node 22, JDK 17, React Navigation 7, Redux Toolkit/RTK Query, Keychain, AsyncStorage and Spaceflight News API v4 are among the proposed selections. The drafts do not establish exact compatible dependency and toolchain versions. G0 is open. | Step 06 must produce exact versions and a lockfile, clean install and checks, Android native smoke evidence, approved ADRs and explicit iOS limitations. |
| Commercial provider, rights, session and sync | [PRD] §§8, 12–13 (OD-02/03/06). [Workflow] WF-01, WF-12–13 and §16 (WD-02). [Tech] §§6–7 and 14 (G6). [Roadmap] §§7.1, 9.3, 10.4, 13 (Steps 09–10, 46–48) and 17. | Intentionally deferred. Supabase is the recommended candidate, with approval and capability/cost evidence pending. Provider and publisher display, metadata and image rights, allowed cache fields and retention remain open. Offline private admission needs a security decision. Access stays blocked while identity is unresolved. Server-ordered accepted changes, idempotent operation IDs and explicit removals are proposed. Ordering, retention, replay and deletion guarantees await approval and proof. | Steps 09–10 resolve or document A provider, rights and session limits before dependent work. Step 46/G6 requires approved backend and rights, a secure offline admission policy, ownership and transactional sync proof before Step 47 implementation. |
| Document sequence and roadmap steps | [PRD] §15. [Workflow] §§14 and 16. [Tech] §15. [Roadmap] §§13, 15, 17–18. | Actual document-number conflict. The PRD puts assignment traceability before technical architecture. The Workflow names OP-PROD-004 as the next document, followed by architecture. The Tech specification assigns that matrix sequence 05 and architecture sequence 06. The Roadmap explicitly uses filename 05 for combined architecture and roadmap. It retains the full matrix as implementation Step 04 and provides a summary in §15. | Keep the original drafts and filenames. Follow Step 01 audit → Step 03 requirements ledger → Step 04 full matrix → Step 06 G0 in the roadmap’s ordered plan, including its intervening Steps 02 and 05. The owner must approve the documentation index and final filenames before the revised numbering is canonical. This decision can be recorded at the Step 05 review. |

## Remaining Step 01 evidence

- Add the original **OP-PROD-001 Product Vision & Business Proposal v1.0** to the workspace. Rerun Step 01 and cite its status and sections covering the audience, objectives, product direction, release boundaries and longer-term scope. Carry any differences into the Step 02 product baseline and Step 03 ledger.
- Add the **original IN3210 Assignment 2 PDF** to the workspace. Inspect it directly and record page references for the deadline, numerical mapping rule, academic constraints, required versus bonus work and submission criteria. If index `234012C` or the timezone is supplied through separate course evidence, record that source or the remaining assumption. Complete this source check before using the draft interpretations for Step 04.

G0 compatibility, product approvals and commercial decisions remain future gate evidence. Step 01 ends with this audit and its verification.

## Audit verification

| Command or check executed | Observed result |
|---|---|
| `Get-Location`, `git status --short --branch`, `git rev-parse --show-toplevel`, `git -C . rev-parse --is-inside-work-tree` | Confirmed the Orbit Pro workspace path. Git returned “not a git repository” at the start, so the initial comparison baseline is the filesystem inventory. |
| `Get-ChildItem -Force -Recurse`, `rg --files --hidden --no-ignore` with Git internals, dependency, build and cache exclusions, PDF filename search, and `Test-Path -LiteralPath` | Initial tree held `docs/` and four Markdown files. Source candidates were identified by internal title, ID and version. No original PDF, root PRD or prior audit was found. File searches used names and metadata. |
| `Get-Content -LiteralPath` for all four Markdown sources, `rg -n` for headings and evidence, and manual review of the cited sections | Read the four full drafts and checked their evidence against the findings. The two missing originals are recorded as indirect references. No credential files, signing material or private environment values were opened. |
| Final hidden-file inventory, `Get-FileHash -Algorithm SHA256` and a read-only Python check of source links, cited sections and table structure | Confirmed the four source paths, cited sections and workflow headings, and the new report path. All four starting SHA-256 hashes matched. The audit report was the only added project file, in the new `docs/verification/` directory. |
| `git rev-parse --show-toplevel`, `git rev-parse --is-inside-work-tree`, `git symbolic-ref --short HEAD`, `git rev-parse --verify HEAD`, `git status --porcelain=v1 --branch --untracked-files=all` | Confirmed the unexpected repository metadata at the workspace root. `HEAD` had no commit, `main` was the branch name, and Git listed exactly the four starting documents and this report as untracked. |

No application build, runtime test, package installation or external service call was needed for this audit.

[PRD]: ../02-product-requirements-document.md
[Workflow]: ../03-mvp-scope-and-business-workflow-specification.md
[Tech]: ../04-technology-stack-and-engineering-standards-specification.md
[Roadmap]: ../05-engineering-architecture-and-roadmap.md
