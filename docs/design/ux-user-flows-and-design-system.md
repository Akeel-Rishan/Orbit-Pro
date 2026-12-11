# Orbit Pro — UX user flows and design system

**Phase 4, Step 16 — OWNER APPROVED — DESIGN VERIFIED, RUNTIME VERIFICATION PENDING.** Owner review closed on 2 December 2026 (Asia/Colombo). This contract governs Step 17 wireframes and Step 20 navigation. **A-P0** means required for the academic release. **A-P1** means optional for A with documented owner approval for deferral. **C-only** identifies the commercial branches. Step 15 verified the Android configuration boundary and academic launch heading. SCR-01 session resolution and SCR-02–07 await implementation and runtime verification. [Owner decisions][closure] · [Roadmap Phase 4][roadmap] · [Step 15 startup boundary][startup]

The PRD governs scope and priority. OP-PROD-003 supplies the screen inventory, workflows and acceptance scenarios. Step 07 refines route ownership and admission. Steps 08–10 supply storage, provider and session evidence and proposed operating rules. The decision register governs their approval status. [PRD §§4–7][prd] · [OP-PROD-003 screen inventory][inventory] · [Step 07 typed routes][routes] · [Decision register][decisions]

## Information architecture

Entry starts at the root configuration check. Valid academic configuration continues to Launch and resolves the protected session before admitting any private view. Recovery is a root state. Login and Register belong to the signed-out Auth stack. Verified admission replaces that stack with a fresh private tree for the current session generation. Logout replaces the whole private tree with neutral sign-out and recovery. [Step 07 session boundaries][admission] · [Step 10 academic admission][security]

```mermaid
flowchart TD
    Launch["SCR-01 Launch"] -->|Configuration rejected| Blocked["Orbit Pro is unavailable"]
    Launch -->|Confirmed credential absence| Login["SCR-02 Login"]
    Launch -->|Unresolved identity or cleanup| Recovery["SCR-01 Recovery"]
    Recovery -->|Retry session check| Launch
    Recovery -->|Safe clearance confirmed| Login
    Login -->|Create demo registration| Register["SCR-03 Register"]
    Register -->|Simulation notice or Back| Login
    Login -->|Verified identity and protected session| Private["Private tree starts at Home"]
    Launch -->|Verified restore| Private
    Private -->|Logout from Profile| Recovery
```

### Academic screen inventory

| Screen and destination | Admission condition and entry | Primary action | Exit and Back |
|---|---|---|---|
| **SCR-01 Launch/session resolution** · root Launch, SessionRecovery, ConfigurationError | App start, return requiring revalidation, expired or unresolved session, or cleanup after sign-out. Configuration rejection remains at the root. | Resolve the protected slot, then Retry the applicable check or choose **Use another account** when safe recovery permits it. | Verified admission opens Home. Confirmed clean slot opens Login. During Recovery, Android Back may leave the app with the private tree closed. Configuration unavailable has a safe platform exit. |
| **SCR-02 Login** · Auth → Login | Confirmed signed-out state, safe clearance after recovery, or return from Register. | Enter username and password, submit, or open Register. | Verified durable login opens Home. At the Auth root, Android Back follows the platform exit behaviour after any keyboard dismissal, with no private history. |
| **SCR-03 Register** · Auth → Register | Enter from Login while signed out. | Complete the academic simulation form and submit. | Success replaces Register with Login and shows a simulation notice. Back returns to Login. Leaving an in-flight form retires its screen-level result. |
| **SCR-04 Home with Smart Search** · Private → HomeTab → Home | Verified admission starts at Home. Also reached by its tab, the Favourites empty action, or Back from Home-origin Details. | Browse, search, select a publisher, open a card or save/remove it. | Details opens on the Home stack. Favourites and Profile are the other tabs. At Home root, Android Back follows platform exit handling after keyboard dismissal. |
| **SCR-05 Details** · HomeTab → Details or FavouritesTab → Details | Verified admission and a canonical, supported article ID from a Home card or saved reference. Invalid route input receives a safe Details error. | Read the independently fetched summary, open the original source when available, or save/remove. | Header or system Back returns to the originating tab, stack, list state and position. Returning from the OS browser resumes the same Details screen, subject to session revalidation. The Profile tab stays available while reading. |
| **SCR-06 Favourites** · Private → FavouritesTab → Favourites | Verified admission. Enter through the Favourites tab or Back from its Details stack. | Revisit or remove a saved reference. Retry when scoped storage is unreadable. | A confirmed empty library offers **Go to Home**. At the Favourites tab root, Android Back selects Home. Back from Details stays in Favourites. |
| **SCR-07 Profile/settings** · Private → ProfileTab | Verified admission. Select the labelled **Profile** tab with the Feather person icon. | See the verified user’s actual name and select **Sign out**. Choose a theme under the selected A-P1 enhancement. | Selecting an article tab resumes that tab’s existing screen. Android Back selects Home. Sign out immediately removes private history and takes over at the root. |

