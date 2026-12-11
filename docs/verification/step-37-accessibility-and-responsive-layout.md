# Step 37 — Accessibility and responsive layout audit

**AC-40 status: PARTIAL.** The Android portrait journey, landscape navigation and recovery, minimum targets checked below, and measured contrast passed. A complete native screen-reader walkthrough, the full landscape keyboard path, and iOS remain unverified.

Scope covers SCR-01–07, [AC-40](../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue) and [NFR-03–04](../02-product-requirements-document.md#9-non-functional-requirements), using the [Step 17 interaction handoff](../design/step-17-interaction-handoff.md), [theme](step-18-theme-and-feather.md), [shared controls](step-19-accessible-ui.md) and [delivered offline states](step-36-offline-recovery.md). The current academic app offers Home, Favourites and Profile tabs and persistent Light, Dark and System appearance.

## Findings and fixes

| Finding | Fix and expected behavior |
|---|---|
| The Home list had no explicit keyboard avoidance on Android or automatic keyboard insets on iOS. | Share the existing Android keyboard viewport with auth and enable automatic list keyboard insets on iOS. Hide the bottom tabs while the keyboard is shown so publisher and recovery controls can use the available height. |
| Android can replace the landscape field with a full-screen extracted editor. | Shared inputs opt out of the extracted editor to keep the app's field labels and validation in the scrollable form. |
| Fixed-height tab layouts reserve little room for the enlarged label and accessible bounds can be shorter than the visual bar. | Reserve a native-scaled label area and keep a separate bottom safe-area allowance. Allow wrapped portrait labels on narrow screens and place the labels beside the Feather glyphs in landscape. |
| Typing `M → Ma → Mars` announced **Searching…** three times in the real-root regression test. | The Home screen owns a single announcement for the pending search. The loading indicator stays discoverable. The regression now asserts one announcement across the three keystrokes and the transition into the provider request. |
| Details had no explicit heading focus target on entry. Login after logout or simulated registration lacked a focus target. | Request focus on the destination heading. Details keeps the same heading when the article title arrives, and preserves the browser-return reading position. Back continues to target the originating card or saved row. |
| In a card list, identical Save and Remove labels lacked article context. | Keep the actions independent of **Open article** and attach the article title as a screen-reader hint to the shared favourite action. The confirmed action label and saved-state text remain discoverable. |

## Contrast

Ratios use the sRGB foreground and background colours of the rendered roles. The pass limits are 4.5:1 for normal text and 3:1 for large text and actionable boundaries or icons. Passive dividers do not carry state or identify an action. Selection also uses a checkmark or the active tab pill and an accessibility selected state. Error and offline panels include text and an alert glyph.

Android screenshot samples contained the expected Light background and text pixels (`#ffffff`, `#101010`, `#555555`) and Dark roles (`#080808`, `#fafafa`, `#b5b5b5`). The remaining pairs use the role values applied by the shared components.

| Role and surface | Light | Dark |
|---|---:|---:|
| Muted publisher text on article card | 6.78 | 8.91 |
| Secondary navigation text and inactive glyph on background | 7.46 | 9.77 |
| Placeholder on input field | 7.14 | 9.28 |
| Selected chip text and active tab glyph on accent | 19.03 | 19.19 |
| Validation error text on background | 15.52 | 15.17 |
| Error/offline heading and body on panel | 17.30 / 6.78 | 17.50 / 8.91 |
| Error/offline glyph on panel | 14.11 | 13.83 |
| Input boundary on field and button boundary on surface | 4.35 / 4.13 | 4.75 / 4.56 |
| Focus boundary on surface | 17.30 | 17.50 |

## Native checks

Android used the rebuilt academic debug APK and the normal activity entry. The physical Samsung used the product bundle. The emulator used the same components, navigators and store with temporary controlled adapters for the reproduction cases.

| Device and configuration | Observed |
|---|---|
| Samsung Galaxy A03s, Android 12, 384 × 853 dp portrait, 100%, Dark | Live Home and Profile. Home, Favourites and Profile tab bounds measured 128 × 56 dp after adjustment. The previous Android hierarchy clipped those bounds to 128 × 34 dp even though the visible label could still activate the tab by touch. |
| Pixel emulator, Android 16, 320 × 640 dp portrait, 150%, Light, Gboard | Login and Register surfaced the lowest-field errors while the keyboard stayed open. The confirmation error wrapped and Submit remained reachable. Correcting the confirmation completed simulated registration. A corrected Login admitted the fixture identity. Home kept Gboard open through a publisher selection, wrapped the selected publisher name, and retained the Mars query and publisher after Details Back. The long Details headline wrapped to eight lines. Saving in Details populated the corresponding Favourites row. Profile displayed the admitted name and appearance choices. |
| Pixel emulator, Android 16, 390 × 844 dp portrait, 100%, Dark, TalkBack | Login rendered at the larger reference width. The TalkBack service bound and visible accessibility focus reached the NASA photo credit. With TalkBack enabled at 320 × 640 dp and 150%, invalid native keyboard submission focused Username and exposed its error in the accessible name. Sequential focus and activation across the private journey and audible speech were unverified. [TalkBack keyboard reference](https://support.google.com/accessibility/android/answer/6110948) |
| Pixel emulator, Android 16, 640 × 320 dp landscape, 150%, Dark | Rotating the admitted app retained its private navigation and produced tab targets about 213 × 64 dp. Profile sign-out entered recovery after the controlled clearance failure. Retry returned to Login. Login's local sign-out notice was visible after switching back to portrait. A Gboard font-size notice obscured the initial landscape form, and the full landscape keyboard walk remains unverified. |
| iOS reference sizes, 320 × 640 pt and 390 × 844 pt | Unverified on Windows. Xcode, native iOS keyboard and Dynamic Type behavior, VoiceOver, native touch bounds and gestures were unavailable. |

The 150% portrait tab bounds were approximately 106.5 × 94 dp. Details Back and Show password measured 48 × 48 dp, and Save measured 272 × 48 dp. Back and Save activated their own controls and saving kept Details open. The Samsung's full publisher chip fill measured 90 px high at 300 dpi, or 48 dp. The long chip's visible bounds while partly clipped by the IME measured 260 × 42.5 dp and it activated independently. Its fully exposed native height was not recorded. Chips and icon actions share the 48 logical-unit style minimum. The Feather Back arrow, Home, bookmark, profile, search, and form-action glyphs were visible on Android. The Orbit mark is decorative brand artwork. The accessibility hierarchy exposes the control labels and selected tab state.

## Automated and scope checks

`npm run verify` passed type checking, lint, formatting and 209 tests across 17 suites. The suite exercises the real root and query, field and error labels, selected states, separate open and save actions, offline/empty/retry states, and the heading and single-announcement regressions. There were non-failing React `act(...)` timing warnings. `git diff --check` passed. No dependency or lockfile change was needed.

The first enlarged-text form run used the product Metro endpoint and submitted synthetic demo registration data and a rejected synthetic login to DummyJSON. The emulator was then pointed explicitly at the temporary audit endpoint. Subsequent signed-in tests used controlled adapters. The Samsung stayed on the product endpoint and retained its existing account and settings.

Changed source files are `AuthForm.tsx`, `DetailsRoute.tsx`, `FavouriteControls.tsx`, `HomeRoute.tsx`, `PrivateNavigator.tsx`, `RouteFrame.tsx`, `Actions.tsx` and `AppInput.tsx`. Regression checks are in `homeFeed.test.tsx` and `sharedUi.test.tsx`.
