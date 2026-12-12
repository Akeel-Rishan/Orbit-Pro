# Step 44 — Academic Android release and physical-device check

**Candidate** `aba4aa49fb313f8d27a33924bac1fb488fcb1173` on `main`, assessed 12 December 2026 (Asia/Colombo). The original index and worktree were clean at entry. Since the Step 42 candidate `80d2f87ea09cf0d9c666bdfacc8171a696f96cbd`, the changes are README, AI disclosure, screenshots, the traceability matrix and verification documentation. App source, native build settings, package manifests and the lockfile match Step 42. [Step 42 report](step-42-clean-checkout-and-ci.md) · [README](../../README.md) · [Assignment matrix](../assignment/assignment-traceability-matrix.md)

## Physical Android — BLOCKED

At the start, `adb devices -l` listed no devices and `adb mdns services` listed no wireless debugging services. The Pixel 4 AVD later appeared as the only authorized target. No physical device model, Android version, install/update status, restart, theme, offline or source-opening outcome was collected for this candidate. The Galaxy A03s evidence in Step 24 used a different build. AC-44's physical reference-device gate remains open. [Step 24 native verification](step-24-secure-session.md)

## Candidate build

The build uses a fresh detached local clone at `%LOCALAPPDATA%\Temp\o44-b8b4f7`, Node 22.22.0, npm 10.9.4, Temurin 17.0.21.1+2, Gradle 9.4.1, AGP 9.2.1, SDK platform 37.0, build-tools 37.0.0, NDK 27.1.12297006 and CMake 3.22.1. The clone uses the pinned SDK and dependency cache from Step 42. Install added 917 packages without changing the lockfile. The academic entry and provider configuration are checked in. No `.env` input was needed.

Run from the candidate checkout, with `JAVA_HOME`, `ANDROID_HOME` and `GRADLE_USER_HOME` pointing to the pinned local tools and cache. The Gradle invocation uses the project's default native ABI set.

```powershell
npm ci --no-audit --no-fund --prefer-offline --fetch-retries 1 --loglevel=error
Set-Location android
.\gradlew.bat :app:assembleAcademicRelease :app:lintAcademicRelease --offline --console=plain --no-daemon --max-workers=2
```

Assembly and Android release lint passed in **11m 37s**, with **332 tasks executed**. The clone finished with clean tracked and non-ignored status. Native tooling emitted non-failing CMake path-length, Gradle deprecation and Kotlin/KSP warnings.

The candidate's [GitHub Actions push run](https://github.com/Akeel-Rishan/Orbit-Pro/actions/runs/48985884881) completed successfully on attempt 1. Its quality, security and academic debug build gates supplement the local signed release build.

## Signed APK handoff — PASS

| Check | Result |
|---|---|
| Final file | `output/apk/orbit-pro-academic-1.0-1-aba4aa4.apk` · **72,665,680 bytes**. Selected `output/apk` for the local versioned handoff. APKs are Git-ignored. |
| Final SHA-256 | `640b6d550ea8cd0ac828fba08a774a2e910548d9177f860af6616c5f2a8b685c`. The signed staging and copied handoff files match. |
| Package | `com.orbitpro.academic`, version **1.0 (1)**, min API 24, target API 36. `aapt dump badging` reported the `Orbit Pro` launcher and no debuggable flag. |
| ABIs | `arm64-v8a`, `armeabi-v7a`, `x86` and `x86_64`. |
| Release configuration | The packaged DEX identifies `academic-release` and `index.academic-release`. The 869-entry Hermes map includes the academic app, config and store and excludes the commercial entry and composition. The embedded bundle uses DummyJSON and Spaceflight News API v4. Its SHA-256 `ea7db8c18f9f21e02e285760348266b284a75ddda88db38679e3884b93fe8705` matches Step 42. No source map was packaged. |
| Alignment and signature | `zipalign -c -P 16 4` and `apksigner verify --verbose --print-certs` passed. APK signature schemes v2 and v3 verified with one signer. Certificate SHA-256 `a22444ca944fb08a7614940ad57bd3c46ff62c698fa6e4f7758f5b0a342a44c0`. |

