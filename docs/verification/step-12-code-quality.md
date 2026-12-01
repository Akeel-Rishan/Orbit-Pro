# Step 12 — Product code quality verification

**Status** **PASS.** A clean install and restored verification passed, and all three negative controls failed for the intended reasons.

**Date** 1 December 2026 (Asia/Colombo).

**Product root** Repository root. The starting checkout was clean on `main` at `45ca83696779cd927db56439d28a65cc6d38cc38`, aligned with its upstream. Step 11 passed a native Android debug build and an emulator launch with the accessible Orbit Pro title. The existing physical-device and iOS verification limits carry forward. [Step 11 report][step11] · [Roadmap Step 12][roadmap]

## Configuration and scope

| Check | Effective configuration and scope |
|---|---|
| TypeScript | `tsconfig.json` extends `@react-native/typescript-config` 0.88.1 with explicit `strict: true`. Retains React Native JSX, bundler resolution and inherited types. Includes product `.ts`/`.tsx` and tests, with dependencies, Pods, native trees, spike, vendor, build, dist and coverage excluded from root matching. |
| ESLint | Legacy `.eslintrc.js` extends `@react-native` 0.88.1. The effective config was checked for `index.js`, `App.tsx` and the launch test. React Hooks rules remain active. Explicit `any` is an error in TypeScript via `@typescript-eslint/no-explicit-any`. Prefer a specific type or narrow `unknown` at the boundary. Warnings also fail the npm lint check. Scope includes product JS/JSX, CJS/MJS, TS/TSX and local tests, with root native, spike and vendor trees plus dependencies, builds, dist and coverage excluded. |
| Prettier | Reuses `.prettierrc.js`. Check and write use the same quoted glob for root JS/JSX, CJS/MJS and TS/TSX, plus those extensions under `src/`, `__tests__/` and `tests/`. App, package and TS JSON files and both dot configs are named explicitly. `.prettierignore` excludes docs, provider fixtures, native and spike trees, outputs and lockfiles. `.gitattributes` gives maintained product text consistent LF checkout while leaving fixture attributes and the Unix Gradle wrapper rule intact. |
| Jest | Existing `jest.config.js` and `npm test` remain intact. The launch test was wrapped to satisfy Prettier, with the same safe-area mock and assertion. The app source and native files remained byte-identical. |

| Tool | Installed locally in the verified copy |
|---|---|
| Node and npm | **22.22.0** and **10.9.4**. Existing `.nvmrc`, engine range and `packageManager` pin retained. |
| TypeScript, ESLint and Prettier | **6.0.3**, **8.57.1** and **2.8.8**, respectively. |
| Jest and React Native config packages | Jest **29.7.0**. The locked React Native lint, type and Jest presets remain **0.88.1**. |

The manifest changed in its scripts. `package-lock.json` retained its Step 11 SHA-256 `9168563608e1058a58f7414f63810c6e50b5faac2558ae2a09dfe541e1e4fb59`. The lockfiles and source in the Step 06 spike were preserved.

| Command | Behaviour |
|---|---|
| `npm run typecheck` | `tsc --noEmit` checks strict types. Metro and Babel still build JavaScript. |
| `npm run lint` | Read-only ESLint. `--max-warnings 0` makes either errors or warnings nonzero. |
| `npm run format:check` | Read-only Prettier style check. |
| `npm run format` | Prettier writes to the same maintained scope. |
| `npm test` | Runs the existing Jest entry point and accepts developer options after `--`. |
| `npm run verify` | Runs typecheck, lint, format check and then `npm test -- --ci --runInBand --watch=false`. Stops with nonzero exit at the first failed stage. npm resolves the installed tool executables. |

## Git ignores and example configuration

The product native trees have no separate tracked ignore files. The root rules cover both trees, and the Windows/Android debug setup from Step 11 uses local SDK configuration and the host’s default debug signing. The Gradle wrapper JAR, its properties and both launcher scripts remain tracked. The new root `.env.example` is comment-only because Step 15 has yet to establish the public variable names. It contains no provider settings.

`git check-ignore --no-index -q -- <path>` verified **24 ignored paths** (exit 0) and **9 trackable paths** (exit 1) by name. The checks did not create or open any real environment or signing files. A tracked-path name scan found no tracked local environment or private signing material. A Git ignore applies to untracked paths and provides no protection for already tracked content.

