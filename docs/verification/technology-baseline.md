# Step 06 — G0 Android technology baseline

**Status:** PARTIALLY VERIFIED. The required Android engineering checks passed. The owner technology freeze is pending.

**Execution date:** 1 December 2026, Asia/Colombo. **Source:** `main` at `b0575b5e11a53da317b23de95db251afcf7c72c6`, with the uncommitted isolated scaffold in [`spikes/g0-android/`](../../spikes/g0-android/). The starting tree was clean and contained eight documentation files. There was no mobile project to reuse. The 54 source files in the tested copy matched the spike snapshot SHA-256 `1134dc3ebb12c43c07fa0dfafbccf957c059d1985c48913d2ad5ecb0a5cec32c`. The snapshot hashes the UTF-8 list of lower-case per-file SHA-256 values, two spaces and sorted spike-relative paths, one entry per LF-terminated line.

The original Product Vision (OP-PROD-001), original assignment PDF, Phase 1 Step 04 matrix and dated academic scope approval remain open. The Step 05 register contains a conditional recommendation. The Step 06 instruction authorised the isolated compatibility work, and no conflicting dated owner decision was found. [Step 05 register](../decisions/decision-register.md) · [Technology §3.2](../04-technology-stack-and-engineering-standards-specification.md#32-baseline-freeze-gate-g0) · [Roadmap §13, Step 06](../05-engineering-architecture-and-roadmap.md#phase-2--technical-design-and-technology-freeze-0610)

## Tested environment and selection

| Item | Observed version or setting |
|---|---|
| Execution host | Native Windows 11 x64, build 10.0.26200. Node, Java, SDK tools, Gradle and ADB all ran on this host. |
| Node and npm | Node **22.22.0**, npm **10.9.4**. The React Native registry engine range includes this Node patch. `.nvmrc` records the Node pin and `packageManager` records npm. |
| CLI, template and React | Community CLI **20.2.0**, template and framework **0.88.1**, React **19.3.0**. Both the registry and the generated template agree on the selected versions. |
| Java | Gradle launcher and daemon used checksum-verified Eclipse Temurin **17.0.21.1+2**. The prior default `JAVA_HOME` was Android Studio JBR 21.0.10 and PATH reported Oracle 21.0.13.1. The spike selected JDK 17 per process. |
| Gradle and Android plugin | Wrapper **9.4.1**, AGP **9.2.1**, app/plugin Kotlin **2.2.0**. The wrapper reports embedded Kotlin 2.3.0 separately. |
| Android platform | Template compile SDK **37**, target **36**, minimum **24**. Installed SDK Platform **37.0**, build-tools **37.0.0**, NDK **27.1.12297006** and CMake **3.22.1**. The template keeps Hermes and the New Architecture enabled. |
| SDK transport | Command-line tools **22.0**, ADB **1.0.41**, platform-tools build **37.0.0-14910828**, emulator **36.6.11.0**. Windows Hypervisor Platform reported usable. |
| React Native doctor | Local `react-native doctor` exited 0. Node, npm, ADB, JDK, Android Studio, SDK, SDK environment and wrapper checks passed. The sole warning was Metro stopped. iOS remains unverified on this host. |

The official CLI compatibility table includes RN 0.88 in CLI 20.x. The registry reported React 19.3 and the matching RN/template versions. Native module package metadata and codegen declarations were reviewed. The official Feather instructions use a static font entry point and Android rebuild. AsyncStorage 3.1.1 uses its own Android implementation without adding a standalone commercial SQLite binding. [RN release](https://reactnative.dev/blog/2026/10/19/react-native-0.88) · [Community CLI compatibility](https://github.com/react-native-community/cli#compatibility) · [Feather package](https://github.com/oblador/react-native-vector-icons/tree/master/packages/feather) · [AsyncStorage 3.1](https://react-native-async-storage.github.io/3.1/)

## Clean install, code checks and builds

The lock was resolved in navigation, state/query, forms, storage/icons, and tests/template batches. A separate final Babel pin made a transform already in the lock a direct dependency. [`g0-dependencies.json`](g0-dependencies.json) records exact direct versions, purposes, peer ranges, licences and evidence scope. The locked tree excludes Expo, Supabase, a standalone SQLite binding, analytics, monitoring and animation libraries.

| Check | Result |
|---|---|
| Fresh source copy and `npm ci --no-audit --no-fund` | **PASS.** Installed 922 packages. The final source copy passed in both normal and `--offline` modes. Lockfile SHA-256 before and after `276175c674ebf387a52f1d7539547ed371b9a1f80db6cf0413d4c8e0cf8e44b4`. |
| `npm run typecheck` and `npm run lint` | **PASS**, both exit 0. |
| `npm test -- --runInBand` | **PASS**, 3 tests passed. Blank/valid form, mock result, and a controlled error followed by retry of the same query. Jest mocks Keychain, AsyncStorage and the native Feather render. |
| `npm audit --json` | **PASS**, exit 0 and zero reported vulnerabilities on this run. The template ESLint 8 dependency remains deprecated. |
| Scoped secret scan | **PASS.** The deliverables matched no private-key headers, common service token formats or hardcoded credential assignment patterns. |
| Android release bundle | **PASS.** Gradle packaged 2,409,128 bytes of Hermes bytecode at `assets/index.android.bundle`. |
| `:app:assembleDebug` | **PASS**, exit 0. `android/app/build/outputs/apk/debug/app-debug.apk`, 158,206,157 bytes, SHA-256 `956e7eb1cac6e56e77dc4ecd3f22733bcc4deff92a9a52cdd4fa535f53441b47`. |
| `:app:assembleRelease` | **PASS**, exit 0. `android/app/build/outputs/apk/release/app-release.apk`, 72,884,029 bytes, SHA-256 `9c457c7ede37ba0002668a69cb4a7852a144818b3d76d5e230afba9e1b49f5f2`. |
| Signing and artifact inspection | **PASS.** Both APKs use Android local debug signing, including the release variant. `apksigner verify --verbose --print-certs` exited 0 and verified v2 signatures. Both archives contain `assets/fonts/Feather.ttf` and Hermes libraries for `arm64-v8a`, `armeabi-v7a`, `x86`, and `x86_64`. |

## Device results

| Target | Variant and environment | Observed result |
|---|---|---|
| Pixel 8 emulator profile | Release, Android 16 (API 36.1), x86_64 | **PASS.** The release diagnostic, storage persistence and cleanup, visual Feather check, and narrow large-text keyboard test passed. |
| Pixel 4 emulator profile | Release, Android 16 (API 36.1), x86_64 | **PASS.** The same release APK passed navigation, form, query and both persistence and cleanup checks at 1,080 × 2,280 pixels and 440 dpi. |
| Physical Android | Release on Samsung Galaxy A03s (SM-A037M), Android 12 (API 31), `arm64-v8a` | **PASS.** Release launched with Metro stopped. Both typed navigation origins, form validation, mock query success/error/retry, and both storage reads and cleanup passed after a true process stop and relaunch. |
| Maestro | Windows host | **NOT RUN.** No Maestro CLI resolved on PATH. Native app results are recorded from ADB separately. |
| iOS | Windows host | **NOT RUN.** Actual iOS build and device verification remain a separate commercial gate. |

The same signed release APK ran on both emulator profiles and the physical handset. Android reported the app process absent after `am force-stop` and a new process after relaunch, with app data retained. Keychain and AsyncStorage each reported write, read and clear PASS on all three targets. Each Clear check reads for absence after removing its own spike value. Details showed `home-check` and `storage-check`, and Back returned to the corresponding tab. The Feather check-circle, home and database shapes were visually confirmed on the emulator. The Pixel 8 narrow test used 720 × 1,600 pixels at 420 dpi (about 274 dp wide) and 130% text size. Scrolling exposed the form action, and the valid result appeared with the Android keyboard still open. The Pixel 8 display, text scale and keyboard settings were restored.

## Compatibility corrections

- Initial sandboxed registry and SDK access returned permission errors. The approved Windows commands recovered registry access and reached the SDK, and ADB was resolved from `platform-tools` instead of the original PATH.
- SDK Manager reported `platforms;android-37` missing. The catalog identifies platform 37 as `platforms;android-37.0`. Installing that stable package and build-tools 37.0.0 preserved the template compile setting. The first AVD creation could not locate system images from the portable cmdline directory. Placing the same verified command-line tools in the SDK’s versioned tools directory let the existing 36.1 system image boot in a temporary Pixel 8 profile. [Android 17 SDK setup](https://developer.android.com/about/versions/17/setup-sdk)
- Jest initially failed on React Redux’s ESM export. The Jest configuration extends the RN preset’s transformed package list. A later run passed the assertions but left RTK Query timers alive. Explicit test cleanup and RTK Query state reset removed the pending timers, and the fresh run exited 0.
- Release bundling exposed Zod’s namespace export under the template Babel transform. Pinning `@babel/plugin-transform-export-namespace-from@7.29.15` and enabling it in the spike fixed the bundle. The final clean install, typecheck, lint, Jest and audit were rerun.
- On Windows, Ninja's short `CLANG_~1.EXE` invocation lost the implicit C++ runtime link. An app-only correction still left `react-native-screens` failing. A Windows-only `--driver-mode=g++` set during Android DSL finalization for app and library CMake targets, before the React root plugin configures those projects, restored C++ driver behavior. Both APK tasks then passed.
- The physical device intermittently returned an empty UIAutomator root while the activity settled. The driver retried the hierarchy check and the complete release run passed without an app change.
- The first visual check showed default tab placeholders and poor status-bar text contrast. Named static Feather tab glyphs, a dark status bar and explicit tab accessibility labels resolved the issues. The narrow test needed a scroll to place the complete validation control above the keyboard. The focused input, control and success status were then visible with the keyboard open.

## Reproduction

This was the successful scaffold command from the repository root with the destination unused. Use the retained spike source to reproduce the diagnostic results.

```powershell
npx --yes @react-native-community/cli@20.2.0 init OrbitG0 --version 0.88.1 --directory spikes/g0-android --package-name com.orbitpro.g0 --pm npm --skip-install --skip-git-init true
```

Use Node 22.22.0, npm 10.9.4 and Temurin 17.0.21.1+2. Set `JAVA_HOME` to that JDK and `ANDROID_HOME` to the Android SDK for the session. The SDK must contain platform 37.0, build-tools 37.0.0, NDK 27.1.12297006 and CMake 3.22.1. Put the SDK’s platform-tools on PATH so the same ADB resolves for the CLI and device tests.

```powershell
$source = (Get-Location).Path
$copy = Join-Path $env:TEMP ("orbit-g0-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $copy | Out-Null
git ls-files --cached --others --exclude-standard -- spikes/g0-android | ForEach-Object {
    $relative = $_.Substring('spikes/g0-android/'.Length)
    $destination = Join-Path $copy $relative
    New-Item -ItemType Directory -Path (Split-Path -Parent $destination) -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $source $_) -Destination $destination
}
Push-Location -LiteralPath $copy
$before = (Get-FileHash -LiteralPath package-lock.json -Algorithm SHA256).Hash
node --version
npm --version
java -version
adb version
npm ci --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }
$after = (Get-FileHash -LiteralPath package-lock.json -Algorithm SHA256).Hash
if ($before -ne $after) { throw 'Lockfile changed' }
npm run typecheck
npm run lint
npm test -- --runInBand
npm audit --json
.\node_modules\.bin\react-native.cmd doctor
Push-Location android
.\gradlew.bat --version --console=plain
.\gradlew.bat :app:assembleDebug :app:assembleRelease --console=plain --no-daemon --max-workers=4 --info
if ($LASTEXITCODE -ne 0) { throw 'Android assembly failed' }
$debug = 'app/build/outputs/apk/debug/app-debug.apk'
$release = 'app/build/outputs/apk/release/app-release.apk'
$apksigner = Join-Path $env:ANDROID_HOME 'build-tools/37.0.0/apksigner.bat'
Get-FileHash -LiteralPath $debug,$release -Algorithm SHA256
& $apksigner verify --verbose --print-certs $debug
& $apksigner verify --verbose --print-certs $release
Pop-Location
Pop-Location
```

From the disposable copy, run the following for each target. Set `$target` to the selected entry from `adb devices -l`. Stop Metro and confirm host port 8081 has no listener before launching. The emulator profiles use the Play Store x86_64 system image `system-images;android-36.1;google_apis_playstore;x86_64`.

```powershell
Push-Location -LiteralPath $copy
adb -s $target install -r android/app/build/outputs/apk/release/app-release.apk
adb -s $target shell am force-stop com.orbitpro.g0
adb -s $target shell am start -W -n com.orbitpro.g0/.MainActivity
Pop-Location
```

Check the Feather glyph visually and Details IDs from both tabs. Exercise invalid and valid form submission and mock success, error and retry. On Storage, use both Write controls. Run `adb -s $target shell am force-stop com.orbitpro.g0` and confirm `adb -s $target shell pidof com.orbitpro.g0` returns no PID, then launch again without clearing app data. Confirm the new process started and read both values before touching Write again. Clear both and confirm the displayed cleanup checks. For the narrow check, set the emulator to 720 × 1,600 pixels at 420 dpi and text scale 1.30. Ensure the soft keyboard can appear alongside an emulated hardware keyboard. Focus the diagnostic input, enter a valid label, scroll the validation button above the keyboard and submit with the keyboard still visible. Restore the display and text settings afterwards.

## Unblocks and scope

The project owner must record dated approval of ADR-001, ADR-002 and ADR-008 against the selected versions and source revision to freeze G0. Phase 1 closure still needs the original assignment PDF or an authoritative copy, the Step 04 matrix checked against it and dated approval of academic scope and traceability. iOS requires a compatible macOS/Xcode host and physical iPhone evidence before commercial qualification.

The isolated spike, this record, the dependency inventory and three decision-register updates are the Step 06 deliverables. The final workspace check compared Git status including untracked files and verified the other seven starting documents by SHA-256. The tracked and untracked deliverable list contains source and configuration. The test APKs and temporary diagnostic outputs are in disposable copies outside the workspace. The diagnostic UI and mock store stay in the spike when the verified scaffold is reused.
