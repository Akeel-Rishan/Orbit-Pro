# Step 21 — Academic authentication contract and session state

Step 20 navigation now reads the Redux `auth.session` projection. The existing bootstrap starts one restore per store. Login and registration have separate submission states, so an invalid login leaves Login mounted and a successful academic registration returns to Login with the simulation notice. [Roadmap Phase 5](../05-engineering-architecture-and-roadmap.md#phase-5--academic-authentication-and-accounts-2125) · [PRD FR-AUTH-01–04](../02-product-requirements-document.md#5-functional-requirements) · [Step 16 owner decisions](../design/ux-user-flows-and-design-system.md#owner-approved)

## Session transitions

| Starting state | Evidence or event | Result |
|---|---|---|
| Restoring | Guard and credential reads confirm absence | Signed out and show Login. |
| Restoring | Readable record, matching online identity, and confirmed protected replacement if supplied | Signed in. Redux stores the verified subject and display name. Mount a fresh private tree for the generation. |
| Restoring | Unreadable storage, offline or other transient/unexpected verification failure | Neutral Recovery. Retry re-reads the same slot and preserves potentially usable credentials. A supplied valid rate-limit deadline blocks retries until eligible. |
| Restoring | A deny-restore guard, terminal invalid-session verdict, or verified subject mismatch | Enter local clearance. Only confirmed absence opens Login. Uncertain clearance offers Retry sign-out. A guarded read never invokes the provider. |
| Signed out | Invalid input or rejected login | Keep Login and show safe feedback. Invalid required input makes zero provider calls. |
| Signed out, login pending | Provider grant, matching verified identity, and confirmed guarded persistence | Signed in. Unconfirmed persistence enters neutral clearance Recovery. |
| Signed out, registration pending | Successful academic simulation | Replace Register with Login and show the simulation notice. No credential write or private admission. |
| Signed in or an active check | Sign out | Retire the generation immediately and replace private navigation with neutral sign-out. Wait for started protected IO, then require confirmed clearance. Failure keeps Recovery. Confirmed absence allows **Signed out on this device**. |
| Restore Recovery | Use another account | Start the same local-only clearance. Open Login only after confirmed absence. |

## Adapter boundary

- `AuthProvider` defines login, identity verification and simulated registration. Academic login uses real verification of an existing DummyJSON demo account once Step 23 connects the provider. Only registration is a simulation. The registration port sends name, username and email. Step 22 owns local password and confirmation validation, and Step 23 owns the provider name mapping and HTTP response normalization.
- `ProtectedSessionStore` distinguishes absence, unreadable state, a deny-restore guard and a readable record. Its commit confirmation covers guard establishment, credential readback, then verified guard clearance. Its clear confirmation requires authoritative credential absence after guard-first cleanup. The controller serializes adapter calls within a mounted store, gates calls and results by generation, and never dispatches passwords, token pairs or raw adapter failures. Steps 24–25 own the native Keychain/Keystore implementation and restart evidence.
- The normal academic entry uses an unprovisioned-slot adapter and has no provider configured. It opens signed-out Login. Automated and emulator fixtures use controllable provider and protected-storage ports through the real academic composition. Fixture inputs are supplied only programmatically and article samples are bound to the verified fixture subject. No package or native dependency changes were needed. [Step 09 provider contract](../architecture/api-integration-specification.md#dummyjson-academic-authentication) · [Step 10 security contract](../security/security-and-privacy-specification.md#academic-session-admission)

## Changed files

| Files | Change |
|---|---|
| [`src/features/auth/`](../../src/features/auth) | Provider and storage ports, safe failure mapping, Redux state and generation-aware controller. |
| [`App.tsx`](../../App.tsx), [`store.ts`](../../src/app/store.ts), [`AppShell.tsx`](../../src/app/bootstrap/AppShell.tsx), [`authConfiguration.ts`](../../src/app/bootstrap/authConfiguration.ts), [`academic.tsx`](../../src/app/composition/academic.tsx) | Store registration, bootstrap, composition and explicit fixture inputs. Removed the Step 20 local `useSessionGate.ts`. |
| [`RootNavigator.tsx`](../../src/navigation/RootNavigator.tsx), [`AuthNavigator.tsx`](../../src/navigation/AuthNavigator.tsx), [`useRetryWait.ts`](../../src/navigation/useRetryWait.ts), [`ArticleRoutes.tsx`](../../src/navigation/ArticleRoutes.tsx), [`PrivateNavigator.tsx`](../../src/navigation/PrivateNavigator.tsx), [`content.ts`](../../src/navigation/content.ts) | Drive the existing route structure from Redux, present failures and busy states, and keep fixture content outside the session projection. |
| [`authSession.test.ts`](../../__tests__/authSession.test.ts), [`navigation.test.tsx`](../../__tests__/navigation.test.tsx), [`auth-session.ts`](../../tests/fixtures/auth-session.ts) | Independent-store, overlap, persistence and root navigation tests with inert values. |

## Verification

- **Automated.** `npm run verify` passed TypeScript, lint, Prettier and 50 tests across six suites. Tests covered boot-once and independent stores, guarded and unreadable reads, transient and terminal restore, confirmed and unconfirmed writes, rejected login followed by success, simulated registration, the rate-limit deadline, duplicate and retired operations, and logout racing an already-started write. Captured Redux actions and state excluded the input password, opaque credential pair and raw provider error details. Root tests also exercised Back and verified that the second account received its own fixture projection.
- **Android observed.** The Pixel 8 Android 16 emulator used the hash-verified Step 20 academic debug APK and the Step 21 Metro bundle. The normal entry cold-launched to Login with fixture controls absent. With controlled adapters, an unreadable slot opened neutral Recovery, Retry admitted a verified fixture, and Profile showed the verified name. Sign-out failure kept the private tree closed and withheld the success notice until confirmed clearance. Simulated registration returned to Login, an invalid login stayed there with actionable feedback, and a subsequent confirmed login reached Home. After sign-out, Android hardware Back exited to the launcher. The normal bundle was separately checked for absence of the fixture markers.
- **Unverified.** The emulator used controlled ports. Live DummyJSON calls, native credential persistence and actual restart after interrupted clearance remain for Steps 23–25. No iOS toolchain was available on Windows.

## Policy and verification limits

The owner requires online cold-start verification and neutral recovery when validity is unresolved. The five-minute offline admission allowance remains deferred. Local logout has a pre-durable-cutoff crash window and makes no remote bearer revocation claim. Exact form limits, registration name handling and provider policy remain WD-04. [WD-02 admission policy](../security/security-and-privacy-specification.md#a-wd-02-admission-policy) · [Durable logout](../security/security-and-privacy-specification.md#durable-local-logout) · [Owner decisions](../design/ux-user-flows-and-design-system.md#still-unresolved)
