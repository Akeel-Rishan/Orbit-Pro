# Step 40 — Academic release performance and audit

Measured 12 December 2026 (Asia/Colombo) against application commit `10c95d2684bd62bf30990cff6c122a502e9f27ad`. The source export included the pending Step 39 test changes. The release product code and dependency lock remained unchanged. [Step 39 evidence](step-39-academic-journey.md) · [NFR-01–02 and NFR-05–12](../02-product-requirements-document.md#9-non-functional-requirements) · [AC-41 and AC-44](../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue)

## Release baseline

| Item | Evidence |
|---|---|
| Clean install | Exported HEAD into a fresh directory, copied the pending Step 39 test sources, then installed 917 packages with `npm ci --no-audit --no-fund --prefer-offline --fetch-retries 1 --loglevel=error`. The lockfile matched with LF SHA-256 `1714a545968d510a17fa30ccf2cd0308a96ca1383151c89b4c99ef697de84280`. The unnormalized export contained CRLF and had SHA-256 `0fe00dd4c7523ba9b5db502cdf3eccd5c5467109f6094476abc136d1186d4cc1`. |
| Toolchain | Windows, Node 22.22.0, npm 10.9.4, Temurin 17.0.21.1+2, Gradle 9.4.1, AGP 9.2.1, SDK 37.0, Android Build Tools 37.0.0, NDK 27.1.12297006, React Native 0.88.1, Metro 0.87.3. |
| Release build | `academicRelease`, package `com.orbitpro.academic`, Android version `1.0` / code `1`, x86_64, min SDK 24 and target SDK 36. Used the pinned, populated Gradle cache and normal release entry. Build and release lint passed. |
| Artifact | Unsigned clean build SHA-256 `11dbcc73d5f1ea3cb4b0ab71ae0b00abc09521aa2ee48a99179642a5e9aa44a2`. Measured locally signed APK SHA-256 `c41fa5e77ba8cf3f4d9ffcbc341be7fd34d06095d3e5e6b076e9e5a9db4f28e4`. Both contain the same bundled Hermes asset, SHA-256 `ea7db8c18f9f21e02e285760348266b284a75ddda88db38679e3884b93fe8705`. APK signature verification passed, no debuggable flag or source map was packaged, and runtime used the embedded bundle. The install-only signing key was deleted. |
| Target | Pixel 4 AVD `OrbitG0_Pixel4`, Android 16 / API 36, x86_64, 1080 × 2280 at 440 dpi, 60 Hz. Emulator Wi-Fi had a validated default network and used the live DummyJSON and Spaceflight News providers. ADB found no physical Android device. |
| Quality gate | Final clean-export retest passed TypeScript, ESLint, Prettier and 229 Jest tests in 18 suites, with zero failures, skips or snapshots. The added test covers cache retention across repeated browsing operations. `git diff --check` passed. |

## Cold startup

The [measurement probe](../../tools/step40/ReleaseProbe.java) runs as a separate Android instrumentation APK. It calls `am force-stop`, waits 500 ms, starts a monotonic device timer, then launches the normal activity. App data are preserved throughout a series. The probe checks the active accessibility tree at roughly 40 ms intervals, plus inspection overhead. Local readiness is the first enabled editable Username field when signed out or Search field after a previously admitted session is restored. Restored local readiness includes online identity verification. Feed readiness is the first visible, enabled article open action. These are device-side observations of usable controls, with polling and launch-dispatch overhead.

The first attempt was excluded because an Android System UI ANR dialog covered the app before the probe could observe a usable field. The table records both complete retest series. The signed-out series began after installation and the initial launch attempt. It is a repeat cold-process series with signed-out data. First-install cost was outside those samples. Median is the middle observation and p95 uses nearest rank, which is the maximum with seven samples.

| Endpoint | 7 samples, seconds | p50 | p95 |
|---|---|---:|---:|
| Signed-out Login input | 2.677, 2.168, 2.290, 2.111, 2.217, 2.023, 2.465 | 2.217 | 2.677 |
| Restored Home input | 2.838, 2.990, 2.764, 2.386, 2.711, 2.790, 3.137 | 2.790 | 3.137 |
| Restored live article action | 4.463, 4.619, 4.413, 4.084, 4.373, 4.356, 4.905 | 4.413 | 4.905 |

Both emulator medians were below 3 seconds for local input. The proposed physical-device target remains unverified.

## Browsing performance

The default live Home request is bounded to one page of 20 items and Home has no continuation. Each cycle sampled visible distinct cards, scrolled down twice, entered Details and returned using Android Back, then entered Mars or Moon, selected a visible publisher and cleared both filters. The emitted card number is the distinct visible subset across sampled screens, not the server result count. The first completed run used live providers and all three Details requests rendered summaries. Each filtered request reached a successful empty state.

| First run | Elapsed | Observed cards | Android frames | Janky | Missed vsync | Frame p50 / p95 | Max sampled PSS |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 8.939 s | 3 | 350 | 69 / 19.71% | 3 | 29 / 53 ms | 122,381 KiB |
| 2 | 9.006 s | 3 | 370 | 82 / 22.16% | 1 | 29 / 48 ms | 137,036 KiB |
| 3 | 7.553 s | 3 | 300 | 60 / 20.00% | 3 | 28 / 48 ms | 143,385 KiB |

These are per-cycle `dumpsys gfxinfo` summaries after a reset. Android jank and missed-vsync counters are distinct metrics. The 60 Hz frame budget was about 16.67 ms. The emulator summaries show material jank and p95 above that budget. The first run’s optional recent-frame parser did not recognize the API 36 column order. The corrected probe detects both timestamp columns by name. [Android native frame diagnostics](https://developer.android.com/tools/dumpsys#ui)

PSS was 106,684 KiB before the first run, peaked at 143,385 KiB across sampled points and settled at 140,781 KiB after 65 seconds. The warm repeat used the same release process and artifact. It began at 141,059 KiB, peaked at 148,973 KiB and settled at 137,093 KiB after 65 seconds. PSS warmed up in the first run and fell below the previous settled sample after the repeat. This small sample did not demonstrate continuing retained growth or establish the absence of a leak. The release inspection cannot read live Redux state through the sandbox. A separate RTK Query regression held Home and publishers subscribed while search and Details entries expired. It verified that query count returned from four to two at each 60-second boundary and the Home page kept the same items. [Cache regression](../../__tests__/discoveryApi.test.ts)

| Warm repeat | Elapsed | Observed cards | Android frames | Janky | Missed vsync | Frame p50 / p95 | Recent frames over 16.67 ms | Max sampled PSS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 66.446 s | 3 | 3,369 | 704 / 20.90% | 2 | 27 / 38 ms | 3 / 3 | 146,622 KiB |
| 2 | 8.055 s | 4 | 338 | 58 / 17.16% | 0 | 28 / 46 ms | 57 / 57 | 148,973 KiB |
| 3 | 7.920 s | 3 | 305 | 58 / 19.02% | 0 | 30 / 48 ms | 94 / 94 | 145,259 KiB |

The first warm cycle reached the probe’s 30-second Details limit while the request was still pending. The next two cycles rendered summaries, and all three filtered requests completed with an empty result. The recent-frame column counts valid records in the native ring buffer using `FrameCompleted - IntendedVsync`. It measures pipeline duration for the retained records. The Android jank and missed-vsync counters cover the full cycle and use their native definitions. An emulator-only result cannot isolate app scheduling from host or virtual-device behavior.

## Storage and diagnostics

| Surface | Evidence and limit |
|---|---|
| Credentials | Form submission passes passwords transiently to the auth adapter. The inspected release composition uses a versioned Keychain entry and a separate restore-denial service. The native adapter requests AES-GCM and a minimum secure software level. Admission commits only after identity verification and secure readback. `run-as` rejected the non-debuggable release, and its manifest disables Android backup. Private app files and ciphertext were outside direct inspection. [Protected adapter](../../src/infrastructure/auth/protectedSessionStore.ts) · [Manifest](../../android/app/src/main/AndroidManifest.xml) |
| Identity and provider DTOs | The Redux auth projection contains the verified subject and display name in memory. The auth adapter maps only the expected response fields. No Redux-persistence layer or persistent RTK Query cache was present. Session retirement resets the discovery API cache. [Auth adapter](../../src/infrastructure/auth/dummyJson.ts) · [Store](../../src/app/store.ts) |
| Preferences, favourites and likes | The appearance adapter writes a nonsecret theme choice to a build-scoped AsyncStorage database. The scoped library adapters persist versioned IDs and timestamps under an account key. Retained snapshots exclude storage of the account name, password, token pair and provider article bodies. Step 39 had native two-account and restart evidence on the debug build. [Appearance storage](../../src/infrastructure/storage/academicAppearance.ts) · [Library snapshot](../../src/features/favourites/snapshot.ts) · [Step 39](step-39-academic-journey.md) |
| Bundled artifacts | The scan found no JWT-like value, credential/PII field value or PEM private key in the measured APK and generated build source map. One broad raw-byte Bearer match in the Hermes asset resolved to a standalone prefix in decoded bytecode. The decoded output contained zero Bearer values. The raw APK scan processed 1,055 entries. The source map remains outside the APK. |
| Session refresh | A live provider refresh was outside the measured token lifetime. Controlled authenticated-store tests exercised expiry, secure replacement, failure, retry and sign-out fencing. The native clean starts verified live session restore. [Refresh fixtures](../../__tests__/sessionRefresh.test.ts) |
| Release journey | Live demo sign-in showed Home, and saving switched the article’s action to **Remove from favourites**. In airplane mode, an uncached search showed offline recovery with Retry. Reconnect completed the query. Favourites showed a saved row before logout, the confirmed sign-out was followed by an actual force-stop and signed-out relaunch, and signing back into the same demo account restored the saved row. The release UI sample verified that account’s retention. Cross-account isolation is supported by the Step 39 Android run and the controlled tests. |
| Release logcat | The scanner inspected 2,790 retained records from the release UID across main, system and crash buffers after the exercise. It counted zero JWT-like strings, Bearer values, private-key markers, populated credential or personal JSON fields, and exact test account username, password and name matches. These are bounded, pattern-based observations. Raw log lines and matched values were kept out of outputs. The app’s external data directory was not reachable through the tested shell path. |

## Dependency and notice review

| Coverage | Findings and disposition |
|---|---|
| npm full lock, 12 December | `npm audit --json` reported 26 moderate package entries, all stemming from one direct advisory on `glob@7.2.3` and propagated through tooling dependants. No high or critical findings. Example paths are `jest → @jest/core → @jest/reporters → glob`, `eslint → file-entry-cache → flat-cache → rimraf → glob`, and the Jest preset’s coverage toolchain. The advisory lists `glob@14.0.6` as patched. The npm automatic plan proposed a Jest downgrade to 25.0.0, a breaking change relative to the pinned preset. The package is absent from the production audit, and the current CI/candidate directories are controlled paths. No dependency change was warranted for the academic runtime. [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) |
| npm production | `npm audit --omit=dev --json` reported zero findings. npm metadata reported 509 production dependency entries. |
| Android native runtime | The Gradle `academicReleaseRuntimeClasspath` resolved successfully. The final scan submitted 151 distinct Maven coordinates, including the substituted `com.facebook.hermes:hermes-android:260318099.0.5`, to OSV and received zero matches. The coverage is the resolved Maven graph. It excludes standalone advisory identification for bundled native subcomponents, the buildtool classpath and iOS dependencies. [OSV batch API](https://google.github.io/osv.dev/post-v1-querybatch/) |
| Licences and notices | All 13 direct JS manifests declare MIT. Installed package roots supplied licence text for 12. The AsyncStorage 3.1.1 package root declared MIT and lacked a licence file at that level. The APK contains selected AndroidX/OkHttp licence or notice entries. An aggregate JS/font notice and full transitive distribution attribution remain unverified. |

No unresolved exploitable critical vulnerability was identified in the scanned scope. No high or critical items needed individual remediation.

## Acceptance disposition

| Criterion | Status | Evidence |
|---|---|---|
| **AC-41** | **Partially verified** | The inspected release logs and decoded artifacts showed no credential or prohibited personal data matches. Release sign-in, restore, offline failure handling, confirmed logout and signed-out relaunch passed. Secure-store routing and refresh replacement were covered by source and controlled tests. The release sandbox prevented direct private-file inspection, and refresh was not observed live. |
| **AC-44** | **Blocked on physical reference-device verification** | Clean install, release assemble and lint, 229 tests and both emulator startup series passed. Native 60 Hz browsing measurements are recorded, including material emulator jank and the warm memory retest. No physical reference-device result is available. |

The fixes were limited to measurement support and test coverage. The probe now recognizes the API 36 frame schema, uses Android Back and records provider delays separately. Dependency scanning resolves Gradle Maven substitutions. The final runtime artifact remained unchanged through the device retests.

## Reproduction commands

Use the pinned SDK/JDK above. The cached build used the populated Step 06 Gradle cache as `GRADLE_USER_HOME`. For a clean source directory, export HEAD and include the pending test changes when reproducing the test count. The Gradle outputs and device probes came from an isolated install.

```powershell
npm ci --no-audit --no-fund --prefer-offline --fetch-retries 1 --loglevel=error
npm run verify
git diff --check

Push-Location android
.\gradlew.bat :app:assembleAcademicRelease -PreactNativeArchitectures=x86_64 --offline --console=plain --no-daemon --max-workers=2
.\gradlew.bat :app:dependencies --configuration academicReleaseRuntimeClasspath --offline --console=plain --no-daemon --max-workers=2 *> ../coverage/step40-release-dependencies.txt
Pop-Location

npm audit --json --fetch-retries 1 --fetch-timeout 18000
npm audit --omit=dev --json --fetch-retries 1 --fetch-timeout 18000
python -B tools/step40/audit-maven.py coverage/step40-release-dependencies.txt
```

Run the Android commands from the working checkout. Set `$unsignedApk` to the exported build’s unsigned APK, and use the emulator serial for the isolated test install.

```powershell
& tools/step40/build-probe.ps1 -UnsignedReleaseApk $unsignedApk
adb -s emulator-5580 install coverage/step40-probe/academic-release-step40.apk
adb -s emulator-5580 install coverage/step40-probe/probe.apk
adb -s emulator-5580 shell am instrument -w -e mode cold -e samples 7 org.orbitpro.step40/.ReleaseProbe
# Stream the two public demo input lines into the probe's private files/demo-login
# via adb shell -T and the probe's run-as, then run login. The probe deletes the file.
adb -s emulator-5580 shell run-as org.orbitpro.step40 mkdir -p files
# Pass UTF-8 INPUT through subprocess.run(input=...) to:
# adb -s emulator-5580 shell -T "run-as org.orbitpro.step40 sh -c 'umask 077; cat > files/demo-login'"
adb -s emulator-5580 shell am instrument -w -e mode login org.orbitpro.step40/.ReleaseProbe
adb -s emulator-5580 shell am instrument -w -e mode cold -e restored true -e samples 7 org.orbitpro.step40/.ReleaseProbe
adb -s emulator-5580 shell am instrument -w -e mode browse -e cycles 3 org.orbitpro.step40/.ReleaseProbe
adb -s emulator-5580 shell am instrument -w -e mode offline org.orbitpro.step40/.ReleaseProbe
adb -s emulator-5580 shell am instrument -w -e mode logout org.orbitpro.step40/.ReleaseProbe
# Repeat stdin provisioning and login for the same demo account.
adb -s emulator-5580 shell am instrument -w -e mode library org.orbitpro.step40/.ReleaseProbe
adb -s emulator-5580 shell am instrument -w -e mode logout org.orbitpro.step40/.ReleaseProbe
adb -s emulator-5580 shell run-as com.orbitpro.academic ls
python -B tools/step40/scan-evidence.py coverage/step40-probe/academic-release-step40.apk --serial emulator-5580 --map $releaseSourceMap --hermesc $hermesCompiler
```

For exact-match log checks, supply the demo canaries privately as `ORBIT_STEP40_DEMO_USER`, `ORBIT_STEP40_DEMO_PASSWORD` and `ORBIT_STEP40_DEMO_NAME` to the scanner process. The scanner emits only counts.
