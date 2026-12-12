# Step 42 — Clean-checkout regression and CI

Assessed 12 December 2026 (Asia/Colombo). The candidate is `80d2f87ea09cf0d9c666bdfacc8171a696f96cbd` on `main`, also the public `main` resolved through GitHub's API. The repository root is `C:\Users\ROG STRIX G15\Desktop\Orbit Pro`. The product app and npm scripts run at repository-relative `.`. [Step 14 CI baseline](step-14-testing-and-ci.md) · [Step 40 release baseline](step-40-academic-release.md) · [Step 41 matrix](../assignment/assignment-traceability-matrix.md)

The original index and worktree were clean at entry. The local clone at `coverage/step42/r` and the native retry clone at `%LOCALAPPDATA%\Temp\orbit42-6b1d8565` began with clean detached HEAD, no `node_modules`, native outputs, `.env` or `android/local.properties`. The candidate adds only the Step 41 matrix to its parent. Both installs used the committed source and lockfile, with host npm and Gradle dependency caches available. Build configuration is checked in. `JAVA_HOME` selected the pinned JDK, `ANDROID_HOME` selected the installed SDK and `GRADLE_USER_HOME` selected the G0 dependency cache. `ENTRY_FILE` was absent. No release signing material was used.

## Local regression — PASS