Home, Favourites and Profile are the three bottom tabs. Home and Favourites keep separate histories and call the same Details experience with only the canonical article ID, such as `snapi:<id>`. Ordinary Back restores the originating tab, Home’s typed input, committed query, selected publisher and active results, or Favourites’ active library results. Both restore list scroll position and focus to the originating card or saved row. If that item is gone, focus moves to a nearby list control or heading. An open keyboard consumes the first Android Back. Home is the initial tab and the Android Back destination from the Favourites and Profile roots. Actual authenticated name and logout are mandatory A-P0. [PRD FR-NAV-01/02 and FR-SET-01][functional] · [Profile tab decision][profile-tab]

### Commercial navigation references

| C-only screen | Gated path and outcome | Trace |
|---|---|---|
| **SCR-08 Verification/recovery** | Auth → VerifyAccount or RecoverAccount. Pending verification offers resend, eligible recovery and local sign-out. A trusted verification or reset outcome re-enters session resolution. Expired or invalid links get a safe restart path. | WF-04 · FR-AUTH-05, FR-AUTH-06 · AC-30, AC-31 |
| **SCR-09 Account deletion** | Private → Settings → AccountDeletion after verification. Describe consequences, confirm and reauthenticate. Cancel returns to settings before acceptance. Accepted deletion closes account access and uses a safe status or support path. | WF-15 · FR-AUTH-07, FR-SET-03 · AC-37, AC-43 |
| **SCR-10 Legal/support** | Auth → LegalSupport for public policy/support or Private → Settings → LegalSupport for admitted users. Applicable private consent settings require admission. Back returns to the eligible origin. | WF-15 · FR-SET-03 · AC-38 |

The academic tree contains SCR-01–07. Commercial account routes, hosted library sync and offline mutation reconciliation belong to the commercial composition. Step 15 commercial local currently ends at configuration unavailable. Commercial verification, revocation, deletion and sync depend on the approved provider and G6 design. [OP-PROD-003 commercial workflows][workflows] · [Step 07 route map][routes] · [Step 15 startup boundary][startup]

| Trigger or evidence | What the user sees | Available action | Next state or destination | Requirement/scenario |
|---|---|---|---|---|
| C-only revocation uncertain after local closure | Independent local and remote outcomes, following the approved provider contract. | Use the commercial recovery or support path when eligible. | Local routes remain closed. Remote revocation status stays explicit. | WF-05 · FR-AUTH-04, FR-FAV-05 · AC-36 |

## User journeys

### First launch and return — A-P0

On first access or restart, the user sees a neutral Launch view while the app validates configuration, checks the durable logout guard and resolves the protected credential. If configuration is rejected, show **Orbit Pro is unavailable** before session resolution and take no account action. A verified guard routes to local cleanup before old credentials are used. A confirmed absent credential in a clean slot takes the user to Login. Successful online identity verification is required for cold-start private admission. A matching current-user result, confirmed protected state and positively absent guard admit a fresh private tree at Home. Hydrate only its verified scope and show that scope’s pending library state. The previous name, tabs and library never flash while the gate is unresolved.

A definitive rejection with no usable refresh path, or a verified subject mismatch, goes through safe local clearance before Login. A timeout, offline cold start, unreadable protected slot or unexpected response keeps the neutral Recovery route. **Retry** repeats the appropriate session check and preserves potentially usable credentials during transient failure. **Use another account** begins auth-only cleanup before interactive Login. If clearance remains uncertain, show **Retry sign-out**. A valid rate-limit delay holds the relevant Retry until eligible. Android Back leaves the gate or app with prior private routes removed. A new private tree opens only after admission. WF-01 · FR-AUTH-03, FR-FAV-03 · AC-05, AC-06. [Step 10 session decision table and WD-02][security]

### Register and sign in — A-P0

On Login, a signed-out academic user can use the documented demo account or open Register to try the simulation. Register validates name, username, email, password and confirmation locally. Login checks required username and password. Both forms show field-level errors with focus on the first invalid field and zero requests on invalid input. Keep the password as entered for validation and login. Valid submission disables duplicate attempts. A failed request keeps the appropriate form with actionable feedback. A rate limit shows the wait and enables an explicit retry when eligible. Back can cancel the form path and a late completion cannot admit a session.

Successful simulated registration shows **Demo registration complete. Use the demo account to sign in.**, clears secret inputs and replaces Register with Login. The submitted credentials remain a simulation and the response creates no account session or private route. Step 09 verified the simulation response using only the permitted name, username and email fields. Password and confirmation are local form checks for this flow.

On Login, rejected credentials use safe feedback such as **Check your username and password**. Timeout and service failure show an explicit Retry. A successful provider login still resolves the matching current-user ID and actual name, then persists and confirms the protected credential and guard state. Home opens after admission, with the name reachable through Profile and this user’s library hydrating. A secure-write or guard-clear failure routes to neutral sign-in recovery until state is confirmed. WF-02, WF-03 · FR-AUTH-01, FR-AUTH-02, FR-AUTH-03, FR-SET-01 · AC-01–04. [Step 09 academic authentication][auth-api] · [Step 10 academic admission][security]

### Browse and read — A-P0

A verified user opens Home to browse with an empty keyword and All publishers by default. Initial loading resolves to cards, confirmed empty feed, or an error with Retry for the same effective query. The cards present validated titles, available summary/status and source attribution, and dates where available. Use image placeholders until provider-specific display rights are confirmed. An item’s favourite action stays distinct from opening its card.

