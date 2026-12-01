# Step 11 — Orbit Pro application foundation

**Status** **PASS.** The product installed cleanly, the Android debug target compiled and the product launch was observed.
**Date** 1 December 2026 (Asia/Colombo).
**Product root** The repository root, alongside `docs/`, `spikes/` and `tests/`.
**Starting checkout** `main` at `0178eedf741fc162dd6c34fed72fb54b88c407e1`, aligned with its upstream, with a clean index and worktree including untracked files. The only React Native manifest, lockfile and native projects at the start were in the isolated G0 spike.

## Provenance and candidate identity

The product uses the React Native Community Template **0.88.1** and Community CLI **20.2.0** scaffold retained in `spikes/g0-android/` and recorded in the G0 evidence. Its 54 source files matched the tested snapshot SHA-256 `1134dc3ebb12c43c07fa0dfafbccf957c059d1985c48913d2ad5ecb0a5cec32c` before reuse. Step 07 established a single app at the root and provisional per-build identities. Step 10 recorded Phase 2 as ready for review and carried the G0 owner freeze forward. [G0 technology baseline][g0] · [G0 dependency inventory][g0deps] · [Step 07 build selection][step07] · [Step 10 readiness][step10]

The final **55 product source files** in the workspace and verified disposable copy matched SHA-256 `c6143d8865faebe21cf72ec385baf342f6d555eb53440df5d0b2e1f8234dcc53`. The digest covers the sorted UTF-8 list of lower-case per-file SHA-256 values, two spaces and product-relative paths, one entry per LF-terminated line. Source enumeration excludes the established docs, diagnostic spike and provider fixtures. The verification record itself is outside the product source digest.

| Area | Reused and intentional changes |
|---|---|
| Product entry | Retained template `index.js`, using `app.json` and `AppRegistry`. Renamed the React component key to `OrbitPro` across `app.json`, Android `MainActivity` and iOS `SceneDelegate`. The display name is `Orbit Pro`. |
| Launch surface | Replaced diagnostic UI with one accessible heading, default system text scaling, a safe-area container, scrollable layout and high-contrast text. Replaced the diagnostic test with one heading assertion. Used the safe-area library’s Jest mock because a native inset event is absent in the test renderer. |
| Android | Retained the Gradle wrapper, template native entry files, Gradle settings, Hermes, New Architecture and G0 Windows CMake C++ driver workaround. `com.orbitpro.dev` is a provisional development ID with matching Kotlin package and Activity. Debug uses normal local Android test signing. The spike’s release test-signing assignment was removed from the product. The Unix wrapper is executable in Git and has an LF checkout rule. |
| iOS | Retained the template project, scheme, SceneDelegate, AppDelegate, Podfile and resources. Renamed references and paths to `OrbitPro` and used the same provisional development bundle identifier. Removed the inherited scheme reference to a Test target absent from the project. iOS compilation and device behaviour remain unverified. |
| Packages | Seeded the product manifest and lock from the validated G0 pair. Retained runtime pins React **19.3.0**, RN **0.88.1** and safe area **5.11.1**, and the tested template/dev tools, including Jest **29.7.0** and RNTL **14.1.0**. Removed 12 direct runtime packages used by the G0 diagnostics and the direct Babel namespace transform used by Zod. The remaining lock paths kept their exact versions, resolved URLs and integrity values. |
| Config | Retained the Metro/Babel/TypeScript/template tool configuration and applied scope exclusions so the product’s TypeScript, ESLint and Jest runs do not include the separate historical spike. Added a root setup README and template Git ignores including APK/AAB outputs. |

The lock was pruned in a disposable copy using `npm install --package-lock-only --ignore-scripts --offline --no-audit --no-fund --loglevel=error`. It moved from **923** to **875** non-root entries. Direct runtime removals were navigation and screens, Redux/RTK, form/resolver/Zod, Keychain, AsyncStorage and Feather. Those package decisions and product features remain with their later steps. Source contains the standard Android launcher resources and iOS placeholders from the template.

## Environment and verification results

