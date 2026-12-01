# OP-ARCH-001 Step 08 — Data model and database specification

**Status** Proposed for owner review, 1 December 2026 (Asia/Colombo). This is the data contract for Steps 31–32 and the G4 academic library checks. The starting worktree and index were clean on `main` at `9c4f47539123f099c9955d0c6c89e670b346920e`, including untracked files. The first status reported one commit ahead of the upstream. A subsequent snapshot showed alignment at the same local HEAD.

## Evidence and design assumptions

| Source | Sections and evidence used |
|---|---|
| [OP-PROD-002][prd53] | §5.3 Smart search, [§5.4 Favourites and personal library][prd54], [§5.5 Profile, settings and future learning][prd55], [§6 Business rules][prd6] and [§8 Data and integration requirements][prd8]. |
| [OP-PROD-003][wf5] | §5 Authentication and session workflows (WF-01, WF-05), [§8 Favourites and personal library workflows][wf8] (WF-10–12), [§9 Offline, error and recovery behaviour][wf9] (WF-13) and [§12 Acceptance scenario catalogue][wf12]. |
| [OP-TECH-001][tech5] | §5 State ownership, networking and search and [§6 Authentication, privacy and local data][tech6]. |
| [OP-ARCH-001][arch6] | §6 Domain and application contracts, [§10 Data architecture and persistence][arch10], [Step 08][phase2], [Steps 31–32][phase7] and [Step 46/G6][phase10]. |
| [Step 07 module boundaries][step07] and the [decision register][adrs] | Reuse validated `ContentId`, verified `UserScope`, the discovery-owned `Article` and the favourites-owned repository contract. ADR-005 and WD-03 leave the final persistence decision and device evidence open. |
| [Step 06 device results][g0] and the [G0 diagnostic source][g0app] | G0 proved that a synthetic AsyncStorage 3.1.1 value and a synthetic Keychain 11.0.0 credential could be read after an Android force-stop and relaunch and then cleared. The fixture uses the `orbit_g0` store, `g0-preference` key and a spike-specific Keychain service. Neither library snapshots nor interrupted replacement were exercised. iOS remains unverified and G0 awaits dated owner approval. |

The repository inspection found no production storage adapter, favourite keys, fixtures, prior schema or equivalent data specification. **V1 is the first proposed academic library format.** G0 keys remain diagnostic data. The proposed A adapter is AsyncStorage in the selected build’s named app store, using one value per verified user scope. Use identifiers only in stored favourites until display-field rights have been approved. Commercial data relationships remain conceptual.

## Data dictionary

A verified `UserScope` contains `environment`, auth `provider` and stable provider `subject`, all strings. Composition supplies the trusted build namespace and environment. Auth supplies the provider and verified subject. The library boundary checks that these agree with the currently admitted identity and generation before deriving a key. An editable username, remembered identity or cached profile has no admission authority.

