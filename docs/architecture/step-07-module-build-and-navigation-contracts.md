# Step 07 — Module, build and navigation contracts

**Review status** Proposed for owner review, 1 December 2026 (Asia/Colombo). This contract supplies inputs to Steps 13, 15 and 20. The starting checkout was `main` at `e35394f2171ff2d07e96386ec01736df1dd22507` with a clean index and worktree, including untracked files. Its upstream initially showed one commit behind local `main` and later showed alignment at the same local HEAD. There was no equivalent Step 07 contract or production mobile project.

## Governing evidence

| Source | Sections used |
|---|---|
| [OP-ARCH-001][arch4] | §4 System context and trust boundaries, §5 Internal architecture and dependency direction, §6 Domain and application contracts, §7 Runtime lifecycle and navigation, §8 Authentication and isolation design, and [§13 Engineering implementation roadmap, Step 07][phase2]. |
| [OP-TECH-001][tech4] | §4 Architecture and boundaries, §5 State ownership, networking and search, §6 Authentication, privacy and local data, §7 Commercial backend and content providers, §8 UI and accessibility standards, and §11 Environments, CI/CD and releases. |
| [PRD §5.1][prd51] and [§5.2][prd52] | Authentication and accounts, Navigation and discovery. [§5.3][prd53] Smart search, [§5.4][prd54] Favourites and personal library, [§5.5][prd55] Profile/settings, [§6][prd6] Business rules and [§9][prd9] Non-functional requirements. |
| [Workflow §4][wf4] and [§5][wf5] | Navigation and screen inventory, Authentication and session workflows. [§12][wf12] Acceptance scenario catalogue supplies the AC references below. |
| [Step 03, Coverage gaps and questions to resolve][ledger] | Apply FR-NAV-02 and WF-08 to both Details origins. Preserve both contexts on ordinary Back. Actual identity and logout remain A-P0 regardless of Profile placement. |
| [Decision register, Architecture decisions][adrs] and [Step 06 G0 evidence][adrG0] | ADR-003 governs module and navigation boundaries. ADR-004, ADR-005 and ADR-007 leave auth policy, storage and C provider decisions open. ADR-001/002/008 have Android evidence and await dated owner freeze. |

G0 compiled Android debug and locally test-signed release on Windows with React Native/Community Template **0.88.1**, React **19.3.0**, Community CLI **20.2.0**, Hermes and the New Architecture. The release diagnostic ran with Metro stopped on Pixel 8 and Pixel 4 Android 16 emulator profiles and a physical Samsung SM-A037M on Android 12. Its pass covers diagnostic navigation, form and mock-query paths, native storage restart/cleanup and the emulator Feather check. The diagnostic used React Navigation Native **7.5.2**, native stack **7.21.1**, bottom tabs **7.22.0**, screens **4.30.1** and safe area **5.11.1**. It also exercised Redux Toolkit **2.16.0**, React Redux **9.3.1**, React Hook Form **7.92.0**, resolvers **7.0.10**, Zod **4.6.7**, Keychain **11.0.0**, AsyncStorage **3.1.1** and static Feather **14.0.0**. The inventory identifies packages verified by locked install and records Jest/RNTL separately from on-device evidence. G0 remains partially verified pending owner approval. Phase 1 approval and the original-PDF traceability evidence are still open in the decision register. Product flavours, commercial SDKs and iOS builds remain provisional. Step 13 selects production dependencies for their product use and review status. [Step 06 technology baseline][g0] · [Exact inventory][inventory]

## Module boundaries for Step 13

All `src/` paths and exports below are **planned**. Imports in the dependency column are internal; each module may use compatible platform or framework libraries needed for its job. Public exports should come from a narrow documented entry file. Feature contract imports from other layers should use type-only paths where the dependency represents only a type.

