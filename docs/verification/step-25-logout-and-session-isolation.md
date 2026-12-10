# Step 25 — Logout, Back history and session isolation

**Profile → Sign out** is the academic entry point, including when Profile was opened from Details. The labelled button handles repeat taps with its pending lock. The neutral **Signing out** screen closes private interaction and exposes busy status while secure clearance is checked. [Phase 5 roadmap](../05-engineering-architecture-and-roadmap.md#phase-5--academic-authentication-and-accounts-2125) · [Workflow WF-05 and AC-07/08](../03-mvp-scope-and-business-workflow-specification.md#5-authentication-and-session-workflows)

| Boundary | Observable behavior |
|---|---|
| Sign-out intent | The controller retires the session generation before starting native cleanup. Root navigation swaps to the neutral gate and disposes the private container, including both tabs, Details, Profile, search state and visible account data. |
| Clearance uncertain | The app offers **Retry sign-out**. Login and the private navigator stay closed. Any earlier secure write must settle or be discarded before authoritative absence is checked. |
| Clearance confirmed | The neutral gate is replaced by a fresh Login tree and **Signed out on this device**. Back can follow the platform’s root behavior with the prior private tree disposed. |
| Next verified sign-in | The app creates a new private history beginning at Home. It presents only the new identity and the new subject’s projection. |

The coordinator aborts outgoing login, identity, refresh and registration transport where supported. Generation checks remain authoritative for adapters with late completions and for queued callbacks. A retired refresh cannot start an identity replay, write credentials, publish an error or close a later session. Pending native writes and clearance share the Step 24 secure queue. Profile, Retry and Use another account callbacks carry their creating generation. Revalidation keeps that generation until the account is retired, so a sign-out tap already dispatched from Profile still applies to that account.

Sign-out clears the credential slot. The reset discards in-memory identity and route projections. Persistent Favourites belong to each verified subject and are retained by the design. The product currently uses fixture-only Home, Details and Favourites content, so real scoped repository writes and caches have no Step 25 runtime surface. [Durable local logout](../security/security-and-privacy-specification.md#durable-local-logout) · [Step 24 secure session](step-24-secure-session.md)

## Verification

- **Automated.** `npm run verify` passed TypeScript, ESLint, Prettier and 88 tests across ten suites. The real root tests cover Details → Profile → Sign out, two rapid activations, Back during cleanup and after Login, failed deletion followed by Retry and an independent cold root, and late success or rejection from the outgoing account. In both late-result cases, the second account kept its Home, identity, visible data and protected pair. The suite also checks transport abort signaling, cancellation-resistant adapters and a refresh write racing cleanup.
- **Android emulator.** A read-only Android 16 x86_64 emulator used the verified Step 24 academic debug APK, SHA-256 `0263a2c95170d69cd0b3c2e46a875e61794f1e4e6d3b0787865cff30d08c523b`, with the Step 25 Metro bundle. Temporary fixtures supplied a synthetic provider response and one article. The full product navigator and Android Keystore adapter remained active. The test opened Details, opened Profile, used the real **Sign out** control and observed **Signed out on this device**. Android hardware Back exposed no private route. Force-stop and cold relaunch returned to Login. The connected Galaxy A03s was locked, and iOS back gestures could not be exercised on this Windows host.
- **Native guard checkpoint.** A disposable bundle restored a usable synthetic session after force-stop, then paused immediately before native credential deletion. Readback confirmed the deny-restore guard and the old protected record were both present. With app data intact, another force-stop and fresh process returned to neutral cleanup. The old credential was still present and the provider saw zero identity or refresh calls. Private screens and local success stayed closed during the pause. After deletion was released, Login opened and a further force-stop remained signed out. The probe recorded only checkpoint and request counts. [QA guard checkpoint](../testing/testing-and-quality-assurance-plan.md#academic-session-and-logout-matrix)
- **Limits.** The local success message reports authoritative device clearance. DummyJSON bearer-token revocation remains outside that contract. If the process dies before either durable cutoff succeeds, restart can lose the unacknowledged intent and verify a still-usable old record online. Full native account-scoped library persistence is separate evidence. [Interruption and failures](../security/security-and-privacy-specification.md#interruption-and-failures)

## Changed files

| Area | Files |
|---|---|
| Session, transport and cancellation | `src/features/auth/contracts.ts`, `controller.ts`, `failures.ts`, `restoreIdentity.ts`, `src/infrastructure/auth/dummyJson.ts` |
| Navigation and control | `src/navigation/RootNavigator.tsx`, `PrivateNavigator.tsx` |
| Test coverage | `__tests__/navigation.test.tsx`, `dummyJsonAuth.test.tsx`, `authSession.test.ts`, `authForms.test.tsx` |
