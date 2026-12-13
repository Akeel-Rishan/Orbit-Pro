# G8 — Commercial release decision

**Android · BLOCKED. iOS · BLOCKED.** Assessed 13 December 2026 (Asia/Colombo) at Git SHA `db8b155f80c499c779783cfb7cb83ff4b01bc497`, branch `step46/g6-commercial-architecture`, clean at entry. G6 requires revision before approval, G7 remains blocked, and no closed beta ran. Neither platform has a candidate eligible for owner sign-off. No launch limitation has been accepted. [Commercial release gate](../02-product-requirements-document.md#c--commercial-release-gate) · [G6](g6-commercial-architecture.md) · [G7](g7-commercial-functionality.md) · [Step 49 beta report](step-49-commercial-beta.md)

## Candidate identity and signing

| Evidence | Android | iOS |
|---|---|---|
| Commercial store build | No signed AAB, approved release application ID, assigned release version code, Play build reference or closed track. `com.orbitpro.commercial` is a source flavor base ID. | No commercial scheme, assigned bundle ID/build number, archive, App Store Connect build or TestFlight group. The checked-in release identifier `com.orbitpro.academic`, version 1.0 (1), belongs to the academic app. |
| Existing noncandidate | Local `commercialDebug` package `com.orbitpro.commercial.dev`, version 1.0 (1), `x86_64`, Android Debug certificate, debuggable and Metro-backed. Step 49 APK SHA-256 `8ae080cfe482128790ebaebdfd1c14ad7c5428d7364263a3310d7d1f26865b59`. | The native scene explicitly initializes the academic variant. The checked-in academic privacy manifest and Xcode project provide source evidence only. |
| Signing evidence required | Validate the exact AAB and SHA-256. Match its upload certificate fingerprint to the Play Console upload identity, then independently match a Play-generated APK’s signing certificate to the Play App Signing identity. Record package, code, track, build reference, approved target settings and tested device. [Play App Signing] | Validate the exact Xcode archive and exported artifact. Match distribution team, bundle ID, version/build, provisioning and signed entitlements, including only approved capabilities and account-link domains. Match the processed App Store Connect build and physical TestFlight install. [Apple distribution] |
| Backend and build configuration | No approved production project, deployed migration version, verified commercial account/recovery links or monitoring destination. Current native metadata is `local`. | No commercial build configuration or deployed production backend/migration. |
| Match to physical beta | None. The earlier `OrbitG0_Pixel4` Android 16 emulator test covered the unavailable screen only. | None. Step 49 had no commercial archive or physical iPhone run. |

The assessed revision adds regression tests and evidence relative to Step 49’s recorded baseline, with unchanged app source, entry points, native projects and dependency lock. There is no post-beta build to compare. Production configuration review still needs the signed artifacts, an endpoint allowlist, actual app and web recovery links, and redacted receiving-end events. Inspect each release for staging URLs, cleartext and debug settings, mock auth, academic credentials and privileged backend keys before comparing it to the tested version. [Android build matrix](../../android/app/build.gradle) · [Commercial composition](../../src/app/composition/commercial.tsx) · [iOS scene metadata](../../ios/OrbitPro/SceneDelegate.swift)

## Store declarations and release controls

Official Google and Apple requirements below were checked on 13 December 2026. The app’s store forms, release settings and actual console states could not be inspected because no authorized candidate or console record was available.

| Declaration or check | Google Play | Apple App Store | Orbit Pro evidence and discrepancy |
|---|---|---|---|
| Build and device eligibility | Standard phone submissions require target API 36 or higher under the current requirement. Check 16 KB compatibility for shipped 64-bit native libraries and Play’s enforcement notice for the submission. If the Play account is a covered new personal account, verify the closed-test minimum of 12 continuously opted-in testers for 14 days and production access. [Play target API] · [16 KB compatibility] · [Play account testing] | Upload with Xcode 26 or later and iOS 26 SDK or later. Review applicable deployment, validation and export-compliance requirements against the exact archive. [Apple submission requirements] · [Apple distribution] | Android source targets API 36. No release AAB to validate and no verified Play account category or production access. The Step 49 beta had zero testers. No commercial iOS archive, signing team or build-tool evidence. |
| Data safety, App Privacy and privacy manifests | Declare collection, sharing and purposes across the app and included SDKs. Compare the release merged manifest and permissions with actual behavior and provide a working privacy notice. [Play Data safety] · [Play User Data] | Declare first- and third-party data, linked identity and tracking where applicable. Verify app and included SDK privacy manifests, approved API reasons and signatures where required. [Apple App Privacy] · [Apple privacy manifest] · [Apple SDK policy] | Step 49 debug merge showed network and Keychain biometric permissions plus React Native debug permissions. The academic iOS source lists no collection or tracking and includes an empty location purpose string. These are insufficient for commercial declarations. Proposed data flows still require field-level verification for auth identity and email, account-scoped favourites, content requests including search/IP exposure, diagnostics, processors, consent, retention and backup handling. |
| Account deletion, privacy, support and review access | Account creation requires an in-app deletion request path and an outside-app web deletion resource, with associated-data handling disclosed. Provide usable access instructions for authenticated features. [Play deletion] · [Play review preparation] | Account creation requires in-app deletion initiation and removal of associated data unless required retention applies. If completion is on the web, supply the direct completion page. Provide working privacy and support URLs, and authorized reviewer access to real account flows. [Apple deletion] · [Apple metadata] · [Apple App Review] | No approved privacy, support or deletion destinations to open and no approved reviewer account for the commercial environment. Proposed reauth, deletion status, retention exceptions and backup suppression need verification with the real backend. The release listing cannot describe these as delivered. |
| Content rating, audience, listings and source rights | Complete IARC and target-audience declarations against actual content. Resolve the News and Magazine declaration for this discovery app using the final listing and features. [Play ratings] · [Play audience] · [Play news policy] | Complete the current age-rating questionnaire. Screenshots and listing claims must reflect the actual app. [Apple submission requirements] · [Apple App Review] · [Apple screenshots] | No approved territories, audience, brand or rating responses. G6 publisher and asset permissions remain open, including article fields, imagery and attribution. No candidate screenshots or storefront claims could be verified. Existing academic screenshots apply to the academic build. |
| Review hold and public availability | A first public release cannot use Managed publishing or a staged rollout. Standard publishing can make a release live after approval. Treat the first production submission as publication-capable. Updates may use Managed publishing and a separately authorized rollout. [Play publication controls] · [Play staged rollout] · [Play release procedure] | Manual release can leave an approved version in **Pending Developer Release**. Automatic and scheduled release can publish after approval. Phased release applies to automatic updates and users can still manually download an available update. [Apple version release] · [Apple phased release] | No settings inspected or release started on either platform. Verify exact console controls, territories and timing before any authorized submission. |

## Operating responsibility and recovery

| Function | Required owner and backup | Current status |
|---|---|---|
| Play Console release and halt, App Store Connect release and availability | Named release managers and authorized deputies for each store | Unassigned. Account access and permissions to pause, unpublish or remove from sale are unverified. |
| Backend, data migrations and restore | Named service operator and deputy with protected access. Privacy/security approve reopening after deletion reconciliation. | Unassigned. No approved project, migration, off-backup deletion record, compatible restore plan, or recovery objectives. |
| Monitoring and incident command | Named on-call owner, escalation backup and release decision owner. Assign dashboard, receiving endpoint and alert recipients. | Unassigned. No approved receiver, consent configuration, pause thresholds or controlled alert delivery. |
| Customer support, privacy and billing | Named support and deletion contacts plus deputies. Product/finance own approved budget, quota alerts and spend escalation. | Unassigned. No approved support destination or operating budget. G6 estimates are planning figures. |

**Recovery evidence.** Step 49’s 23,155-byte PostgreSQL 18.2 fixture was 6.317 seconds old at restore start. `pg_restore` took 0.162 seconds. Suppression and verification finished 1.262 seconds after restore started. The Step 50 repeat measured backup age **5.964 s**, restore **0.166 s**, and restore through verification **1.093 s**. Both runs verified matching schema and grants, isolated both users, and preserved the unaffected favourite and receipt. An older archive brought back the deleted account in a negative control. A deletion marker from the surviving source was reapplied before simulated reopening, which blocked the deleted subject’s reads, old retries and new queued operations. This exercises the fixture schema with synthetic roles. The final managed schema, deletion-record store and recovery objectives remain unverified. [Step 49 recovery and timings](step-49-commercial-beta.md#backup-and-recovery-rehearsal) · [Restore drill](../../tools/step47/verify_fixture_recovery.py)

**Favourite sync incident tabletop.** This is a proposed procedure. It has no live console or receiver evidence.

1. Detect a build-specific increase in sync failures, queue age or account-isolation errors using approved metrics. Confirm the affected build, environment, scope and error category without logging identity, raw search, tokens or request payloads. The on-call lead pages backend, release and support. Confirm actual alert delivery and response thresholds in an authorized staging drill.
2. The release lead holds expansion. Halt an eligible Play update, or use the approved availability restriction for a first release when halt is unavailable. Pause eligible Apple phased updates and consider removing the app from sale if distribution must stop. Store controls leave installed binaries in place. Apply an approved backend write fence for the affected operation if integrity or ownership is at risk. Keep eligible queues durable and avoid displaying unsynced work as synced. [Play staged rollout] · [Play fully rolled-out updates] · [Play unpublish] · [Apple phased release] · [Apple availability]
3. The backend lead chooses a migration-compatible rollback or forward fix. Preserve accepted revisions, receipts, ownership and deletion fences across old and new client versions. If restore is necessary, isolate the target, verify schema and grants, and replay all post-backup deletions from the independent durable record before enabling traffic. Establish how to reconcile accepted writes since the backup. Keep invalid or expired queue cursors on the approved resync path.
4. Verify with two designated accounts, both supported binaries and two devices. Check isolated libraries, duplicate replay, conflicts, offline process restart and stale operations on a deleted account. Confirm restored timestamps and receipts, receive a redacted event from the exact candidate, check support’s incident update and record the owner decision before restoring traffic or expanding distribution.

Post-launch monitoring must be staffed per platform and build, with approved windows and denominators for crashes, startup, request/sync failures, queue age and deletion completion. Treat ownership leakage or revival of deleted data as immediate incident escalation. Baselines, numeric pause thresholds, escalation coverage and the route for users already on a defective binary still require sign-off.

## Sign-off, authorization and storefront outcome

| Decision | Android | iOS |
|---|---|---|
| Technical readiness | **BLOCKED** | **BLOCKED** |
| G8 owner sign-off | Pending G6 decisions, G7 staging evidence, signed candidate and physical beta | Pending G6 decisions, G7 staging evidence, signed candidate and physical beta |
| Authorization to submit for review | None recorded for a named build and track | None recorded for a named build and track |
| Authorization for public rollout | None recorded for a named build, territories, timing and rollout scope | None recorded for a named build, territories, timing and rollout scope |
| Store action and observed status | No action in this run. No console receipt, build ID, timestamp or verified listing. | No action in this run. No console receipt, build ID, timestamp or verified listing. |

The outstanding owner decision at this stage is the G6 approval path and the named platform and operations owners, with an authorized staging environment and budget. Store authorization applies only after a named release candidate has the required evidence. Record the approver/date, platform, artifact hash and store ID, track, territories, timing, scope and whether automatic release is enabled. A future public rollout needs reconciliation from store receipt to live storefront and installed build in the authorized territory, plus verified monitoring from that version.

## Local rerun on the assessed revision

Formatting, lint, TypeScript and **230 tests in 18 suites** passed, with zero failures or skips. The rebuilt local commercial Metro bundle passed the academic-auth isolation check across 546 source-map entries. Its SHA-256 `e09dd7761fa94ea55b8cbcb418f3d578182661b102ea1a2c8668d15ae94153b8` matches Step 49. The inspected bundle is standalone debug-environment evidence. No new native archive was produced. Git comparison confirmed unchanged runtime, native projects and lockfile since the Step 49 assessment. [Bundle checker](../../tools/step48/verify_commercial_bundle.py)

```powershell
npm.cmd run verify
New-Item -ItemType Directory -Force coverage/step50
node node_modules/react-native/cli.js bundle --entry-file index.commercial.js --platform android --dev false --minify true --max-workers 2 --bundle-output coverage/step50/commercial.jsbundle --sourcemap-output coverage/step50/commercial.map
python -B tools/step48/verify_commercial_bundle.py coverage/step50/commercial.jsbundle coverage/step50/commercial.map
python -u -B tools/step47/verify_fixture_recovery.py --pg-bin 'C:/Program Files/PostgreSQL/18/bin'
git diff --check
```

[Play App Signing]: https://support.google.com/googleplay/android-developer/answer/9842756?hl=en
[Play target API]: https://support.google.com/googleplay/android-developer/answer/11926878?hl=en-en
[16 KB compatibility]: https://developer.android.com/guide/practices/page-sizes
[Play account testing]: https://support.google.com/googleplay/android-developer/answer/14151465?hl=en
[Play Data safety]: https://support.google.com/googleplay/android-developer/answer/10787469?hl=en-en
[Play User Data]: https://support.google.com/googleplay/android-developer/answer/10144311
[Play deletion]: https://support.google.com/googleplay/android-developer/answer/13327111?hl=en-en
[Play review preparation]: https://support.google.com/googleplay/android-developer/answer/9859455?hl=en
[Play ratings]: https://support.google.com/googleplay/android-developer/answer/9898843?hl=en
[Play audience]: https://support.google.com/googleplay/android-developer/answer/9867159
[Play news policy]: https://support.google.com/googleplay/android-developer/answer/10523915?hl=en
[Play publication controls]: https://support.google.com/googleplay/android-developer/answer/9859654?hl=en
[Play staged rollout]: https://support.google.com/googleplay/android-developer/answer/6346149?hl=en
[Play release procedure]: https://support.google.com/googleplay/android-developer/answer/9859348?hl=en
[Play fully rolled-out updates]: https://support.google.com/googleplay/android-developer/answer/16285429?hl=en
[Play unpublish]: https://support.google.com/googleplay/android-developer/answer/9859350?hl=en
[Apple distribution]: https://developer.apple.com/documentation/Xcode/preparing-your-app-for-distribution
[Apple submission requirements]: https://developer.apple.com/support/upcoming-requirements/
[Apple App Privacy]: https://developer.apple.com/app-store/app-privacy-details/
[Apple privacy manifest]: https://developer.apple.com/documentation/bundleresources/adding-a-privacy-manifest-to-your-app-or-third-party-sdk
[Apple SDK policy]: https://developer.apple.com/support/third-party-SDK-requirements/
[Apple deletion]: https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion
[Apple metadata]: https://developer.apple.com/help/app-store-connect/reference/app-information/required-localizable-and-editable-properties/
[Apple App Review]: https://developer.apple.com/app-store/review/guidelines/
[Apple screenshots]: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/
[Apple version release]: https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/select-an-app-store-version-release-option/
[Apple phased release]: https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases/
[Apple availability]: https://developer.apple.com/help/app-store-connect/update-your-app/overview-of-maintaining-an-app/