Tap a card to open Details by its canonical ID. A valid entry always attempts its independent fetch. Permitted same-ID data may supplement loading and is labelled if stale. Missing article and transient request failure have separate states. Open an approved, parsed absolute HTTP(S) source link in the OS browser. An unsafe or missing link makes Open source unavailable with an explanation. If the OS cannot open a valid link, keep Details and offer another attempt. Returning from the browser resumes that Details screen subject to admission. Back then restores the originating tab, state and list position. WF-06, WF-08 · FR-DISC-01, FR-DISC-02, FR-DET-01, FR-DET-02, FR-NAV-01, FR-NAV-02 · AC-09–11, AC-14–16. [Step 09 content validation and failure mapping][content-api] · [Step 07 return behaviour][route-behaviour]

### Search and refine — A-P0

1. In Home, type **M → Ma → Mars** within the approved trailing **500 ms** window. The field updates immediately. Searching feedback indicates pending input. The committed keyword remains unchanged until the last meaningful edit settles, then the trimmed term `Mars` commits. Under an uncached test setup, the typing sequence produces one final effective search.
2. With Mars committed and the earlier All response still outstanding, select **SpaceNews**, a Step 09 verified catalogue value. The combined query becomes `Mars + SpaceNews`. The selection is one supported publisher or All. When either effective keyword or publisher changes, reset pagination to the first page and invalidate the prior request or continuation for display. Show a loading state for the new query. Prior-query cards are absent from the active results region. An older response cannot replace active results. A publisher change during pending typing applies to the committed term and keeps the pending text status visible until debounce commits.
3. On a successful combined response with results, open a result by ID, then return through Back. Home stays selected. The typed text, committed query, selected SpaceNews chip, active results and list position are retained. Focus returns to the originating result if it still exists, with a nearby list control or heading as fallback. The wireframe walkthrough uses a seeded result. Step 09 confirmed combined search semantics with a different term.
4. A successful zero-match response shows **No matching articles** with clear/reset actions. Failure shows **Couldn’t load articles** or eligible rate-limit feedback. **Retry** repeats the same effective query. **Clear text** cancels pending text and immediately returns to unsearched browsing for the current publisher. **Reset publisher** selects All and keeps the committed keyword. Pending typed input remains visibly pending until it commits. **Clear all** cancels pending text and returns to empty keyword and All. Stale work cannot restore old results or continuation after a reset.

WF-09 · FR-SRCH-01–04, FR-NAV-02 · AC-17–21, with the Home Back obligation from FR-NAV-02. Step 09 verified the publisher catalogue and single-value query. Catalogue failure uses known-valid in-session names when available, or All and a catalogue Retry. [Step 09 query rules][query-api] · [OP-PROD-003 Smart Search][search-flow]

### Save and revisit — A-P0

From Home or Details, an admitted user with a readable library can save a canonical article ID. Each stored favourite contains only that ID and its save timestamp until metadata retention rights are approved. While the write is pending, show **Saving** and retain the last confirmed state. Update all visible instances from one scoped library. A confirmed write shows **Saved on this device** and one entry in Favourites. Order by save timestamp newest first, then ascending canonical ID byte order on a tie. A slow sequence of changes converges to the last accepted intent. After restarting, verify the same identity online before hydrating that scope. The confirmed saved reference reappears. A confirmed empty load alone offers **Go to Home**.

On write failure, retain the last confirmed projection and expose an inline Retry. An uncertain write must settle and be reconciled by rereading the same key before repetition or a success message. If a failure occurs while loading the library, disable mutation until Retry confirms a readable state. Preserve stored data and clear failed pending intents. No old write is replayed automatically. A confirmed missing article stays saved with an unavailable placeholder and a removal action when storage is readable. A timeout or other transient failure leaves the prior availability status unchanged. WF-10, WF-11 · FR-FAV-01–03, FR-FAV-06 · AC-05, AC-23–27. [Step 08 repository and recovery][data-recovery] · [Step 09 failure mapping][content-api]

### Logout and account switch — A-P0

With Details active and a refresh or save pending, select the Profile tab and sign out. The private tree, old identity and library projection disappear at intent. Show neutral **Signing out** while the retired session generation loses permission to publish or commit new private work. A started native favourite write can finish only on A’s captured key. An unstarted write is dropped. Android Back from sign-out, Recovery or the next Login cannot reopen Details. New login for B waits for safe secure-slot cleanup, then verifies B and mounts a separate tree with only B’s name and library.

Use the approved Step 10 durability boundary. Settle or discard prior secure work, attempt and verify the protected restore-denial guard before deleting the old credential where possible, then read back authoritative credential absence. Only that confirmed local clearance allows **Signed out on this device** and Login. Uncertain cleanup shows **Couldn’t finish signing out. Retry.** and keeps the gate closed. The user retries cleanup. A confirmed guard prevents restart restoration even when deletion fails, while local completion still awaits confirmed absence. If the process dies before either durable cutoff succeeds, the unacknowledged intent can be lost and a still-valid old record may be re-admitted after successful online verification. The running process remains blocked while uncertain. A reports local completion only. Prior DummyJSON bearer-token revocation remains unverified, and C reports remote revocation independently. WF-05, WF-11 · FR-AUTH-04, FR-FAV-03, BR-04 · AC-07, AC-08, AC-26. [Step 10 durable logout and interruption cases][logout]