| Planned module | Responsibility and authoritative state or data | Public exports | Allowed internal dependencies | Forbidden dependency |
|---|---|---|---|---|
| `app/bootstrap` | Validate startup admission, coordinate account changes, own the identity generation and app lifecycle | Startup/root component, injected lifecycle coordination | App store, config, navigation, auth, discovery, search, favourites, settings, theme and shared contracts. C sync reaches it through an injected lifecycle callback | Concrete auth, storage or sync adapters |
| `app/composition` | Bind one product configuration and the concrete dependencies for that variant | Separate academic and commercial root factories | Bootstrap, config, selected infrastructure entry files, feature contracts and selected variant-only capabilities. C may wire sync | The other product’s composition or adapters |
| `app/store.ts` | Assemble reducers, RTK Query middleware and typed bindings. Domain state stays with its feature | Store factory and typed Redux hooks | State exports from auth, discovery, search, favourites and settings. C-only state may be injected | Navigation, screens or native storage |
| `config` | Validate nonsecret native/JS build metadata and approved endpoint roles for one row | Build config type, schema and validator | Shared contracts and validation helpers | Provider adapters or fallback providers |
| `navigation` | Register admitted route groups, own history, bridge screen data and actions | Root/session topology, route types, stack adapters | App store public bindings, feature public hooks/screens, shared and theme. Variant-only screens supplied by composition | Credential storage, provider adapters or bootstrap imports |
| `features/auth` | Validate forms and own admission decisions and the nonsecret identity projection | Session reducer/selectors, use cases, forms and auth contracts | Shared contracts/UI and theme | Direct native credential access or a content API |
| `features/discovery` | Own article domain models, list/detail UI and the RTK Query result cache | Article/query contracts, query hooks/reducer/middleware, Home feed and Details UI | Shared contracts/UI, theme and injected article provider | Favourites feature, auth headers or provider DTOs |
| `features/search` | Own Home raw input, debounce, committed query, publisher selection and query generation | Search reducer/selectors, controller and filter UI | Shared contracts/UI, theme and discovery query types via a type-only contract import | Independent article fetching or cache |
| `features/favourites` | Own library use cases and the active user’s Redux projection. A repository is durable authority. C server is authoritative and local projection/outbox tracks pending writes | Repository/projection types, selectors, commands and library UI | Shared contracts/UI, theme and the injected repository | Direct auth access, Discovery or Sync internals |
| `features/settings` | Own preference state and present profile, logout and eligible C account/legal actions | Preference reducer/selectors, Profile UI and C account screen capabilities | Shared contracts/UI, theme and injected preference storage/commands | Changing authoritative identity or handling tokens |
| `features/sync` (C only) | Own which eligible queued operations run and current reconciliation status. C local repository/outbox owns durable pending operations | Start/pause by verified scope and generation, retry/status hooks | Shared contracts, favourites repository types and injected C transport/outbox capabilities | Academic adapters, another user’s queue or UI-driven SQL |
| `infrastructure/{api,auth,storage,observability}` | Own transport, decoding and typed failures, secure credentials and persisted records through their adapters, redacted diagnostics | Specific provider/repository factories and IO adapters | Validated config, shared contracts and the feature contract surfaces implemented by each adapter | Feature UI, navigation or admission policy |
| `shared` | Own reusable accessible primitives, utility functions and provider-independent contract primitives | `ContentId`, `UserScope`, `Result` and common UI/helpers | Framework primitives and other shared utilities | Feature/store imports or an adapter barrel |
| `theme` | Own semantic tokens and rendering of the resolved theme across screens, navigation and system bars | Theme provider, tokens and styles | Shared primitives as needed and the preference passed by bootstrap | Importing settings state or writing preference storage |

Composition validates config before constructing adapters or mounting the app. It passes the article provider to the discovery endpoint factory, the repository to favourites, and the auth boundary to auth use cases. The C root supplies C-only screens and sync callbacks. The A root supplies the simulation-specific UI/notice and keeps demo references in its own entry graph. Core screens accept inputs and callbacks from these boundaries. The app store composes pure state exports and the injected endpoint middleware. Infrastructure entry files export factories with no IO at import time. [Architecture §§4–6][arch4] · [Technology §§4–6][tech4]

These signatures refine the logical interfaces in OP-ARCH-001 §6. `ContentId` is a validated, namespaced, opaque identifier. `UserScope` carries the environment, provider and verified subject from auth. `Result<T>` distinguishes a value from a normalised failure. `Article`, `Page`, `PageRequest` and `FavouriteSnapshot` stay with their owning features.