| Data and owner | Required and optional fields and types | Validation | Persistence, lifetime and permitted readers |
|---|---|---|---|
| Verified user scope. Auth after provider verification | `environment: string`, `provider: string`, `subject: string`. A verified identity may carry `displayName: string` alongside the scope | Check environment/provider against composition. Accept a nonempty provider-verified, well-formed string subject and retain its exact case, code points and spacing. Apply provider-defined validation at auth. Display names preserve Unicode | Active scope in nonsecret session memory. Auth and bootstrap establish it, and the scoped repository receives it from the admitted session. Current name may reach Profile/Home. Scope is represented in its storage key and is excluded from routine diagnostics |
| Nonsecret session projection. Auth state machine | `status` is resolving, signed out, recovery, verification pending (C), verified or signing out. `generation: number` is an app-owned in-process counter. Verified state alone carries current verified scope and display name. Optional safe failure category for recovery | Session transition rules establish admission and invalidate generations. A verified snapshot must come from successful provider resolution | Nonpersisted Redux projection, reset on identity transitions/process exit. Bootstrap, navigation guards and authorized current-user UI may read it. Durable logout invalidation belongs to the separate design in Step 10 |
| Credential material. Auth infrastructure | Provider-managed secret payload for an admitted session, typically an access token string, optional refresh token string and provider expiry metadata. Exact payload and renewal fields follow approved auth contract | Only auth infrastructure decodes and validates provider data, expiry and restore outcomes. Passwords are transient form inputs | OS-protected Keychain/Keystore through the auth adapter and selected build’s service namespace. Retain only for the approved session lifetime, clear on logout/invalidation. Auth adapter only. Exclude raw credentials from Redux, AsyncStorage, route state and diagnostics |
| `Article`. Public provider is authoritative, discovery maps the domain record | `id: ContentId`, `title: string`. Optional `summary`, `publisher`, `publishedAt`, `imageUrl`, `sourceUrl`, all strings | Require canonical ID and nonblank title. Preserve Unicode. Map only valid optional fields, including a validated date and an approved absolute HTTP(S) URL where applicable. Drop unusable optional fields and use appropriate UI fallback. Provider DTO and URL rules are verified at Step 09 | RTK Query memory by default. Discovery, Details and their screen adapters read it. Normal query eviction or session reset applies. A favourite may persist a permitted subset under a separate contract |
| `FavouriteEntry`. A user’s successful save through the repository | `articleId: ContentId`, `savedAt: string`. Optional `display` object with approved `title`, `publisher`, `publishedAt` string fields | Validate canonical ID, timestamp and exact shape. Persist only allowed display fields with approved retention. A duplicate ID is invalid within one snapshot | Contained in the A scope’s snapshot until removed or an approved cleanup applies. Same verified identity only, via the repository and shared Home/Details/Favourites projection |
| `FavouriteSnapshotV1`. A scoped durable repository is authoritative | `schemaVersion: 1`, `entries: FavouriteEntry[]`. Empty array is valid. Owner scope is in the key | Check JSON structure, discriminator, each entry and canonical ordering/uniqueness before use. No partial acceptance of a damaged array | One JSON value at the exact A storage key. Survives ordinary restart and can be reopened only after the same identity is re-established. Repository is the only raw reader/writer |
| Theme preference. Settings | One string enum `system`, `light` or `dark`. Absence selects system | Check the enum. A read error or invalid value uses system appearance with separate recovery feedback | Separate device-level key for the selected app/environment. Persists across restart and sign-out within that installation. Settings reads/writes it and theme rendering receives the resolved value |
| Optional content-cache record. Discovery, subject to rights policy | If approved, `queryKey: string`, `retrievedAt: string`, `expiresAt: string`, permitted `payload: Article[]` or a validated projection. Include scope only if a private cache is explicitly approved | Validate query identity, provider, dates, size, allowed fields and expiry. Define limits and allowed query identities before enabling persistent cache. Avoid persisting sensitive query text | Application cache separate from the library, with TTL/eviction and stale labels. RTK Query memory is the baseline. Persistent offline feed is optional for A and requires approval. Cache eviction leaves favourites intact. |

Search owns the raw input and committed query in transient state. Discovery uses that query and selected publisher to key RTK Query. Favourites reference only a canonical ID and permitted metadata; a user can save an ID even when rights to retain its title, summary or image are unresolved. Saved references survive feed cache eviction. A saved item without retained display fields can show its live title when returned by discovery, or an accessible generic label when live data is unavailable. No fallback metadata is manufactured. [PRD §5.3][prd53] · [PRD §5.4][prd54] · [Technology §§5–6][tech5]

### Identity and ID validation

`ContentId` is an opaque domain string with form `<namespace>:<encoded-provider-id>`. Use a registered lowercase ASCII namespace matching `[a-z][a-z0-9-]*` and a nonempty canonical encoding of the exact provider ID string, using the percent encoding below. A provider adapter decodes and validates DTOs, converts native IDs to the approved provider string representation and maps them to the canonical ID. Step 09 owns numeric/string mapping, allowed values and provider lookup rules. Never lowercase, trim or Unicode-normalize opaque ID values or subjects; reject invalid input without silently changing identity. Canonical validation splits the sole literal colon, checks the namespace and percent encoding, and checks decode/re-encode equality. The approved registry retains previously recognized namespaces for stored references even if an adapter later becomes inactive.

Navigation validates incoming Details params before querying. Discovery accepts a validated ID and uses a matching active adapter, which validates the decoded provider value before its own lookup. A scope-bound mutation and the V1 decoder also check canonical IDs; saved IDs from an inactive known namespace remain removable. An inactive namespace can show a safe unsupported-content state and issues no provider request. Store reader validation checks active user scope independently of the article ID. The ID authorizes neither ownership nor external navigation. [Step 07 typed routes][step07routes] · [Architecture §6][arch6]

