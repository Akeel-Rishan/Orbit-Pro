# Step 18 — Theme tokens, typography and Feather

The foundation follows the owner-approved system appearance default and the Step 17 heading hierarchy. The wireframe palette and browser fonts were illustrative. Step 18 keeps the native system typeface and the existing launch and unavailable copy. Colour follows the OS through `useColorScheme`, with Light as the fallback when the scheme is unavailable. The approved persistent appearance preference belongs to the later Profile work. [Step 16 owner decisions](../design/ux-user-flows-and-design-system.md#owner-approved) · [Step 17 handoff](../design/step-17-interaction-handoff.md) · [Engineering standards](../04-technology-stack-and-engineering-standards-specification.md) · [Roadmap Phase 4](../05-engineering-architecture-and-roadmap.md#phase-4--ux-design-system-and-navigation-1620)

## Tokens and usage

| Area | Roles and chosen values |
|---|---|
| Colour | Light and dark palettes expose `background`, `surface`, `primaryText`, `secondaryText`, `accent`, `onAccent`, `border`, `focus`, `danger` and `success`. The palettes also select the system status-bar icon style. |
| Spacing | `xs` 4, `sm` 8, `md` 16, `lg` 24 and `xl` 32 logical units. |
| Corners | `sm` 4, `md` 8 and `lg` 16 logical units. |
| Typography | `screenTitle` 32/40 at 600, `heading` 24/32 at 600, `body` 16/24 at 400 and `caption` 14/20 at 400. Values are size/line height. The system font and native scaling are used. Text wraps in scrollable content. |
| Feather sizes | `sm` 16, `md` 24 and `lg` 32 logical units. The icon color takes a palette role and the name comes from the package's glyph type. |

The launch shell applies `typography.screenTitle`, renders its heading in `colors.primaryText`, and uses this decorative astronomy mark above it.

```tsx
<FeatherIcon name="star" size="lg" color="accent" />
```

The glyph stays at its named visual size. Heading text scales independently. The wrapper sets native accessibility exclusion for Android and iOS. For icon-only actions, put `accessibilityRole="button"` and an action-oriented `accessibilityLabel` on the enclosing `Pressable`.

## Integration and changed files

| Files | Change |
|---|---|
| [`tokens.ts`](../../src/theme/tokens.ts), [`useTheme.ts`](../../src/theme/useTheme.ts) | Shared visual roles and system appearance selection. |
| [`FeatherIcon.tsx`](../../src/theme/FeatherIcon.tsx) | Themed decorative icon using the package's static entry point. |
| [`AppShell.tsx`](../../src/app/bootstrap/AppShell.tsx), [`StartupUnavailable.tsx`](../../src/app/composition/StartupUnavailable.tsx) | Reused the token styles and existing safe-area, scroll and heading behaviour. The academic shell renders the star. The unavailable state uses the same palette. |
| [`package.json`](../../package.json), [`package-lock.json`](../../package-lock.json) | Exact `@react-native-vector-icons/feather` **14.0.0** direct pin with the G0-verified companion **14.0.0**. Existing version, resolution and integrity values were preserved. |
| [`Info.plist`](../../ios/OrbitPro/Info.plist) | Registers `Feather.ttf` under `UIAppFonts`. The Feather podspec supplies the resource through the existing Podfile's autolink. |
| [`App.test.tsx`](../../__tests__/App.test.tsx) | Mocks the native glyph in Jest while exercising the existing registered roots. |

Feather uses the MIT-licensed package previously verified with React Native 0.88.1 and Android in G0. Android autolinking and the package's font-copy task place `Feather.ttf` in the APK. The product needs a native rebuild after install. On macOS, run `bundle exec pod install` in `ios` after installing dependencies, then rebuild the target. [G0 technology baseline](technology-baseline.md) · [Feather React Native setup](https://github.com/oblador/react-native-vector-icons/blob/master/docs/SETUP-REACT-NATIVE.md)

## Verification

| Check | Result |
|---|---|
| Clean install and repository checks | `npm ci` from the populated local cache installed 895 packages without changing the lockfile. `npm run verify` passed TypeScript, lint, formatting and 25 tests across 3 suites. A disposable invalid glyph returned `TS2322`. Typecheck passed after its removal. |
| Contrast | Calculated sRGB contrast for primary, secondary, accent, danger and success against background and surface, plus on-accent text against accent. Minimum text ratio **6.36:1**. The minimum border or focus ratio against background and surface was **3.57:1**. [WCAG contrast method and thresholds](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Android build | `:app:assembleAcademicDebug` passed on Windows with Temurin 17.0.21.1+2, Gradle 9.4.1, AGP 9.2.1, compile SDK 37 and the existing NDK 27.1.12297006. The APK contained `assets/fonts/Feather.ttf`, byte-identical to the installed package font. APK SHA-256 `1d3edb83efc7b08ad46a03c9e23e2c954be9398a9ef1199a760b7cf3fcb6ad69`. |
| Android cold launch | Installed and launched `com.orbitpro.dev/.MainActivity` on the Pixel 8 emulator (Android 16, API 36, x86_64), with Metro serving the normal `index.js`. Visually confirmed the five-point Feather star and intact `Orbit Pro` heading in Light at the default setting and Dark at 200%. The compressed Android accessibility hierarchy retained the heading and omitted the decorative glyph. |
| Android large text | At 1080 × 2400 the heading bounds grew from 337 × 105 px at 100% to 421 × 123 px at 200%. A disposable Curiosity title using the same style wrapped to nine visible lines at 720 × 1600, 420 dpi and 200%, with no clipping. The product title was restored and successfully cold-launched again. The emulator settings and ADB reverse mapping were restored. Android applies a nonlinear curve, so the 32 sp title had its original size at the intermediate 150% setting. [Android native font scaling](https://developer.android.com/about/versions/14/features#non-linear-font-scaling) |
| iOS | The plist parsed and declares the packaged font. The React Native CLI resolved the Feather podspec. Xcode and CocoaPods were unavailable on the Windows host. iOS build, font rendering, Dynamic Type and VoiceOver remain unverified. |

The first Android hierarchy check exposed the icon's private-use character when the accessibility settings were applied only to the font component. The final wrapper applies those settings to a native view. Physical Android, TalkBack interaction and release signing were outside this verification.