| Outcome | Representative paths |
|---|---|
| Ignored local config | `.env`, `.env.local`, `.env.production.local`, `.envrc`, `android/local.properties`, `ios/.xcode.env.local` |
| Ignored private signing | `android/keystore.properties`, `android/key.properties`, `android/app/release.jks`, `android/app/debug.keystore`, `ios/signing.p12`, `ios/profile.mobileprovision`, `keys/private.pem` |
| Ignored dependencies and outputs | `node_modules/package/index.js`, `ios/Pods/Manifest.lock`, `android/.gradle/temporary`, `android/app/build/outputs/apk/debug/app-debug.apk`, `coverage/lcov.info`, `tests/coverage/lcov.info`, `Thumbs.db` |
| Trackable | `.env.example`, `android/gradle/wrapper/gradle-wrapper.jar`, `android/gradle/wrapper/gradle-wrapper.properties`, `android/gradlew`, `android/gradlew.bat`, `android/app/build.gradle`, `ios/.xcode.env`, `ios/Podfile`, `src/example.ts` |

## Verification evidence

The clean Windows copy contained the exact **141** tracked and intended untracked input files, with no private local overrides, installed dependencies or build outputs. The source snapshot SHA-256 was `fb704abfce1a0f910b2ce9924b19707d6e651228b4970f1b4d1a420a91d4675d`. The hash is over the sorted UTF-8 list of per-file SHA-256, two spaces and repository-relative path, one entry per LF-terminated line. This report was created after testing and is outside the snapshot.

| Check | Observed result |
|---|---|
| `npm ci --offline --no-audit --no-fund --loglevel=error` | **PASS**, exit 0, 874 packages installed. Lockfile SHA-256 matched before and after. |
| `node node_modules/typescript/bin/tsc --showConfig` | **PASS**, `strict: true`, `jsx: react-native`, `moduleResolution: bundler` and `types: ["jest"]`. The reported root files were `App.tsx` and `__tests__/App.test.tsx`. The implicit-any probe also proved `src/` inclusion. |
| Local `eslint --print-config` | **PASS**, `--print-config` reported both Hooks rules enabled as errors for `index.js`, `App.tsx` and the launch test, and the explicit-`any` rule enabled as an error for both TSX files. |
| Initial `npm run verify` | **PASS**, exit 0. Typecheck, lint and Prettier passed. Jest reported one suite and one test passed. |
| Implicit-any probe under `src/`, then `npm run typecheck` | **Expected fail**, exit 2. `TS7006` identified the untyped `value` parameter in `src/step12-type-control.ts`. |
| Explicit-any probe under `src/`, then `npm run lint` | **Expected fail**, exit 1. `@typescript-eslint/no-explicit-any` identified `value: any` in `src/step12-lint-control.ts`. |
| Valid but badly formatted source under `src/` | **Expected fail**, exit 1 for both `npm run format:check` and `npm run verify`. Prettier named `src/step12-format-control.ts`. In the aggregate run, typecheck and lint passed before formatting stopped the sequence before Jest. |
| `npm run format` in the copy | **PASS**, exit 0. The mismatched temporary file was corrected and a read-only format check passed. All baseline input bytes matched. |
| Restored `npm run verify` | **PASS**, exit 0 after all probe files were removed. Typecheck, lint and Prettier passed, followed by one passing Jest suite and test. The candidate and lockfile hashes still matched. |

The three controls were separate files in the disposable copy. Each was removed before the next control and the input hashes were rechecked. The final test run used the original launch test behavior. The report records local Windows verification. CI, additional tests and device behavior retain their separate evidence.

### Reproduction commands

With Node 22.22.0 and npm 10.9.4, run these from a clean copy of the candidate, including the pending Step 12 configuration. Use a clean source checkout or a copy of the tracked and intended untracked files. Preserve the lockfile and omit private local settings or generated files. The printed offline command uses a populated npm cache. On a machine able to reach the locked package sources, the normal install entry point is `npm ci`.

```powershell
node --version
npm --version
$before = (Get-FileHash package-lock.json -Algorithm SHA256).Hash
npm ci --offline --no-audit --no-fund --loglevel=error
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }
if ((Get-FileHash package-lock.json -Algorithm SHA256).Hash -ne $before) {
    throw 'Lockfile changed'
}
npm run verify
if ($LASTEXITCODE -ne 0) { throw 'verify failed' }
```

In a disposable copy, create one temporary `src/` TypeScript file at a time. For the first control, export a function that returns its untyped `value` parameter and run `npm run typecheck`. For the second, add the explicit annotation `value: any` and run `npm run lint`. For the third, use `export const step12FormatControl = { first: 1,second: 2 };` and run `npm run format:check` and `npm run verify`. Run `npm run format` against the third to check write scope. Remove each temporary file after its test, and run `npm run verify` again after restoring the candidate.

**Workspace review.** Compared the working tree to the clean starting state. The intended scope is six existing tooling or test files, the two new configuration files and this report. The other 133 starting files are byte-identical. The launch surface, native projects, lockfile and diagnostic spike passed the scope check. The changes are available in the worktree for review.

[step11]: step-11-app-foundation.md
[roadmap]: ../05-engineering-architecture-and-roadmap.md#phase-3--repository-and-engineering-foundation-1115
