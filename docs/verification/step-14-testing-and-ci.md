# Step 14 — Jest, RNTL and GitHub Actions

**Status** **PARTIALLY VERIFIED.** Local quality checks, failure controls, both scanners and Android debug assembly passed. Hosted GitHub Actions and Step 14 device execution are **UNVERIFIED**. The G1 Foundation gate remains open. [Roadmap gate registry][gates]

**Date** 1 December 2026 (Asia/Colombo). The starting `main` checkout at `a21bc7d6b8ff57899f457f33c67d0f5efdfea31a` had a clean index and worktree. The finished verification copy matched **150 source files** with SHA-256 `a348557fdc82785aa3c4d61c3b6db26bb008fe82a3a2b94153e3f2d14eaeb415`. The digest uses the sorted list of lowercase per-file SHA-256 values, two spaces and repository-relative paths, with each entry terminated by LF. This report and ignored outputs are outside the digest.

## Baseline and changes

The root app uses the Step 11 scaffold, Step 12 quality command, and Step 13 Redux bootstrap and module rule. The G0 spike supplied the compatibility inventory and remains isolated from product tests. [G0 inventory][g0] · [Step 11][step11] · [Step 12][step12] · [Step 13][step13]

| Path | Change |
|---|---|
| `jest.config.js` | Retains the template RN preset and the existing transform exceptions. Configures native, spike, fixture and generated-output discovery exclusions, broad product coverage, and text, JSON summary and LCOV reports. |
| `__tests__/App.test.tsx` | Loads `index.js` and renders the component registered as `OrbitPro`. Checks the visible heading, real bootstrap state and store lifetime. Retains injected-store coverage and the package-supported safe-area mock. |
| `.github/workflows/ci.yml` | Adds independent product quality, dependency and secret scanning, and Android debug build jobs. |
| `docs/verification/step-14-testing-and-ci.md` | Records the candidate, observations and future native execution plan. |

| Tool | Verified pin |
|---|---|
| JS toolchain | Node **22.22.0**, npm **10.9.4**, TypeScript **6.0.3**, ESLint **8.57.1**, Prettier **2.8.8** |
| App and Babel | React Native **0.88.1**, React **19.3.0**, RN Jest and Babel presets **0.88.1**, Babel core **7.29.16**, safe-area context **5.11.1** |
| Test runner and renderer | Jest **29.7.0**, RNTL **14.1.0**, Test Renderer **1.3.1** |
| Android | Temurin **17.0.21.1+2**, Gradle wrapper **9.4.1**, AGP **9.2.1**, Android platform **37.0**, Build Tools **37.0.0**, NDK **27.1.12297006**, CMake **3.22.1** |
| Local verification tools | actionlint **1.7.12**, Gitleaks **8.30.0** |

The installed RNTL manifest accepts Jest `>=29.0.0`, React `>=19.0.0`, RN `>=0.78` and Test Renderer `^1.0.0`. The installed renderer accepts React `^19.0.0`, and its 1.3 compatibility line covers React 19.3. The supported RNTL 14 APIs await `render` and `rerender`, and RNTL handles asynchronous cleanup. The launch suite restores Jest spies and real timers after each test. The default-entry registration and factory spies call the original implementations. The 15-second limit is scoped to the launch suite because its first render on this Windows host can exceed the 5-second Jest default during cold transforms. [RNTL 14 migration][rntl] · [Test Renderer releases][renderer]

## Local quality and coverage

Run from the product root with the pinned Node and npm. `npm test` runs product Jest directly and `npm run verify` keeps the Step 12 local contract. The CI command adds coverage to the same non-watch run.

```powershell
npm ci --no-audit
npm run verify -- --coverage
npm test -- --listTests --runInBand --watch=false
```

| Check | Recorded result |
|---|---|
| Clean `npm ci --no-audit` | **PASS**, 884 packages. The lockfile SHA-256 before and after was `9601c43d88505f56181172c8239aa8c94fa27cec412ecd0444c3c4cc902ac43e`. The existing dependency tree emitted package deprecation notices. |
| Product discovery and verification | **PASS**, only `App.test.tsx` and `store.test.ts` discovered, including when the checkout itself was under a directory named `build` and had temporary generated-test probes. Typecheck, ESLint with the local boundaries rule, Prettier and Jest passed. **2 suites, 3 tests, 0 snapshots**. |
| Launch assertion control | **Expected failure**. In the disposable copy, the first heading query looked for `Orbit Nil`. The CI quality command passed its static checks, then Jest exited 1 with the missing header, one failed test and two passed. |
| Module boundary control | **Expected failure**. A temporary shared module re-exported `makeStore` from the app. The CI quality command exited 1 on the `module-boundaries` ESLint rule. |
| Empty selection control | **Expected failure**. Jest ran in CI mode with a path pattern matching zero suites and exited 1 with “No tests found”. |
| Restored candidate | **PASS**. Both temporary probes were removed. The exact CI quality command passed again and the source and lock hashes matched the verified values. |

