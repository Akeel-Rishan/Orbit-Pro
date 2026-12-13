# Step 49 — Commercial beta and physical-device release verification

**Recommendation for Step 50 · Blocked.** No closed commercial beta started on 13 December 2026 (Asia/Colombo). No signed commercial release, authorized backend or migration, distribution track, approved cohort or observation window was available. Local release checks and a timed disposable restore ran. G6 remains revision required and G7 remains blocked. [Beta criteria](../02-product-requirements-document.md#10-product-analytics-and-validation) · [Roadmap](../05-engineering-architecture-and-roadmap.md#13-engineering-implementation-roadmap--50-ordered-steps) · [G6](g6-commercial-architecture.md) · [G7](g7-commercial-functionality.md)

## Candidate and participation

The assessment used `22df969a4ad7071c4c6216c1e7e5f6b69405704a` on `step46/g6-commercial-architecture`. The worktree already held the Step 48 report, tests and bundle inspector. This run used those regression improvements. The native projects, app code and lockfile match the earlier debug build source revision `4f48f582bb0914bd64f7451f9eaef846300343c8`. There was no commercial release candidate SHA, assigned commercial release version, authorized backend environment, or deployed migration version. `tools/step46/ownership-proof.sql` is a local fixture schema. [Step 47 build and migration record](step-47-commercial-lifecycle-and-sync.md)

| Platform | Available artifact or project | Closed distribution and physical verification |
|---|---|---|
| Android | Local `commercialDebug`, `com.orbitpro.commercial.dev`, version 1.0 and code 1, `x86_64`, Android Debug signer. The native build whitelist has no commercial release row. | No assigned closed track or signing access and no physical Android connected. Fresh install, in-place update, TalkBack and large-text checks on a release candidate are blocked. The Step 47 Android 16 emulator smoke showed only the unavailable screen. |
| iOS | Checked-in `OrbitPro` scheme and native `academic` startup. The existing academic release bundle ID is `com.orbitpro.academic`, version 1.0 and build 1. | No commercial scheme, archive, TestFlight group or signing access. The Windows host has no Xcode or attached iPhone tooling. Fresh install, update, VoiceOver, Dynamic Type and dismissal on a commercial release are blocked. |

| Count | Definition for this Step 49 run | Actual |
|---|---|---:|
| Invited | Unique participants sent an approved beta invitation | 0 |
| Consented | Invitees with recorded consent for the approved beta | 0 |
| Installed | Consented participants with a confirmed closed-track install of the assessed candidate | 0 |
| Provided feedback | Participants who supplied task feedback tied to a build and platform | 0 |

The PRD target is 100 invited and consenting participants. There is no approved distribution or observation period and the beta clock has not started. There was no participant feedback. Activation, retention and crash-free figures are unavailable. There is no eligible cohort, elapsed interval, distributed build, or approved and operational monitoring coverage.

For the approved beta, the task sheet is to find a story on a topic of the participant’s choice, narrow the results by publisher, then revisit a saved article later. Ask where they got stuck, what they expected, and whether they would use the app again. Associate observations with the affected build and platform, using anonymized notes and the approved support route. This task sheet has not been sent.

## Critical journeys and defects

| Check | Observed evidence | Outstanding |
|---|---|---|
| Android registration, verification, search, Details/source, save, restart, same identity and favourite, recovery, logout and Back | No physical commercial release run. The local debug check covered fail-closed startup and bundle isolation only. | Signed candidate from the approved track and the full observed user journey. |
| iOS equivalent journey, source/browser return, recovery links, dismissal and accessibility | No commercial build, install or device run. | Commercial archive through TestFlight or the approved channel, plus physical iPhone results. |
| Same-account cross-device save, conflicting offline change, process restart and convergence | Local SQL/SQLite fixtures model owner-scoped ordering, an interrupted transaction, duplicate replay and retained pending changes. | Managed sync and two signed installations with a designated account under the approved policy. |
| Account switch and deletion during offline replay | Local fixtures cover late work after a switch and a queued SQL operation rejected after deletion. The timed restore also tested old and new queued IDs after deletion suppression. | Verify that an Android/iOS switch never exposes the prior library and that replay on an old device cannot recreate a disposable account’s data after managed deletion. |

| Priority | Open blocker and affected build | Replacement and physical retest |
|---|---|---|
| P0 | `22df969…` product input has a fail-closed commercial composition. Approved provider, rights, privacy, native queue and sync, and G7 staging evidence are missing. | No replacement commercial build. No tester received a build. |
| P0 | `22df969…` lacks a signed commercial Android release and a commercial iOS scheme/archive, plus approved closed distribution channels and test devices. | No release retest. Existing academic and local debug artifacts have separate identities. |
| P0 | No beta consent, support destination and assigned operator, monitoring receiver and alert owner, or approved backup/recovery procedure. | No participant launch, incident exercise or managed restoration evidence. |

## Backup and recovery rehearsal

PostgreSQL 18.2 on Windows used a **23,155-byte synthetic backup** in two disposable loopback databases. It was **6.317 seconds old** at restore start, measured from completion of `pg_dump`. `pg_restore` took **0.162 seconds**. From the start of restore through schema, ownership, suppression and replay verification took **1.262 seconds**. Cluster provisioning and role bootstrap are outside those times. These timings measure one small fixture. Managed backup age and recovery objectives remain unverified.

The restored schema and grants matched the source schema dump, SHA-256 `f56aa98341656318199350c4290084a1b456440c9c29a2f16c89101aca1b4bed`. Synthetic accounts A and B could each read only their own favourite. Anonymous access and B’s attempt to use A’s operation were denied. The negative control showed that the backup could bring back the data deleted after it was taken. Before simulating reopening, the drill manually read the deletion marker from the surviving source and reapplied it in the restored database. A’s reads, old receipt retries and new queued writes were denied. A’s library rows, revision journal and receipts were absent. B’s original favourite and receipt survived. [Timed restore drill](../../tools/step47/verify_fixture_recovery.py)

Managed recovery still requires a deletion record that survives restore independently of the backup, approved role bootstrap and migration compatibility, and a procedure that keeps the service closed until all later deletions have been reapplied and verified. No managed backup or real user data was used.

## Local artifact and privacy evidence

- Android SDK tools verified the cached debug APK’s v2 signature and Android Debug signer. APK SHA-256 `8ae080cfe482128790ebaebdfd1c14ad7c5428d7364263a3310d7d1f26865b59`. The debug APK uses Metro, and its separate commercial bundle passed the isolation check across 546 mapped sources. Bundle SHA-256 `e09dd7761fa94ea55b8cbcb418f3d578182661b102ea1a2c8668d15ae94153b8`. The assessed debug runtime inputs are unchanged since the emulator check. [Bundle inspector](../../tools/step48/verify_commercial_bundle.py)
- The merged debug manifest has `debuggable=true`, `allowBackup=false` and an extraction-rules resource. It declares internet access, biometric/fingerprint permissions via Keychain, network and Wi-Fi state via NetInfo, overlay and local-network permissions via the React Native debug manifest, and a package-scoped nonexported receiver permission. There is no commercial release manifest or Play declaration to compare with these findings. Inspect the exact release merge and justify each residual permission before distribution. [Android source manifest](../../android/app/src/main/AndroidManifest.xml)
- The iOS source privacy manifest declares no collected data or tracking and lists API reasons for file timestamps, user defaults and system boot time. Its `Info.plist` has an empty location purpose entry. Review the entry and required-reason manifests against the actual commercial archive, SDKs and App Store declarations once available. There is no commercial IPA, verified commercial credential handling or platform privacy declaration in this run. [iOS privacy source](../../ios/OrbitPro/PrivacyInfo.xcprivacy) · [iOS configuration](../../ios/OrbitPro/Info.plist)
- The local commercial entry displays an unavailable screen. The Step 48 root regression records startup categories only and no network calls. Commercial privacy and support destinations, a receiving-end redaction check and an incident response with assigned owners remain unverified.

## Reproduction

Formatting, lint and TypeScript passed. Jest passed **230 tests in 18 suites**, with zero failures or skips and non-failing React `act(...)` warnings. All eight G6 local ownership and sync checks passed on PostgreSQL 18.2 and SQLite 3.50.4. The Gradle dry run exited 1 because `:app:assembleCommercialRelease` is absent. No replacement artifact was produced.

Step 49 changes are this report and the expanded [local restore drill](../../tools/step47/verify_fixture_recovery.py) for timing, schema and grant matching, ownership and surviving receipts.

Run the checks below from the workspace root, except the Gradle dry run. For the native tools, use the cached Step 47 checkout, its APK and the configured SDK and JDK 17. Paths in angle brackets are local tool or artifact paths.

```powershell
npm.cmd run verify
python -B tools/step48/verify_commercial_bundle.py coverage/step48/commercial.jsbundle coverage/step48/commercial.map
python -u -B tools/step46/run_proof.py --pg-bin 'C:/Program Files/PostgreSQL/18/bin'
python -u -B tools/step47/verify_fixture_recovery.py --pg-bin 'C:/Program Files/PostgreSQL/18/bin'
adb devices -l
apksigner verify --verbose --print-certs <apk>
aapt dump badging <apk>
aapt dump permissions <apk>
aapt dump xmltree <apk> AndroidManifest.xml
# From the detached Step 47 checkout's android directory:
.\gradlew.bat :app:assembleCommercialRelease --dry-run --offline --console=plain --no-daemon
git diff --check
```