```ts
interface ArticleProvider {
  list(request: PageRequest, signal?: AbortSignal): Promise<Result<Page>>;
  detail(id: ContentId, signal?: AbortSignal): Promise<Result<Article>>;
  publishers(signal?: AbortSignal): Promise<Result<string[]>>;
}

interface FavouriteRepository {
  load(scope: UserScope): Promise<Result<FavouriteSnapshot>>;
  setSaved(scope: UserScope, id: ContentId, saved: boolean):
    Promise<Result<FavouriteSnapshot>>;
}

type VerifiedIdentity = { scope: UserScope; displayName: string };
type Admission =
  | { kind: 'verified'; identity: VerifiedIdentity }
  | { kind: 'verificationRequired' }
  | { kind: 'signedOut' };
type RegistrationOutcome = 'simulationComplete' | 'verificationRequired';
type LogoutOutcome = { remote: 'notApplicable' | 'confirmed' | 'unconfirmed' };

interface AuthProvider<Registration extends RegistrationOutcome> {
  login(input: LoginInput, signal?: AbortSignal): Promise<Result<Admission>>;
  register(input: RegisterInput, signal?: AbortSignal): Promise<Result<Registration>>;
  restore(signal?: AbortSignal): Promise<Result<Admission>>;
  refresh(signal?: AbortSignal): Promise<Result<Admission>>;
  currentIdentity(signal?: AbortSignal): Promise<Result<Admission>>;
  logout(): Promise<Result<LogoutOutcome>>;
}
```

The academic registration implementation selects `simulationComplete`. Real C registration, verification, reset and deletion use separate C capabilities once a provider is approved. Login and registration passwords are transient form/use-case inputs and pass directly to auth infrastructure. Auth infrastructure alone sees provider credentials, refresh tokens and sensitive link material. UI, Redux state/actions, RTK Query metadata and navigation receive nonsecret outcomes. A failed local logout returns a storage failure and leaves private admission blocked. C may report remote revocation separately once local access ends. Infrastructure decodes provider DTOs before returning domain data. A server derives C ownership from verified auth context, regardless of any locally supplied `UserScope`. [Architecture §§6 and 8][arch6] · [PRD §§5.1 and 6][prd51]

### Cross-feature flows

- **Search and discovery.** Home renders Search. Search owns raw text, the committed trimmed query, selected publisher/All and the query generation. Discovery subscribes to the effective text-plus-publisher query, restarts pagination when it changes and exposes the active result from RTK Query. A late response may resolve its old cache key but cannot update the active list. A pending debounce is cancelled on teardown, reset or identity change. A list’s scroll position and pagination are retained across an ordinary Details push/pop.
- **Shared Details and favourites.** Each stack registers the same navigation-owned `ArticleDetailsRoute`. It validates the route payload, reads the active library projection through favourites’ public selectors/actions and renders discovery’s one `ArticleDetailsScreen` with a `ContentId`, saved/pending state and a save/remove callback. The discovery screen uses its detail query hook. Home uses the same favourites selector/action surface. Favourites rows use their own projection. The route adapter composes the two feature APIs, so discovery and favourites have no direct import in either direction. Storage errors and pending C sync are visible as their own states.
- **Identity transition.** Bootstrap increments the generation at logout, unresolved admission or account switch and invalidates the previous private tree immediately. It cancels work where possible and generation-checks completions before old data or refreshed credentials can commit. Auth infrastructure serialises credential writes and clears under the same generation guard, so a late refresh cannot write after logout. Bootstrap clears the prior identity and private projections, resets private query subscriptions/cache and pauses any C sync. Once auth returns verified identity, bootstrap hydrates that scope only. Private navigation can render neutral library loading or recovery for the active identity. A failed read cannot overwrite an unreadable library with empty. No old account’s data may flash during the transition.

Step 13 can verify the resolved source graph with TypeScript-aware import rules that recognise aliases and re-exports. Enforce the allowlist for value and type edges, reject deep cross-feature imports, run cycle detection, and fail if a shared runtime path reaches an academic or commercial capability leaf. Validate the checker with a fixture for a forbidden import through a barrel. Require both forward and transitive checks from entry points, since a direct import rule alone misses re-exports. [Architecture §5][arch5] · [Technology §5][tech5]

## Build selection for Step 15

Product variant (A/C), backend environment and native build type are independent inputs to a checked selection. The rows below are the supported design matrix. `academic` and `commercial` mean planned modules under `src/app/composition/`. All namespace descriptions are symbolic and application IDs, bundle IDs and link schemes are unallocated. Supabase Auth is the current C candidate under ADR-007, and SQLite is the proposed local projection/outbox store. Provider selection, local/sandbox support and the native database binding still require G6 review. [Architecture §4.1][arch4] · [Technology §§6.1 and 11][tech6] · [Technology §7.1][tech71]