### Optional academic paths — A-P1

| Path | Start, action and outcome if included | Safe behaviour if deferred | Trace |
|---|---|---|---|
| Persistent light/dark · selected A-P1 | Profile includes the theme control in the approved design. Follow system preference by default. Apply an explicit Light or Dark choice across screens, navigation and system bars, then confirm persistence. On failure give visible feedback and Retry. Restore a confirmed choice on restart. | Actual name and logout remain A-P0, with baseline accessible presentation. | WF-14 · FR-SET-02 · AC-28 · WD-03 |
| Pull-to-refresh and pagination · optional A-P1 | If included later, refresh the current query’s first page while keeping usable results. On success replace the list. On failure keep cards and show freshness and Retry. Fetch a valid continuation once, deduplicate and retain prior cards on failure. Stop at exhaustion or invalid/repeated continuation. | First-page discovery, distinct loading/empty/error, Retry, resets and preservation of usable data on failed refresh remain required. | WF-06, WF-07 · FR-DISC-02, FR-DISC-03 · AC-10–13 |
| Persistent article cache · deferred | Reconsider after rights, retention and security approval. A future eligible cache path would label permitted same-query content with its age. | Show an explicit offline limitation and Retry. Revalidate identity online before resuming private work when admission is unresolved. Durable user-scoped favourites remain mandatory. | WF-13 · FR-DISC-04, FR-SRCH-05, NFR-07 · AC-22, AC-29 |

WD-02’s five-minute foreground allowance is deferred. Unresolved session validity enters neutral revalidation or Recovery. While unresolved, private views and actions stay closed, including library hydration and new mutations. Retry preserves potentially usable credentials during transient failure. A failed content request for an admitted session gets content-level feedback. Connectivity alone supplies no identity proof. [Step 10 academic session policy][offline] · [Owner decisions][closure]

## Screen-state catalogue

The catalogue has **41 academic state rows** across SCR-01–07. The single commercial-only revocation row is in the commercial navigation references. Rows inherit their academic screen’s admission and Back contract. A-P1 is marked where applicable. Content and library status are independent. An available article can still have an unreadable library, and a readable library can contain an unavailable article.

### SCR-01 Launch / session resolution

| Trigger or evidence | What the user sees | Available action | Next state or destination | Requirement/scenario |
|---|---|---|---|---|
| Configuration rejected before session check | **Orbit Pro is unavailable**. No private information or raw configuration values. | Leave app. | Root stays blocked until a valid build or configuration is launched. | Step 15 startup boundary · BR-01 |
| Startup, eligible bounded refresh or online revalidation | Neutral session-check progress. No identity or library projection until admitted. | Wait or leave. | Login, Home or the applicable Recovery outcome below. | FR-AUTH-03 · AC-05, AC-06 |
| Guard and credential confirmed absent, or terminal session rejection cleared safely | Signed-out Login. | Sign in or open Register. | SCR-02 or SCR-03. | FR-AUTH-03 · AC-06 |
| Matching verified subject and confirmed protected state | Home for the admitted identity. Only its library can begin loading. | Browse or open Favourites. | SCR-04 and SCR-06 hydration. | FR-AUTH-03, FR-FAV-03 · AC-05 |
| Transient restore failure, including offline, timeout, unexpected response or 429 | Neutral Recovery with safe cause and retry timing when available. | Retry the current check when eligible, use another account through explicit clearance, or leave. | A resolved check opens Home. Safe clearance opens Login. Unresolved state stays in Recovery. | FR-AUTH-03, NFR-07 · AC-06 |
| Protected read unclear, active guard or failed cleanup | Storage or sign-out recovery. No success claim or private content. | Retry the read or **Retry sign-out**, as applicable. Leave with the gate closed. | Continue Recovery until confirmed, then follow safe session resolution or Login. | FR-AUTH-03, FR-AUTH-04 · AC-06–08 |

### SCR-02 Login

| Trigger or evidence | What the user sees | Available action | Next state or destination | Requirement/scenario |
|---|---|---|---|---|
| Signed out, including after simulated registration | Academic username and password form, password visibility control, Register entry and simulation notice when returning from success. | Edit, toggle visibility, sign in or open Register. | Local validation or SCR-03. | FR-AUTH-01, FR-AUTH-02 · AC-01, AC-04 |
| Required field invalid | Inline error at each affected field and focus on the first invalid field. | Correct fields, then submit. | Form remains. Zero provider requests for the invalid attempt. | FR-AUTH-01 · AC-01 |
| Valid submit underway | Submitting or confirming session progress. Submit unavailable during the current attempt. | Wait, or leave with screen-level work invalidated. | Verified and durable result opens Home. Incomplete protected state opens SCR-01 Recovery. | FR-AUTH-01, FR-AUTH-03 · AC-02, AC-06 |
| Invalid credentials, 429 or transient failure | Safe credential feedback, rate-limit status or retryable service error. | Correct and resubmit, or explicitly Retry. Rate-limited requests wait until eligible. | Remain on Login until safe admission. | FR-AUTH-01, NFR-07 · AC-03 |