| Test | Observable behaviour |
|---|---|
| Registered product entry | The real `index.js` registers `OrbitPro`. The supplied component renders a visible `Orbit Pro` header, starts the default store through the production Provider and preserves it on re-render. |
| Injected product store | The fresh injected store moves from `initial` to `started`. Its state survives re-render and the proposed replacement remains `initial`. |
| Store factory and startup | Two stores are independent. Starting the first leaves the second initial, and dispatching startup again preserves the first started state. |

Overall scaffold coverage was **18/18 executable lines**, **21/21 statements**, **8/8 functions** and **4/4 branches**. Line counts were `index.js` 1/1, `App.tsx` 2/2, `hooks.ts` 2/2, `store.ts` 1/1, `AppShell.tsx` 7/7 and `state.ts` 5/5. Collection covers both product entries and JS/JSX/TS/TSX throughout `src/`, including eligible unimported product modules. Declarations and test files are excluded, as are fixtures, tooling, native code, dependencies and the G0 spike outside those source locations. The text report appears in the job log and `coverage/coverage-summary.json` and `coverage/lcov.info` are retained under `product-jest-coverage` on a successful hosted quality run.

The QA plan’s **80% overall** and **90% critical-logic** line targets apply as product and critical domain, validation and security logic are implemented. The current scaffold has no feature-level critical-logic denominator. The future scenario obligations include invalid forms making zero requests, late refresh after logout, stale search rejection, and durable cross-account favourite isolation. The RNTL heading verifies rendered content. Keyboard, rotation, scaling and target sizing require native observations. [Quality assurance plan][qa]

During diagnosis, Jest 29’s CommonJS preset rejected a dynamic import from the test. The final suite loads the real entry with `jest.requireActual`. A separate cold-cache run passed with a candidate-local cache directory. An earlier diagnostic clear removed generated transforms from Jest’s shared host temporary cache.

## CI, security and licence review

Ordinary pull requests to `main` and pushes to `main` use read-only contents permission, with checkout credentials removed after checkout. The three jobs run independently on Ubuntu 24.04 with 15, 10 and 35 minute timeouts. Superseded runs are grouped by event and PR number or branch ref. Review used actionlint, a YAML structure check and Bash syntax checks for the shell steps. Checkout `v6.0.2`, setup-node `v6.3.0` and upload-artifact `v6.0.0` use reviewed full commit SHAs from their release tags. Job inputs use the root manifest, `.nvmrc` and lockfile. npm caches use the root lockfile and Gradle can download dependencies on a cold runner. Fork jobs use public dependencies and downloadable tools with no configured repository secrets. [GitHub workflow syntax][ghsyntax] · [GitHub fork events][ghfork] · [Checkout release][checkout] · [Node action release][nodeaction] · [Artifact action release][upload]

| Check | Policy and local outcome |
|---|---|
| npm advisories | **PASS**, exit 0, **0** reported vulnerabilities at all severities. `npm audit` queries the public npm registry with the locked production and development graphs, including transitive dependencies. `--audit-level=high` reports lower severities and fails on high or critical findings. Registry or command errors fail the step with an npm error instead of a completed advisory summary. |
| Secrets | **PASS**, Gitleaks exit 0, **0** findings. CI verifies the pinned release archive checksum and scans a clean tracked source snapshot, including the diagnostic source and fixtures. The scope is the checkout content. It excludes Git history, ignored files, installed dependencies and build outputs. Findings are fully redacted and exit 9. Other nonzero scanner exits are reported as execution failures. Download or checksum failure stops the step before a scan result. |
| Licence metadata | All five direct runtime packages declare MIT. Direct development metadata is MIT except TypeScript, which declares Apache-2.0. Reviewed the 884 non-root lock entries. One entry, `exit@0.1.2`, lacks a lockfile licence field. Its installed manifest uses the legacy `licenses` array and the package includes `LICENSE-MIT`. Other lock entries declare MIT, ISC, BSD variants, Apache-2.0 and additional SPDX licences or expressions. This is an inventory review with no allowlist or release sign-off. |

```powershell
npm audit --include=dev --audit-level=high --registry=https://registry.npmjs.org
actionlint .github/workflows/ci.yml
# From a temporary directory containing the tracked-source copy at ./source
gitleaks dir source --redact=100 --no-banner --exit-code=9
```

The local registry retry also used `--fetch-retries=1 --fetch-timeout=20000 --json` to confirm zero advisories and a completed response. CI runs the dependency audit separately from installation. [npm audit 10][audit] · [Gitleaks 8.30.0][gitleaks]

