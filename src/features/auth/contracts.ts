export type LoginInput = { username: string; password: string };

// Password and confirmation belong to local form validation for simulated A registration.
export type RegistrationInput = {
  name: string;
  username: string;
  email: string;
};

export type VerifiedIdentity = { subject: string; name: string };

// Private to the provider, session coordinator and protected adapter. Never dispatch this.
export type ProtectedSession = {
  expectedSubject: string;
  accessToken: string;
  refreshToken: string;
};

export function validSubject(subject: unknown): subject is string {
  if (typeof subject !== 'string') return false;
  const id = Number(subject);
  return Number.isSafeInteger(id) && id > 0 && String(id) === subject;
}

export function validToken(value: unknown): value is string {
  return (
    typeof value === 'string' && value.length > 0 && !/[^\x21-\x7e]/.test(value)
  );
}

export function validRecord(value: unknown): value is ProtectedSession {
  return Boolean(
    value &&
      typeof value === 'object' &&
      'expectedSubject' in value &&
      validSubject(value.expectedSubject) &&
      'accessToken' in value &&
      validToken(value.accessToken) &&
      'refreshToken' in value &&
      validToken(value.refreshToken),
  );
}

export type AuthFailure =
  | {
      code:
        | 'invalidCredentials'
        | 'invalidSession'
        | 'accessRejected'
        | 'validation'
        | 'offline'
        | 'network'
        | 'cancelled'
        | 'timeout'
        | 'serviceUnavailable'
        | 'invalidResponse'
        | 'storage'
        | 'invalidStoredSession'
        | 'persistenceUnavailable'
        | 'unknown';
    }
  | { code: 'rateLimited'; retryAt?: number };

export type AuthResult<T> =
  | { ok: true; value: T }
  | { ok: false; failure: AuthFailure };

export type AuthProvider = {
  login(
    input: LoginInput,
    signal?: AbortSignal,
  ): Promise<AuthResult<ProtectedSession>>;
  // A 401 from the bearer lookup is 'accessRejected'. The coordinator may
  // refresh once for a verified slot. Login has no automatic replay.
  verifyIdentity(
    record: ProtectedSession,
    purpose: 'login' | 'restore',
    signal?: AbortSignal,
  ): Promise<
    AuthResult<{ identity: VerifiedIdentity; replacement?: ProtectedSession }>
  >;
  refresh?(
    record: ProtectedSession,
    signal?: AbortSignal,
  ): Promise<AuthResult<ProtectedSession>>;
  simulateRegistration(
    input: RegistrationInput,
    signal?: AbortSignal,
  ): Promise<AuthResult<'simulated'>>;
};

export type ProtectedSessionRead =
  | { status: 'absent' | 'guarded' | 'unreadable' | 'malformed' }
  | { status: 'present'; record: ProtectedSession };

export type ProtectedSessionStore = {
  // 'absent' means the guard and credential reads both confirmed absence.
  // 'guarded' takes precedence over reading or using the stored credential.
  read(): Promise<ProtectedSessionRead>;
  // Confirmation includes guard establishment, credential readback, and guard-clear readback.
  // 'unavailable' means the adapter could not start IO and staged nothing.
  commit(
    record: ProtectedSession,
    isCurrent?: () => boolean,
  ): Promise<'confirmed' | 'unconfirmed' | 'unavailable'>;
  // Confirmation requires authoritative credential absence after guard-first cleanup.
  clear(): Promise<'confirmedAbsent' | 'unconfirmed'>;
};

export type AuthAdapters = {
  provider?: AuthProvider;
  storage: ProtectedSessionStore;
};