## Academic storage format

### Key grammar and isolation

Use this single grammar. The literals `orbit-pro/a/favourites/` and separators are fixed. Only the four dynamic segments are encoded.

```text
orbit-pro/a/favourites/<buildNamespace>/<environment>/<authProvider>/<verifiedSubject>
```

Encode each nonempty, well-formed Unicode input as exact UTF-8 bytes. Leave ASCII letters, digits, hyphen, period, underscore and tilde unescaped. Percent-escape every other byte using uppercase hexadecimal. Escape percent itself as `%25` and slash as `%2F`. Output is ASCII. Decoding is strict UTF-8 and must round-trip to this exact canonical encoding. Preserve byte identity and compare literally. The storage key is a string, so no URL/path normalization applies. This encoding is reversible; do not log the complete key, subject or stored payload.

| Synthetic input `(buildNamespace, environment, authProvider, verifiedSubject)` | Expected key |
|---|---|
| `(example-a-dev, development, dummyjson, pilot/17)` | `orbit-pro/a/favourites/example-a-dev/development/dummyjson/pilot%2F17` |
| `(example-a-dev, development, dummyjson, pilot%2F17)` | `orbit-pro/a/favourites/example-a-dev/development/dummyjson/pilot%252F17` |
| `(example-a-demo, academic-release, dummyjson, pilot/17)` | `orbit-pro/a/favourites/example-a-demo/academic-release/dummyjson/pilot%2F17` |
| `(example-a-dev, development, dummyjson, Étoile/7)` | `orbit-pro/a/favourites/example-a-dev/development/dummyjson/%C3%89toile%2F7` |

Examples use invented namespaces and subjects. Real app and storage identities are allocated with Step 15. Resolve the exact key using trusted composition and the current verified identity; do not scan keys or infer a record owner from a username. Each A build uses its own app container and named AsyncStorage namespace. C has separate app and storage identities and never opens the A store. The key stays stable across schema upgrades. Decode the value’s version discriminator at that address. No version suffix or secondary discovery index is required. [Step 07 build selection][step07build] · [Architecture §10.2][arch10]

The proposed theme key is `orbit-pro/a/theme/<buildNamespace>/<environment>`, with the same segment encoding and an enum string value. It has its own settings adapter flow. An unsuccessful write keeps the last confirmed mode or uses system appearance if none is known. A read or write failure can offer a theme retry without affecting library records, the library queue or session admission. [PRD §5.5][prd55] · [Technology §6.2][tech62]

### Snapshot V1 and decoder

Illustrative TypeScript. `ContentId` is the existing domain contract. The stored timestamp type is a string verified at runtime.

```ts
type FavouriteEntry = {
  articleId: ContentId;
  savedAt: string;
  display?: {
    title?: string;
    publisher?: string;
    publishedAt?: string;
  };
};

type FavouriteSnapshotV1 = {
  schemaVersion: 1;
  entries: FavouriteEntry[];
};
```

Generate `savedAt` on the first accepted save intent for a previously absent ID and reuse it when retrying that same intent. Use canonical UTC `YYYY-MM-DDTHH:mm:ss.sssZ` with a real calendar date, four-digit year 0001–9999 and three millisecond digits. `publishedAt`, if retained, uses the same normalized format. Require newest-saved-first order by timestamp, then ascending canonical ID byte order for equal timestamps. Timestamps order the list. Queue order governs conflicting intents. Re-saving an existing entry preserves its original `savedAt`. A successful remove followed by a new add creates a new timestamp. Display values are optional, preserve Unicode text and require field-specific approval. Omit an empty `display` object and exclude full content, summaries, source URLs and image data or URLs from V1. [Workflow WF-10/11][wf8] · [PRD BR-02 and BR-07][prd6]

Decode strictly. Confirm a JSON object with a positive safe-integer `schemaVersion` before attempting entry validation. For version 1, require the documented fields and types, validate dates and canonical IDs, and reject duplicate IDs, unsorted arrays and undocumented V1 fields. Unknown values are preserved in storage under the recovery rules. For a valid newer discriminator, stop before interpreting entries. Rights are evaluated separately from structure: suppress a disallowed display field, preserve the ID, and use only currently approved fields on a subsequent safe repository write. Where rights are unresolved, new writes omit `display`.

