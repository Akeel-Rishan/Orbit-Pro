# Step 02 — Orbit Pro product baseline

**Prepared for product-owner review.** The document was checked against the available drafts. Owner review is pending. Customer demand remains unvalidated (OD-01), and the workspace contains no interview or beta results. [Roadmap §13, Step 02][roadmap-phase] · [PRD §13][prd-risks]

The original Product Vision & Business Proposal (OP-PROD-001 v1.0) remains unavailable. The purpose, audience and scope below come from the PRD and workflow. The original IN3210 Assignment 2 PDF is also absent. The academic scope reflects the project drafts, with the official assignment obligations, index mapping and deadline awaiting direct PDF verification. [Step 01 governing sources][audit-sources] · [PRD §11][prd-assignment]

## A. Product purpose and minimum successful journey

Orbit Pro helps people follow space exploration and scientific discoveries. The long-term proposition is to move from a news item to its scientific context, explore related concepts and keep useful discoveries in a personal library. The first release focuses on finding live space news, reading a summary with its source, and saving discoveries for later. [PRD §1][prd-purpose] · [Workflow §1][workflow-purpose]

**Minimum journey** — Sign in → browse live space news on Home → search by keyword and publisher → open Details and read the attributed summary → save the discovery → restart the app → find it in the same user’s Favourites. [Workflow §2.2][workflow-journey] · [PRD §7][prd-journeys]

A successful walkthrough can demonstrate live retrieval, combined search, independent Details fetching and restart persistence for the signed-in identity. A separate account-switch check is needed to demonstrate library isolation. Real-user research must establish whether those tasks solve recurring problems, whether people return to saved discoveries, and whether additional context improves scientific understanding. [Workflow §§6][workflow-discovery], [7][workflow-search] and [8][workflow-library] · [PRD §10][prd-validation]

## B. Target users

The positioning is global and English-first, for Android and iOS. The drafts identify several audiences and leave the choice of a lead persona open. Personas describe needs. Authentication and operator roles define access permissions. [PRD document control and §3][prd-users] · [Workflow §3][workflow-roles]

| Persona | Situation or need | Intended outcome | Release relevance |
|---|---|---|---|
| Curious beginner | Wants approachable, reliable information about a space topic | Finds an interesting discovery and grasps its basic subject from the summary | A and C discovery journey |
| Astronomy enthusiast | Follows developments across publishers | Finds relevant news, filters by publisher and saves useful articles | A and C Home, Smart Search and Favourites |
| Student or independent learner | Wants to revisit useful scientific material | Builds a personal library and retrieves a saved discovery later | A and C Favourites |
| Educator | Seeks supplemental teaching resources | Finds material that could support teaching | Future audience |

## C. Product hypotheses and validation plan

The following tests and decision criteria are proposed for OD-01 review. Start with recent behaviour in interviews, then observe discovery and retrieval tasks with the first-release experience. [PRD §§2][prd-problem] and [13][prd-risks] · [Workflow §15][workflow-measurement]

| Hypothesis | Neutral interview question or task | Evidence that would weaken it | Decision informed |
|---|---|---|---|
| Information spread across publishers makes it hard to find relevant space news. | “Walk me through the last time you looked for news about a space topic. Where did you go and what happened?” | Participants routinely find suitable coverage quickly through one existing source or workflow. | Decide whether to prioritise breadth of coverage and publisher filtering. |
| Scientific terminology can stop beginners from understanding a discovery. | Give participants an attributed summary and ask them to explain its main idea and identify terms they had to look up. | Beginners explain the idea accurately and unfamiliar terms rarely impede understanding. | Decide whether plain-language context warrants a separate learning experiment and which terms it should cover. |
| Saved space articles are difficult to find again across services. | “Tell me about the last space article you tried to find again. Show me how you looked for it.” | Participants reliably retrieve earlier saves with their existing tools and little effort. | Decide how much to invest in the library beyond required saving and retrieval. |
| Finding useful news and saving it creates a reason to return. | Observe what consenting beta users do on an unprompted return and ask what brought them back. | Activated users seldom return, or their return visits rarely involve finding new items or revisiting saves. | Decide whether to improve the discovery and retrieval loop before expanding into learning. |

