# Step 24 — Secure credentials, restore and refresh

The academic Android app now admits a verified sign-in after native credential readback. Cold launch waits for the protected slot and online identity verification. A return from the background also revalidates through the neutral Launch gate and opens a fresh private tree after admission. When validity is unresolved, the private tree stays closed. [Roadmap Phase 5](../05-engineering-architecture-and-roadmap.md#phase-5--academic-authentication-and-accounts-2125) · [Approved academic session policy](../security/security-and-privacy-specification.md#a-wd-02-admission-policy)

## Storage and earlier records

- **Android** uses the G0-pinned `react-native-keychain@11.0.0` bridge with Android Keystore-backed AES-GCM and a minimum Keystore software security level. It requires no additional biometric prompt. The Android manifest disables backup and explicitly excludes Keychain files from cloud backup and device transfer. These are configuration checks. [React Native Keychain storage](https://oblador.github.io/react-native-keychain/docs/platform-value-storage/)
- **iOS** selects the same protected-store adapter with Keychain accessibility set to `WHEN_UNLOCKED_THIS_DEVICE_ONLY` and cloud sync disabled. iOS build and device checks are pending. Its live provider still requires equivalent native redirect protection. [Keychain accessibility](https://oblador.github.io/react-native-keychain/docs/api/enumerations/ACCESSIBLE/)
- The build/provider-scoped credential service stores one version-1 value with the expected provider subject and both tokens. A separate protected service stores the nonsecret deny-restore guard. Earlier product steps had no durable credential slot. The Step 23 disposable probe used separate service names. There was no product plaintext credential format to migrate. A malformed or unsupported record enters recovery and is preserved until explicit safe clearance.

## Restore and refresh

| Outcome | App behavior |
|---|---|
| Both services confirmed absent | Open Login. |
| Guard present | Run local cleanup before any provider request. Show Login after verified credential absence. |
| Unreadable store or malformed record | Show neutral Recovery with Retry or Use another account. |
| Valid record and matching online identity | Open Home and show the verified name in Profile. |
| Identity HTTP 401 | Send one `POST /auth/refresh` with the stored `refreshToken`. Validate both returned tokens and repeat `GET /auth/me` once with the new access token. Verify the original subject, persist and confirm the replacement pair, then release waiting identity reads. |
| Definitive refresh rejection, repeated identity HTTP 401, or verified subject mismatch | Close the session and clear the protected slot. If clearance cannot be confirmed, offer Retry sign-out. |
| Network, timeout, rate limit, or malformed provider success | Stay in Recovery and retain potentially usable credentials for explicit retry. |

DummyJSON documents replacement access and refresh tokens. A live synthetic invalid refresh returned HTTP 403. The adapter also treats documented HTTP 401 as terminal for refresh. The existing academic Android redirect guard now covers the refresh endpoint. The single-flight operation is scoped to the expected subject and current generation, and the sole eligible replay is the identity GET. Login, registration and the refresh POST have no automatic replay. [DummyJSON Auth](https://dummyjson.com/docs/auth) · [DummyJSON OpenAPI](https://dummyjson.com/openapi.json)

Logout retires the session generation before secure IO. Pending native writes settle in FIFO order, and retired refresh results cannot schedule a new write. The adapter establishes the guard where possible and reports local sign-out after authoritative credential absence. If both durable paths fail before a process dies, a restart may still verify the old record. Local sign-out carries no remote revocation claim. [Durable local logout](../security/security-and-privacy-specification.md#durable-local-logout)

## Verification

- **Automated.** `npm run verify` passed TypeScript, ESLint, Prettier and 85 tests across ten suites. Fixtures cover secure read/write/delete faults, malformed records, valid restore, network failure and retry, token rotation, two simultaneous 401s sharing one refresh and confirmed commit, repeated 401, and logout racing an in-flight refresh request or an already-started protected write.
- **Android build.** `:app:assembleAcademicDebug` passed for arm64 and for the final arm64/x86_64 APK, SHA-256 `0263a2c95170d69cd0b3c2e46a875e61794f1e4e6d3b0787865cff30d08c523b`.
- **Android live restore and refresh.** On a physical Galaxy A03s (Android 12), a clean slot opened Login. The public demo signed in and reached Home through native readback. Force-stop and relaunch before expiry restored Home with one successful online identity lookup. A temporary verification bundle requested a one-minute lifetime on demo login and recorded only endpoint labels and status codes. After expiry, force-stop and relaunch produced identity HTTP 401, refresh HTTP 200 and identity HTTP 200, then Home. Another fresh process restored with one identity HTTP 200 and no further refresh. Profile matched the verified demo identity. The verification bundle used the product APK, secure adapter and coordinator.
- **Android live logout.** The phone showed **Signed out on this device**. Force-stop and relaunch returned to Login with no identity or refresh requests from the retired session. The race with refresh was verified by deterministic tests. The standard bundle was restored and Login was observed on the phone.
- **Pending.** iOS native execution, OS backup or device transfer, and native process interruption before the durable logout cutoff remain unverified. The Step 24 checkpoint covers the session portion of AC-05, AC-06 and AC-41. Saved-library restoration has separate evidence at G4.

## Changed files

| Area | Files |
|---|---|
| Native storage and app wiring | `package.json`, `package-lock.json`, `src/infrastructure/auth/protectedSessionStore.ts`, `src/app/composition/academic.tsx`, `src/app/bootstrap/AppShell.tsx` |
| Refresh and recovery | `src/infrastructure/auth/dummyJson.ts`, `src/features/auth/contracts.ts`, `controller.ts`, `failures.ts`, `restoreIdentity.ts` |
| Android redirects and backup policy | `MainActivity.kt`, `MainApplication.kt`, `AndroidManifest.xml`, `res/xml/orbit_data_extraction.xml` under the Android app sources |
| Tests | `__tests__/protectedSessionStore.test.ts`, `sessionRefresh.test.ts`, `App.test.tsx`, `authSession.test.ts`, `dummyJsonAuth.test.tsx` |
