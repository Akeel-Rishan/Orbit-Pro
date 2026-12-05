# Step 20 — Academic navigation

The academic `index.js` and release entry still validate their own build before mounting the existing Redux provider. The provider hosts a native-stack root that registers only the destination allowed by the current session gate. Home and Favourites keep independent native stacks, and their Details registrations use the same view. The visibly labelled Profile action opens Settings from either list or Details. Configuration rejection stays in the composition before navigation mounts. [Roadmap Phase 4](../05-engineering-architecture-and-roadmap.md#phase-4--ux-design-system-and-navigation-1620) · [Step 07 route contract](../architecture/step-07-module-build-and-navigation-contracts.md#typed-routes-and-admission-for-step-20) · [Step 16 owner decisions](../design/ux-user-flows-and-design-system.md#owner-approved) · [Step 17 interaction handoff](../design/step-17-interaction-handoff.md)

## Routes

| Destination | Parent | Parameters |
|---|---|---|
| Configuration unavailable | Academic composition on rejected configuration | None. Rendered before the root navigator. |
| Launch | Root | None. Session resolution or sign-out in progress. |
| SessionRecovery | Root | None. Retry repeats the check or clearance. Use another account requests safe clearance after unresolved admission. |
| Auth | Root | Optional nested Auth target. |
| Login, Register | Auth native stack | None. A successful simulation resets Auth to a single Login route and announces the notice. |
| Private | Root | Optional nested Private target. |
| Tabs, Settings | Private native stack | Optional nested target for the corresponding navigator. |
| HomeTab, FavouritesTab | Bottom tabs inside Tabs | Optional nested Home or Favourites stack target. HomeTab is initial. |
| Home | HomeTab native stack | None. |
| Favourites | FavouritesTab native stack | None. The empty action selects Home and pops its stack to the existing feed. |
| Details | HomeTab or FavouritesTab native stack | `{ articleId: ContentId }`. Runtime accepts exactly one canonical `snapi:<positive safe decimal integer>` field. Invalid input shows **Article unavailable** with Back. |
| Profile | Settings native stack | None. Name comes from the admitted session. Sign out returns immediately to the neutral root and awaits clearance. |

Home keeps typed input, the 500 ms committed term, the selected publisher, the fixture result projection and its mounted scroll view. Details Back pops only its originating stack. The returning stack requests screen-reader focus on the originating control after its native transition, with the list heading as fallback. Profile Back returns to the route that opened it. Android tab-root Back uses the proposed Home-first policy from Step 16.

The repository currently has no credential store, session adapter, provider-backed forms, feed, Details fetch or durable Favourites repository. The normal entry opens signed-out Login and lets the user visit the Register shell. Controlled session outcomes and scoped article samples enter through a programmatic composition dependency in tests and the disposable Android fixture. Native launch props carry only the existing build metadata. The gate accepts private admission from a verified outcome and mounts a fresh private tree on the next admission. An explicit clearance outcome controls the sign-out confirmation. Real online verification, local credential clearance, crash/restart protection and scoped data access need their later adapters and tests.

## Changed files

| Files | Responsibility |
|---|---|
| [`App.tsx`](../../App.tsx), [`AppShell.tsx`](../../src/app/bootstrap/AppShell.tsx), [`academic.tsx`](../../src/app/composition/academic.tsx), [`useSessionGate.ts`](../../src/app/bootstrap/useSessionGate.ts) | Wire the root, preserve the store lifetime and isolate the active session flow. |
| [`src/navigation/`](../../src/navigation), [`contentId.ts`](../../src/shared/contracts/contentId.ts), [`Actions.tsx`](../../src/theme/ui/Actions.tsx) | Typed navigators, route shells, branded ID validation, and a button ref for returning focus. |
| [`package.json`](../../package.json), [`package-lock.json`](../../package-lock.json), [`MainActivity.kt`](../../android/app/src/main/java/com/orbitpro/dev/MainActivity.kt) | Reuse G0 pins for React Navigation Native 7.5.2, native-stack 7.21.1, bottom-tabs 7.22.0 and screens 4.30.1. Android installs the screens fragment factory before academic activity restoration. The lock adds 18 entries and retains existing versions, URLs and integrities. |
| [`jest.config.js`](../../jest.config.js), [`App.test.tsx`](../../__tests__/App.test.tsx), [`navigation.test.tsx`](../../__tests__/navigation.test.tsx) | Run the real registered entry and navigators with controlled outcomes and a simulated Android Back subscription. |

## Verification

- **Automated.** `npm run verify` passed TypeScript, ESLint, Prettier and 37 tests across five suites. Navigation cases covered signed-out launch, verified restore, recovery and retry, Register reset, independent tab history, Home query and publisher restoration, Favourites hardware Back dispatch, and logout with pending or failed clearance. The second test identity starts with a fresh library. A disposable compile probe rejected an unbranded ID, a missing param, an extra article field and a Profile push from Home. The runtime parser rejected invalid namespaces, leading zeroes, zero, overflow, trailing whitespace and extra fields.
- **Android build and normal entry.** `:app:assembleAcademicDebug` passed with the G0-pinned packages. APK SHA-256 `2c23145fa74ab0d8a98e42e8dca6bf954e60d505c728268ad6f748fecf77e7b6`. On the Pixel 8 Android 16 emulator, the APK cold-launched through the normal `index.js` to Login. Register opened and hardware Back returned to Login. A fixture marker appeared only in the disposable fixture Metro bundle.
- **Android navigation fixture.** Retry from session recovery admitted the verified fixture at Home. Search input `Mars` and the selected `SpaceNews` publisher survived Details. Visible Back restored the scrolled Home row at the same bounds `[63,1972][1017,2145]`. The Favourites tab was selected in the native hierarchy, and hardware Back from its Details returned to Favourites. Back from that tab’s root returned to Home. Profile opened from Details with the verified fixture name, and visible Back returned to Details. Private tabs stayed closed during sign-out recovery. Retrying clearance returned to Login with the sign-out notice. Simulated registration returned to Login before a separate sign-in opened fresh Home. After confirmed sign-out, hardware Back went to the Android launcher.
- **Android TalkBack.** The focus outline returned to the originating saved row after hardware Back from Favourites Details. Home-origin screen-reader focus, missing-row fallback and spoken output remain unverified.
- **iOS.** Xcode and an iOS runtime were unavailable on Windows. Native iOS Back, interactive dismissal and VoiceOver remain unverified.

## Open decisions

Step 16 approved the Home and Favourites tabs, Profile’s placement and ordinary Details Back. Owner confirmation remains open for Home-first Back at the Favourites tab root. Exact form limits and registration name mapping remain WD-04. Provider rights remain OD-02. [Step 16 contract](../design/ux-user-flows-and-design-system.md)
