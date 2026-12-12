# Step 47 — Commercial lifecycle and cloud favourites

**Status · Blocked on G6.** Assessed on 12 December 2026 (Asia/Colombo). The G6 report records **revision required before approval**. The decision register carries academic approvals and proposed commercial decisions. Supabase Auth and Postgres remain candidates. This run found no authorized commercial staging configuration. The existing commercial entry point remains closed and displays **Orbit Pro is unavailable**. [Step 46 and G6 decision](g6-commercial-architecture.md) · [Decision register](../decisions/decision-register.md) · [Roadmap](../05-engineering-architecture-and-roadmap.md#13-engineering-implementation-roadmap--50-ordered-steps)

The baseline was a clean checkout of `4f48f582bb0914bd64f7451f9eaef846300343c8` on `step46/g6-commercial-architecture`. A fresh detached clone at that SHA supplied the app, lockfile and native inputs used for regression and local build checks. `git tag --list` returned no local tags. The academic submission handoff also records that the release tag is pending. This step made no tag changes. [G5 academic submission handoff](g5-academic-release.md)

## Decisions that block implementation

| Decision or dependency | Affected operation | Evidence or approval still needed |
|---|---|---|
| OD-03 and staging authorization | Verified registration, resend, sign-in, recovery, secure restore, refresh and provider revocation | Approved provider and region, authorized isolated environment, verified callback and email delivery, and ordinary client-role HTTP evidence. |
| OD-05, OD-06 and WD-02 | Private admission, encrypted device library and queue, replay, refresh, logout fencing and account switching | Supported platforms and qualified secure storage and SQLite binding, approved offline admission and revocation policy, and approved ordering, receipts and cursor protocol. |
| OD-07 and WD-05 | Reauthentication, deletion states, account and device purge, and replay suppression after restoring a backup | Approved deletion and retention policy, privileged worker and status contract, and a durable deletion record that survives recovery. |
| OD-02 | Which article fields and assets can be displayed, synced or retained | Commercial publisher and field allowlist with approved retention. |

## Acceptance matrix

These criteria apply to the commercial build. The fixture column describes observed results from the disposable Postgres and SQLite harness. The staging column describes the outstanding product evidence.

| Criterion | Deterministic evidence | Staging and two-installation evidence | Status |
|---|---|---|---|
| AC-30 · Verify account, resend expired link, gate access | Existing root test confirms the unconfigured entry is unavailable. Provider verification, resend and verified admission are untested. | Pending registration, expired link, resend and verified admission on the selected provider. | Blocked |
| AC-31 · Recover access without enumeration | No commercial recovery adapter or recovery fixture. | Pending identical request feedback for existing and unknown addresses, expired-link recovery and sign-in after reset. | Blocked |
| AC-32 · Same-account cloud library on two devices | Two synthetic sessions for A read the same server-ordered library. | Pending saving on one installation and fetching the same item from another. | Blocked |
| AC-33 · Offline changes survive restart and reconcile | SQLite subprocess exit produced zero projection rows and zero operations before commit, and one of each after commit. Expired cursor resync preserved a newer pending operation. | Pending encrypted native storage, process termination, restore and reconnect on device. | Blocked |
| AC-34 · Convergence and idempotent replay | Concurrent save and removal serialized. A repeated operation after a lost reply returned the original revision and emitted one change and receipt. | Pending the approved conflict policy and a delayed acknowledgement through the actual transport. | Blocked |
| AC-35 · Enforce ownership and account isolation | With synthetic client roles, A and B accessed their own rows. Anonymous access, forged ownership and foreign lease operations were denied. A late acknowledgement left B’s projection and queue intact. | Pending equivalent checks through provider-issued JWTs and the real client API, including a device account switch during replay. | Blocked |
| AC-36 · Local logout with uncertain remote revocation | The committed server-side closure denied stale replay in the fixture. | Pending local private-route closure and accurate recovery UI when provider revocation fails during sync. | Blocked |
| AC-37 · Deletion cancellation, failure, acceptance and completion | Privileged fixture erasure removed A’s library and receipts and preserved B’s library. | Pending cancellation and failure UI, backend acceptance and completion, provider account erasure and native purge. | Blocked |
| AC-43 · Deleted account cannot replay old operations | Replay waiting on the deletion fence was rejected. A separate backup restore drill confirmed that reapplying the surviving deletion marker denied pull, duplicate replay and new writes. | Pending a device replay after provider deletion, plus managed backup recovery with the approved recovery procedure. | Blocked |

## Migration and recovery evidence

The [G6 SQL schema](../../tools/step46/ownership-proof.sql) ran only inside disposable loopback databases. There was no staging migration or rollout to roll back. The [G6 fixture harness](../../tools/step46/run_proof.py) passed all eight checks on PostgreSQL 18.2 and SQLite 3.50.4, including ownership, ordering, interruption, expired cursors, logout and deletion races. Its auth context uses synthetic claims. It exercises SQL behavior without establishing managed JWT behavior, provider erasure or mobile key handling.

The new [backup recovery drill](../../tools/step47/verify_fixture_recovery.py) ran two disposable Postgres clusters. A custom-format backup taken before deletion restored A’s previously deleted library in the negative control. Applying the deletion marker from the surviving source before a simulated reopening removed A’s rows and denied reading or replay with SQLSTATE `42501`. B’s saved row remained readable. Both clusters and the archive were temporary. The design still needs an approved off-backup source of deletion markers, a managed restore runbook and recovery evidence for the provider and native clients.

## Checks on the current commercial entry

| Check | Observed result |
|---|---|
| Fresh locked install | Node 22.22.0 and npm 10.9.4. `npm ci` installed 917 packages. `package-lock.json` retained SHA-256 `0fe00dd4c7523ba9b5db502cdf3eccd5c5467109f6094476abc136d1186d4cc1`. The detached clone finished clean. |
| Repository quality | Formatting, ESLint and TypeScript passed. Jest passed **18 suites, 229 tests, zero failures or skips**. The real commercial entry test observes the unavailable screen and zero fetches. [App regression](../../__tests__/App.test.tsx) · [Build-config regression](../../__tests__/buildConfig.test.ts) |
| Android commercial JS | Production-mode Android Metro bundle and source map generated from `index.commercial.js`. The 546-entry graph contained the commercial root. Checks excluded the academic entry and composition, app store, auth adapters and forms, and test fixtures. No DummyJSON identifier or known demo account strings appeared in the bundle or source map. Bundle SHA-256 `e09dd7761fa94ea55b8cbcb418f3d578182661b102ea1a2c8668d15ae94153b8`. [Commercial root](../../src/app/composition/commercial.tsx) · [Commercial configuration](../../src/config/commercial.ts) |
| Android native build | Temurin 17.0.21.1+2 and Gradle 9.4.1 built `android/app/build/outputs/apk/commercial/debug/app-commercial-debug.apk` in the detached clone. Manifest and generated config identify `com.orbitpro.commercial.dev`, version 1.0 (1), `x86_64`, debuggable, `local`, with Metro root `index.commercial`. The APK loads its JavaScript from Metro. APK SHA-256 `8ae080cfe482128790ebaebdfd1c14ad7c5428d7364263a3310d7d1f26865b59`. |
| Android observation | Installed that APK on the isolated `OrbitG0_Pixel4` AVD (`sdk_gphone64_x86_64`, Android 16, API 36). The first observation window expired while Metro was serving its initial bundle. After warming Metro and force-stopping the app, `am start -W` reported a cold launch. The app’s UI hierarchy showed **Orbit Pro is unavailable** and no authentication controls. This was a single emulator startup smoke test. |

Reproduction commands from the repository root, with `coverage/step47` created for disposable outputs. For the native build, use the pinned JDK 17 and the configured Android SDK and cached Gradle dependencies.

```powershell
npm.cmd ci --no-audit --no-fund --prefer-offline --fetch-retries 1 --loglevel=error
npm.cmd run verify
node node_modules/react-native/cli.js bundle --entry-file index.commercial.js --platform android --dev false --minify true --max-workers 2 --bundle-output coverage/step47/commercial.jsbundle --sourcemap-output coverage/step47/commercial.map
Push-Location android
.\gradlew.bat :app:assembleCommercialDebug -PreactNativeArchitectures=x86_64 --offline --console=plain --no-daemon --max-workers=2
Pop-Location
python -u -B tools/step46/run_proof.py --pg-bin 'C:/Program Files/PostgreSQL/18/bin'
python -u -B tools/step47/verify_fixture_recovery.py --pg-bin 'C:/Program Files/PostgreSQL/18/bin'
```

The emulator smoke used `node node_modules/react-native/cli.js start --port 8081 --max-workers 2 --no-interactive`, `adb -s emulator-5586 install <apk>`, `adb -s emulator-5586 reverse tcp:8081 tcp:8081`, and `adb -s emulator-5586 shell am start -W -n com.orbitpro.commercial.dev/com.orbitpro.dev.MainActivity`. The retest warmed `/index.commercial.bundle?platform=android&dev=true&minify=false`, then used `am force-stop`, `am start -W` and `uiautomator dump` to read the startup UI.