| Build row | Product / environment / native type | Entry and auth provider | Library adapter | Public content endpoint policy | App and storage identity | Distribution |
|---|---|---|---|---|---|---|
| A development | A / development / debug | `academic` → DummyJSON | User-scoped AsyncStorage | Deterministic content fixtures or reviewed public HTTPS content host | A development app and credential/settings namespace, library by A development and verified user | Local developer/test devices |
| A release | A / academic release / release | `academic` → DummyJSON | User-scoped AsyncStorage | Approved public HTTPS content host | Separate A release app and credential/settings namespace, library by A release and verified user | Coursework demo and optional signed academic Android APK |
| C local | C / local / debug | `commercial` → managed C auth in approved local emulator or sandbox, proposed | C local projection/outbox and local/sandbox sync, proposed | Fixtures or approved C sandbox/public content source, no production account data | Separate C local app and credential/settings namespace, library by local environment and verified user | Local development with synthetic accounts |
| C staging | C / staging / release | `commercial` → managed C auth in separate staging project, proposed | C staging projection/outbox and staging sync, proposed | Approved staging/public HTTPS content hosts under reviewed rights | Separate C staging app and credential/settings namespace, library by staging and verified user | Signed internal pre-production distribution and synthetic test accounts |
| C production | C / production / release | `commercial` → managed C auth in production project, proposed | C production projection/outbox and production sync, proposed | Allowlisted commercial HTTPS public content hosts under approved rights | Separate C production app and credential/settings namespace, library by production and verified user | Signed store release following G8 approval |

Spaceflight News API v4 is the shared public-content candidate. Every row keeps the article client separate from account and private C sync clients. The public client receives public settings only and never inherits account headers, auth refresh interceptors or cookies. An original-source link opens through platform browser handling after URL validation. C production rejects test endpoints, localhost and fixtures. A development content fixtures do not substitute for academic authentication. [Technology §7.2][tech7] · [PRD §§5.2 and 6][prd52]

Both product graphs may include the reviewed shared UI, navigation, state, forms, public-content and secure-storage dependencies they use. A adds its DummyJSON adapter and AsyncStorage library persistence. C adds only approved C provider, projection/outbox and sync dependencies. Shared AsyncStorage settings, if selected, remain nonsecret. The C graph excludes academic auth, simulation UI and demo assets; the A graph excludes C auth and sync infrastructure. [Architecture §§4.1 and 5][arch4] · [Technology §§6.1–6.2][tech6]

### Native entry and failure behaviour

- **Android, observed at G0.** The template applies the React Native Gradle Plugin. `MainApplication` uses `DefaultReactHost` with its default Metro root `index` and release asset `index.android.bundle`. `index.js` registers the component with `AppRegistry`. The default release task packaged the bundle and ran without Metro. These are single-entry observations. [Gradle](../../spikes/g0-android/android/app/build.gradle) · [MainApplication](../../spikes/g0-android/android/app/src/main/java/com/com.orbitpro.g0/MainApplication.kt) · [index.js](../../spikes/g0-android/index.js) · [G0 build results][g0build]
- **Android, proposed product wiring.** Map native product flavor, environment and build type to one matrix row, rejecting unsupported combinations. Generate an `index.js` for that row in an isolated build or Metro copy. Use one row per copy and per build invocation, with no reuse of the generated file across rows. Its only composition import is static and points to the selected factory. Retain the default React Native host and bundle asset name. Set the planned flavors’ Metro-served debug variants explicitly in the plugin and require both build and dev server to use that row’s generated entry. Release bundling takes the same generated entry in its own copy. Reject stale or conflicting entry overrides and verify the native app’s registered component name matches the generated entry.
- **iOS, proposed.** The checked-in template’s SceneDelegate requests Metro `index` in Debug and loads `main.jsbundle` in Release. The bundle phase calls `react-native-xcode.sh`. Map each allowed Xcode scheme/configuration to the same row generator, its native bundle identity and the approved build configuration for that environment. Verify the Debug Metro root and Archive bundle consume the generated entry for that row on macOS/Xcode. Device, archive and signing evidence is still required. [SceneDelegate](../../spikes/g0-android/ios/OrbitG0/SceneDelegate.swift) · [Xcode bundle phase](../../spikes/g0-android/ios/OrbitG0.xcodeproj/project.pbxproj)
- **Mandatory validation.** Build inputs must pair the selected composition, native product/environment/app identity and public config. Recheck that match at startup, including expected provider kind, host/project and namespace for the selected environment. Construct adapters only after validation. Missing, unknown or inconsistent configuration prevents a release artifact where detectable at build time. At runtime, show a blocked configuration state with redacted diagnostics and no auth, public content, private storage hydration or private navigation. C has no path to DummyJSON, academic demo credentials or an auth bypass, even for development. Shared barrels cannot re-export either composition or a variant adapter. C-only native libraries, if selected later, require explicit per-variant package/autolink inspection.