**Valid empty V1** · `loaded` with zero entries. Show the genuine empty state. A subsequent authorized add may write at the same key.

```json
{
  "schemaVersion": 1,
  "entries": []
}
```

**Valid identifier-only V1** · `loaded` with one entry. The item is removable and can open Details by ID. It has zero retained display fields.

```json
{
  "schemaVersion": 1,
  "entries": [
    {
      "articleId": "snapi:1001",
      "savedAt": "2026-12-01T08:15:00.000Z"
    }
  ]
}
```

**Malformed V1** · Valid JSON syntax with an invalid timestamp and noncanonical ID. Decoder returns `malformed`. Explain that the library is unreadable, preserve the stored value and block writes.

```json
{
  "schemaVersion": 1,
  "entries": [
    {
      "articleId": "snapi:",
      "savedAt": "2026-02-30T08:15:00.000Z"
    }
  ]
}
```

**Unsupported future version** · Decoder returns `unsupportedVersion` before reading the entry shape. Preserve the value and require a compatible app or reviewed recovery procedure.

```json
{
  "schemaVersion": 7,
  "entries": []
}
```

**Invalid JSON** · Decoder returns `malformed`. Leave the stored text intact and offer recovery.

```text
{"schemaVersion":1,"entries":[
```

## Repository, concurrency and recovery

### Academic repository outcomes

This refinement applies to the planned A implementation of Step 07’s `FavouriteRepository`. The existing `UserScope`, `ContentId` and explicit `setSaved` intent remain the inputs. The feature consumes typed outcomes, so a native error never becomes an empty list.

```ts
type ReadableLibrary =
  | { kind: 'absent' }
  | { kind: 'loaded'; snapshot: FavouriteSnapshotV1 };

type LibraryReadProblem =
  | { kind: 'malformed' }
  | { kind: 'unsupportedVersion'; schemaVersion: number }
  | { kind: 'readFailed' };

type FavouriteLoad =
  | ReadableLibrary
  | LibraryReadProblem
  | { kind: 'unverifiedScope' };

type FavouriteWrite =
  | { kind: 'committed' | 'unchanged'; library: ReadableLibrary }
  | { kind: 'blocked'; reason: LibraryReadProblem['kind'] | 'unverifiedScope' | 'unconfirmedWrite' }
  | { kind: 'writeFailed'; outcome: 'unchanged' | 'unconfirmed' };

interface AcademicFavouriteRepository {
  load(scope: UserScope): Promise<FavouriteLoad>;
  setSaved(scope: UserScope, id: ContentId, saved: boolean): Promise<FavouriteWrite>;
}
```

| Load outcome | Interpretation and permitted action |
|---|---|
| `absent` | Successful read returned `null`. Show empty and permit a first add to initialize V1. Removing an absent ID is a no-op and leaves the key absent. |
| `loaded` with zero entries | A successful decode of an existing empty library. Keep the value and allow normal mutations. Removing the last entry persists explicit V1 empty. |
| `loaded` with entries | Publish the current scope’s projection. Permit a validated mutation using the confirmed baseline. |
| `malformed` | Invalid JSON, invalid discriminator or invalid supported schema. Preserve the value exactly. Block writes and offer Retry read or recovery guidance. |
| `unsupportedVersion` | Known key has a valid newer discriminator. Preserve the value exactly. Block writes and direct the user to a compatible app. |
| `readFailed` | The adapter did not establish absence or contents. Preserve storage, block writes and offer Retry read. |
| `unverifiedScope` | A matching verified session is unavailable. Perform no library IO. Return through the session gate. |

A successful reread that establishes absence or a valid supported snapshot can unblock writes. Before then, recovery maintains the record and never substitutes an empty snapshot. A known-good projection from the same active generation may remain visible as stale with actions disabled. During a new session with no confirmed read, show recovery and no library records. The feature stores only a safe failure category, and the diagnostic channel omits raw keys, data and credentials. [Workflow WF-01/05][wf5] · [Workflow WF-10/11][wf8] · [Technology §6.2][tech62]

### Ordered operations and UI confirmation

