# Step 15 — Configuration and build isolation

**Status** **PARTIALLY VERIFIED.** The Android build and launch checks, blocked commercial startup and resolved module isolation passed. The iOS project and entry selection were inspected. Native iOS and hosted CI remain **UNVERIFIED**.

**Date** 1–2 December 2026 (Asia/Colombo). The starting `main` checkout at `5429a8d6ed2862fee74732da6d8b82d7693fb0d8` had a clean index and worktree. The verified candidate contains **162 source files** with SHA-256 `e322a201b1272c2041ca18787db90b4a3646d338ab539bd583d3a1f6c8f46771`. The digest covers the sorted lowercase per-file hashes, two spaces and repository-relative paths, with one LF-terminated entry per file. This report and ignored outputs are outside the digest.

## Effective build matrix

| Product | Service environment | Native type | Static entry | Android application ID | Startup |
|---|---|---|---|---|---|
| Academic | `development` | Debug | `index.js` | `com.orbitpro.dev` | Validated academic composition via Metro |
| Academic | `academic-release` | Release | `index.academic-release.js` | `com.orbitpro.academic` | Validated academic composition from the packaged Hermes bundle |
| Commercial | `local` | Debug | `index.commercial.js` | `com.orbitpro.commercial.dev` | Unavailable before product shell startup, via its own Metro entry |
| Commercial | `staging` / `production` | Release | Reserved | Unallocated | No runnable build row |

The row identities are local development and coursework identifiers. Academic development retains the existing Step 11 identity. The academic release and commercial local identities were allocated for this step. Provider approval and commercial distribution are separate decisions. [Step 07 build matrix][matrix] · [Step 11 baseline][step11]

## Configuration and startup boundary

- `src/config/build.ts` types the allowed environment and native type pairings and checks the selected row against native initial properties. Startup compares the product, service environment, build type and installed application or bundle ID. The composition supplies the expected row through a static module import.
- `src/config/publicEndpoints.ts` parses HTTPS URLs and checks the exact origin, path and canonical spelling. Credentials, port changes, queries, fragments, lookalike hosts and malformed addresses are rejected. The public SNAPI v4 config contains only provider and base URL. The DummyJSON base URL belongs to `src/config/academic.ts` and stays within the academic graph. [Step 09 provider contracts][providers]
- `src/app/composition/academic.tsx` validates before mounting `App.tsx` with its existing Redux Provider, bootstrap logic and launch surface. The accepted activity still renders the accessible **Orbit Pro** heading with the existing safe-area layout and system text scaling.
- `src/config/commercial.ts` and `src/app/composition/commercial.tsx` admit the local row only as an unavailable startup. The commercial entry checks native metadata and public content policy, then emits `commercial-unconfigured`. Invalid startup shows the accessible **Orbit Pro is unavailable** heading with only a reason code in application diagnostics. The unavailable component has a scrollable safe-area layout. The composition creates no store, session or provider request.
- The checked-in entry files and native rows supply public configuration. `.env.example` documents this interface. The mobile build reads no `.env` parameters. The locked package graph is unchanged.

| Row | Build namespace | Storage prefix | Secure-service base |
|---|---|---|---|
| Academic development | `a-development` | `orbit-pro/a/a-development/` | `com.orbitpro.dev.a-development.dummyjson` |
| Academic release | `a-academic-release` | `orbit-pro/a/a-academic-release/` | `com.orbitpro.academic.a-academic-release.dummyjson` |
| Commercial local | `c-local` | `orbit-pro/c/c-local/` | `com.orbitpro.commercial.dev.c-local` |

The storage namespace derives from the product code and validated environment. The secure-service base also includes the app identity and the selected provider where configured. The `.credentials` and `.logout-guard` roles have separate names. The commercial base is reserved while provider selection is pending. Tests verify that all five design rows produce distinct identifiers. Step 08’s existing favourite key grammar still uses `buildNamespace` and `environment` segments. Step 15 allocates names only. Storage initialisation, restart semantics, credential handling and user migration have their own later evidence. [Step 08 data specification][storage] · [Step 10 security specification][security]

## Build wiring

**Android.** `android/app/build.gradle` enables exactly three named flavor and build-type pairs. The React Native Gradle Plugin treats both debug rows as Metro-served and bundles the academic release entry into `assets/index.android.bundle`. The build rejects a supplied `ENTRY_FILE` override. `MainApplication` selects the Metro root from generated `BuildConfig` and enables dev support for debug. `MainActivity` passes the native row as initial properties and requests `OrbitPro`, registered in each JS entry. The Kotlin namespace stays `com.orbitpro.dev`. `npm run android` selects `academicDebug` and launches the development app ID. The Step 14 workflow now invokes `:app:assembleAcademicDebug` and uploads only the corresponding debug APK. [React Native Gradle Plugin][rngp] · [Android build variants][androidvariants]

