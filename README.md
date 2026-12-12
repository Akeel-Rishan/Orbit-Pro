# Orbit Pro

React Native application for the Orbit Pro academic project. Browse spaceflight news, read the publisher’s summary, and save articles to revisit later. For IN3210 Assignment 2, index **234012C** assigns **Space & Science** (last numeric digit **2**) and **Smart Search** (preceding digit **1**).

Orbit Pro uses [Spaceflight News API v4](https://www.spaceflightnewsapi.net/), a suggested source for this domain. Its keyword search and publisher catalogue support the assigned twist. Stable article IDs let Details fetch a story independently, and publisher attribution and original links let readers reach the source.

## Run on Android

The repository root contains the app. The Android development application ID is `com.orbitpro.dev`. Use Node **22.22.0**, npm **10.9.4** and Temurin JDK **17.0.21.1+2**. Configure `JAVA_HOME` and `ANDROID_HOME`, add the SDK’s `platform-tools` to your `PATH`, and install Android SDK Platform **37.0**, Build Tools **37.0.0**, NDK **27.1.12297006** and CMake **3.22.1**. Start an emulator or connect an authorized Android device. `adb devices -l` should list it as `device`. [Verified toolchain and commands](docs/verification/step-42-clean-checkout-and-ci.md)

From the repository root, install the locked dependencies and start Metro in the first terminal.

```powershell
npm ci --no-audit --no-fund --prefer-offline --fetch-retries 1 --loglevel=error
npm start
```

In a second terminal at the repository root, install and launch the academic debug app.

```powershell
npm run android
```

The app checks the session at launch and opens Login on a clean install. The academic entry [configures its providers](src/config/academic.ts) from checked-in settings. [.env.example](.env.example) documents those values. No `.env` file or API key is needed for the academic build.

To sign in, open [DummyJSON’s Auth documentation](https://dummyjson.com/docs/auth), find **Login user and get tokens**, and copy the public example’s username and password into Orbit Pro. Use synthetic values if you try Register. Registration simulates `POST /users/add` and returns to Login. To sign in afterward, use the existing demo account. [DummyJSON’s simulated user creation](https://dummyjson.com/docs/users#users-add)

## Verify

Run these commands from the repository root. The combined command used in CI also collects coverage.

```powershell
npm run format:check
npm run lint
npm run typecheck
npm test -- --ci --runInBand --watch=false
npm run verify -- --coverage
```

The [Step 42 clean-checkout run](docs/verification/step-42-clean-checkout-and-ci.md) passed 229 tests. The [AC-17 test](./__tests__/homeFeed.test.tsx#L708) uses a controlled clock to verify that `M → Ma → Mars` makes one keyword request at the 500 ms trailing boundary. The screenshot below shows the combined filter and result, while the test establishes the timing.

## Features and limits

- Validated login and simulated registration lead into the authenticated Home, Favourites and Profile tabs. Profile shows the authenticated name and offers logout. Reopening the private app requires online identity verification.
- Home shows attributed live cards, keyword and publisher filters, pull-to-refresh, and distinct empty and retry states. Details fetches the article separately and opens a validated original-source link in the browser.
- Home and Details share save and remove controls. Favourites are stored locally per account and survive a restart. Profile’s persistent Light/Dark choice is the selected bonus and follows system appearance until explicitly changed.
- Home pagination and durable article caching are deferred. When a connection drops, an already admitted session can access its local Favourites and retry content requests. Article titles and summaries can appear from the in-memory query cache. On a cold start, a saved reference can appear by ID until its title is fetched again. Android is the verified platform. [Academic journey evidence](docs/verification/step-39-academic-journey.md)

## Architecture and state management

The [academic composition](src/app/composition/academic.tsx) wires the provider and storage adapters to the [Redux store](src/app/store.ts). The [root navigator](src/navigation/RootNavigator.tsx) selects the signed-out or private tree from the session state. [Typed routes](src/navigation/routes.ts) carry content IDs to Details. The [auth controller](src/features/auth/controller.ts) verifies identity and handles session transitions, with [Keychain-backed credential storage](src/infrastructure/auth/protectedSessionStore.ts) using iOS Keychain or Android Keystore-backed protection.

**An article from search to Details.** [Home](src/navigation/HomeRoute.tsx) keeps raw text, the debounced keyword and selected publisher separately. [RTK Query’s discovery API](src/features/discovery/index.ts) encodes the normalized query and validates the response. Home renders only cache data for the active arguments. Tapping a card passes its `snapi:` ID to [Details](src/navigation/DetailsRoute.tsx), which fetches and validates its own response for that ID. Back returns to the originating stack and restores Home’s search context.

**A favourite from tap to disk.** The [shared favourite control](src/navigation/FavouriteControls.tsx) sends the content ID and desired saved state to the [library controller](src/features/favourites/controller.ts). It binds the operation to the build environment, authentication provider and verified user. The [repository](src/features/favourites/repository.ts) queues the read–modify–write by library key, preserving rapid intentions. The [AsyncStorage adapter](src/infrastructure/storage/academicFavourites.ts) stores the versioned snapshot of IDs and save timestamps. The controller publishes confirmed state after persistence, so Home, Details and [Favourites](src/navigation/FavouritesRoute.tsx) agree.

RTK Query owns discovery requests, cache keys and request status. Its argument-keyed cache lets searches reuse results and keeps a late response for an older keyword or publisher out of the active feed. Redux slices represent the admitted session and the confirmed local library. Protected credentials and the durable library have different storage requirements, so their adapters own persistence and expose only the state the UI needs.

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

## Key decisions

The implementation rationale above is backed by the code. Three explanations in the student’s own words are still pending. The project’s [decision register](docs/decisions/decision-register.md) provides the technical record.

[AI-use disclosure](AI_USAGE.md)