| Item | Observed configuration |
|---|---|
| Host and JS tools | Native Windows 11 x64, OS build 10.0.26200. Node **22.22.0**, npm **10.9.4**, RN **0.88.1**, React **19.3.0**, Community CLI **20.2.0**. |
| Java and Gradle | Eclipse Temurin **17.0.21.1+2** for the wrapper, Gradle **9.4.1**, AGP **9.2.1**. Project Kotlin **2.2.0**, Gradle embedded Kotlin **2.3.0**. |
| Android SDK | SDK Platform **37.0**, compile SDK **37**, target **36**, minimum **24**, Build Tools **37.0.0**, NDK **27.1.12297006**, CMake **3.22.1**. |
| Android transport | ADB **1.0.41**, platform-tools **37.0.0-14910828**, emulator **36.6.11.0**, command-line tools **22.0**. |

| Check | Result |
|---|---|
| `npm ci --offline --no-audit --no-fund --loglevel=error` | **PASS**, exit 0 in a fresh source copy, 874 packages installed. SHA-256 before and after `9168563608e1058a58f7414f63810c6e50b5faac2558ae2a09dfe541e1e4fb59`. |
| `npm run typecheck` and `npm run lint` | **PASS**, both exited 0. |
| `npm test -- --runInBand` | **PASS**, exit 0, one suite and one test. The test found the accessible `Orbit Pro` heading. |
| Android `:app:assembleDebug` | **PASS**, exit 0 (3m 17s). `android/app/build/outputs/apk/debug/app-debug.apk`, 125,336,519 bytes, SHA-256 `cdca594b92aed455c831a783b99bc44b6ad4021a4f37cd4937b9993a5afc7616`. The APK declared `com.orbitpro.dev.MainActivity`, app label `Orbit Pro` and target SDK 36. It contained native libraries for `arm64-v8a`, `armeabi-v7a`, `x86`, and `x86_64`. The debug variant loads JavaScript through Metro. |
| Android APK install | **PASS.** The development ID was absent on the authorized emulator and ADB installed the hashed debug APK successfully. |
| Android foreground launch | **PASS.** The product Activity was in the foreground and Metro served the product entry. The exact heading was observed in portrait, landscape and narrow portrait. |
| iOS | **UNVERIFIED.** Template retained, with Windows Android checks as the Step 11 execution scope. |

### Android launch evidence

The debug archive had no packaged JS bundle. The product-owned Metro process listened on port 8081 and reported bundling `./index.js`. After force-stop, the test observed a fresh start with `am start -W`, the resumed `com.orbitpro.dev/.MainActivity`, and Android accessibility text `Orbit Pro` in the product window. The same tested APK hash was checked before the viewport run. No startup crash, JavaScript registration failure or error screen was detected.

| Viewport | Window, rotation and sanitized accessibility observation |
|---|---|
| Default portrait | **PASS**. 1080 × 2400 px, rotation 0. `android.view.View`, text `Orbit Pro`, bounds `[371,1178][708,1290]`. |
| Landscape | **PASS** after rotation. 2400 × 1080 px, rotation 1. Same heading, bounds `[1097,489][1434,601]`. |
| Narrow portrait | **PASS**. 720 × 1600 px at 420 dpi (about 274 dp wide), rotation 0, Android font scale readback 1.3. Same heading, bounds `[191,756][528,868]`. |

The Android accessibility role exposed the heading as `android.view.View`. The verification selected by exact text, product window and visible bounds. Original emulator display, rotation and text settings were restored and the test’s ADB reverse mapping removed.

The dedicated Pixel 8 emulator reused the installed Android 16 Play Store x86_64 system image, base API 36 and full SDK 36.1. Its base display was 1080 × 2400 pixels at 420 dpi. The installer checked the intended ID before installation. Metro listened from the verified product copy. A physical handset was available over ADB but the Step 11 product APK was verified on the emulator. The physical G0 spike observations remain separate.

### Failures and corrections

- The workspace sandbox could not read the host npm cache. A host-side fresh product copy and the G0-populated npm cache allowed the exact offline install. The final source copy was re-created after the test change.
- The first heading test rendered only the provider because the test renderer did not emit a native inset event. Adding the library’s Jest mock supplied the test insets. The real App continues to use the native safe-area provider.
- The default offline Gradle cache lacked the Foojay resolver JAR. The wrapper used the previously populated G0 Gradle user home for the final build. The original G0 AVD was unavailable. A new temporary Pixel 8 profile was created from the installed image.

## Reproduction

From the product root, set `JAVA_HOME` to Temurin 17.0.21.1+2 and `ANDROID_HOME` to the configured SDK. Put their `bin` and `platform-tools` respectively on PATH. Use the versions above. The offline commands use npm and Gradle caches previously populated with the pinned dependencies. A fresh machine with registry access can run the same commands without `--offline` to fetch the dependencies.

