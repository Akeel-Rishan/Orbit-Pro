# G4 — Durable library, account isolation and settings

**Assessment on 11 December 2026 (Asia/Colombo).** Step 35 completes required Profile and delivers persistent appearance as the selected academic bonus. G4 remains open for native interruption checkpoints required by the storage contract. [Roadmap Phase 7](../05-engineering-architecture-and-roadmap.md#phase-7--smart-search-library-and-settings-3135) · [Step 08 G4 acceptance](../architecture/data-model-and-database-specification.md#repository-concurrency-and-recovery)

## Step 35 — Profile and appearance

| Contract | Product behavior |
|---|---|
| **FR-SET-01 · SCR-07** | The labelled Profile header action opens the existing Settings route from Home, Details and Favourites. Profile displays the admitted identity's authenticated name and the accessible **Sign out** control. Sign-out retires the private tree at intent and shows root progress, then Login after confirmed clearance or **Retry sign-out** while clearance is uncertain. |
| **FR-SET-02 · WF-14 · AC-28** | Profile offers **System**, **Light** and **Dark**, with the current choice exposed as selected. With no saved choice the app follows system appearance. An explicit choice survives logout and account switch and restores on cold launch for the same build environment. The token context applies across the app, with the same theme driving navigation and supported system chrome. |
| **Storage and Retry** | The academic app reads the nonsecret `system`, `light` or `dark` value from `orbit-pro/a/theme/<buildNamespace>/<environment>` in a dedicated named AsyncStorage database. Writes serialize in accepted order. The confirmed theme stays active pending persistence. A failed write is checked by readback and offers **Retry theme** when unconfirmed. Read failure falls back to System and offers Retry. Session admission and Favourites continue independently. |

Profile follows the Step 17 signed-in name layout. The design and admitted identity model use a text name. After the Profile navigation tests passed, the existing Step 18 tokens, pinned AsyncStorage adapter, React Native Appearance and available Android emulator made the bonus feasible within Step 35. The later academic integration, accessibility and release checks remain scheduled. [Approved design](../design/ux-user-flows-and-design-system.md#scr-07-profilesettings) · [WF-14](../03-mvp-scope-and-business-workflow-specification.md#wf-14--theme-and-profile-fr-set-0102) · [Step 17 wireframes](../design/step-17-wireframes.html)

### Automated verification

`npm run verify` passed TypeScript, ESLint, Prettier and all **201 tests in 17 suites**. `git diff --check` passed. One run emitted a React Navigation test-timing warning in the existing favourites suite.

- **FR-SET-01 passed.** The product-root navigation tests exercised Profile from Details, the first authenticated name, pending logout, failed clearance and Retry, Android Back isolation, and a second verified identity with fresh private history.
- **AC-28 passed.** Three product-root cases covered system appearance with no saved override, explicit Light and Dark, System reset, new-store restoration against the same preference storage, unchanged Details and Home search on return, ordered rapid choices, write failure and Retry, and independent read recovery while the verified identity and library remain usable.

### Observed Android

**AC-28 passed on Android.** The Android 16 x86_64 emulator used the academic debug APK with its existing native AsyncStorage module and the Step 35 Metro bundle. With the device set to Light, the initial System selection rendered Light. After selecting Dark, the app was force-stopped without clearing its data. Relaunch gave a different process ID, reverified the same identity and restored Dark on Home, Details, Favourites and Profile. Both explicit choices were selected successfully. Screenshot inspection showed Step 18 colors and contrasting status icons and gesture navigation handle in both themes. Inactive tab text now uses the secondary text token, with a calculated contrast against the tab surface of **6.36:1 in Light** and **8.18:1 in Dark**.

**FR-SET-01 passed on Android.** Profile displayed the first demo account's verified name. **Sign out** returned to Login through the production session flow. A system Back event and relaunch kept the previous Profile closed. Signing in with the second demo account displayed its own verified name in Profile, with the device's Dark choice still selected. Empty Login submission on both themes showed readable inline field errors. Pending and failed secure cleanup were verified with controlled adapters.

## Library acceptance evidence

| Acceptance | Automated fixture evidence | Observed Android evidence from Steps 31–32 |
|---|---|---|
| **AC-23–25** · Durable save, remove and recovery | Home and Details share confirmed state. Duplicate Save preserves the original timestamp. Delayed writes preserve intent order across different IDs. Failed, corrupt and unsupported reads block replacement. Failed writes reconcile by readback and recover through Retry. | Native Home Save and Details Remove updated the other screen. SQLite readback confirmed the intended V1 ID and timestamp, then an empty snapshot. An acknowledged subsequent save survived process stop. |
| **AC-05** · Restart | A fresh store restored the same verified identity and saved ID from the same backing stores. Identity verification preceded library display. | A force-stop and relaunch restored demo A and `snapi:41159`, with a fresh process ID and matching native snapshot. |
| **AC-15** · Saved article navigation | The saved row opened independent Details by ID. Back selected the originating Favourites tab and showed its list. | Android Back restored Favourites and its saved row after reading the article. |
| **AC-26** · Same-installation isolation | Late success and rejection from A's pending read left B's loading state, confirmed library and storage correct. | A retained `snapi:41159` and B retained `snapi:41158` on the same installation. A → B → A showed only the corresponding account's records. Native readback confirmed distinct snapshots. |
| **AC-27** · Article unavailable | A 404 or 410 marks the saved row unavailable. Explicit removal persists across reload. A transient 503 keeps the article saved and retryable. | Provider failures were exercised through fixtures. |

[Step 31 durable writes](step-31-favourite-writes.md) · [Step 32 restart and account isolation](step-32-favourites-library.md)

## Open G4 checks

- The native V1 whole-value replacement remains unverified at controlled checkpoints before, during and after native IO, including an interrupted replacement and lost acknowledgement at representative record sizes. Acknowledged survival has Android restart evidence. Keep ADR-005 / OD-06 open before shipping this persistence path. [Step 08 G4 acceptance](../architecture/data-model-and-database-specification.md#repository-concurrency-and-recovery) · [Decision register](../decisions/decision-register.md)
- Physical Android, iOS and VoiceOver, TalkBack focus and announcements, and exact restoration of a deeply scrolled Favourites list remain unverified.

## Step 35 files

- [Profile route](../../src/navigation/ProfileRoute.tsx) and [private navigator](../../src/navigation/PrivateNavigator.tsx).
- [Appearance provider](../../src/theme/AppearanceProvider.tsx), [preference controller](../../src/theme/appearanceSettings.ts) and [theme hooks](../../src/theme/useTheme.ts).
- [Academic preference adapter](../../src/infrastructure/storage/academicAppearance.ts), [composition](../../src/app/composition/academic.tsx), [bootstrap contract](../../src/app/bootstrap/authConfiguration.ts) and [product App](../../App.tsx).
- [Appearance fixtures](../../__tests__/appearance.test.tsx) and this report.
