# Step 19 — Accessible controls and state views

The academic MVP now has reusable controls and request feedback built with the Step 18 theme. The existing configuration-unavailable screen uses `ErrorState` with its existing heading and platform exit behavior. Place future controls in each screen’s normal reading order and keep the owning screen responsible for data, navigation and recovery. [Roadmap Phase 4](../05-engineering-architecture-and-roadmap.md#phase-4--ux-design-system-and-navigation-1620) · [Step 16 state catalogue](../design/ux-user-flows-and-design-system.md#screen-state-catalogue) · [Step 17 handoff](../design/step-17-interaction-handoff.md) · [Step 18 foundation](step-18-theme-and-feather.md)

## Changed files and screen mapping

| File and component | Screen and state |
|---|---|
| [`AppInput.tsx`](../../src/theme/ui/AppInput.tsx) · `AppInput` | SCR-02 Login and SCR-03 Register fields, SCR-04 Home search. The visible label stays in place during entry. The input’s accessible name includes its current validation error so the error is available on return. The caller supplies a ref to focus the first invalid field and handles keyboard submission and scrolling. |
| [`Actions.tsx`](../../src/theme/ui/Actions.tsx) · `AppButton`, `IconButton`, `FilterChip` | SCR-02/03 submit, SCR-01/04–06 Retry, SCR-06 Go to Home and SCR-07 Sign out use text actions. SCR-02/03 password visibility and SCR-04/05 save/remove can use an action-labelled glyph. The approved Profile header remains visibly labelled. SCR-04 publisher selection uses a check mark and a selected accessibility state. |
| [`controlMetrics.ts`](../../src/theme/ui/controlMetrics.ts) | Fields, text buttons, icon buttons and chips use a 48 logical-unit minimum. Text keeps native scaling, and button height can grow when its label wraps. |
| [`StatusViews.tsx`](../../src/theme/ui/StatusViews.tsx) · `LoadingState` | SCR-01 session check/sign-out, SCR-04 feed/search/refresh, SCR-05 detail fetch and SCR-06 hydration. Mount beside usable results during refresh. Pass the message for the current operation. Use `announce={false}` where a screen already announces the transition or focuses its heading. |
| `StatusViews.tsx` · `EmptyState` | SCR-04 **No articles available** for browse or **No matching articles** for a search, with applicable reset actions. SCR-06 **No saved articles** with **Go to Home** only after confirmed empty. |
| `StatusViews.tsx` · `ErrorState` and `OfflineBanner` | SCR-01 unresolved session or clearance, SCR-04 current-query/catalogue failure, SCR-05 detail/source failure, SCR-06 unreadable storage. Use `OfflineBanner` for request failure when the session remains admitted. Unresolved session validity enters neutral SCR-01 Recovery. |
| [`StartupUnavailable.tsx`](../../src/app/composition/StartupUnavailable.tsx) and [`sharedUi.test.tsx`](../../__tests__/sharedUi.test.tsx) | Existing configuration failure renders the shared heading with no Retry. Component tests exercise the future screen states using caller-owned fixtures. |

Return the operation’s promise from `onPress` to lock activation until it settles. Handle recoverable failures in the caller before settling. An external `busy` state can also disable activation, for example when the submit handler is shared with the keyboard. Keep the same committed query and publisher on Home Retry. In Favourites, reread the same user scope and preserve the stored record. Feature-specific cards, search orchestration and storage operations belong with their respective screens.

```tsx
<ErrorState
  title="Couldn’t load articles"
  retry={{ label: 'Retry', onPress: retryCurrentQuery }}
/>
```

## Verification

- **Automated.** `npm run verify` passed TypeScript, ESLint, Prettier and 32 tests across four suites. Seven Step 19 cases covered input labels and errors, decorative glyph exclusion, selected/busy/disabled states, repeated activation, render-stable loading announcements, both empty cases, offline copy and retry after failure with caller state retained. `git diff --check` passed. The dependency lock stayed unchanged.
- **Android native.** The Pixel 8 emulator ran Android 16 at 420 dpi. In a disposable Metro fixture, hierarchy bounds measured 126 px (48 dp) for the icon button’s width and height and for the field and Retry height at 1080 × 2400 and default text. At 720 × 1600 and 200% system text, the field label, error and state messages wrapped. Scrolling reached Retry, Clear all and Go to Home without clipping or overlap. An earlier build reused stale generated autolinking data and omitted the font. After regenerating that data, `:app:assembleAcademicDebug` passed and the APK contained `assets/fonts/Feather.ttf`. The rebuilt APK (`fae9a78f9507b367dd16f22d8e5df6b31b9e10d6495aa0ae0b5ba7739d6a4b1e`) showed the profile glyph in the enlarged fixture and the star and heading on a cold launch through the normal `index.js`. The emulator settings and ADB tunnel were restored.
- **Android accessibility.** With TalkBack bound, the focus outline reached the heading, search field, publisher control and Retry. Keyboard activation selected the publisher and ran Retry, which became available after the simulated failure. The Android event monitor separately captured one announcement for a changed status and one for each of two distinct retry failures. Spoken output and full touch-gesture traversal remain unverified on this headless emulator.
- **iOS.** Xcode and VoiceOver were unavailable on this Windows host. Native layout, touch targets, focus and speech remain unverified on iOS.

## Open decisions

WD-04 still covers exact authentication form limits, registration name mapping and provider policy. OD-02 still covers image/display rights and retained article metadata. Neither changes the Step 19 control contracts. The proposed Home-first tab-root Back policy belongs to navigation review. The pre-existing Step 18 worktree edits remain in place. Step 19 changes are available for review in the worktree. [Open UX decisions](../design/ux-user-flows-and-design-system.md#still-unresolved) · [Step 17 Back behavior](../design/step-17-interaction-handoff.md#interaction-and-implementation-notes)