1. **Bind the operation.** Capture the exact key, verified scope and current generation when the feature accepts an intent. Check these again just before launching native IO. Use one repository writer in the app runtime and a serialized queue per exact key for hydration, mutations, reconciliation and migration. Separate scopes can proceed independently. Multiple JS runtimes or native writers on the same key require independently verified coordination or a stronger store.
2. **Hydrate before any write.** Queue `load` at admission. A `setSaved` arriving during hydration waits behind that read, including a direct call while the repository has no baseline. The UI can show pending for an accepted intent. A read failure or unsupported/malformed value blocks every queued write based on that read and clears the pending intent with a recovery state. A later successful read enables a new action or an explicitly requested retry. Recovery never replays an old action implicitly.
3. **Apply intent in acceptance order.** Compute the next complete V1 value from the latest confirmed result under the same queue. Add only if absent, remove only if present. Duplicate adds preserve the entry and timestamp. Duplicate removes are no-ops. Serialize and replace one value in one awaited `setItem` call. Home, Details and Favourites all read the same active-generation projection. While an operation is pending, retain the last confirmed value with an explicit saving/removing state. For rapid add then remove, the add may commit first, but the UI continues to show the newer pending remove. After both succeed, the item is absent. No pending operation is described as a completed save.
4. **Confirm or reconcile.** A successful replacement under the tested native durability contract permits “Saved on this device” or confirmed removal for that scope and generation. Treat a rejected native write as ambiguous unless the adapter can prove it had no effect. Keep the queue blocked while the outcome is unresolved. Once the attempted IO is terminal, reread the exact scoped key through the same queue before repeating the write or declaring success. If an operation may still commit after a local timeout, wait for known completion or inspect after process recovery. One early read cannot settle a still-running write.
5. **Handle an ambiguous result.** Compare successfully decoded persisted data to the complete attempted target and pre-write baseline before any display-field suppression. If it matches the target, confirm the result once and do not repeat it. If it matches the prior state, retain that state and report the failed write with Retry. If a different valid state is found, require a fresh load and reconciliation before a user-approved retry. If the read, decode or version check fails, preserve storage and keep writes blocked. An explicit retry derives the target from fresh confirmed data and the latest active intent. It does not replay the prior serialized payload over current data. [Architecture §10.2][arch10] · [Workflow WF-10/11][wf8]

### Account change trace

1. Account A has the verified synthetic subject `pilot/17` in A development. A starts a slow save to the key ending `/dummyjson/pilot%2F17`. Native IO has begun.
2. A logs out. Bootstrap invalidates A’s generation, removes its private projection and drops any queued A writes that have yet to start. An already-started native write may complete against **A’s captured key**. The completion has no authority to publish into a later UI generation, retry in B’s session or choose another key.
3. Account B verifies as `pilot%2F17` before A’s write finishes. B loads only its own key ending `/dummyjson/pilot%252F17`. No A entry or pending status reaches B.
4. If A later verifies again, A’s hydration is ordered behind any still-running IO to A’s exact key. It reads A’s current persisted result. If the old write completed successfully it can appear for A. If it failed or left the record unreadable, A sees the storage outcome determined by the new read. Logout itself does not erase A’s retained library. [Step 07 cross-feature flows][step07flows] · [PRD BR-04][prd6] · [Workflow WF-05/11][wf5]

### Process interruption, source removal and adapter limits

On restart, resolve identity first, then load that scope’s key. Pending UI and in-memory write intents were process-local. Restore the currently decoded snapshot and do not infer a commit from previous UI. For an interrupted add/remove, the recovered record must be the prior complete value (including absence) or the new complete value. For an acknowledged mutation, the new value must survive ordinary process restart. If recovery finds invalid JSON, unsupported version or a read failure, keep the stored record and enter the blocked recovery path. The application provides no destructive reset fallback.

Provider-confirmed removal means a definitive no-such-article outcome from the approved detail contract for this canonical ID. Step 09 confirms which provider responses have that meaning. Keep the saved reference and use approved display fields or an unavailable placeholder. Availability is an active discovery presentation state and does not change the V1 entry. A later valid response can clear the unavailable state. A timeout, offline error or transient upstream failure supplies only retryable content feedback and never establishes removal. The user can remove the saved reference when the library itself is readable. [PRD FR-FAV-06][prd54] · [Workflow WF-11/13][wf9]