**Proposed research benchmarks.** Conduct **20 target-segment interviews** before major expansion. Target **100 invited or consenting closed-beta participants** and record invitation count, consent and actual participation separately. Activation targets **50% of new users** saving their first discovery **within 24 hours of first successful sign-in**. The return targets are **25% on day 7** and **10% on day 30**, both measured against the **activated cohort**. Define cohort eligibility, deduplication and measurement windows before collecting results. These are research targets. Academic release acceptance follows its own gate. [PRD §§10][prd-validation] and [12][prd-gates] · [Workflow §15][workflow-measurement]

Discovery and retrieval can be tested in the first release by watching users find a relevant article and later recover a saved one. An article open or save measures behaviour. To assess understanding, seek separate approval to compare an attributed summary alone with the same summary plus a short, editorially reviewed explanation. Ask participants to explain the concept in their own words or apply it to a related example. Consider broader learning investment if discovery and retrieval solve a recurring problem and the explanation improves comprehension. Mixed or weak evidence supports refining the first release and revisiting the experiment. [PRD §§5.5][prd-settings] and [13][prd-risks] · [Workflow §10, WF-16][workflow-settings]

## D. Release scope

**P0** blocks the indicated release. **P1** can be deferred with documented owner approval. C inherits applicable A capabilities and uses real accounts. The stated academic deadline is 13 December 2026 at 23:59 Asia/Colombo, pending direct assignment verification. Commercial launch depends on verified C-P0 gates and owner approval. [PRD §§4][prd-scope] and [12][prd-gates] · [Workflow §1.1][workflow-purpose] · [Roadmap §14][roadmap-calendar]

| Capability | Academic release (A) | Commercial discovery release (C) | Source |
|---|---|---|---|
| Accounts and secure session | **A-P0.** Validated DummyJSON login. Validated simulated registration discloses that it creates no permanent account and returns to Login. Resolve the session using OS-protected credentials before admitting private access. Logout clears credentials and private state and resets navigation. | **C-P0.** Real registration, verification, recovery and deletion with secure session restore and logout. Account deletion requires confirmation, reauthentication and status. Provider and revocation behaviour await approval and proof. | [PRD §5.1][prd-auth] · [Workflow §5, WF-01–05][workflow-auth] and [§10, WF-15][workflow-settings] |
| Navigation and Details | **A-P0.** Separate auth and authenticated flows. Typed Home and Favourites tabs, Home-to-Details stack and shared Details from both tabs. Pass only article ID and fetch Details independently. Show the attributed summary and a safe original-source link. Ordinary Back preserves the originating list and search state. | **C-P0.** Same core navigation and Details behaviour, with commercial account flows. | [PRD §5.2][prd-discovery] · [Workflow §4][workflow-navigation] and [§6, WF-08][workflow-discovery] |
| Live Home feed and states | **A-P0.** Live space news with title, summary, image or fallback and available publisher/date. Distinct loading, error with retry, and successful empty states. | **C-P0.** Same core feed and states. Display and image rights require review. | [PRD §5.2][prd-discovery] · [Workflow §6, WF-06][workflow-discovery] |
| Smart Search | **A-P0.** Combine the trimmed keyword and supported publisher in one query, provide All and reset, and reset paging on query changes. Proposed debounce is 500 ms after the latest input. An older response cannot replace current results. Distinguish loading, retryable failure and no results. | **C-P0.** Same core search behaviour. | [PRD §5.3][prd-search] · [Workflow §7, WF-09][workflow-search] |
| Enhanced search and offline feedback | **A-P1.** Enhanced search accessibility and offline feedback. Core accessibility still applies to A, including search and forms. | **C-P0.** Enhanced search accessibility and explicit offline limits or clearly labelled permitted stale results. | [PRD §§5.3][prd-search] and [9][prd-quality] · [Workflow §2, SC-09][workflow-scope] and [§7, WF-09][workflow-search] |
| Favourites | **A-P0.** Save and remove from Home and Details, reopen by ID from Favourites and restore the same user’s local library after restart. Keep accounts isolated and allow unavailable items to be removed. | **C-P0.** Server-enforced ownership, cross-device cloud library and a durable local queue for offline changes, subject to approved offline admission. Reconcile on reconnect and show pending or failed sync. Final conflict semantics remain open. | [PRD §5.4][prd-favourites] · [Workflow §8, WF-10–12][workflow-library] |
| Identity display and theme | **A-P0.** Display the signed-in user’s name and provide logout. A dedicated Profile screen or tab is optional. **A-P1.** Persistent dark mode is the selected bonus. | **C-P0.** Identity display, logout and persistent light/dark theme across the app. | [PRD §5.5][prd-settings] · [Workflow §4][workflow-navigation] and [§10, WF-14][workflow-settings] |
| Paging and pull-to-refresh | **A-P1.** Pagination and pull-to-refresh. Core error and retry behaviour remains A-P0. | **C-P0.** Pagination and pull-to-refresh. | [PRD §5.2][prd-discovery] · [Workflow §6, WF-07][workflow-discovery] |
| Offline content caching | **A-P1.** Durable last-successful feed caching and reconnect recovery where permitted. Favourites surviving restart remains A-P0. | **C-P0.** Permitted offline content, visible last-updated/stale state and reconnect recovery. Allowed fields, image rights and retention limits remain open. | [PRD §5.2][prd-discovery] · [Workflow §9, WF-13][workflow-offline] |
| Privacy, support and release readiness | **A-P0.** Academic acceptance and submission evidence, physical Android release verification and baseline diagnostics. | **C-P0.** Privacy notice, terms, support and applicable consent. Review beta results and rights, privacy and security evidence. Verify signed builds on distributed platforms, monitoring, incident ownership and recovery/rollback. | [PRD §§5.5][prd-settings] and [12][prd-gates] · [Workflow §10, WF-15][workflow-settings] and [§13][workflow-gates] · [Tech §14][tech-gates] |
| Contextual learning | Outside A scope. | **C-P1/future.** Separately approved, small experiment linking selected discoveries to short editorially reviewed explanations with references. | [PRD §5.5][prd-settings] · [Workflow §10, WF-16][workflow-settings] |

