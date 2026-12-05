# Step 22 — Academic Login and Register forms

The real Login and Register routes use the Step 19 input, button and status components. Both submit through the Step 21 controller, and the Step 20 navigator still owns admission and the return to Login. The standard build shows the forms and validates locally. Live DummyJSON wiring belongs to Step 23. [Roadmap Phase 5](../05-engineering-architecture-and-roadmap.md#phase-5--academic-authentication-and-accounts-2125) · [Step 17 wireframes](../design/step-17-wireframes.html) · [Step 21 contract](step-21-auth-session-contract.md)

## Login

| Visible label | Accepted input | Normalization and use |
|---|---|---|
| Username | Required, nonblank | Trim outer whitespace for the request. Preserve case and internal characters. Username autofill and keyboard Next. |
| Password | Required, nonblank | Preserve the exact string, including leading and trailing whitespace on an otherwise nonblank value. Masked by default with Show/Hide and current-password autofill. Keyboard Done submits. |

## Register

| Visible label | Accepted input | Normalization and use |
|---|---|---|
| Full name | Required, nonblank | Trim outer whitespace. Preserve Unicode and internal spacing. The form supplies one name to the registration port. |
| Username | Required, nonblank | Trim outer whitespace. Preserve case and internal characters. |
| Email | Required, basic `local@domain.tld` shape with no whitespace | Preserve the entered address and case. Surrounding whitespace is a format error under the wireframe rule. Use the email keyboard. |
| Password | Required, nonblank | Preserve the exact value for local comparison. Masked by default with Show/Hide. Autofill is off for this simulated registration password. |
| Confirm password | Required, nonblank and exactly equal to Password | Keep the entered value unchanged and masked. Keyboard Done submits. Both password fields stay on the form. |

There is no product-approved minimum length, character-class rule, exact maximum or provider-specific identifier limit in WD-04. The form applies the documented required/format/match checks. Provider name mapping and exact limits remain open. [Academic provider contract](../architecture/api-integration-specification.md#dummyjson-academic-authentication) · [Step 16 unresolved decisions](../design/ux-user-flows-and-design-system.md#still-unresolved)

On submit, each invalid field shows its own message. Input and accessibility focus move to the first invalid field, whose accessible label includes the error. Flagged fields revalidate as the draft changes. Other entries are preserved. Keyboard and button submissions share one in-flight guard. Step 21 supplies safe failure feedback and rate-limit eligibility. Successful registration sends only name, username and email, clears local secrets and returns to Login with the simulation notice. Login leaves the route only after the controller admits the session. Back retires a pending request. If a protected write already started, the controller waits for it and requires clearance before enabling another login.

## Changed files

| Files | Change |
|---|---|
| [`AuthForm.tsx`](../../src/navigation/AuthForm.tsx), [`AuthNavigator.tsx`](../../src/navigation/AuthNavigator.tsx), [`RootNavigator.tsx`](../../src/navigation/RootNavigator.tsx), [`RouteFrame.tsx`](../../src/navigation/RouteFrame.tsx) | Render the forms on the existing routes, handle native focus and keyboard, and preserve registration and session navigation. |
| [`forms.ts`](../../src/features/auth/forms.ts), [`index.ts`](../../src/features/auth/index.ts), [`controller.ts`](../../src/features/auth/controller.ts), [`authConfiguration.ts`](../../src/app/bootstrap/authConfiguration.ts) | Define validation and payloads, handle unconfigured submission and cancelled login safely, and remove fixture-prefilled credentials. |
| [`authForms.test.tsx`](../../__tests__/authForms.test.tsx), [`navigation.test.tsx`](../../__tests__/navigation.test.tsx), [`authSession.test.ts`](../../__tests__/authSession.test.ts) | Test the real forms and navigator with synthetic entries and controlled adapters, including login cancellation. |

## Verification

- **Automated.** `npm run verify` passed TypeScript, ESLint, Prettier and all 55 tests across seven suites. The real form tests covered required fields, email format, exact password matching, first-error accessibility focus, inline correction, normalized payloads, keyboard/button overlap, adapter failure and retry, and both success destinations. Invalid submissions made zero provider calls. The tests captured one call for concurrent triggers. Controller tests exercised cancellation before and after protected persistence started. The normal Metro bundle excluded fixture markers.
- **Android, Login and TalkBack.** The Pixel 8 emulator used an academic debug build on a separate Metro port with controlled adapters. Gboard Next moved from Username to Password and Done submitted. An invalid submission focused Username with its inline error in the native accessible label. A controlled rejection stayed on Login, and retry reached Home with the verified fixture identity. With TalkBack active, the focus outline moved to the first invalid input. Audible output was unverified on the headless emulator.
- **Android, Register and large text.** Gboard Next moved through the five fields in order. A controlled offline error allowed Retry, which returned to signed-out Login with the simulation notice. At 720 × 1600 pixels, 420 dpi and 200% system text, submit buttons and the first wrapping errors were reachable with the keyboard open. The initial Android check exposed overlapping keyboard and scroll bounds. An Android keyboard inset plus explicit scroll-to-error corrected the behavior. iOS keyboard and VoiceOver were unavailable on this Windows host.