### SCR-03 Register

| Trigger or evidence | What the user sees | Available action | Next state or destination | Requirement/scenario |
|---|---|---|---|---|
| Open from Login or local validation fails | Simulation context, name, username, email, password and confirmation. Inline errors and first invalid field focus as applicable. | Edit, submit when valid, or Back. | Valid submit starts simulation. Back returns to Login. Invalid submit stays local. | FR-AUTH-02 · AC-04 |
| Valid submission in flight | Progress with duplicate submission disabled. | Wait or Back to Login. | Current accepted response goes to simulation success or form error. A late result after Back is ignored. | FR-AUTH-02 · AC-04 |
| Provider rejects, throttles or cannot complete | Inline recoverable feedback, with timing where known. | Edit or Retry when eligible. Back remains available. | Registration remains active for explicit resubmission or returns to Login. | FR-AUTH-02, NFR-07 · AC-04 |
| Valid simulation response | Login with **Demo registration complete. Use the demo account to sign in.** | Sign in using the documented demo account or leave. | SCR-02 replaces Register. No private admission or credential storage. | FR-AUTH-02 · AC-04 |

### SCR-04 Home with Smart Search

| Trigger or evidence | What the user sees | Available action | Next state or destination | Requirement/scenario |
|---|---|---|---|---|
| First browse or new effective query | **Loading articles** or **Searching** with current term and selected publisher evident. | Edit or reset search/filter, switch tabs or open Profile. | Active result, successful empty or actionable error. | FR-DISC-02, FR-SRCH-01–03 · AC-10, AC-17, AC-18, AC-20 |
| Pending raw input or outstanding superseded request | Immediate input and a stable searching status. Results from obsolete queries stay out of the active list. | Continue typing, clear or select publisher. | Debounce commits the final term. Late responses have no effect on active results. | FR-SRCH-01, FR-SRCH-04 · AC-17, AC-19, AC-21 |
| Valid nonempty response | Attributed cards and their shared favourite state. Missing or unapproved images use fallback. | Open Details, save/remove when eligible, refine search, switch tabs or open Profile. | SCR-05, scoped library change, another query or selected route. | FR-DISC-01, FR-NAV-01, FR-FAV-01 · AC-09, AC-14, AC-23 |
| Successful empty default or publisher-only browse | **No articles available** for the current browse. | Enter a keyword or reset the publisher if selected. | New search or publisher query. The same empty result can be revisited. | FR-DISC-02, FR-SRCH-02 · AC-10, AC-21 |
| Successful zero matches for a committed search | **No matching articles** with query and filter context. | Clear text, reset publisher or Clear all. | Browse or another effective search according to the action. | FR-SRCH-03, FR-SRCH-04 · AC-20, AC-21 |
| Failed request without usable current-query data | **Couldn’t load articles**, explicit offline limitation or rate-limit timing. | Retry the effective query when eligible, or clear/edit the query or filter. | Retry stays on the same query. Editing can create a new effective query. | FR-DISC-02, FR-SRCH-03, NFR-07 · AC-10, AC-20 |
| Refresh pending or failed with usable same-query data | Current cards plus refresh status, or retained results with failure and freshness feedback. | Retry refresh when eligible or keep browsing. Pull-to-refresh is A-P1. | Same results until refresh succeeds, then refreshed same-query results. | FR-DISC-02, FR-DISC-03 · AC-11 |
| Publisher catalogue request failed | Catalogue status with known-valid chips or All. | Retry loading publisher options independently. | Updated options keep the existing query and usable results. | FR-SRCH-02 · AC-18 |
| A-P1 next-page request failed or continuation invalid | Existing cards and an inline continuation status. | Retry the same valid continuation. Leave the list intact when continuation is invalid or repeated. | Append deduplicated results on success, or stop continuation for an invalid link. | FR-DISC-03 · AC-12, AC-13 |
| Connectivity failure | While admission is established, show explicit offline/unavailable feedback. When session validity is unresolved, show neutral Recovery instead. | Retry the effective query after reconnect if admitted. Retry session resolution in SCR-01 when unresolved. | Same query after successful content Retry, or private tree after successful online revalidation. Persistent article caching is deferred. | WF-13 · FR-DISC-04, FR-SRCH-05, NFR-07 · AC-06, AC-22, AC-29 |

### SCR-05 Details

