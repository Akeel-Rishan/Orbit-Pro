# Step 39 — Academic journey and failure paths

The Step 39 application baseline was commit `10c95d2684bd62bf30990cff6c122a502e9f27ad` on 11 December 2026 (Asia/Colombo). The worktree was clean at entry. The Android run used the normal `com.orbitpro.dev/.MainActivity` entry point, `academicDebug`, development configuration, the current product Metro bundle, live DummyJSON and live Spaceflight News. Step 39 adds fixture assertions and a device verification runner. [Roadmap Step 39](../05-engineering-architecture-and-roadmap.md#phase-8--reliability-testing-and-production-oriented-hardening-3640) · [Acceptance catalogue](../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue) · [Step 38 baseline](step-38-automated-tests.md)

**Result:** 25 Passed, 1 Blocked and 3 Deferred. The connected Android journey restored demo A and `snapi:41402` after a process restart, kept A’s library out of demo B, and restored it when A returned. A 12 December recheck passed the deep-list scroll portion of AC-15 on Android. Screen-reader focus restoration remains open.

## Test environment

| Item | Step 39 baseline |
|---|---|
| Android | Isolated Pixel 4 AVD, Android 16 / API 36, x86_64, 1080 × 2280 px at 440 dpi, portrait. Fresh academic app install. |
| APK | Existing academic debug APK with SHA-256 `36cb6d47f49cf3d3f204ab200638754af2e4b66964402158e6758cdb1e6c4169`. Offline assembly could not resolve the uncached `com.facebook.react:react-android:0.88.1` debug AAR, so the native binary was reused with the current Metro bundle. |
| Delivered optional scope | Persistent System, Light and Dark appearance. In-process exact-query cache, explicit offline feedback and reconnect recovery. |
| Deferred scope | Home pagination and durable article snapshots. Durable user-scoped Favourites remains required. [Step 30](step-30-home-refresh.md) · [Step 35](g4-library-settings.md) · [Step 36](step-36-offline-recovery.md) |
| Maestro | No checked-in Maestro flows, installed CLI or general-purpose WSL distro on this host. Native execution uses ADB and Android UI Automator. Maestro executed 0 flows. |

## Acceptance matrix

Android indicates an observation in the connected app. Fixture indicates Jest with controlled adapter inputs. A pass based on fixtures covers the deterministic threshold or failure described in its row.

| AC | Academic applicability | Test or flow | Evidence | Observed result | Status |
|---|---|---|---|---|---|
| AC-01 | Required | Blank Login · `authForms` required fields | Android + fixture | Both errors appeared. The fixture confirmed zero adapter calls initially and one normalized submit after correction. | Passed |
| AC-02 | Required | Demo A Login and Profile · `dummyJsonAuth` identity before commit | Android + fixture | A’s actual name appeared after live sign-in. The fixture proved the verified identity precedes credential commit and private admission. | Passed |
| AC-03 | Required | `authForms` safe failure variants · `dummyJsonAuth` rejection | Fixture | Invalid credentials, rate limiting and timeout produced distinct copy on signed-out Login. A second press during the rate limit sent zero additional requests. | Passed |
| AC-04 | Required | Simulated Register to Login · `dummyJsonAuth` simulation | Android + fixture | Live simulation returned to Login with the notice and no private tabs. The fixture proved it left the session signed out. | Passed |
| AC-05 | Required | Force-stop, relaunch and open same ID · `favouritesLibrary` fresh store | Android + fixture | Terminated process 8282 and relaunched as 9147 without clearing data. A returned without typing credentials. Read-only native library inspection found `snapi:41402`; its only Favourites row opened “Basic Object Motion.” The fresh-store fixture proved the verification order. | Passed |
| AC-06 | Required | `navigation` hydration Retry · `sessionRefresh` rejected and transient refresh | Fixture | The neutral gate held private screens closed. A definitive token rejection cleared local credentials. A transient failure preserved the protected pair and restored after Retry. | Passed |
| AC-07 | Required | Confirmed logout, Back and cold launch · `navigation` retired refresh · `favouritesLibrary` retired reconnect | Android + fixture | After local sign-out completed, Android Back and a fresh process could not reopen private screens. Fixtures fenced late success and rejection. [Pre-durable-cutoff crash limitation](../security/security-and-privacy-specification.md#durable-local-logout) | Passed |
| AC-08 | Required | `navigation` logout from Details and Retry sign-out | Fixture | Unconfirmed secure clearance kept private screens closed and withheld the success notice. Retry completed clearance, then a fresh root stayed signed out. | Passed |
| AC-09 | Required | Live attributed Home · `homeFeed` missing and failed images | Android + fixture | Live NASA story appeared in Home and opened with attribution. Missing and failed images rendered a fallback and kept cards usable. | Passed |
| AC-10 | Required | `homeFeed` initial loading, confirmed empty browse and same-query Retry | Fixture | Loading, valid empty and error were distinct. Malformed data produced an error and recovery retried the exact first-page request. | Passed |
| AC-11 | Required | `homeFeed` failed pull retains cards and freshness | Fixture | Failed refresh preserved tappable cards and the prior successful time, stopped the indicator and showed Retry. Successful Retry replaced the list. | Passed |
| AC-12 | Optional paging | Home continuation | Scope | Home paging was deferred at Step 30. | Deferred |
| AC-13 | Optional paging | Failed/repeated continuation | Scope | Home has no paging or next-page Retry. Provider continuation validation alone supplies no Home paging evidence. | Deferred |
| AC-14 | Required | Home card to live Details · `articleDetails` independent request | Android + fixture | A live card opened on Details. Fixtures asserted route input was a canonical ID and independently fetched detail with a cold list cache. | Passed |
| AC-15 | Required | Home search and saved row to Details Back · `navigation`, `homeFeed`, `favouritesLibrary` | Live Android + native controlled data + Jest | Native Back restored Home’s term and NASA selection and returned from saved Details to Favourites. Native recheck confirmed deep-list position on both tabs. Screen-reader focus restoration remains unverified. | Blocked |
| AC-16 | Required | Live external source · `articleDetails` missing, transient and URL fixtures | Android + fixture | Android Chrome opened the NASA source and Back resumed Details. Fixtures distinguished 404/410 from timeout and proved unsafe links made zero OS opener calls. | Passed |
| AC-17 | Required | Live keyword · `homeFeed` M → Ma → Mars boundary | Android + fixture | Live search found the chosen story. The precise timing proof comes from the fixture, with zero keyword requests at 499 ms after the last edit and exactly one Mars request at 500 ms. | Passed |
| AC-18 | Required | Combined search · `homeFeed` catalogue and pending typing | Android + fixture | `Object` plus NASA returned “Basic Object Motion.” The fixture proved both arguments on the first-page request and that a chip tap during typing preserves the debounce deadline. | Passed |
| AC-19 | Required | `homeFeed` late success, late rejection and active error | Fixture | Retired query outcomes could neither replace the active cards nor clear the active error. | Passed |
| AC-20 | Required | `homeFeed` zero matches versus timeout | Fixture | Confirmed empty offered a clear action that broadened the query. Timeout offered Retry with the same term and publisher. | Passed |
| AC-21 | Required | `homeFeed` Clear search, Reset publisher and Clear all | Fixture | All three actions produced their specified effective queries. Clear all retired an almost-expired debounce without restoring the old keyword. | Passed |
| AC-22 | Required offline fallback. Durable snapshots deferred | Offline search · `homeFeed` in-memory match and offline miss | Android + fixture | Android retained Home with **Last updated** and showed **Search unavailable offline** with Retry for an uncached term. The saved ID remained available. The fixture proved the displayed time was the original success time and Retry kept the exact query. | Passed |
| AC-23 | Required | Live Details save · `favourites` shared state and idempotence | Android + fixture | The Details save showed **Saved on this device** and exactly one Favourites row. The fixture confirmed shared state, duplicate save preserved the original timestamp, and removal from Details updated Home. | Passed |
| AC-24 | Required | `favourites` delayed Save → Remove → Save and overlapping IDs | Fixture | Storage serialized complete read–modify–write operations and a fresh read confirmed each final accepted state. | Passed |
| AC-25 | Required | `favourites` rejection/readback · `favouritesLibrary` unreadable snapshot | Fixture | Failure kept the confirmed projection and showed recovery. Retry read the same scope and unreadable storage was never replaced with an empty value. | Passed |
| AC-26 | Required | Same installation A → B → A · `favouritesLibrary` delayed A read | Android + fixture | B showed no saved row in the sampled screens and resolved to a confirmed empty library. Signing back in as A restored only `snapi:41402`. Controlled delayed success and rejection from A did not affect B’s loading, rows or error state. | Passed |
| AC-27 | Required | `favouritesLibrary` definitive removal versus transient failure | Fixture | The unavailable row stayed removable and explicit removal survived reload. Transient failure kept the saved ID and remained retryable. | Passed |
| AC-28 | Delivered optional theme | Dark selection and restart · `appearance` fresh root | Android + fixture | Profile still reported Dark as selected after the native process restart. The fixture proved the choice reapplied across screens using the same preference store and write failure recovered independently. | Passed |
| AC-29 | Durable cache deferred. In-process recovery delivered | Live reconnect · `homeFeed` one reconnect · `favouritesLibrary` saved Details reconnect | Android + fixture | Reconnect completed the active search without a Retry tap. Fixtures proved deduplication and timestamp preservation on failure. Durable snapshot expiry, eviction and restart recovery require the deferred feature. | Deferred |

Fixture references are the [form](../../__tests__/authForms.test.tsx), [provider auth](../../__tests__/dummyJsonAuth.test.tsx), [session refresh](../../__tests__/sessionRefresh.test.ts), [navigation](../../__tests__/navigation.test.tsx), [Home](../../__tests__/homeFeed.test.tsx), [Details](../../__tests__/articleDetails.test.tsx), [favourite writes](../../__tests__/favourites.test.tsx), [library](../../__tests__/favouritesLibrary.test.tsx) and [appearance](../../__tests__/appearance.test.tsx) suites.

## Commands and results

```powershell
npm run verify
git diff --check
Get-Command maestro,maestro.bat -ErrorAction SilentlyContinue
# From android/
.\gradlew.bat :app:assembleAcademicDebug --offline

# Product bundle and a fresh isolated Android emulator
npm run start -- --host 127.0.0.1 --port 8081 --no-interactive
adb -s emulator-5580 install android/app/build/outputs/apk/academic/debug/app-academic-debug.apk
adb -s emulator-5580 reverse tcp:8081 tcp:8081
# Supply ORBIT_STEP39_A_USER, _A_PASSWORD, _A_NAME and the corresponding B variables privately.
python tools/step39-android.py emulator-5580
# Resume checkpoints used after the live Details error and after restart.
python tools/step39-android.py emulator-5580 --resume-filtered "Basic Object Motion" NASA Object
python tools/step39-android.py emulator-5580 --resume-restarted "Basic Object Motion"
python tools/step39-android.py emulator-5580 --offline snapi:41402
```

`npm run verify` passed TypeScript, ESLint, Prettier and the full suite. The entry run passed **225** tests. The final run passed **228** tests in **18** suites, with **0** failing, **0** skipped and **0** snapshots. The additional tests drive the real Login screen through distinct adapter outcomes for AC-03. No production code or dependencies changed.

The first live filtered Details attempt showed a recoverable error. A diagnostic host request to the public provider timed out. On relaunch the app restored A, the same NASA result opened from the same combined search, and save and the native restart check continued on the same installation. The observation does not identify the cause of the Details error.

The exact 500 ms boundary, controlled 429 and timeout, failed secure deletion, delayed requests and writes after logout, failed feed refresh and retained freshness, malformed payloads and source URLs, and provider-confirmed article removal were exercised with fixtures. The live blank-form observation covers visible errors. The adapter-call count comes from the fixture.

The [Android runner](../../tools/step39-android.py) uses an isolated emulator, emits milestone evidence and verifies the canonical ID using only the nonsecret Favourites database. A fresh native APK build remains unverified for this run. No physical Android or iOS run was used as current Step 39 evidence.

## 12 December recheck

The application commit and native debug artifact were unchanged. The full automated rerun again passed 228 tests in 18 suites with zero failures or skips. The earlier live-provider run remains the evidence for the connected journey. The recheck used the production screens and navigation with [18 deterministic articles and saved items](../../tests/fixtures/step39-android-return.tsx).

Both lists opened fixture article 7 and returned via the native Android Back key. UI Automator measured the originating Home control at `(47, 1200, 1033, 1784)` and the originating Favourites control at `(113, 1323, 967, 1455)` before and after each transition. The layout coordinates are pixels on the same 1080 × 2280 portrait emulator. The bounds matched exactly on both lists. The consolidated runner also repeated the Home check successfully. ADB lost the emulator during that runner’s Favourites repeat, so the Favourites result comes from the first native run.

Android reported TalkBack bound, but the automated gestures did not reliably establish focus on the originating article before activation. The focus check therefore could not determine where TalkBack returns after Back. AC-15 remains Blocked on that observation.

```powershell
npm run verify
# Start the fixture bundle in a separate terminal.
npm run start -- --host 127.0.0.1 --port 8097 --config tests/fixtures/step39-android-return.metro.cjs --no-interactive
adb -s emulator-5580 reverse tcp:8081 tcp:8097
python tools/step39-android.py emulator-5580 --native-scroll
```

The emulator’s debug host for this run was `127.0.0.1:8081`. The test-only Metro configuration serves the fixture through that tunnel. The normal entry point remains the live academic app.