**Observed adapter behaviour.** The pinned AsyncStorage 3.1.1 named store accepts a string for one key. Its native wrapper reads a missing value as `null` and propagates storage errors through rejected promises. Its single-key `setItem` awaits the native set. G0 exercised a successful write and later read/clear after a normal Android process force-stop and relaunch. Application-level queueing, whole-value replacement under interruption, no loss of an acknowledged update, representative record size and native behaviour on any new platform still require evidence. This contract relies on one key and no multi-key transaction or backup store. [G0 device results][g0] · [Technology §6.2][tech62]

**G4 acceptance.** Step 31 must characterize replacement around a process interruption before, during and after native IO, including a lost acknowledgement and an acknowledged save. Step 32 repeats the restart and new-scope checks against the product build on representative Android emulator/device targets. Use controlled native/test-build checkpoints where timing matters. Check the durable record as well as the UI. Required outcomes are whole prior-or-new data for an unacknowledged interrupted replacement, survival of acknowledged changes, and no silent rewrite after a failed read. If this fails or cannot be demonstrated for supported record sizes, re-open ADR-005/OD-06 before shipping this persistence path. Select a verified stronger store only after it can show atomic single-scope replacement, same-owner migration, ordinary restart durability and safe failure recovery on the intended platform. This evidence makes no claim about physical power loss.

## Forward migration and commercial relationships

### Forward migration policy

V1 has no predecessor in the repository. A future approved migration runs only after reading the exact same verified-user key and validating the supported source version. A legacy record found later with ambiguous ownership must remain untouched until ownership can be established. A migration can never assign it to the first signed-in user.

Transform a complete validated source snapshot in memory, validate the complete target schema and preserve the key, unique IDs, timestamps and currently permitted fields. Keep source bytes untouched until a safe replacement is possible with the demonstrated single-key guarantee. Serialize migration with the scope’s normal queue. After replacement, reread and verify the expected target version and contents before enabling mutations. If preparation fails, retain the original value. If replacement fails or loses its acknowledgement, reread once IO settles. A valid original permits explicit retry, a fully validated target confirms completion, and an unreadable or unexpected record remains preserved and blocked. Older builds preserve newer versions and never write a downgrade or initialize a replacement.

A deterministic test uses an in-memory V1 fixture and a test-only version 2 transform. Inject failure before replacement and interruption after replacement but before acknowledgement, reopen with the original scope and verify respectively the original or the validated transformed value. Also read that transformed value using the V1 decoder and confirm `unsupportedVersion` without a write. The test-only target is a migration fixture. The product has a single proposed schema, V1. [Architecture §10.2][arch10]

### Commercial data relationships for G6

| Concept | Relationship and required property |
|---|---|
| Verified account | Provider-verified subject owns that account’s server favourites. The server derives ownership and checks eligibility for every read and mutation. |
| Server favourite state | One state per verified account and canonical content ID, including explicit removal. Server accepted state is authoritative. |
| Local projection | Scoped to the active account/environment. Presents accepted state and eligible pending local intent with distinct sync status. |
| Pending operation | Belongs to one account, one stable operation ID and one explicit set-saved intent for a content ID. Local projection and outbox insertion commit atomically. |
| Idempotency receipt | Relates the account and stable operation ID to the accepted request and outcome. A retry of the same intent cannot create a second mutation. |
| Server revision | Relates accepted changes to an account’s reconciliation sequence or cursor, including removals. Logout isolates queued work. Deletion revokes eligibility and prevents old operations from recreating data. |

G6 must verify backend-enforced ownership, atomic local projection/outbox writes, idempotency, removal and deletion replay prevention. Managed provider/binding selection, SQL and SQLite definitions, retention periods and conflict-policy approval remain open. Unresolved identity cannot admit offline private actions without a separately approved session policy. [Architecture §§10.3–10.4][arch103] · [Workflow WF-12][wf8] · [Step 46/G6][phase10]

## Observable library states

| State | Visible meaning | Available action |
|---|---|---|
| Hydrating | “Loading your saved articles.” No prior account’s data or empty CTA | Wait or leave. Save controls indicate loading/pending without showing completion |
| Genuinely empty | The confirmed load returned no key or a valid empty library | Go to Home from Favourites |
| Ready | Show this scope’s saved references and available permitted labels or placeholders | Open Details, save or remove |
| Saving/removing | Pending text or accessible status on every visible instance of the same item | Continue using the screen. A later explicit intent enters the same queue |
| Write failed | Show “Couldn’t save/remove” or “Couldn’t confirm the change.” Keep a confirmed prior state where available | Retry/reconcile under the same scope after a confirmed read |
| Library unreadable | Show a read/recovery status. A stale same-session projection, if visible, is labelled and read-only | Retry reading or open a compatible version for a newer schema. No empty CTA or Save/Remove while blocked |
| Article unavailable | A saved reference remains. Clear wording distinguishes provider-confirmed removal from connectivity trouble | Remove the reference from a readable library or try Details again |