No established distribution signing configuration was available. The APK uses a temporary key generated only for this local academic handoff. The password was passed to the tools through an environment variable and the private keystore was removed after signing. Assessors can fresh-install this exact file without Metro. It cannot update an installation of `com.orbitpro.academic` signed with a different key. Preserve that installation and use a separate authorized device if Android rejects the signature.

From the repository root, verify the checksum and select the target shown by `adb devices -l`. Replace `DEVICE_SERIAL` with that target's serial. Then launch **Orbit Pro** from the Android launcher.

```powershell
$apk = 'output/apk/orbit-pro-academic-1.0-1-aba4aa4.apk'
Get-FileHash -LiteralPath $apk -Algorithm SHA256
adb devices -l
adb -s DEVICE_SERIAL install $apk
```

## Exact APK on the Android emulator

Pixel 4 AVD `OrbitG0_Pixel4`, Android 16 / API 36, x86_64. The AVD used a fresh userdata image, with a 1080 × 2280 display at 320 dpi. The emulator fresh-installed the file directly from `output/apk`. `pm path` and device-side `sha256sum` matched the final file checksum. The installed version was `com.orbitpro.academic` 1.0 (1) with no `DEBUGGABLE` flag. Login opened from the Android launcher with no listener on host port 8081 and no ADB Metro reverse.

| Journey check | Emulator observation |
|---|---|
| Demo sign-in and feed | The documented public DummyJSON demo identity appeared on Home with live attributed cards. |
| Smart Search and original source | The keyword **Themis** plus **European Spaceflight** returned the story **ESA Confirms First Themis Flight Test Will Not Take Place in 2026** (`snapi:41418`, matched to the public provider result). Details showed the publisher summary. Chrome displayed `europeanspaceflight.com`. Android Back returned through Details to Home with the keyword and publisher retained. An initial automation swipe passed over the desired chip. Smaller swipes reached it on the same APK. |
| Save, force-stop and restore | Saving from Details produced exactly one Favourites row with the same headline. Force-stop and launcher relaunch changed PID `7641` to `9769`. The demo identity, one saved row and explicit Dark theme survived. Opening the restored row fetched the same article. |
| Remove and force-stop | Removing the row showed the confirmed empty library. Force-stop and launcher relaunch changed PID `9769` to `10087`. The verified demo identity returned and Favourites remained empty. |
| Offline and reconnect | Deliberate airplane mode during an admitted session exposed **Search unavailable offline** and **Retry** for an uncached search. Restoring connectivity completed that search. Clearing it brought back default browsing. This was a controlled disconnect. |
| Logout, Back and relaunch | Profile reported **Signed out on this device**. Android Back exposed no private tabs. Force-stop and launcher relaunch changed PID `10087` to `10707`, opened Login and kept Home, Favourites and Profile inaccessible. |

The final signed file passed this emulator journey. Physical installation, the same journey on a named phone, and physical release performance remain unverified. Other project evidence gaps in the [assignment matrix](../assignment/assignment-traceability-matrix.md) include full native accessibility, interruption during a library write, image permission approval, and native release refresh/storage checks. Those gates require their own evidence.

## Anonymous repository check — PASS

The [public repository][repo] returned HTTP 200 without authentication. The public GitHub API reported `main` at the full candidate SHA above. The [candidate page][candidate] rendered the README and the five expected image elements with descriptive alt text. Each screenshot loaded anonymously from the same SHA and matched its local PNG bytes. The README, disclosure, lockfile and academic composition fetched anonymously and matched their Git blobs. [AI-use disclosure on GitHub][disclosure]

The public README still marks the three student-written decisions as pending. The disclosure records observed Codex assistance and still awaits the student's account and genuine correction. The Step 41 matrix keeps those content obligations open. The repository and files are accessible to an assessor. No APK was uploaded and no release tag or submission action was taken.

[repo]: https://github.com/Akeel-Rishan/Orbit-Pro
[candidate]: https://github.com/Akeel-Rishan/Orbit-Pro/tree/aba4aa49fb313f8d27a33924bac1fb488fcb1173
[disclosure]: https://github.com/Akeel-Rishan/Orbit-Pro/blob/aba4aa49fb313f8d27a33924bac1fb488fcb1173/AI_USAGE.md