**Step 15 evidence.** Exercise the config matrix and reject mismatched native metadata, invalid hosts, missing C provider config and a C build selection pointed at A. Boot the selected A development path, bundle A release, verify both select DummyJSON, and inspect the generated entry and resolved module graph. Prove the separate C entry boundary with a blocked config path until a provider is approved. Check that installed variant identities, credential services and preference/library storage do not share state, with C device checks deferred where a runnable C target is unavailable.

**G8 evidence.** Build the signed commercial release from the intended production row. Inspect the dependency graph and the actual JS/Hermes bundle, native package list, resources and signed artifact for forbidden A routes, adapters, fixture assets, demo credentials and bypasses. Verify fail-closed behaviour with a deliberately invalid build/test configuration and confirm isolation between installed variants and environments on target devices. Check that public requests carry no account auth header. Repeat on iOS if targeted, from an actual archive on macOS and an iPhone. [Roadmap Step 15][phase3] · [Roadmap Step 50/G8][phase10] · [Workflow AC-42][wf12]

## Typed routes and admission for Step 20

The Step 16 owner-approved academic shell has **two bottom tabs**, Home and Favourites. A labelled header action on private screens, including Details, opens Profile in Settings, a sibling stack to the tabs inside the private navigator. Profile provides the actual authenticated name and logout, both A-P0. Search stays on Home. [Workflow §4][wf4] · [PRD §§5.2–5.5][prd52] · [Step 16 approval][step16]

| Screen | Registered destination | Variant and admission |
|---|---|---|
| SCR-01 Launch/session | Root `Launch`, `SessionRecovery` and blocked `ConfigurationError` | A/C startup. Resolves identity, offers retry or safe sign-in recovery, or blocks for invalid config |
| SCR-02 Login | `Auth → Login` | A/C signed out or safe sign-in recovery after invalidation. Pending C verification can return after local sign-out |
| SCR-03 Register | `Auth → Register` | A/C signed out. A success returns to Login with a simulation notice. C success enters verification pending |
| SCR-04 Home | `Private → Tabs → HomeTab → Home` | A/C verified identity. Feed, Search and publisher chips |
| SCR-05 Details | `Private → Tabs → HomeTab → Details` or `Private → Tabs → FavouritesTab → Details` | A/C verified identity and runtime-validated article ID. Same screen and query contract for both origins |
| SCR-06 Favourites | `Private → Tabs → FavouritesTab → Favourites` | A/C verified identity. Active-scoped hydration, list/removal and empty CTA to Home |
| SCR-07 Profile/settings | `Private → Settings → Profile` | A/C verified identity. Name and logout A-P0/C-P0, theme A-P1 if delivered and C-P0 |
| SCR-08 Verification/recovery | `Auth → VerifyAccount` or `Auth → RecoverAccount` | C only. Verification/resend for pending identity, recovery for signed-out or eligible pending user, reset completion only after trusted link validation. Pending auth also exposes logout |
| SCR-09 Account deletion | `Private → Settings → AccountDeletion` | C verified identity. Confirmation and appropriate reauthentication for deletion |
| SCR-10 Legal/support | `Auth → LegalSupport` or `Private → Settings → LegalSupport` | C public policy/support for signed-out or pending users, authenticated settings for verified users. Private consent controls stay gated |

The React Navigation 7 example below uses `undefined` for routes without arguments and `NavigatorScreenParams` when specifying a child route. The concrete registration uses the selected product’s param lists and mounts only the routes allowed by the current admission state. Types describe shape. Session guards enforce access at runtime.

