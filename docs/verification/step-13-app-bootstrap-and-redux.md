# Step 13 — App bootstrap, Redux and module boundaries

**Status** **PASS.** The clean candidate passed local verification and the Android product entry rendered after a fresh launch and rotation.

**Date** 1 December 2026 (Asia/Colombo). The product root is the repository root. The starting `main` checkout at `0987626d5d19cedac095b045063bd9f38c372758` was aligned with its upstream, with a clean index and worktree including untracked files. The product had the Step 11 launch shell and the committed Step 12 quality checks. The existing local dependency directory was excluded from the clean check and left outside the candidate. [Step 07 module boundaries][step07] · [Step 11 verification][step11] · [Step 12 verification][step12]

## Entry, lifetime and responsibilities

| Path | Implemented responsibility |
|---|---|
| `index.js`, `App.tsx` | The original `index.js` registers the default App. The app lazily retains one store per mounted root and supplies it to React Redux’s `Provider` before the shell renders. Tests can supply `initialStore`. The first store remains in use across ordinary re-renders, including changes to that prop. A new mount can select another store. |
| `src/app/store.ts` | `makeStore()` creates an independent Redux Toolkit store with the bootstrap reducer. The default middleware, development checks and thunk support remain in effect. `AppStore` is inferred from the factory, `RootState` from `getState` and `AppDispatch` from `dispatch`. |
| `src/app/hooks.ts` | `useAppDispatch` and `useAppSelector` use React Redux’s `.withTypes()`. The import from the store module contains types only, keeping the runtime store independent of the hooks and shell. |
| `src/app/bootstrap/state.ts`, `src/app/bootstrap/AppShell.tsx` | The shell selects its phase and dispatches `shellStarted()` in its mount effect. `bootstrap.phase` changes from `initial` to `started`. A repeated dispatch leaves the started state unchanged. The string records local shell mount. It carries no identity, credentials, configuration, network or storage state and is not persisted. |
| `__tests__/App.test.tsx`, `__tests__/store.test.ts` | The tests render the actual default and injected app entry with the production Provider, exercise store lifetime and verify independent factory state plus repeat-start idempotence. The default-path spy calls the original store factory. It does not replace the Provider or store. |

The Step 11 safe-area layout, scrolling, accessible title, text scaling and styles moved intact into the shell. The store is assembled from the bootstrap state surface. Bootstrap uses the typed hooks. App imports both pieces, and the state module has no runtime import back to App or the hooks.

The Step 07 locations for `src/app/composition/`, `src/config/`, `src/navigation/`, `src/features/{auth,discovery,search,favourites,settings,sync}/`, `src/infrastructure/`, `src/shared/` and `src/theme/` remain reserved for actual modules. The future sync feature stays commercial-only.

## Executable import policy

`npm run lint` loads the local ESLint 8 rule in `tools/eslint-rules/module-boundaries.js` through `--rulesdir tools/eslint-rules`. It applies to the root entry and source under `src/` via `.eslintrc.js`. The existing `verify` sequence still checks types, lint, formatting and Jest. Formatting now covers the new tools directory with the same LF policy.

| Source | Enforced rule |
|---|---|
| A feature’s `domain` or `contracts` file/tree, plus shared contracts | Reject React and React Native family imports, React Navigation, Redux and React Redux. Local imports stay in the same feature’s domain/contracts or shared contracts, with type-only accesses to public feature contracts permitted. Shared contracts also obey the shared rule. Concrete infrastructure imports fail this check. |
| `src/shared/` | Reject relative product imports outside shared, including imports to features, app store or infrastructure. Re-exporting or loading them through another shared file still violates lint at the shared edge. |
| Consumers outside the target feature | Use its directory/index public entry or its narrow `contracts` entry. Direct imports and re-exports of another feature’s private implementation fail. A feature can re-export its own implementation through its public entry. App composition can consume a public entry. |

The rule checks literal relative module paths after normalizing their path segments. It checks static imports and re-exports, type-only accesses and literal `import()` and `require()` calls, including the TypeScript import forms supported by the locked parser. The repo has no source aliases configured. This is a source rule for the current paths, with no resolver for computed imports. The actual bootstrap graph was inspected for runtime cycles. Build-graph and artifact isolation remain later evidence. [Step 07 public interfaces][step07]

## Dependencies and local verification

The two new direct runtime pins are **Redux Toolkit 2.16.0** and **React Redux 9.3.1**, both verified under the G0 Android runtime. All 875 existing lock entries retained their versions, resolved URLs and integrities. The ten added entries match the corresponding G0 pins, including the two direct packages. An offline registry metadata lookup returned `ETARGET` for the exact RTK request. Seeding only the required G0 lock entries and running `npm install --package-lock-only --ignore-scripts --offline --no-audit --no-fund --loglevel=error` validated the pair. The Jest transform pattern brings forward the G0 allowances for the Redux packages required by the existing RN-conditioned setup. No boundary-check dependency was added. [G0 inventory][g0deps]

Native Windows used Node **22.22.0**, npm **10.9.4**, TypeScript **6.0.3**, ESLint **8.57.1**, Prettier **2.8.8**, Jest **29.7.0** and React Native **0.88.1**. The verified copy contained **148** source files matching candidate SHA-256 `a584c6d4602cb627d810a08afd88346ffded5abaa9e47d3351b916e46ed876ef`, calculated from the sorted list of per-file SHA-256 values followed by two spaces and the repo-relative path, one LF-terminated entry per file. The verification report is outside the digest.

