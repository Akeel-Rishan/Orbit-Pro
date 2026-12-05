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

export type AuthFailure =
  | {
      code:
        | 'invalidCredentials'
        | 'invalidSession'
        | 'validation'
        | 'offline'
        | 'network'
        | 'timeout'
        | 'serviceUnavailable'
        | 'invalidResponse'
        | 'storage'
        | 'persistenceUnavailable'
        | 'unknown';
    }
  | { code: 'rateLimited'; retryAt?: number };

export type AuthResult<T> =
  | { ok: true; value: T }
  | { ok: false; failure: AuthFailure };

export type AuthProvider = {
  login(input: LoginInput): Promise<AuthResult<ProtectedSession>>;
  // 'invalidSession' is terminal: the restore adapter must exhaust any eligible
  // refresh path before reporting it. A transient failure preserves the slot.
  verifyIdentity(
    record: ProtectedSession,
    purpose: 'login' | 'restore',
  ): Promise<
    AuthResult<{ identity: VerifiedIdentity; replacement?: ProtectedSession }>
  >;
  simulateRegistration(
    input: RegistrationInput,
  ): Promise<AuthResult<'simulated'>>;
};

export type ProtectedSessionRead =
  | { status: 'absent' | 'guarded' | 'unreadable' }
  | { status: 'present'; record: ProtectedSession };

export type ProtectedSessionStore = {
  // 'absent' means the guard and credential reads both confirmed absence.
  // 'guarded' takes precedence over reading or using the stored credential.
  read(): Promise<ProtectedSessionRead>;
  // Confirmation includes guard establishment, credential readback, and guard-clear readback.
  // 'unavailable' means the adapter could not start IO and staged nothing.
  commit(
    record: ProtectedSession,
  ): Promise<'confirmed' | 'unconfirmed' | 'unavailable'>;
  // Confirmation requires authoritative credential absence after guard-first cleanup.
  clear(): Promise<'confirmedAbsent' | 'unconfirmed'>;
};

export type AuthAdapters = {
  provider?: AuthProvider;
  storage: ProtectedSessionStore;
};