```tsx
import type { NavigatorScreenParams, ParamListBase } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import type { ContentId } from '../shared/contracts';
import { ArticleDetailsRoute, FavouritesRoute, HomeRoute } from './coreRoutes';

type DetailsParams = { articleId: ContentId };
type HomeStackParams = { Home: undefined; Details: DetailsParams };
type FavouritesStackParams = { Favourites: undefined; Details: DetailsParams };

const HomeStack = createNativeStackNavigator<HomeStackParams>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParams>();

function HomeNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="Home" component={HomeRoute} />
      <HomeStack.Screen name="Details" component={ArticleDetailsRoute} />
    </HomeStack.Navigator>
  );
}

function FavouritesNavigator() {
  return (
    <FavouritesStack.Navigator>
      <FavouritesStack.Screen name="Favourites" component={FavouritesRoute} />
      <FavouritesStack.Screen name="Details" component={ArticleDetailsRoute} />
    </FavouritesStack.Navigator>
  );
}

type TabParams = {
  HomeTab: NavigatorScreenParams<HomeStackParams> | undefined;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParams> | undefined;
};

type AcademicAuthParams = { Login: undefined; Register: undefined };
type CommercialAuthParams = AcademicAuthParams & {
  VerifyAccount: undefined;
  RecoverAccount: undefined;
  LegalSupport: undefined;
};

type AcademicSettingsParams = { Profile: undefined };
type CommercialSettingsParams = AcademicSettingsParams & {
  AccountDeletion: undefined;
  LegalSupport: undefined;
};

type PrivateParams<Settings extends ParamListBase> = {
  Tabs: NavigatorScreenParams<TabParams> | undefined;
  Settings: NavigatorScreenParams<Settings> | undefined;
};

type RootParams<Auth extends ParamListBase, Settings extends ParamListBase> = {
  Launch: undefined;
  SessionRecovery: undefined;
  ConfigurationError: undefined;
  Auth: NavigatorScreenParams<Auth> | undefined;
  Private: NavigatorScreenParams<PrivateParams<Settings>> | undefined;
};

type AcademicRootParams = RootParams<AcademicAuthParams, AcademicSettingsParams>;
type CommercialRootParams = RootParams<CommercialAuthParams, CommercialSettingsParams>;

function openFromHome(
  navigation: NativeStackNavigationProp<HomeStackParams, 'Home'>,
  articleId: ContentId,
) {
  navigation.push('Details', { articleId });
}

function openFromFavourites(
  navigation: NativeStackNavigationProp<FavouritesStackParams, 'Favourites'>,
  articleId: ContentId,
) {
  navigation.push('Details', { articleId });
}

function openProfile(
  navigation: NativeStackNavigationProp<PrivateParams<AcademicSettingsParams>, 'Tabs'>,
) {
  navigation.navigate('Settings', { screen: 'Profile' });
}
```

The two push calls target the active stack, so ordinary Back pops to the actual origin without remounting it or resetting filters. The Profile example is a nested call from the private stack. A C counterpart uses the C settings list and the same Profile destination. An empty Favourites CTA explicitly selects Home and returns to the existing feed screen if its stack is on Details. A standard tab switch keeps each tab’s stack history.

The route adapter parses `route.params` from unknown runtime input and accepts exactly the canonical `articleId`. Reject absent, malformed or unsupported IDs before subscribing or issuing any request. Show a safe unavailable state with Back, and keep actionable retry for a valid ID with a retryable request failure. Discovery’s ID-specific detail endpoint attempts an independent fetch on each new Details entry even when the list or detail cache is warm. A permitted cached detail can inform loading or retry UI while the attempt runs. Keep missing article, transient failure and safe source-link validation distinct. No passwords, tokens, whole articles or user-ownership claims travel in params. [PRD FR-NAV-01/02 and FR-DET-01/02][prd52] · [Workflow §4][wf4] · [Step 03 ordinary Back finding][ledger]

### Session boundaries

| Event | Navigation and data effect |
|---|---|
| Cold start or refresh under unresolved identity | Show the neutral launch or revalidation gate. Resolve durable invalidation and protected credentials. A requires successful online identity verification before cold-start private admission. Keep private routes and data hidden while validity is unresolved |
| No credentials or confirmed invalid session | Discard unusable credentials through auth infrastructure and mount signed-out Login after safe local invalidation. Clear failure stays in recovery |
| Verified identity | Mount a fresh private tree keyed to the admitted generation. Hydrate only that user’s library and enable C sync only for eligible C scopes |
| Transient restore failure | Keep private routes unmounted. Offer Retry and safe sign-in recovery, preserving the distinction between transport/storage failure and invalid credentials. A's five-minute foreground allowance is deferred |
| A simulated registration | Show the simulation notice and replace registration with Login. No credentials or private session are created |
| C verification pending | Mount only the eligible verification, recovery, public support and logout actions. A trusted verification result triggers fresh session resolution |
| Logout or account switch | Invalidate the generation and replace the private navigation tree immediately. Cancel or discard late queries, sync and refresh; clear private memory and locally invalidate the session. Hardware Back cannot reopen the old tree. A local clear error stays blocked with recovery. C revocation uncertainty remains visible. An account switch follows new admission and mounts a fresh tree after verified identity |