```powershell
$root = (Get-Location).Path
$copy = Join-Path $env:TEMP ('orbit-step11-' + [guid]::NewGuid())
$paths = @(
  '.bundle', '.eslintrc.js', '.gitattributes', '.gitignore', '.nvmrc',
  '.prettierrc.js', '.watchmanconfig', 'App.tsx', 'Gemfile', 'README.md',
  '__tests__', 'android', 'app.json', 'babel.config.js', 'index.js', 'ios',
  'jest.config.js', 'metro.config.js', 'package-lock.json', 'package.json',
  'tsconfig.json'
)
New-Item -ItemType Directory -Path $copy | Out-Null
git ls-files --cached --others --exclude-standard -- @paths | ForEach-Object {
    $destination = Join-Path $copy $_
    New-Item -ItemType Directory -Path (Split-Path -Parent $destination) -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $root $_) -Destination $destination
}

Push-Location -LiteralPath $copy
node --version
npm --version
java -version
$before = (Get-FileHash package-lock.json -Algorithm SHA256).Hash
npm ci --offline --no-audit --no-fund --loglevel=error
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }
if ((Get-FileHash package-lock.json -Algorithm SHA256).Hash -ne $before) {
    throw 'Lockfile changed'
}
npm run typecheck
npm run lint
npm test -- --runInBand

# Use the populated G0 Gradle user home for the offline build.
# Set GRADLE_USER_HOME to its local directory before the next commands.
Push-Location android
.\gradlew.bat --version --console=plain
.\gradlew.bat :app:assembleDebug --offline --console=plain --no-daemon --max-workers=3 --info
if ($LASTEXITCODE -ne 0) { throw 'Android debug assembly failed' }
Get-FileHash app/build/outputs/apk/debug/app-debug.apk -Algorithm SHA256
Pop-Location
Pop-Location
```

Start Metro in a separate terminal rooted at the disposable product source, with the product-owned port free. Set `$copy` to the same disposable source path in each terminal.

```powershell
Set-Location -LiteralPath $copy
node node_modules/react-native/cli.js start --host 127.0.0.1 --port 8081 --no-interactive
```

Select the authorized Android target from `adb devices -l` and set `$target` in the install terminal. Verify `adb -s $target shell pm list packages com.orbitpro.dev` shows no exact match before installing. Preserve any already installed package while resolving a collision. With the product Metro listener running, use the following commands from the verified product copy.

```powershell
adb -s $target install android/app/build/outputs/apk/debug/app-debug.apk
adb -s $target reverse tcp:8081 tcp:8081
adb -s $target shell am force-stop com.orbitpro.dev
adb -s $target shell am start -W -n com.orbitpro.dev/.MainActivity
adb -s $target shell uiautomator dump /data/local/tmp/orbit-step11-window.xml
```

Confirm that the product Activity is resumed and the window hierarchy contains the visible `Orbit Pro` text. On a dedicated emulator, change orientation and confirm the title again. The narrow check used a temporary 720 × 1600 display override and 130% text scale. Restore the emulator settings and remove only the debug tunnel added for this verification.

## Remaining evidence

The product root is a development scaffold for Step 11. The Android launch establishes only its debug behaviour in the tested environment. G0 remains **PARTIALLY VERIFIED** awaiting dated owner approval of ADR-001/002/008. Phase 1 assignment and scope evidence, Step 10’s security decision review and further native product verification remain distinct. [Decision register][register] · [Roadmap Step 11][arch]

The final workspace comparison checked that the original 83 tracked files were byte-identical and that only the product scaffold and this report entered Step 11. The staged review confirmed that the three indented blank lines flagged in the iOS SceneDelegate match the pinned template. The other staged files passed the whitespace check. The verification APK and machine logs were kept in disposable host locations.

[g0]: technology-baseline.md
[g0deps]: g0-dependencies.json
[step07]: ../architecture/step-07-module-build-and-navigation-contracts.md#build-selection-for-step-15
[step10]: ../security/security-and-privacy-specification.md#design-readiness-and-verification-limits
[register]: ../decisions/decision-register.md
[arch]: ../05-engineering-architecture-and-roadmap.md#phase-3--repository-and-engineering-foundation-1115