| Trigger or evidence | What the user sees | Available action | Next state or destination | Requirement/scenario |
|---|---|---|---|---|
| Absent, malformed or unsupported route ID | Safe unavailable state with no article data. | **Back**. Retry, Open source and Remove favourite are unavailable for an invalid ID. | Same origin. No provider request. | FR-NAV-01, FR-DET-01 · AC-14, AC-16 |
| Valid ID, independent fetch in flight and no eligible article data | Loading article, with the same-ID library state if known. | **Back**. Remove favourite if saved and the library is readable. Retry and Open source wait for a result. | Ready, unavailable or retryable failure. Removal stays on Details and updates the shared library. | FR-DET-01, FR-FAV-01 · AC-14, AC-23 |
| Valid response, source link safe or unavailable | Title, approved summary, attribution, optional date and image or fallback. An invalid/missing link has a visible explanation. | **Back**, **Open source** for a safe link, and save/remove when the scoped library is readable. Retry is unnecessary for the successful fetch. | Return to origin, open OS browser or update the scoped favourite. | FR-DET-01, FR-DET-02, FR-FAV-01 · AC-14–16, AC-23 |
| Permitted same-ID data in memory while fetching or on failure with admission intact | Prior content labelled stale, with retrieval time where available and explicit loading or failure feedback. | **Back**. **Retry** this ID when the attempt has ended and policy allows. **Open source** only for a safe link when connected. **Remove favourite** if saved and the library is readable. | Refresh the same Details, resume it after the browser, update the library or return to origin. Unresolved admission goes to SCR-01. | FR-DET-01, FR-DET-02, FR-FAV-01 · AC-14, AC-16 |
| Definitive provider not-found for this canonical ID | **Article unavailable**, with an approved saved label or identifier placeholder if saved. | **Back** and **Remove favourite** if saved and storage is readable. Open source unavailable. A new explicit detail attempt is permitted when eligible. | Return to origin, remove the saved reference or fetch the same ID again. | FR-DET-01, FR-FAV-06 · AC-16, AC-27 |
| Transient, malformed or throttled detail response without usable data | Detail error with timing where applicable. Last known availability remains intact. | **Back**, **Retry** the same ID when eligible, and **Remove favourite** if saved and storage is readable. Open source unavailable. | Retry stays on Details. Back restores origin. Removal changes only the library. | FR-DET-01, FR-FAV-06, NFR-07 · AC-16, AC-27 |
| OS cannot open validated source | Inline source-opening error on the same Details screen. | **Back**, retry **Open source**, or remove if saved and readable. | Same Details or OS browser. A source-opening error does not require a detail refetch. | FR-DET-02, FR-NAV-02 · AC-15, AC-16 |

### SCR-06 Favourites

| Trigger or evidence | What the user sees | Available action | Next state or destination | Requirement/scenario |
|---|---|---|---|---|
| Awaiting the current verified scope’s first read | **Loading your saved articles** without old projections or empty action. | Wait, switch tabs or leave. | Ready, confirmed empty or storage recovery. | FR-FAV-02, FR-FAV-03 · AC-05, AC-25, AC-26 |
| Confirmed absent key or successfully decoded empty library | Empty library and **Go to Home**. | Go to Home or switch tabs. | SCR-04 in its own tab context. | FR-FAV-02, FR-FAV-03 · WF-11, AC-05, AC-23 |
| Confirmed saved references | This user’s saved rows, newest saved first, with deterministic ID tie-break and identifier-based placeholders where needed. | Open Details by ID or remove a reference. | SCR-05 in Favourites stack or pending scoped removal. | FR-NAV-02, FR-FAV-02, FR-FAV-03 · AC-05, AC-15, AC-23 |
| Native write pending, confirmed or failed | Persistent text for Saving/Removing, confirmed state or inline failure. The last confirmed projection stays visible while pending or uncertain. | Keep reading. Retry a failed intent only after a confirmed read or reconciliation. | Confirmed mutation updates all instances. Failed reconciliation stays blocked and preserves data. | FR-FAV-01, FR-FAV-03 · AC-23–25 |
| Read failure, malformed snapshot or unsupported version | **Couldn’t load saved articles** or compatible-version guidance. Any displayed same-session projection is marked stale and read-only. | Retry reading the exact scope. Use a compatible version for an unsupported snapshot. Switch tabs or Back. | Recovered read establishes Ready or confirmed empty. Continued failure preserves the record and blocks writes. | FR-FAV-03 · AC-25 |
| Saved reference is provider-confirmed unavailable | **Article unavailable** on the saved row. If only a timeout occurs, preserve prior availability. | Remove from readable storage or open Details to attempt retrieval again. | Scoped removal or SCR-05. The reference stays until removal is confirmed. | FR-FAV-06 · AC-27 |

### SCR-07 Profile/settings

| Trigger or evidence | What the user sees | Available action | Next state or destination | Requirement/scenario |
|---|---|---|---|---|
| Verified private entry through Profile | Actual authenticated name and reachable **Sign out**, with the selected A-P1 theme control. | Sign out, choose a theme, or select another tab. | SCR-01 neutral sign-out, persist theme, or resume the selected tab. Android Back selects Home. | FR-SET-01, FR-SET-02 · AC-02, AC-28 |
| A-P1 theme changed, persisted or failed | Current visible choice, persistence status as applicable, and an inline failure if it cannot be retained. | Change choice, Retry the write or leave. | Confirmed selection is restored on restart. Persistence failure leaves Profile and the active session usable. | FR-SET-02 · AC-28 |
| Sign out selected | Profile and all private routes disappear. The root shows **Signing out**. | Wait. Repeated sign-out intent joins current cleanup. | SCR-01 cleanup recovery or SCR-02 after confirmed local absence. | FR-AUTH-04, BR-04 · AC-07, AC-08 |
| Local cleanup unconfirmed or complete | SCR-01 shows actionable **Retry sign-out** for uncertainty. SCR-02 shows **Signed out on this device** only after confirmed clearance. | Retry cleanup when unresolved, or sign in from Login after success. | Never returns to the retired private tree. A new verified login starts fresh. | FR-AUTH-04, FR-FAV-03 · AC-07, AC-08, AC-26 |