C verification and recovery link input goes to C auth infrastructure through a C-only ingress. Validate scheme, host and exact path against the approved provider configuration and reject malformed, unmatched or expired input. The auth boundary verifies or exchanges the sensitive material with the provider and returns a nonsecret outcome, after which navigation can open the typed auth destination. Tokens and raw link parameters stay out of route state, generic linking config, logs and telemetry. Provider-specific link formats, expiry and recovery semantics remain provisional until approved under C. A includes no general article linking/sharing or guest browsing. [Architecture §§7–8][arch7] · [Workflow §§3–5][wf4]

### Observable UI behaviour

- Ordinary Details Back by header or Android system control restores the originating tab, results, scroll position and focus to the caller card or row. A nearby list control or heading receives focus if the item is gone. Home also restores raw text, committed query and selected publisher. Favourites restores its own library context. At a tab stack root, use the proposed tab Back policy `initialRoute` with Home as the initial tab. At the Home and private roots, Back follows Android’s app-exit handling without exposing Auth history. An open keyboard consumes the first Back action.
- Sign-out from Profile closes the private tree and Back history at intent, including any active Details route. Old results cannot publish into a later generation. A confirmed guard or credential cutoff protects restart. In a crash before either durable cutoff, normal successful online verification may re-admit a still-valid record. Local completion requires settled prior secure work and authoritative credential absence. Logout stays discoverable on narrow screens via the labelled Profile action, including from Details.
- Expose tab names and selected state to assistive technology. Feather glyphs reinforce labels. Respect safe areas, allow scrolling and text scaling, avoid layouts that clip essential tabs, headings or controls, and make the Home search, filters, navigation and auth/settings actions reachable on narrow screens with the keyboard open. Use at least 48 dp Android and 44 pt iOS touch targets. Verify focus and screen-reader announcements in device tests. [Technology §8][tech8] · [Workflow AC-40][wf12]

## Verification handoff

| Precondition | Action | Expected outcome | Governing trace | Future evidence |
|---|---|---|---|---|
| Verified user, Home feed with a selected publisher and scrolled list | Open an article and go Back | Home stack opens Details by ID and restores tab, raw input, committed query, selected chip, active results, scroll position and focus | FR-NAV-01/02, FR-SRCH-02/04, WF-08, AC-14/15/18/19/40 | Step 20 shell, Steps 29 and 34/G3 with live integration |
| Verified user, populated Favourites | Open a saved article also available on Home and go Back | Same Details experience and favourite projection. Restore Favourites tab, results, scroll position and focus | FR-NAV-02, FR-FAV-01/02, AC-15/23/40 | Step 20 shell, Steps 31–32/G4 |
| Existing list and cached detail for an ID | Enter Details, then reopen the same ID | Both valid entries attempt the independent ID query even when warm data is shown | FR-DET-01, AC-14 | Step 29/G3, spy on detail client and assert actual request |
| Malformed, missing or unsupported raw Details param | Try to open Details | No provider request. Safe unavailable state and Back | FR-NAV-01, FR-DET-01, AC-16 | Step 20 route guards, Step 29 request test |
| Cold start with stored credentials and a transient restore failure | Launch and attempt private navigation | Recovery screen only. No previous name, private tabs, library hydration or writes while unresolved | FR-AUTH-03, AC-06 | Step 20 mocked gate, Step 24/G2 on device |
| Details visible and a private request pending | Sign out, press Back and relaunch at the protected cutoff. Run pre-cutoff separately | Old tree closes at intent and late result cannot publish. Restart after verified cutoff blocks the old session. Uncertain clearance offers Retry and withholds success. Pre-cutoff online restoration remains possible | FR-AUTH-04, BR-04, AC-07/08 | Step 25/G2 and release regression |
| Account A has saved data and work in flight | Switch to verified B and then sign back into A | No A data or write under B. Only verified A reopens retained A data | FR-FAV-03, BR-04, AC-26 | Step 25 scope lifecycle, Step 32/G4 real storage |
| C verification pending or external reset link arrives | Try private navigation or submit the link | Pending scope blocked. Provider-validated outcome alone drives verification/recovery and re-resolution | FR-AUTH-05/06, AC-30/31 | G6 provider contract, G7 staging device |
| C row missing provider settings or pointing at A or the wrong environment | Build or launch | Build rejection or blocked startup. No auth fallback, network calls or private mounts | BR-01, AC-42 | Step 15 negative config checks, G8 signed release |
| A-only export added to a shared barrel reachable from C | Run import checks and inspect the C entry graph | Cross-variant edge fails checks and the release check rejects academic content | BR-01, AC-42 | Steps 13 and 15 graph tests, G8 signed artifact inspection |
| Signed variants installed side by side | Sign in and save under different scopes, then restart each | Credential services/settings/library values remain isolated by installed variant, environment and user | BR-01/04, FR-FAV-03, AC-26/42 | Step 15 configuration and available A checks, G8 full native matrix |
| Narrow viewport with large text and keyboard visible | Search, change filters, navigate and use Back | Actions reachable, tab selected state announced, scrolling/focus works and essential text remains visible | FR-SRCH-05 where applicable, NFR-03/04, AC-40 | Step 20 shell then Step 37 device audit |