## Android, hosted CI and device evidence

**Android debug build — PASS locally.** On Windows, a clean build of the product task completed in 2m 44s with 82 tasks executed. Only test and workflow files were refined during verification. The same task passed again on the restored exact candidate, with the APK unchanged. The debug APK is **125,336,519 bytes**, SHA-256 `ad696c8de2d59cf96e68bdc20020c2db53efc625b4dcee7b0ea904d1e41c2865`. The manifest declares `com.orbitpro.dev`, label `Orbit Pro`, target SDK 36 and `com.orbitpro.dev.MainActivity`. Native libraries cover arm64-v8a, armeabi-v7a, x86 and x86_64. The APK uses debug signing and expects Metro for the JS entry. The native compiler and Gradle emitted existing warnings, including Windows CMake path-length notices and deprecated APIs.

Set `JAVA_HOME` to the pinned Temurin JDK and `ANDROID_HOME` to the SDK with the listed components. For the tested offline invocation, point `GRADLE_USER_HOME` to the populated dependency cache.

```powershell
Push-Location android
.\gradlew.bat :app:assembleDebug --offline --console=plain --no-daemon --max-workers=3
Get-FileHash app/build/outputs/apk/debug/app-debug.apk -Algorithm SHA256
Pop-Location
```

The hosted Android job verifies the exact Linux Temurin archive checksum, uses the runner's SDK manager to request the specified components, and calls the executable wrapper from `android/` with online Gradle resolution. The upload is limited to `android/app/build/outputs/apk/debug/app-debug.apk` under `orbit-pro-android-debug`. [Temurin release][temurin] · [Ubuntu runner SDK][runner]

**Hosted GitHub Actions — UNVERIFIED.** The exact candidate is in the local worktree for review, with no hosted run URL or job outcomes.

**Step 14 device and E2E — UNVERIFIED.** The local APK was assembled and inspected. The latest observed Android product launch and rotation are from Step 13. Physical Android and iOS product evidence remain unverified. [Step 13 Android entry evidence][step13]

## Future E2E execution

- Step 39 Maestro will cover the academic journey from clean startup and validated login to Home, article Details, favourite save, verified restore after force-stop and relaunch, publisher-filtered search, and logout with Back and restart checks. Include invalid input and empty/retry UI with controlled data. Keep live DummyJSON and Spaceflight News smoke evidence separately identified from deterministic fixtures. [Quality assurance plan][qa]
- Device checks will exercise keyboard submit and focus, portrait and landscape, narrow layout with large text, TalkBack and touch targets. The physical Android release run at Step 44 will repeat the approved academic journey, verify protected storage and user-scoped restoration across a real process restart, and capture account-switch isolation, network recovery and startup/list performance on the recorded device and build. Keep interruption and native storage fault observations with the applicable G2 and G4 records. [Roadmap gates][gates] · [Physical release journey][physical]
- Record the workflow URL, candidate commit and job outcomes in `docs/verification/g1-foundation.md` once observed. Retain sanitized Maestro results and device observations in the applicable G2, G3, G4 and G5 verification records, with the full academic device journey linked from `docs/verification/g5-academic-release.md`. Record build variant, APK hash, device model and OS, test names, controls and sanitized artifact references.

The final scope review found only the four paths listed above. The manifest, lockfile, app source, native projects and spike were preserved. Changes are in the worktree for review.

[g0]: g0-dependencies.json
[step11]: step-11-app-foundation.md
[step12]: step-12-code-quality.md
[step13]: step-13-app-bootstrap-and-redux.md
[gates]: ../05-engineering-architecture-and-roadmap.md#16-gate-registry-and-definition-of-done
[qa]: ../testing/testing-and-quality-assurance-plan.md
[physical]: ../testing/testing-and-quality-assurance-plan.md#physical-android-release-journey
[rntl]: https://github.com/callstack/react-native-testing-library/blob/main/website/docs/14.x/docs/start/migration-v14.mdx
[renderer]: https://github.com/mdjastrzebski/test-renderer/releases
[ghsyntax]: https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
[ghfork]: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request
[checkout]: https://github.com/actions/checkout/releases/tag/v6.0.2
[nodeaction]: https://github.com/actions/setup-node/releases/tag/v6.3.0
[upload]: https://github.com/actions/upload-artifact/releases/tag/v6.0.0
[audit]: https://docs.npmjs.com/cli/v10/commands/npm-audit/
[gitleaks]: https://github.com/gitleaks/gitleaks/tree/v8.30.0
[temurin]: https://github.com/adoptium/temurin17-binaries/releases/tag/jdk-17.0.21.1%2B2
[runner]: https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md#android