PRD §4 groups profile, settings and theme at A-P1. PRD §5.5 and the workflow explicitly require user-name display and logout at A-P0. The roadmap says Back preserves list and search state “where practical.” The PRD and workflow require it during ordinary navigation. The table carries the specific requirements forward. Any proposed relaxation needs owner review through change control. [PRD §§4][prd-scope], [5.2][prd-discovery] and [5.5][prd-settings] · [Workflow §§2][workflow-scope] and [4][workflow-navigation] · [Roadmap §§7.2][roadmap-nav] and [17][roadmap-decisions]

Use an English-first UI that preserves Unicode in user and source data. Show readable, attributed summaries and distinguish loading, empty, error and stale states. Controls must be accessible and search and forms must stay usable with the keyboard open. Narrow-screen and large-text behaviour still require implementation evidence. [PRD §§6][prd-rules] and [9][prd-quality] · [Workflow §§4][workflow-navigation] and [7][workflow-search]

## E. Non-goals and open decisions

**Initial exclusions.** Full courses, quizzes and lesson progress, an AI chatbot, AR, advanced sky maps, 3D simulations, public social features and public user-generated content, payments, premium entitlements, ads and an in-app admin console are outside the initial releases. Equipment marketplace, event alerts and institutional dashboards are also excluded. The content boundary excludes automated scraping and full-text republication of publisher articles. Product content uses attributed summaries and links within applicable rights. [PRD §§2.3][prd-problem], [4][prd-scope] and [6][prd-rules] · [Workflow §2.1][workflow-scope]

**Open choices.** The baseline assumes authenticated access. Commercial guest browsing stays open under OD-09. Premium stays a future hypothesis under OD-08. Supabase is a recommended commercial backend candidate (OD-03). Content and image rights, permitted cache fields and retention (OD-02), offline admission and durable logout (WD-02), and sync conflict ordering, idempotency and deletion semantics (OD-06) await evidence and the applicable approvals. Unresolved identity blocks private access. [PRD §13][prd-risks] · [Workflow §16][workflow-decisions] · [Tech §§7][tech-backend] and [14][tech-gates] · [Roadmap §17][roadmap-decisions]

**Decisions for product-owner review**

- Confirm the discovery-first journey and the three initial audiences. Select a lead persona for research or keep the choice open pending interviews.
- Review the OD-01 research tasks, proposed benchmarks and evidence needed before requesting separate approval for the contextual-learning experiment.
- Confirm the A/C scope, the A-P1 deferral policy and selected dark-mode bonus, the proposed 500 ms Smart Search interval, and the mandatory name and logout access with flexibility in Profile placement. Record any proposed change to ordinary Details back behaviour.
- Confirm authenticated access as the working baseline while OD-09 remains open. Carry forward the commercial provider, rights, session and sync decisions to their designated reviews. [PRD §15][prd-approval] · [Workflow §16][workflow-decisions] · [Roadmap §17][roadmap-decisions]