| Check | Result |
|---|---|
| `npm ci --offline --no-audit --no-fund --loglevel=error` | **PASS**, exit 0. Installed 884 packages, including both exact Redux pins. Lock SHA-256 `9601c43d88505f56181172c8239aa8c94fa27cec412ecd0444c3c4cc902ac43e` before and after. |
| Clean `npm run verify` | **PASS**, exit 0. TypeScript, lint and format check passed. Jest ran **2 suites, 3 tests**. |
| Invalid `useAppSelector` control | **Expected fail**. `npm run typecheck` exited 2 with `TS2339` for `state.bootstrap.sessionReady`. |
| Valid boundary controls | **PASS**. `npm run lint` and `npm run typecheck` each exited 0 with same-feature implementation export, public composition import and type-only public and shared contract paths. |
| Forbidden boundary controls | **Expected fail**. `npm run verify` passed typecheck then exited 1 at lint with eight `module-boundaries` errors. ESLint identified a private re-export and inline type access, three shared feature edges including literal lazy import and `require`, and three domain imports of React, Redux Toolkit and infrastructure. |
| Restored `npm run verify` | **PASS**, exit 0 after all probe files had been removed, with **2 suites and 3 tests** passed. The candidate and lock hashes matched. |

The first test draft assumed a tree-inspection API absent from the pinned RNTL version. The final test observes the original factory in the default App and the actual injected state in the second test. Redux is exercised through the real Provider and typed hooks. Test fixtures were confined to the disposable copy, and the verified source and lock hashes were checked after restoration.

### Android entry verification

**PASS.** The Pixel 8 emulator ran Android 16 (full SDK 36.1), x86_64. It reused the installed Step 11 product debug APK for `com.orbitpro.dev`, verified by SHA-256 `cdca594b92aed455c831a783b99bc44b6ad4021a4f37cd4937b9993a5afc7616`. Step 13 changed JavaScript and tooling, so this was a launch check with that native shell and the new Metro bundle.

The product-owned Metro server on port 8081 ran from the restored Step 13 candidate and reported bundling `./index.js`. From a stopped process, ADB launched `com.orbitpro.dev/.MainActivity` and React Native reported running `OrbitPro`. Android accessibility inspection found the exact title with visible bounds in portrait and after rotation. The app remained in the foreground and startup checks found no Provider or JS registration error, fatal exception or red screen.

| Viewport | Sanitized hierarchy evidence |
|---|---|
| Portrait | **PASS**. 1080 × 2400 px, rotation 0, `android.view.View` text `Orbit Pro` at `[371,1178][708,1290]`. |
| Landscape | **PASS**. 2400 × 1080 px, rotation 1, same title at `[1097,489][1434,601]`. |

The emulator rotation and test ADB reverse mapping were restored. Physical Android and iOS product runs remain unverified.

### Reproduction and final scope

From a clean copy containing the candidate source, run the commands below with Node 22.22.0 and npm 10.9.4. Use the populated npm cache for the tested offline command. A machine with registry access can use the ordinary `npm ci`.

```powershell
npm ci --offline --no-audit --no-fund --loglevel=error
npm run verify
```

In a disposable copy, import `useAppSelector` from `./hooks` in a temporary `src/app/` TypeScript file and select `state.bootstrap.sessionReady`. Run `npm run typecheck` and remove the file. For boundary controls, use a temporary feature with an index that exports its own private module. A relative composition import through the index is valid. A second feature’s relative re-export of the private path, or a shared module’s re-export of the public index, fails `npm run lint`. Remove the fixtures and rerun `npm run verify`.

The launch check paired the already-installed, hash-verified Step 11 debug APK with a Metro process rooted at the verified Step 13 copy. From that copy, start the product-owned Metro process on a free port. Use the authorized target and check the title in the product Activity after start and rotation.

```powershell
node node_modules/react-native/cli.js start --host 127.0.0.1 --port 8081 --no-interactive
# In another terminal, with $target set to the authorized emulator
adb -s $target reverse tcp:8081 tcp:8081
adb -s $target shell am force-stop com.orbitpro.dev
adb -s $target shell am start -W -n com.orbitpro.dev/.MainActivity
adb -s $target shell uiautomator dump /data/local/tmp/orbit-step13-window.xml
```

The working-tree review covered `App.tsx`, `src/app/`, the two tests, the local rule and its lint/format wiring, the Redux manifest and lockfile, and this report. The expected seven modified files and six new code/tooling files were present along with this report. The other 135 starting files were byte-identical. Changes are in the worktree for review. Step 14 still owns expanded test tooling and CI. Production signing, build-specific composition, native iOS and the commercial graph remain outside the evidence here. The G0 owner freeze remains pending. [Roadmap Phase 3][roadmap]

[step07]: ../architecture/step-07-module-build-and-navigation-contracts.md#module-boundaries-for-step-13
[step11]: step-11-app-foundation.md
[step12]: step-12-code-quality.md
[g0deps]: g0-dependencies.json
[roadmap]: ../05-engineering-architecture-and-roadmap.md#phase-3--repository-and-engineering-foundation-1115
