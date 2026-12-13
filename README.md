# Orbit Pro

Orbit Pro is a React Native app for browsing spaceflight news, reading publisher summaries, and saving articles to revisit. For IN3210 Assignment 2, index **234012C** assigns **Space & Science** (last numeric digit **2**) and **Smart Search** (preceding digit **1**).

Orbit Pro uses [Spaceflight News API v4](https://www.spaceflightnewsapi.net/), a suggested source for this domain. Its keyword search and publisher catalogue support the assigned twist. Stable article IDs let Details fetch a story independently, and publisher attribution and original links let readers reach the source.

- **Academic edition:** Runnable on Android. The app uses public DummyJSON demo accounts and stores favourites on the device.
- **Commercial edition:** An isolated local debug entry is available for development checks. It opens the unavailable screen while commercial configuration is pending. Android and iOS commercial release readiness is **blocked**. [G8 release evidence](docs/verification/g8-commercial-release.md)

[Run on Android](#run-on-android) · [Architecture](#architecture-and-state-management) · [Screenshots](#screenshots) · [Tests and CI](#tests-and-ci) · [Project documentation](#project-documentation)

## Run on Android

### Prerequisites

| Tool | Verified development setup |
| --- | --- |
| JavaScript | Node **22.22.0**, npm **10.9.4** |
| Android build | Temurin JDK **17.0.21.1+2**, SDK Platform **37.0**, Build Tools **37.0.0**, NDK **27.1.12297006**, CMake **3.22.1** |
| Environment | Set `JAVA_HOME` and `ANDROID_HOME`. Add Android `platform-tools` to `PATH`. Use the repository’s Gradle wrapper. |
| Target | Start an Android emulator or connect an unlocked Android phone with USB debugging enabled. Confirm the target appears as `device` in `adb devices -l`. |

The verified Android build procedure and exact dependency versions are recorded in the [clean-checkout report](docs/verification/step-42-clean-checkout-and-ci.md) and [package manifest](package.json). The checked-in Android project compiles against API 37 and targets API 36. [Android build settings](android/build.gradle)

From the repository root, install the locked dependencies and start Metro in the first terminal.

```powershell
npm ci
npm start
```

In a second terminal at the repository root, install and launch the academic debug app (`com.orbitpro.dev`).

```powershell
adb devices -l
npm run android
```

If a USB-connected phone cannot reach Metro, run `adb reverse tcp:8081 tcp:8081` with that phone as the selected ADB target, then relaunch the debug app. An `unauthorized` device needs the phone’s USB debugging approval prompt accepted.

The build reads provider settings from checked-in configuration. The public content endpoint is `https://api.spaceflightnewsapi.net/v4` and academic authentication uses `https://dummyjson.com`. `.env.example` documents the configuration. Running the academic app requires neither a `.env` file nor an API key. [Content endpoint](src/config/publicEndpoints.ts) · [Academic authentication configuration](src/config/academic.ts) · [Environment example](.env.example)

### Run the signed academic APK

If you have the signed academic APK from the local handoff, compare its SHA-256 with `640b6d550ea8cd0ac828fba08a774a2e910548d9177f860af6616c5f2a8b685c`, then install and open **Orbit Pro** on the phone. This package is `com.orbitpro.academic`, version **1.0 (1)**, and runs without Metro. The APK is a local build artifact and a fresh checkout contains the source. [Artifact checksum and signing record](docs/verification/step-44-academic-android-release.md)

```powershell
$apk = 'output/apk/orbit-pro-academic-1.0-1-aba4aa4.apk'
Get-FileHash -LiteralPath $apk -Algorithm SHA256
adb install -r $apk
```

Android updates require a matching signing identity. If installation fails with a signature mismatch, preserve the existing installation and use a separate device or emulator for the signed handoff. The Gradle command below builds the academic release and runs Android lint. Signing remains a separate step. [Release build procedure](docs/verification/step-42-clean-checkout-and-ci.md)

```powershell
Push-Location android
.\gradlew.bat :app:assembleAcademicRelease :app:lintAcademicRelease
Pop-Location
```

### Try the academic flow

1. On a clean install, open Login and copy the public example from **Login user and get tokens** in [DummyJSON’s Auth documentation](https://dummyjson.com/docs/auth). Register accepts synthetic data and returns to Login after a simulated `POST /users/add`. Sign in with an existing demo account. [DummyJSON user creation](https://dummyjson.com/docs/users#users-add)
2. Search for a keyword and choose a publisher. Browse the matching results, open an article and use **Open original source in browser** to visit the publisher.
3. Save the article and find it in **Favourites**. **Profile** shows the verified demo identity and lets you sign out or select **System**, **Light** or **Dark**.

## Features and limits

- Validated login and simulated registration lead into the authenticated Home, Favourites and Profile tabs. Profile shows the authenticated name and offers logout. Reopening the private app requires online identity verification.
- Home shows attributed live cards, keyword and publisher filters, pull-to-refresh, and distinct empty and retry states. Details fetches the article separately and opens a validated original-source link in the browser.
- Home and Details share save, Like and Share actions. Favourites and likes persist locally per account. Share opens the system share sheet for a validated publisher URL. Profile’s persistent Light/Dark choice follows system appearance until explicitly changed.
- Home pagination and durable article caching are deferred. An admitted session can read its local Favourites during an outage. Available in-memory results show their last successful retrieval time, and uncached requests show an offline or retry state. On a cold start, a saved reference can appear by ID until its title is fetched again. [Academic journey evidence](docs/verification/step-39-academic-journey.md) · [Offline behavior](docs/verification/step-36-offline-recovery.md)
- Android is the verified academic platform. The current iOS composition leaves academic authentication unconfigured because its native client lacks the redirect guard required for DummyJSON. Full native screen-reader coverage and iOS release verification remain open. [Platform adapter wiring](src/app/composition/academic.tsx) · [Accessibility evidence](docs/verification/step-37-accessibility-and-responsive-layout.md)

## Architecture and state management

React Native and TypeScript provide the UI and native integration. React Navigation owns screen history. Redux Toolkit holds session and library state, and RTK Query owns provider requests and the discovery cache. Build entry points validate their native configuration before mounting a product composition.

```mermaid
flowchart TD
    A[Academic build entry] --> B[Academic composition]
    B --> C[App shell and typed navigation]
    C --> D[Login and session controller]
    C --> E[Home and Details queries]
    C --> F[Local library and appearance]
    D --> G[DummyJSON and protected credential store]
    E --> H[RTK Query and Spaceflight News API]
    F --> I[Versioned library snapshots and AsyncStorage preferences]
    J[Commercial local entry] --> K[Configuration unavailable screen]
```

| Layer | Main implementation | Responsibility |
| --- | --- | --- |
| Entry points and composition | [Academic debug](index.js), [academic release](index.academic-release.js), [commercial local](index.commercial.js), [academic adapter wiring](src/app/composition/academic.tsx) | Match the native variant, environment and app ID. Select providers and storage adapters before starting the app. |
| App shell and state | [App](App.tsx), [bootstrap](src/app/bootstrap/AppShell.tsx), [store](src/app/store.ts) | Start session resolution, configure reducers and middleware, and reset the discovery cache when the admitted session generation changes. |
| Navigation and UI | [Root navigator](src/navigation/RootNavigator.tsx), [private tabs](src/navigation/PrivateNavigator.tsx), [route types](src/navigation/routes.ts), [theme and styles](src/theme/tokens.ts) | Gate the authenticated tree, keep tab-specific history, carry canonical IDs through Details routes and apply shared appearance and accessible controls. |
| Feature logic | [Auth](src/features/auth/controller.ts), [discovery](src/features/discovery/index.ts), [library](src/features/favourites/controller.ts) | Validate outcomes, manage request and recovery state, and bind each private operation to the verified account and session generation. |
| External services and storage | [DummyJSON adapter](src/infrastructure/auth/dummyJson.ts), [public discovery transport](src/features/discovery/publicDiscoveryBaseQuery.ts), [protected session store](src/infrastructure/auth/protectedSessionStore.ts), [local library storage](src/infrastructure/storage/academicFavourites.ts) | Handle HTTP and device persistence through explicit adapters. Fixtures exercise these boundaries in tests. |

### An article from search to Details

1. Home separates the raw text, effective keyword and selected publisher. A **500 ms trailing debounce** commits the trimmed text. Selecting **All** omits the publisher filter. The publisher catalogue comes from `GET /v4/info/`. [Home route](src/navigation/HomeRoute.tsx) · [Query normalization](src/features/discovery/queryIdentity.ts)
2. `GET /v4/articles/` uses normalized search, publisher and paging arguments. RTK Query keys requests by provider/environment and arguments. Identical subscriptions share a cache entry. The screen uses `currentData` for the active query, so a late response from an older keyword or publisher stays with its own entry. Public requests omit credentials and apply bounded timeouts and retries. [Discovery API](src/features/discovery/index.ts) · [HTTP and retry policy](src/features/discovery/publicDiscoveryBaseQuery.ts)
3. Selecting a card passes its `snapi:<id>` through a typed route. Details independently calls `GET /v4/articles/{id}/`, validates the response and opens a safe publisher link through the operating system. Back returns to the originating Home or Favourites stack. Provider payloads are decoded before rendering. Approved image assets carry attribution, with a fallback for other images. [Details route](src/navigation/DetailsRoute.tsx) · [Response decoding](src/features/discovery/articleDecoding.ts) · [Image policy and provenance](docs/architecture/api-integration-specification.md#attribution-display-and-retention)

### A session from sign-in to logout

The academic adapter uses `POST /auth/login`, `GET /auth/me` and `POST /auth/refresh` to establish or restore the demo identity. The auth controller admits the account after identity verification and successful protected storage. The credential adapter uses `react-native-keychain`, backed by Android Keystore protection on the verified platform. A cold launch requires online identity revalidation before opening private screens. Sign-out retires the current session generation, closes private navigation and clears protected session state. The generation check prevents late results from restoring a retired account’s UI. [Auth adapter](src/infrastructure/auth/dummyJson.ts) · [Session controller](src/features/auth/controller.ts) · [Protected credential store](src/infrastructure/auth/protectedSessionStore.ts)

### A favourite from tap to disk

The shared favourite control sends the article ID and desired saved state to the library controller. The library scope includes the build namespace, environment, auth provider and verified subject. The repository serializes each library’s read–modify–write operations and reconciles unconfirmed writes before reporting their outcome. AsyncStorage stores versioned snapshots of article IDs and timestamps. The Redux library state publishes confirmed entries, so Home, Details and Favourites agree. Likes use a separate library key. Appearance uses a separate device preference within each build environment. [Favourite control](src/navigation/FavouriteControls.tsx) · [Scope and snapshot](src/features/favourites/snapshot.ts) · [Repository](src/features/favourites/repository.ts) · [Appearance storage](src/infrastructure/storage/academicAppearance.ts)

| State | Owner | Lifetime |
| --- | --- | --- |
| Form inputs and search draft | Screen-local React state | Current screen or reading context |
| Verified identity and session status | Redux auth slice | Current session generation |
| Session credentials and logout guard | Platform-protected store | Until cleared or replaced by the auth flow |
| Articles, publisher catalogue and request status | RTK Query | In memory, with a 60-second unused-entry retention setting |
| Favourites and likes | AsyncStorage snapshots and Redux library state | Per account and build environment, across restarts |
| System, Light or Dark preference | Appearance provider and AsyncStorage | Per build environment on the device |

## Screenshots

Live Android academic release, app revision [`80d2f87`](https://github.com/Akeel-Rishan/Orbit-Pro/commit/80d2f87ea09cf0d9c666bdfacc8171a696f96cbd). Captures use a public DummyJSON demo account and live Spaceflight News API results. Open an image for the full-resolution capture.

### Login

<a href="docs/screenshots/login.png"><img src="docs/screenshots/login.png" width="420" alt="Orbit Pro Login with empty Username and Password fields and Sign in and Register actions"></a>

The sign-in form before entering credentials. Moon photograph [AS11-44-6667, NASA](https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/a11_h_44_6667.html).

### Home

<a href="docs/screenshots/home.png"><img src="docs/screenshots/home.png" width="420" alt="Home feed showing European Spaceflight’s Themis article and a NASA article, with publisher names and dates"></a>

Live feed cards show publisher and date alongside the headline and actions.

### Details

<a href="docs/screenshots/details.png"><img src="docs/screenshots/details.png" width="420" alt="Details for the Themis flight-test story with the publisher’s summary, save control, and original-source action"></a>

Open the Themis story to read its summary, save it, or visit European Spaceflight.

### Favourites

<a href="docs/screenshots/favourites.png"><img src="docs/screenshots/favourites.png" width="420" alt="Favourites showing the same Themis flight-test article with Open article and Remove controls"></a>

The saved Themis story is available to reopen or remove.

### Smart Search

<a href="docs/screenshots/smart-search.png"><img src="docs/screenshots/smart-search.png" width="420" alt="Smart Search showing the keyword Themis, the selected European Spaceflight publisher, and matching news"></a>

Search for **Themis** and select **European Spaceflight** to narrow the feed.

## Tests and CI

From the repository root, run the same combined verification command as CI. It checks TypeScript, ESLint, Prettier and Jest, then produces coverage in `coverage/`.

```powershell
npm run verify -- --coverage
node tools/summarize-coverage.cjs
```

The README update was checked against **230 passing tests in 18 suites**, with **93.58% overall line coverage** and **94.31% line coverage** in the critical auth, persistence, discovery and build-boundary modules. [Coverage configuration](jest.config.js) · [Critical-module report script](tools/summarize-coverage.cjs)

For a focused check, run `npm test -- --runInBand __tests__/homeFeed.test.tsx`. Individual quality commands are `npm run typecheck`, `npm run lint` and `npm run format:check`.

| Behavior | Regression evidence |
| --- | --- |
| Smart Search timing and late responses | The AC-17 test types `M → Ma → Mars` with a fake clock and verifies the single `Mars` request at the 500 ms trailing boundary. AC-19 covers an older query finishing after the current result. [Home feed tests](./__tests__/homeFeed.test.tsx#L708) |
| Discovery response and route validation | Fixtures cover invalid provider data, safe continuations, publisher cache isolation and an independent Details load. [Provider tests](./__tests__/spaceflightNews.test.ts) · [Details tests](./__tests__/articleDetails.test.tsx) |
| Secure session and user-scoped persistence | Tests cover session recovery and logout, protected storage, library isolation across account switches, and appearance restoration. [Auth tests](./__tests__/authSession.test.ts) · [Protected storage tests](./__tests__/protectedSessionStore.test.ts) · [Favourites tests](./__tests__/favouritesLibrary.test.tsx) · [Appearance tests](./__tests__/appearance.test.tsx) |
| Academic and commercial build isolation | Tests exercise mismatched native metadata and the fail-closed commercial entry. [Root tests](./__tests__/App.test.tsx) · [Build configuration tests](./__tests__/buildConfig.test.ts) |

GitHub Actions runs product verification, dependency and secret checks, and the academic Android debug build. [CI workflow](.github/workflows/ci.yml) · [Clean-checkout evidence](docs/verification/step-42-clean-checkout-and-ci.md)

## Key decisions

1. **Separate discovery cache from private state.** RTK Query handles request deduplication and cache expiry. Redux represents verified identity and confirmed user operations, and the protected store handles credentials. [Store configuration](src/app/store.ts)
2. **Pass article IDs through navigation.** Home and Favourites can open the same Details route. Details validates the ID and queries the provider through a single adapter. [Typed routes](src/navigation/routes.ts) · [Details route](src/navigation/DetailsRoute.tsx)
3. **Serialize writes per library.** Saving and removing in quick succession goes through one queue for the same library, giving each operation an ordered and recoverable result. Account scope keeps a prior user’s library out of a later session. [Library repository](src/features/favourites/repository.ts) · [Library controller](src/features/favourites/controller.ts)

These are implementation notes. Three explanations in the student’s own words are still pending for the assignment handoff. [Decision register](docs/decisions/decision-register.md) · [Academic submission handoff](docs/verification/g5-academic-release.md)

## Project documentation

- [Product requirements](docs/02-product-requirements-document.md) and [MVP workflows](docs/03-mvp-scope-and-business-workflow-specification.md)
- [Engineering architecture and roadmap](docs/05-engineering-architecture-and-roadmap.md), [API integration](docs/architecture/api-integration-specification.md), and [data model](docs/architecture/data-model-and-database-specification.md)
- [Security and privacy](docs/security/security-and-privacy-specification.md) and [UI interactions](docs/design/step-17-interaction-handoff.md)
- [Assignment traceability and evidence](docs/assignment/assignment-traceability-matrix.md), [academic release handoff](docs/verification/g5-academic-release.md), and [commercial readiness](docs/verification/g8-commercial-release.md)

[AI-use disclosure](AI_USAGE.md)