**Document checks.** The planned ownership list and dependency direction cover each named module and keep cross-feature compositions above discovery and favourites. The route map declares destinations for SCR-01–10, uses one `DetailsParams` with `ContentId`, and associates a single authentication selection with each of the five build rows. The import rules exclude transitive cross-variant re-exports. These are design checks. Actual source dependency analysis, native build selection, artifact inspection and product-device verification remain future evidence. The route excerpt, both Details screen registrations and four negative call checks passed TypeScript 6.0.3 against the pinned G0 React Navigation Native 7.5.2/native stack 7.21.1 packages in a disposable check with placeholder screens and a stand-in for `ContentId`. The adapter signatures received document inspection.

**Decision handoff.** Step 16 approved the academic Profile header action, Details Back and academic admission and logout behaviour for the Step 20 route contract. The Step 15 and C provider evidence retain their own scope. G0 freeze still requires dated owner approval. Step 08 owns favourite snapshot fields, schema version/migrations and recovery. Step 09 owns provider endpoints and DTO verification. Step 10 owns secure recovery and session policy. [Step 16 approval][step16]

[step16]: ../decisions/decision-register.md#2026-12-02--phase-4-step-16-owner-review-closure

[arch4]: ../05-engineering-architecture-and-roadmap.md#4-system-context-and-trust-boundaries
[arch5]: ../05-engineering-architecture-and-roadmap.md#5-internal-architecture-and-dependency-direction
[arch6]: ../05-engineering-architecture-and-roadmap.md#6-domain-and-application-contracts
[arch7]: ../05-engineering-architecture-and-roadmap.md#7-runtime-lifecycle-and-navigation
[phase2]: ../05-engineering-architecture-and-roadmap.md#phase-2--technical-design-and-technology-freeze-0610
[phase3]: ../05-engineering-architecture-and-roadmap.md#phase-3--repository-and-engineering-foundation-1115
[phase10]: ../05-engineering-architecture-and-roadmap.md#phase-10--commercial-release-engineering-4650
[tech4]: ../04-technology-stack-and-engineering-standards-specification.md#4-architecture-and-boundaries
[tech5]: ../04-technology-stack-and-engineering-standards-specification.md#5-state-ownership-networking-and-search
[tech6]: ../04-technology-stack-and-engineering-standards-specification.md#61-two-builds-one-codebase
[tech71]: ../04-technology-stack-and-engineering-standards-specification.md#71-backend-evaluation
[tech7]: ../04-technology-stack-and-engineering-standards-specification.md#72-external-astronomy-data
[tech8]: ../04-technology-stack-and-engineering-standards-specification.md#8-ui-and-accessibility-standards
[prd51]: ../02-product-requirements-document.md#51-authentication-and-accounts
[prd52]: ../02-product-requirements-document.md#52-navigation-and-discovery
[prd53]: ../02-product-requirements-document.md#53-smart-search--compulsory-twist
[prd54]: ../02-product-requirements-document.md#54-favourites-and-personal-library
[prd55]: ../02-product-requirements-document.md#55-profile-settings-and-future-learning
[prd6]: ../02-product-requirements-document.md#6-business-rules
[prd9]: ../02-product-requirements-document.md#9-non-functional-requirements
[wf4]: ../03-mvp-scope-and-business-workflow-specification.md#4-navigation-and-screen-inventory
[wf5]: ../03-mvp-scope-and-business-workflow-specification.md#5-authentication-and-session-workflows
[wf12]: ../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue
[ledger]: ../product/step-03-requirements-traceability-ledger.md#coverage-gaps-and-questions-to-resolve
[adrs]: ../decisions/decision-register.md#architecture-decisions
[adrG0]: ../decisions/decision-register.md#2026-12-01--phase-2-step-06-g0-evidence
[g0]: ../verification/technology-baseline.md
[g0build]: ../verification/technology-baseline.md#clean-install-code-checks-and-builds
[inventory]: ../verification/g0-dependencies.json