Use consistent labels and favourite state in Home, Details and Favourites. Expose in-place text and screen-reader status, retaining keyboard/focus access to Retry and Remove. Let labels wrap and keep actions reachable by scrolling on narrow screens and at large text sizes. A colour change or transient toast alone does not communicate storage status. [Workflow WF-10/11][wf8] · [Workflow AC-40][wf12]

## Test plan and verification handoff

| Starting storage and identity | Action or injected failure | Expected durable record | Expected UI state | Planned evidence and trace |
|---|---|---|---|---|
| A has a confirmed V1 save | Force-stop/relaunch and re-establish A | Same scoped V1 entry and timestamp | A’s item visible after hydration | Step 32 native emulator/physical and G4 · FR-FAV-03, BR-04, WF-01/11, AC-05 |
| A save executing and B’s key absent or different | A logs out, verifies B before A’s IO finishes, then returns as A | Native write touches only captured A key. B’s key is unchanged | No A payload or late status in B. A’s own completed state appears only after verified A reload | Steps 31–32 deterministic and native · FR-FAV-03, BR-04, WF-05/11, AC-26 |
| Synthetic delimiter, percent, case and Unicode subjects in two A environments | Encode then round-trip | Distinct keys map back to exact inputs | Only current scope queried | Step 31 deterministic key and repository test · FR-FAV-03, BR-04, AC-26/41 |
| A has no entry for the ID | Add twice from Home/Details, remove twice | One item and original timestamp after duplicate add. One removal, then no extra write | All views agree and absent after removal | Step 31 repository/component · FR-FAV-01/02, BR-02, WF-10, AC-23 |
| A has a readable V1 baseline | Delay the add write, queue a remove | Ordered add then remove. Final item absent | Latest intent pending, then removed. No stale add confirmation | Step 31 controlled async test · FR-FAV-01/03, BR-02, WF-10, AC-24 |
| A has existing saved entries and delayed hydration | Submit another add before read resolves | Existing entries retained. First write derives from hydrated baseline | Pending then confirmed with both items | Step 31 controlled async test · FR-FAV-01/03, WF-10/11, AC-24/25 |
| A has unread storage and no verified baseline yet | Read throws, including with add queued. Retry later reads valid V1 | Zero writes on failure. Original remains. Explicit retry may use fresh baseline | Recovery, no empty CTA or false save, then ready | Step 31 fake-adapter/Step 32 recovery · FR-FAV-03, WF-11, AC-25 |
| Stored V1 and active A | Reject write with no effect, then after actual replacement in a separate case | Original in first case, one committed target in second. Read precedes retry. A reconciliation read error triggers zero extra writes | Failed/retry or confirmed after reconciliation. Unknown outcome remains blocked | Step 31 fake-adapter, native acknowledgement case with replacement checkpoint · FR-FAV-03, WF-10, AC-25 |
| A has a valid previous value | Interrupt process before/during/after native replacement and after confirmed save | Prior or complete target for unacknowledged operation. Acknowledged target survives. No torn or silently replaced read failure | Verified restart reflects readable durable state. Damaged read enters recovery and fails the durability gate | Steps 31–32 native, record plus UI · FR-FAV-03, BR-04, WF-11, AC-05/25 |
| Key holds broken JSON or a newer version | Launch V1 and attempt add/remove | Original bytes preserved; zero writes | Unreadable Retry or compatible-version guidance, never empty | Step 31 deterministic decoder/repository · FR-FAV-03, WF-11, AC-25 |
| A has a valid V1 migration fixture | Fail the test-only transform or lose replacement acknowledgement | Valid original or fully verified target only. Older decoder preserves newer fixture | Ready only with validated supported schema | Step 31 deterministic migration and native replacement evidence · FR-FAV-03, WF-11, AC-25 |
| A has an identifier-only save | Return approved definitive article removal, then exercise a separate timeout | Reference stays in both cases. No disallowed display fields written | Unavailable/removable after definitive removal. Retryable content error after timeout | Steps 31–32 component/integration with Step 09 verified semantics · FR-FAV-06, BR-07, WF-11/13, AC-27 |
| A credentials and a saved record exist | Inspect allowed fields, storage channels and sanitized diagnostics | Credential material only in OS-protected auth storage. No credential or whole key in diagnostics | Normal library recovery uses safe status text | Step 40 native/security review · FR-AUTH-03, BR-10, AC-41 |