## Responsive and accessible interaction

These are observable checks for later wireframe review and device testing under NFR-03, NFR-04 and AC-40. FR-SRCH-05’s enhanced A scope is optional. Basic keyboard, text scaling and assistive navigation remain required. [PRD non-functional requirements][nfr] · [Step 07 observable UI behaviour][route-behaviour] · [QA plan][qa]

| Context | Expected observable outcome |
|---|---|
| Narrow portrait and large text | Headings, notices, selected state and error text wrap. The user can scroll to Sign in, Register, Retry, Remove and Sign out without clipped essentials or horizontal page overflow. Tab labels and the Profile entry remain reachable. |
| Keyboard open on Login and Register | Scroll to every field, its error, visibility control and Submit. Keyboard submission runs the same local validation and duplicate-submit guard. Invalid submit brings the first invalid field and its error into view and gives it focus. Android Back dismisses the keyboard before navigating. |
| Keyboard open during Smart Search | The field, Clear text, labelled publisher selection and result/retry controls remain reachable. A publisher announces its name and selected state. The interaction preserves readability without forcing keyboard dismissal to access required controls. |
| Screen-reader navigation and returning | Tabs announce names and selection. Initial destination focus reaches a meaningful heading, including Details, root Recovery and Login after registration or sign-out. Ordinary Back returns focus to the originating card or saved row when it still exists. If removed, focus moves to a meaningful nearby list control or heading. |
| Search announcements | Input echoes normally. Use a stable pending status and announce meaningful effective-query outcomes such as loading, results, no matches or a failure. Rapid typing does not create repeated live-status announcements per keystroke. Label stale results with freshness where applicable. |
| Favourite mutation and recovery | Each toggle communicates the currently confirmed saved state, pending save/remove and persistent inline failure with reachable Retry. State is consistent in Home, Details and Favourites. Text and accessible status support meaning independently of colour or a disappearing toast. |

### Black-and-white presentation

Orbit Pro uses white and black surfaces with neutral grays in both appearance modes. System serif headlines set the editorial hierarchy. System sans-serif labels, body text, and controls retain native font scaling. Primary actions use inverse monochrome fills. Labels, icons, and selection indicators distinguish actions and states. Home keeps search and publisher controls above the live feed. Details pairs credited images with the complete publisher summary and source action. The sign-in masthead uses NASA's Apollo 11 Moon photograph AS11-44-6667. [NASA photo record](https://esrs.jsc.nasa.gov/SearchPhotos/photo.pl?frame=6667&mission=AS11&roll=44) · [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/)

## Decisions that affect wireframes

### Owner approved

| Decision | Wireframe and navigation effect |
|---|---|
| **WD-03 / ADR-003 / ADR-009** | Home, Favourites and Profile appear in the bottom bar. The labelled Profile tab reaches SCR-07 from private screens, including Details. Actual authenticated name and logout remain A-P0. Details Back restores the originating tab, results, applicable query and input, selection, scroll position and focus. [Profile tab decision][profile-tab] · [Step 03 traceability findings][ledger] |
| **WD-01 / ADR-006** | SCR-04 uses 500 ms trailing debounce, one supported publisher plus All, committed-query handling while typing, and the documented clear/reset semantics. [Smart Search workflow][search-flow] · [Step 09 query rules][query-api] |
| **WD-02 / ADR-004** | SCR-01 requires successful online identity verification for cold-start private admission. Unresolved validity uses neutral revalidation or Recovery. Logout closes private navigation at intent, acknowledges success only after authoritative local clearance, and distinguishes the pre-durable-cutoff crash limit from separately reported remote revocation. [Step 10 admission][security] · [Step 10 durable logout][logout] |
| **OD-02 / ADR-006 · Interim policy** | Use image placeholders until provider-specific display rights are confirmed. Persist canonical article ID and save timestamp only until metadata retention is approved. Use identifier-based saved-row placeholders when no permitted in-memory label exists. [Step 09 attribution and retention][rights] |
| **WD-03 / OD-10** | Include persistent Light/Dark as the selected A-P1 enhancement, with system preference by default. Order Favourites newest-saved-first with a deterministic canonical ID tie-break. Retain pagination and pull-to-refresh as optional A-P1 scope for later work. [Step 08 observable library states][data-states] · [Owner decisions][closure] |

### Deferred

- The five-minute offline foreground admission allowance. Use SCR-01 neutral revalidation or Recovery whenever session validity is unresolved. [Step 10 academic session policy][offline]
- Persistent article caching until rights, retention and security approval. Wireframe the explicit offline/unavailable and Retry states. [Step 09 attribution and retention][rights]

### Still unresolved