[audit-sources]: ../verification/step-01-repository-and-specification-baseline.md#governing-sources
[prd-purpose]: ../02-product-requirements-document.md#1-executive-summary
[prd-problem]: ../02-product-requirements-document.md#2-problem-objectives-and-non-goals
[prd-users]: ../02-product-requirements-document.md#3-users-and-access-model
[prd-scope]: ../02-product-requirements-document.md#4-release-scope-and-priorities
[prd-auth]: ../02-product-requirements-document.md#51-authentication-and-accounts
[prd-discovery]: ../02-product-requirements-document.md#52-navigation-and-discovery
[prd-search]: ../02-product-requirements-document.md#53-smart-search--compulsory-twist
[prd-favourites]: ../02-product-requirements-document.md#54-favourites-and-personal-library
[prd-settings]: ../02-product-requirements-document.md#55-profile-settings-and-future-learning
[prd-rules]: ../02-product-requirements-document.md#6-business-rules
[prd-journeys]: ../02-product-requirements-document.md#7-core-user-journeys
[prd-quality]: ../02-product-requirements-document.md#9-non-functional-requirements
[prd-validation]: ../02-product-requirements-document.md#10-product-analytics-and-validation
[prd-assignment]: ../02-product-requirements-document.md#11-assignment-traceability
[prd-gates]: ../02-product-requirements-document.md#12-verification-and-release-gates
[prd-risks]: ../02-product-requirements-document.md#13-dependencies-risks-and-unresolved-decisions
[prd-approval]: ../02-product-requirements-document.md#15-approval-and-next-deliverable
[workflow-purpose]: ../03-mvp-scope-and-business-workflow-specification.md#1-purpose-and-governing-scope
[workflow-scope]: ../03-mvp-scope-and-business-workflow-specification.md#2-mvp-scope-baseline
[workflow-journey]: ../03-mvp-scope-and-business-workflow-specification.md#22-minimum-successful-journey
[workflow-roles]: ../03-mvp-scope-and-business-workflow-specification.md#3-actors-and-access-control
[workflow-navigation]: ../03-mvp-scope-and-business-workflow-specification.md#4-navigation-and-screen-inventory
[workflow-auth]: ../03-mvp-scope-and-business-workflow-specification.md#5-authentication-and-session-workflows
[workflow-discovery]: ../03-mvp-scope-and-business-workflow-specification.md#6-discovery-and-detail-workflows
[workflow-search]: ../03-mvp-scope-and-business-workflow-specification.md#7-smart-search-workflow-mandatory-twist
[workflow-library]: ../03-mvp-scope-and-business-workflow-specification.md#8-favourites-and-personal-library-workflows
[workflow-offline]: ../03-mvp-scope-and-business-workflow-specification.md#9-offline-error-and-recovery-behaviour
[workflow-settings]: ../03-mvp-scope-and-business-workflow-specification.md#10-settings-and-account-lifecycle
[workflow-gates]: ../03-mvp-scope-and-business-workflow-specification.md#13-quality-gates-and-release-workflow
[workflow-measurement]: ../03-mvp-scope-and-business-workflow-specification.md#15-product-measurement-and-operating-workflow
[workflow-decisions]: ../03-mvp-scope-and-business-workflow-specification.md#16-open-decisions-and-approval-checklist
[tech-backend]: ../04-technology-stack-and-engineering-standards-specification.md#7-commercial-backend-and-content-providers
[tech-gates]: ../04-technology-stack-and-engineering-standards-specification.md#14-requirement-traceability-and-acceptance-gates
[roadmap-phase]: ../05-engineering-architecture-and-roadmap.md#phase-1--product-baseline-and-traceability-0105
[roadmap-calendar]: ../05-engineering-architecture-and-roadmap.md#14-delivery-calendar-and-critical-path
[roadmap-nav]: ../05-engineering-architecture-and-roadmap.md#72-navigation-topology
[roadmap-decisions]: ../05-engineering-architecture-and-roadmap.md#17-open-decisions-change-control-and-repository-documents