Step 31 owns deterministic decoder, queue and adapter-failure tests. Steps 31–32 own recorded product-native replacement, restart and account isolation evidence for G4. Step 37 covers responsive and accessibility checks. G0’s successful diagnostic checks remain supporting evidence for the candidate adapter.

**Specification checks performed.** Python parsed all four JSON blocks and rejected the intentionally truncated example. Document spot checks matched the two valid V1 cases, the invalid date/ID and the future discriminator to their stated outcomes. The four displayed keys matched the specified encoding and were distinct. Another 56 synthetic tuples round-tripped without collisions, including case, delimiter, percent and Unicode variants. The A-to-B trace confirmed that the captured A key and generation fence prevent any late result from entering B’s projection. The failed-read trace confirmed that a queued add produces no write and that recovery requires a new successful read before an explicit retry. The 25 local link targets/fragments and 20 governing trace IDs resolved. The final comparison kept all 65 starting tracked files byte-identical and identified only this specification as new. These were document and example checks. No product decoder, repository or native replacement run was exercised in Step 08.

**Decisions for review.** Confirm the A scope/key grammar and single-value V1 under ADR-005/WD-03. Use identifier-only writes until Step 09 supplies evidence and the permitted display fields and retention policy are approved. Confirm the candidate against the interruption gate before accepting it for the academic release. The prior G0 owner freeze remains pending. The planned Steps 31–32 tests and G6 commercial review remain future evidence.

[prd53]: ../02-product-requirements-document.md#53-smart-search--compulsory-twist
[prd54]: ../02-product-requirements-document.md#54-favourites-and-personal-library
[prd55]: ../02-product-requirements-document.md#55-profile-settings-and-future-learning
[prd6]: ../02-product-requirements-document.md#6-business-rules
[prd8]: ../02-product-requirements-document.md#8-data-and-integration-requirements
[wf5]: ../03-mvp-scope-and-business-workflow-specification.md#5-authentication-and-session-workflows
[wf8]: ../03-mvp-scope-and-business-workflow-specification.md#8-favourites-and-personal-library-workflows
[wf9]: ../03-mvp-scope-and-business-workflow-specification.md#9-offline-error-and-recovery-behaviour
[wf12]: ../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue
[tech5]: ../04-technology-stack-and-engineering-standards-specification.md#5-state-ownership-networking-and-search
[tech6]: ../04-technology-stack-and-engineering-standards-specification.md#6-authentication-privacy-and-local-data
[tech62]: ../04-technology-stack-and-engineering-standards-specification.md#62-local-persistence-and-sync
[arch6]: ../05-engineering-architecture-and-roadmap.md#6-domain-and-application-contracts
[arch10]: ../05-engineering-architecture-and-roadmap.md#10-data-architecture-and-persistence
[arch103]: ../05-engineering-architecture-and-roadmap.md#103-proposed-commercial-conceptual-schema-not-executable-ddl
[phase2]: ../05-engineering-architecture-and-roadmap.md#phase-2--technical-design-and-technology-freeze-0610
[phase7]: ../05-engineering-architecture-and-roadmap.md#phase-7--smart-search-library-and-settings-3135
[phase10]: ../05-engineering-architecture-and-roadmap.md#phase-10--commercial-release-engineering-4650
[step07]: step-07-module-build-and-navigation-contracts.md#module-boundaries-for-step-13
[step07routes]: step-07-module-build-and-navigation-contracts.md#typed-routes-and-admission-for-step-20
[step07build]: step-07-module-build-and-navigation-contracts.md#build-selection-for-step-15
[step07flows]: step-07-module-build-and-navigation-contracts.md#cross-feature-flows
[adrs]: ../decisions/decision-register.md#architecture-decisions
[g0]: ../verification/technology-baseline.md#device-results
[g0app]: ../../spikes/g0-android/App.tsx