- **OD-02** provider-specific display rights, retained metadata fields and cache retention rules. Step 09 verified provider access and response shape. The interim restrictions above apply while approvals are pending. [Step 09 attribution and retention][rights]
- **WD-04** exact authentication form limits, registration name mapping and provider-policy details. SCR-02/03 can use the approved journey and safe inline feedback while exact limits are confirmed. [Open decisions][workflow-decisions] · [Step 09 academic authentication][auth-api]
- Runtime proof of session admission and Back, native credential absence and guard precedence on real restart, durable library replacement and two-account isolation, and accessibility focus. Prior DummyJSON bearer-token revocation remains unverified. The commercial provider and its remote revocation guarantees remain G6 decisions. [Step 10 durable logout][logout] · [QA plan][qa]

## Document walkthroughs

| Case | Walkthrough and result | Trace |
|---|---|---|
| Simulated registration → Login | **PASS in document.** A clean slot reaches Login. Register validates locally, accepts one valid submit and shows the simulation notice on replacement Login. Back leaves that Auth root. A separate successful online login with protected state confirmed is required for Home. | SCR-01–03 · WF-02, WF-03 · AC-01, AC-04 |
| Filtered Home → Details → Back | **PASS in document.** Commit Mars at the 500 ms trailing edge, select SpaceNews and discard the late All result. Open a seeded result by canonical ID and start an independent detail fetch. Back restores Home, typed input, committed term, publisher, results, scroll position and item focus. From a saved item, the same Details returns to its Favourites stack and restores that list and focus. | SCR-04–06 · WF-08, WF-09 · FR-NAV-02 · AC-14, AC-15, AC-17–19, AC-40 |
| Failed hydration → Retry | **PASS in document.** Successful online verification of the same user begins a scoped read. Failure shows recovery and preserves the record without an empty action or mutation. Retry reads the same key and restores populated rows in canonical order, or enables **Go to Home** after confirmed empty. Queued writes from the failed read remain discarded. | SCR-06 · WF-10, WF-11 · FR-FAV-03 · AC-05, AC-25 |
| Logout from Details → Android Back | **PASS in document.** Select the Profile tab while a detail request or save is pending. Sign out immediately closes the private tree. Back from Recovery or Login cannot reopen it. Confirmed guard blocks restart even if the old credential remains. Uncertain clearance offers Retry and withholds success until authoritative absence and settlement of prior secure work. A pre-cutoff crash can lose the unacknowledged intent. After B’s verified login, late A work cannot affect B’s routes, credentials or library. | SCR-05, SCR-07, SCR-01, SCR-02 · WF-05, WF-11 · AC-07, AC-08, AC-26 |

Owner-review closure reran the four walkthroughs and checked all seven academic screens, the three reserved commercial screen references, 41 academic catalogue rows and one commercial-only revocation row. It validated 117 referenced IDs and 37 local links across the affected documents. The final scope comparison found eight intended documentation changes and 156 other starting files byte-identical. Device accessibility, navigation and runtime verification remain pending. Step 17 can use this approved contract for wireframes.

[roadmap]: ../05-engineering-architecture-and-roadmap.md#phase-4--ux-design-system-and-navigation-1620
[startup]: ../verification/step-15-config-and-build-isolation.md#configuration-and-startup-boundary
[prd]: ../02-product-requirements-document.md#4-release-scope-and-priorities
[functional]: ../02-product-requirements-document.md#5-functional-requirements
[nfr]: ../02-product-requirements-document.md#9-non-functional-requirements
[inventory]: ../03-mvp-scope-and-business-workflow-specification.md#4-navigation-and-screen-inventory
[workflows]: ../03-mvp-scope-and-business-workflow-specification.md#5-authentication-and-session-workflows
[search-flow]: ../03-mvp-scope-and-business-workflow-specification.md#7-smart-search-workflow-mandatory-twist
[workflow-decisions]: ../03-mvp-scope-and-business-workflow-specification.md#16-open-decisions-and-approval-checklist
[routes]: ../architecture/step-07-module-build-and-navigation-contracts.md#typed-routes-and-admission-for-step-20
[admission]: ../architecture/step-07-module-build-and-navigation-contracts.md#session-boundaries
[route-behaviour]: ../architecture/step-07-module-build-and-navigation-contracts.md#observable-ui-behaviour
[data-recovery]: ../architecture/data-model-and-database-specification.md#repository-concurrency-and-recovery
[data-states]: ../architecture/data-model-and-database-specification.md#observable-library-states
[auth-api]: ../architecture/api-integration-specification.md#dummyjson-academic-authentication
[content-api]: ../architecture/api-integration-specification.md#failure-mapping-retries-and-user-feedback
[query-api]: ../architecture/api-integration-specification.md#query-and-identity-rules
[rights]: ../architecture/api-integration-specification.md#attribution-display-and-retention
[security]: ../security/security-and-privacy-specification.md#academic-session-admission
[offline]: ../security/security-and-privacy-specification.md#a-wd-02-admission-policy
[logout]: ../security/security-and-privacy-specification.md#durable-local-logout
[decisions]: ../decisions/decision-register.md
[profile-tab]: ../decisions/decision-register.md#2026-12-11--academic-profile-tab
[closure]: ../decisions/decision-register.md#2026-12-02--phase-4-step-16-owner-review-closure
[ledger]: ../product/step-03-requirements-traceability-ledger.md#coverage-gaps-and-questions-to-resolve
[qa]: ../testing/testing-and-quality-assurance-plan.md