**iOS source inspection — PASS. Build, archive and device — UNVERIFIED.** The existing shared `OrbitPro` scheme launches Debug and archives Release, with the academic IDs in the matrix. `SceneDelegate` requests Metro `index` in Debug and `main.jsbundle` in Release and passes identity from the selected build settings. `ios/bundle-orbit.sh` checks the native settings after loading the template environment and sets the matching static entry. A Windows Bash check with a capture stub observed the Debug and Release entries, and rejected a commercial override, a skipped release bundle and an inconsistent native row. Plist, scheme and Xcode settings were inspected. macOS and Xcode were unavailable for native execution. The project currently exposes academic schemes only.

## Local verification and reproduction

The host ran Windows 11 with Node **22.22.0**, npm **10.9.4**, React Native **0.88.1**, Metro **0.87.3**, Jest **29.7.0**, RNTL **14.1.0**, Temurin **17.0.21.1+2**, Gradle **9.4.1**, AGP **9.2.1**, compile SDK **37.0**, target SDK **36**, Build Tools **37.0.0**, NDK **27.1.12297006** and CMake **3.22.1**. The final clean install added 884 packages and preserved lock SHA-256 `9601c43d88505f56181172c8239aa8c94fa27cec412ecd0444c3c4cc902ac43e`.

```powershell
npm ci --no-audit
npm run verify
Push-Location android
.\gradlew.bat :app:assembleAcademicDebug :app:assembleAcademicRelease :app:assembleCommercialDebug --offline --console=plain --no-daemon --max-workers=3 --info
Pop-Location
```

Configure `JAVA_HOME` and `ANDROID_HOME` for the pinned toolchain. The tested offline invocation used the populated G0 Gradle cache through `GRADLE_USER_HOME`. On a clean machine with network access, omit `--offline` to resolve build inputs.

**Quality — PASS.** Typecheck, ESLint module boundaries, formatting and **25 tests across 3 suites** passed. The cases exercised both real academic registrations, the real commercial registration, mismatched native metadata, the visible blocked state, the bootstrap transition, store lifetime, zero provider requests on rejection, malformed and deceptive endpoints, synthetic URL user information and storage identity separation. The deliberate URL rejections assert only redacted reason codes. actionlint and the redacted Gitleaks source scan passed.

**Commercial Metro graph — PASS.** Metro resolved 528 entries for the minified Android bundle, including its generated prelude and third-party modules. The seven product sources were `app.json`, `index.commercial.js`, `commercial.tsx`, `StartupUnavailable.tsx`, and `src/config/{commercial,build,publicEndpoints}.ts`. The resolved graph excluded both academic entries, the academic configuration and composition, `App.tsx`, the Redux store and normal shell. The bundle and indexed map contained no DummyJSON marker. The bundle contained the blocked outcome. Bundle SHA-256 `c3dcc90b5b15187e87670e7e25584cf6be498240ff3b81c6440120789cceaef7`. Indexed map SHA-256 `299ca0cdeaaae4b442bb210168111a06c78eba3f71c0d86aed7efb531cec31b5`.

```powershell
$graph = Join-Path $env:TEMP ('orbit-step15-graph-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $graph | Out-Null
node node_modules/react-native/cli.js bundle --entry-file index.commercial.js --platform android --dev false --minify true --max-workers 2 --bundle-output "$graph/commercial.jsbundle" --sourcemap-output "$graph/commercial.map"
```

Walk each indexed source-map section’s `map.sources` and compare the product paths with the list above. Check the emitted bundle and map for the forbidden provider marker. For academic release, the Gradle CLI trace records `--entry-file index.academic-release.js`, and the corresponding Hermes source map is under `android/app/build/generated/sourcemaps/react/academicRelease/`.

**Android assembly — PASS.** All three tasks completed in 6m 22s with 210 tasks executed and 10 up to date. The following artifacts were produced in the disposable candidate under `android/app/build/outputs/apk/`.

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `academic/debug/app-academic-debug.apk` | 125,336,519 | `be58c9850cf4717272422a872ef974a57c715ec62d3b8309c7116677fb5b34db` |
| `academic/release/app-academic-release-unsigned.apk` | 55,601,433 | `a6b926c12499bdfb45130f4932e657409fbd28fda3e9e3244fa48620aec2a17b` |
| `commercial/debug/app-commercial-debug.apk` | 125,336,527 | `3c105f48af09cd5a9a13329e312a0f328078090a267f791ae2fbad1690de477f` |

**Android bundle and identity inspection — PASS.** Generated `BuildConfig` and APK metadata matched the three rows. The two debug APKs had no bundled JS. The academic release contained 1,133,904 bytes of Hermes bytecode with SHA-256 `ef2b9dbcb7de69ff20c18743f4b40cbf8218b57f2cb02923a313f0d7073e610f`. It contained the academic provider marker and excluded the commercial-unconfigured marker. The academic release map listed 537 entries, including the release entry, academic config, academic composition, store and shell. It excluded the commercial entry, config and composition. Academic map SHA-256 `4c6601bf4cb7ab75b7c13719f7da1ab8143ab53138ff7782877c95e67fc9303d`.

