import type { LoginInput, RegistrationInput } from './contracts';

export type FormMode = 'login' | 'registration';
export type AuthField =
  | 'name'
  | 'username'
  | 'email'
  | 'password'
  | 'confirmation';
export type AuthDraft = Record<AuthField, string>;

export const authFieldOrder = {
  login: ['username', 'password'],
  registration: ['name', 'username', 'email', 'password', 'confirmation'],
} as const satisfies Record<FormMode, readonly AuthField[]>;

export function validateAuthDraft(mode: FormMode, draft: AuthDraft) {
  const errors: Partial<Record<AuthField, string>> = {};
  if (!draft.username.trim()) errors.username = 'Enter your username.';
  if (!draft.password.trim()) errors.password = 'Enter your password.';
  if (mode === 'registration') {
    if (!draft.name.trim()) errors.name = 'Enter your full name.';
    if (!draft.email) errors.email = 'Enter your email address.';
    else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email) ||
      draft.email !== draft.email.trim()
    ) {
      errors.email = 'Enter a valid email address.';
    }
    if (!draft.confirmation.trim())
      errors.confirmation = 'Confirm your password.';
    else if (draft.confirmation !== draft.password)
      errors.confirmation = 'Enter the same password again.';
  }
  return errors;
}

export function loginInput(draft: AuthDraft): LoginInput {
  return { username: draft.username.trim(), password: draft.password };
}

export function registrationInput(draft: AuthDraft): RegistrationInput {
  return {
    name: draft.name.trim(),
    username: draft.username.trim(),
    email: draft.email,
  };
}