| Check | Result |
|---|---|
| Locked install | 917 packages installed. The checkout's CRLF lockfile SHA-256 remained `0fe00dd4c7523ba9b5db502cdf3eccd5c5467109f6094476abc136d1186d4cc1`. The committed LF blob SHA-256 is `1714a545968d510a17fa30ccf2cd0308a96ca1383151c89b4c99ef697de84280`, matching Step 40. |
| Product quality | Prettier, ESLint with zero warnings, strict TypeScript and Jest passed. **18 suites and 229 tests passed, zero failed, skipped or snapshot tests.** Tests emitted non-failing React `act(...)` warnings, as in Step 38. |
| Overall line coverage | **1,531/1,636 (93.58%)**, above the 80% target. Step 38 reported 1,486/1,588 (93.58%). |
| Critical line coverage | **1,143/1,212 (94.31%)**, above the 90% target. Step 38 reported 1,132/1,202 (94.18%). The same reporter and critical groups apply. Compared with Step 38, this run has one more suite and eight more passing tests. [Step 38 coverage and exclusions](step-38-automated-tests.md#coverage-rules-and-commands) |
| npm advisories | Both public registry requests completed. The configured high-severity gate exited 0 with **26 moderate**, zero high or critical. The production-only audit reported **zero**. All 26 entries trace to one development-tool advisory on `glob@7.2.3`. The upstream fix is `glob@14.0.6`. npm's direct-tool suggestions include major changes or downgrades, so no lockfile change was made during this regression. [Glob advisory](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) |
| Secret scan | Gitleaks 8.30.0 exited 0 with zero findings on the tracked snapshot, using `--redact=100`. The installed Windows archive checksum matched the official release checksum. The scan scope excludes ignored files and Git history. `actionlint` 1.7.12 also passed. [Gitleaks release](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.0) |

Node **22.22.0**, npm **10.9.4**, Temurin **17.0.21.1+2**, Gradle **9.4.1**, AGP **9.2.1**, SDK **37.0 revision 2**, Build Tools **37.0.0**, NDK **27.1.12297006**, and CMake **3.22.1** were used. React Native resolved to **0.88.1**, Metro **0.87.3** and Jest **29.7.0**. All 31 shared direct package versions match G0. The product adds NetInfo, while React Hook Form, its resolver, Zod and the explicit Babel namespace transform were G0 spike-only direct dependencies. Host Windows build advanced from 26200 to 26300. [Resolved dependency inventory](step-42-dependencies.json) · [G0 inventory](g0-dependencies.json)

## Academic Android release — PASS

The real-path clone passed `:app:assembleAcademicRelease` and `:app:lintAcademicRelease` in **6m 50s**, with **320 tasks executed**. The same 229 tests and coverage results passed in that clone. The first attempt failed in `:app:createBundleAcademicReleaseJsAndAssets` with Metro's file hash error under the temporary drive alias. Removing the alias and rebuilding from a fresh clone corrected the host path issue without changing product code or checks. Non-failing native warnings included Windows CMake path length, Kotlin/KSP compatibility and Gradle deprecations.

| Artifact check | Result |
|---|---|
| Local artifact | `coverage/step42/app-academic-release-unsigned.apk`, **27,659,170 bytes**. Its build output is `android/app/build/outputs/apk/academic/release/app-academic-release-unsigned.apk` in the native clone. |
| APK SHA-256 | `8aa1f6803d791d75f80f74b249d91e8359c889056615b8f14e808ad2e50295ec` |
| Android manifest | `com.orbitpro.academic`, version **1.0 (1)**, min SDK 24, target SDK 36, `x86_64`. `aapt dump badging` found no debuggable flag. The signature check confirmed the build output is unsigned. |
| Embedded configuration | DEX contains `academic-release` and `index.academic-release`. The 869-entry Hermes map includes the academic release entry, config, composition and store. The APK bundles DummyJSON auth at `https://dummyjson.com` and Spaceflight News API v4 content at `https://api.spaceflightnewsapi.net/v4`. The graph excludes commercial-only entry and config. The APK contains no source map. |
| Step 40 comparison | Embedded Hermes SHA-256 `ea7db8c18f9f21e02e285760348266b284a75ddda88db38679e3884b93fe8705` matches Step 40. The newly built APK has its own checksum. |
| Native dependencies | The final release graph resolved **151 Maven coordinates**, identical to Step 40, including React Android `0.88.1`, Hermes `260318099.0.5`, Kotlin stdlib `2.2.10`, DataStore `1.2.1` and OkHttp `4.9.2`. OSV completed a fresh scan with **zero reported findings**. An earlier scan invocation read the report before Gradle finished and exited without results. [Maven audit tool](../../tools/step40/audit-maven.py) |

Both detached checkouts finished with clean tracked and non-ignored status. Their lockfiles retained the original checkout checksum. The local regression covered build and configuration, with release signing and physical execution due in Step 44. AC-44 still needs physical reference-device evidence. [Step 40 release measurements](step-40-academic-release.md)

## Commands

The first block starts at the original product root. Subsequent commands run at the clone's root. `$candidate` is the full SHA above. `$scanner` is the pinned Gitleaks binary and `$scanSource` is an empty scan directory with a trailing separator. Record `Get-FileHash package-lock.json -Algorithm SHA256` before and after npm installation.

```powershell
git -c core.autocrlf=false clone --no-local --no-hardlinks --no-checkout . coverage/step42/r
Set-Location coverage/step42/r
git checkout --detach $candidate
git status --porcelain=v1 --untracked-files=all
npm ci --no-audit --no-fund --prefer-offline --fetch-retries 1 --loglevel=error
npm run verify -- --coverage
node tools/summarize-coverage.cjs
npm ls --depth=0 --json
npm audit --include=dev --audit-level=high --registry=https://registry.npmjs.org --json --fetch-retries=1 --fetch-timeout=20000
npm audit --omit=dev --audit-level=high --registry=https://registry.npmjs.org --json --fetch-retries=1 --fetch-timeout=20000
git checkout-index --all --prefix="$scanSource"
& $scanner dir $scanSource --redact=100 --no-banner --exit-code=9
actionlint .github/workflows/ci.yml
```

The initial native attempt used `subst` to shorten paths. Metro resolved the actual paths and then failed to hash `metro-runtime` under the drive alias. The mapping was removed, and the build was retried from a second real-path clone. Clone and install as above with the new destination. The release ABI matches Step 40. Use the installed SDK, pinned JDK and dependency cache described above.

```powershell
Set-Location "$env:LOCALAPPDATA\Temp\orbit42-6b1d8565\android"
.\gradlew.bat --version --offline --console=plain
.\gradlew.bat :app:assembleAcademicRelease :app:lintAcademicRelease -PreactNativeArchitectures=x86_64 --offline --console=plain --no-daemon --max-workers=2
.\gradlew.bat :app:dependencies --configuration academicReleaseRuntimeClasspath --offline --console=plain --no-daemon --max-workers=2 *> $nativeDependencyReport
$apk = 'app/build/outputs/apk/academic/release/app-academic-release-unsigned.apk'
Get-FileHash -LiteralPath $apk -Algorithm SHA256
& "$env:ANDROID_HOME/build-tools/37.0.0/aapt.exe" dump badging $apk
& "$env:ANDROID_HOME/build-tools/37.0.0/apksigner.bat" verify $apk
Set-Location ..
python -B tools/step40/audit-maven.py $nativeDependencyReport
```

`$nativeDependencyReport` is an absolute path for the Gradle report. The APK is unsigned, so `apksigner verify` exits 1 as expected.

For the isolation recheck, run the commercial Metro command from Step 15 against the candidate. Its source map listed 546 entries and 14 product files. The extra product files relative to the original isolation check are shared theme and presentation modules. The bundle included the unconfigured outcome and excluded the academic auth provider, composition and store. The clean Jest run also passed build isolation and fail-closed tests. [Step 15 graph command](step-15-config-and-build-isolation.md#local-verification-and-reproduction) · [Build configuration tests](../../__tests__/buildConfig.test.ts)

## Remote CI — PASS

GitHub Actions workflow **CI**, `push` to `main`, attempt **1**, completed on 12 December 2026 at 11:13:57 UTC. The public run, each job, and the independent check-runs API all report the full candidate SHA. All three jobs completed the pinned checkout step, with no workflow checkout override and no later source switch. The action uses the triggering SHA in this configuration. The run was a push, so no pull-request merge revision was involved. Anonymous raw-log access returned HTTP 403. The run and job metadata and the checked-in workflow establish the revision and outcomes. No rerun was needed. [Workflow run][ci] · [Pinned checkout behavior](https://github.com/actions/checkout/tree/de0fac2e4500dabe0009e67214ff5f5447ce83dd)

| Required job | GitHub-hosted runner | Result |
|---|---|---|
| [Product quality][quality] | `ubuntu-24.04` · GitHub Actions `1000000108` | PASS. Verification and coverage upload succeeded. |
| [Dependency and secret scans][security] | `ubuntu-24.04` · GitHub Actions `1000000107` | PASS. Both npm audit and the pinned Gitleaks step succeeded. |
| [Android debug build][debug] | `ubuntu-24.04` · GitHub Actions `1000000106` | PASS. The pinned JDK and SDK install, academic debug assembly and artifact upload succeeded. |

Each job and every listed step reported success. No required step was skipped, cancelled or allowed to fail. GitHub lists the coverage and academic-debug APK artifacts on this run. The hosted debug job and local unsigned release are independent checks.

```powershell
$api = 'https://api.github.com/repos/Akeel-Rishan/Orbit-Pro'
curl.exe -q -fsS "$api/git/ref/heads/main"
curl.exe -q -fsS "$api/actions/workflows/ci.yml/runs?head_sha=$candidate&per_page=30"
curl.exe -q -fsS "$api/actions/runs/48966693739/attempts/1/jobs"
curl.exe -q -fsS "$api/commits/$candidate/check-runs"
curl.exe -q -fsS "$api/actions/runs/48966693739/artifacts"
```

Step 41 row P17 is closed for this candidate. P19 now has a candidate-level bundle and configuration recheck. The existing accessibility, image permission, interrupted storage, physical-device and submission-evidence gaps remain in the matrix.

[ci]: https://github.com/Akeel-Rishan/Orbit-Pro/actions/runs/48966693739
[quality]: https://github.com/Akeel-Rishan/Orbit-Pro/actions/runs/48966693739/job/150607967358
[security]: https://github.com/Akeel-Rishan/Orbit-Pro/actions/runs/48966693739/job/150607967328
[debug]: https://github.com/Akeel-Rishan/Orbit-Pro/actions/runs/48966693739/job/150607967064