**Native selection controls — PASS.** Running the academic release task with `ENTRY_FILE=index.commercial.js` failed during configuration with the fixed-entry error. A separate `:app:assembleCommercialRelease --dry-run` failed because that variant has no task. The first build attempt failed because the locked AGP Groovy callbacks required an explicit selector. Passing `selector().all()` to both callbacks produced the recorded build. The initial test typecheck identified the Node-style `global` name in the suite. Switching the request spy to `globalThis.fetch` passed the strict project typecheck.

### Android launch results

**PASS.** The dedicated Pixel 8 emulator ran Android 16, full SDK 36.1, x86_64, at 1080 × 2400 and 420 dpi. The three app IDs were absent before installation. The host inspected the APKs, then installed each row. For the academic release, Android SDK `apksigner` signed an install-only copy with an ephemeral local key and verified its signature. The copied Hermes asset matched the unsigned build byte for byte. The signed install copy was **55,652,584 bytes**, SHA-256 `b86acbeacda9fb982cc64402d8c5b3f021f1f7035788fedd8f6a5a7c7dc1d1e8`. The temporary keystore was removed after signing. [Android command-line signing][signing]

| Row | Observed source and foreground | Accessible heading and visible bounds |
|---|---|---|
| Academic debug | Metro bundled `./index.js`. Foreground `com.orbitpro.dev`. | **Orbit Pro**, `[371,1178][708,1290]` |
| Commercial local debug | Metro bundled `./index.commercial.js`. Foreground `com.orbitpro.commercial.dev`. Diagnostic `commercial-unconfigured`. | **Orbit Pro is unavailable**, `[63,1192][1017,1277]` |
| Commercial local, narrow at 130% text | Same commercial entry and foreground ID. Display override 720 × 1600. | **Orbit Pro is unavailable**, `[63,725][657,900]` |
| Academic release | Fresh launch with Metro stopped, host port 8081 closed and the test ADB reverse tunnel removed. Foreground `com.orbitpro.academic`. | **Orbit Pro**, `[371,1178][708,1290]` |

Use the authorized test target and a product Metro process running from the verified source copy for the debug rows.

```powershell
node node_modules/react-native/cli.js start --host 127.0.0.1 --port 8081 --no-interactive --max-workers 2
# From a separate terminal with the isolated emulator selected in $target
adb -s $target reverse tcp:8081 tcp:8081
adb -s $target shell am start -W -n com.orbitpro.dev/com.orbitpro.dev.MainActivity
adb -s $target shell am start -W -n com.orbitpro.commercial.dev/com.orbitpro.dev.MainActivity
```

Each check force-stopped its app before launch and used `am start -W`, `dumpsys activity activities` and `uiautomator dump` to confirm the foreground and visible label. The display and font overrides were restored. For the release check, remove the test tunnel, stop the product Metro process, verify port 8081 is closed, then force-stop and launch `com.orbitpro.academic/com.orbitpro.dev.MainActivity` from the signed install copy. These are emulator startup checks. Physical Android execution and a signed distribution artifact remain open.

## Changed paths

| Area | Paths |
|---|---|
| Entry and configuration | `index.js`, `index.academic-release.js`, `index.commercial.js`, `.env.example`, `src/config/`, `src/app/composition/` |
| Android and launch | `android/app/build.gradle`, `android/app/src/main/java/com/orbitpro/dev/{MainApplication,MainActivity}.kt`, `package.json`, `.github/workflows/ci.yml` |
| iOS | `ios/OrbitPro.xcodeproj/project.pbxproj`, `ios/OrbitPro/{Info.plist,SceneDelegate.swift}`, `ios/bundle-orbit.sh`, `.gitattributes` |
| Tests and evidence | `__tests__/{App.test.tsx,buildConfig.test.ts}`, `jest.config.js`, `.eslintrc.js`, this report |

**Phase 3 foundation.** Steps 11–15 are implemented locally. Hosted CI and iOS native evidence remain open. **G1** also requires Phase 4 UI primitives and typed navigation. Commercial staging and production, signed commercial artifact and native isolation review, and AC-42 sign-off remain at G8. [Phase 3 roadmap][phase3] · [Gate registry][gates] · [Step 14 CI evidence][ci]

The final worktree review covered only the paths listed above. The lockfile, Step 13 shell, Step 06 spike and provider fixtures were preserved. Build artifacts, maps, tooling logs and install copies were confined to temporary host locations. The candidate is left in the worktree for review.

[matrix]: ../architecture/step-07-module-build-and-navigation-contracts.md#build-selection-for-step-15
[providers]: ../architecture/api-integration-specification.md
[storage]: ../architecture/data-model-and-database-specification.md
[security]: ../security/security-and-privacy-specification.md
[step11]: step-11-app-foundation.md
[ci]: step-14-testing-and-ci.md
[phase3]: ../05-engineering-architecture-and-roadmap.md#phase-3--repository-and-engineering-foundation-1115
[gates]: ../05-engineering-architecture-and-roadmap.md#16-gate-registry-and-definition-of-done
[rngp]: https://reactnative.dev/docs/react-native-gradle-plugin
[androidvariants]: https://developer.android.com/build/build-variants
[signing]: https://developer.android.com/build/building-cmdline
