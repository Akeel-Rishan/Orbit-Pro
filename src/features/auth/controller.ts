import type {
  AuthAdapters,
  AuthFailure,
  AuthResult,
  LoginInput,
  ProtectedSession,
  RegistrationInput,
  VerifiedIdentity,
} from './contracts';
import { retryAt, safeAuthFailure } from './failures';
import {
  authActions,
  type AuthState,
  type SessionStatus,
  type Submission,
} from './state';

type AuthStore = {
  getState(): { auth: AuthState };
  dispatch(
    action: ReturnType<(typeof authActions)[keyof typeof authActions]>,
  ): unknown;
};

// Step 24 supplies a real protected slot. The unprovisioned adapter stages nothing.
export const unprovisionedSessionStore: AuthAdapters['storage'] = {
  read: async () => ({ status: 'absent' }),
  commit: async () => 'unavailable',
  clear: async () => 'unconfirmed',
};

function validSubject(subject: string) {
  if (typeof subject !== 'string') return false;
  const id = Number(subject);
  return Number.isSafeInteger(id) && id > 0 && String(id) === subject;
}

function validRecord(record: ProtectedSession) {
  return (
    record &&
    validSubject(record.expectedSubject) &&
    typeof record.accessToken === 'string' &&
    typeof record.refreshToken === 'string' &&
    Boolean(record.accessToken.trim() && record.refreshToken.trim())
  );
}

function validIdentity(
  identity: VerifiedIdentity | undefined,
): identity is VerifiedIdentity {
  return Boolean(
    identity &&
      validSubject(identity.subject) &&
      typeof identity.name === 'string' &&
      identity.name.trim(),
  );
}

async function request<T>(
  run: () => Promise<AuthResult<T>>,
): Promise<AuthResult<T>> {
  try {
    const result = await run();
    return result.ok
      ? result
      : { ok: false, failure: safeAuthFailure(result.failure) };
  } catch {
    return { ok: false, failure: { code: 'unknown' } };
  }
}

function canSubmit(submission: Submission) {
  return (
    submission.status !== 'pending' &&
    (submission.status !== 'failed' ||
      Date.now() >= retryAt(submission.failure))
  );
}

export function createAuthController(
  store: AuthStore,
  { provider, storage }: AuthAdapters = { storage: unprovisionedSessionStore },
) {
  const get = () => store.getState().auth;
  const current = (generation: number) => get().generation === generation;
  let storageTail = Promise.resolve();
  let clearance: Promise<void> | undefined;
  let registrationAttempt = 0;
  let loginCommitGeneration: number | undefined;

  function start(session: SessionStatus, loginPending = false) {
    const next = get().generation + 1;
    store.dispatch(authActions.startGeneration({ session, loginPending }));
    return next;
  }

  function publish(generation: number, session: SessionStatus) {
    if (current(generation))
      store.dispatch(authActions.sessionChanged({ generation, session }));
  }

  function submit(
    generation: number,
    form: 'login' | 'registration',
    submission: Submission,
  ) {
    if (current(generation))
      store.dispatch(
        authActions.submissionChanged({ generation, form, submission }),
      );
  }

  // Keep provider calls outside the queue. A retired operation skips queued IO;
  // clearance waits for any secure write already in progress before readback.
  function secure<T>(generation: number, run: () => Promise<T>) {
    const operation = storageTail.then(() =>
      current(generation) ? run() : undefined,
    );
    storageTail = operation.then(
      () => {},
      () => {},
    );
    return operation.catch(() => undefined);
  }

  function recoverRestore(generation: number, failure: AuthFailure) {
    publish(generation, { status: 'recovery', operation: 'restore', failure });
  }

  function recoverClear(generation: number, reportSignOut: boolean) {
    publish(generation, {
      status: 'recovery',
      operation: 'clear',
      failure: { code: 'storage' },
      reportSignOut,
    });
  }

  function clear(reportSignOut: boolean): Promise<void> {
    if (get().session.status === 'signingOut') {
      return clearance ?? Promise.resolve();
    }
    const generation = start({ status: 'signingOut', reportSignOut });
    clearance = secure(generation, () => storage.clear()).then(result => {
      if (result === 'confirmedAbsent') {
        publish(
          generation,
          reportSignOut
            ? { status: 'signedOut', localSignOut: true }
            : { status: 'signedOut' },
        );
      } else {
        recoverClear(generation, reportSignOut);
      }
    });
    return clearance;
  }

  function admit(generation: number, { subject, name }: VerifiedIdentity) {
    publish(generation, { status: 'signedIn', identity: { subject, name } });
  }

  async function restore() {
    const generation = start({ status: 'restoring' });
    const saved = await secure(generation, () => storage.read());
    if (!current(generation)) return;

    if (saved?.status === 'absent') {
      publish(generation, { status: 'signedOut' });
      return;
    }
    if (saved?.status === 'guarded') {
      await clear(false);
      return;
    }
    if (saved?.status !== 'present' || !validRecord(saved.record)) {
      recoverRestore(generation, { code: 'storage' });
      return;
    }
    if (!provider) {
      recoverRestore(generation, { code: 'serviceUnavailable' });
      return;
    }

    const result = await request(() =>
      provider.verifyIdentity(saved.record, 'restore'),
    );
    if (!current(generation)) return;
    if (!result.ok) {
      if (result.failure.code === 'invalidSession') await clear(false);
      else recoverRestore(generation, result.failure);
      return;
    }

    const identity = result.value?.identity;
    const replacement = result.value?.replacement;
    if (!validIdentity(identity)) {
      recoverRestore(generation, { code: 'invalidResponse' });
      return;
    }
    if (identity.subject !== saved.record.expectedSubject) {
      await clear(false);
      return;
    }
    if (
      replacement &&
      (!validRecord(replacement) ||
        identity.subject !== replacement.expectedSubject)
    ) {
      recoverRestore(generation, { code: 'invalidResponse' });
      return;
    }
    if (
      replacement &&
      (await secure(generation, () => storage.commit(replacement))) !==
        'confirmed'
    ) {
      recoverClear(generation, false);
      return;
    }
    admit(generation, identity);
  }

  async function signIn(input: LoginInput) {
    const { session, login, registration } = get();
    if (
      session.status !== 'signedOut' ||
      !canSubmit(login) ||
      registration.status === 'pending'
    )
      return;
    const generation = start({ status: 'signedOut' }, true);
    const fail = (failure: AuthFailure) =>
      submit(generation, 'login', { status: 'failed', failure });
    if (!input.username.trim() || !input.password.trim()) {
      fail({ code: 'validation' });
      return;
    }
    if (!provider) {
      fail({ code: 'serviceUnavailable' });
      return;
    }

    const grant = await request(() =>
      provider.login({ username: input.username, password: input.password }),
    );
    if (!current(generation)) return;
    if (!grant.ok) {
      fail(grant.failure);
      return;
    }
    if (!validRecord(grant.value)) {
      fail({ code: 'invalidResponse' });
      return;
    }
    const verification = await request(() =>
      provider.verifyIdentity(grant.value, 'login'),
    );
    if (!current(generation)) return;
    if (!verification.ok) {
      fail(verification.failure);
      return;
    }

    const identity = verification.value?.identity;
    if (
      !validIdentity(identity) ||
      identity.subject !== grant.value.expectedSubject ||
      verification.value?.replacement
    ) {
      fail({ code: 'invalidResponse' });
      return;
    }
    const persisted = await secure(generation, () => {
      loginCommitGeneration = generation;
      return storage.commit(grant.value);
    });
    if (persisted === 'unavailable') {
      fail({ code: 'persistenceUnavailable' });
      return;
    }
    if (persisted !== 'confirmed') {
      recoverClear(generation, false);
      return;
    }
    admit(generation, identity);
  }

  async function register(input: RegistrationInput) {
    const { session, generation, login, registration } = get();
    if (
      session.status !== 'signedOut' ||
      !canSubmit(registration) ||
      login.status === 'pending'
    )
      return false;
    const attempt = ++registrationAttempt;
    if (!input.name.trim() || !input.username.trim() || !input.email.trim()) {
      submit(generation, 'registration', {
        status: 'failed',
        failure: { code: 'validation' },
      });
      return false;
    }
    if (!provider) {
      submit(generation, 'registration', {
        status: 'failed',
        failure: { code: 'serviceUnavailable' },
      });
      return false;
    }
    submit(generation, 'registration', { status: 'pending' });
    const result = await request(() =>
      provider.simulateRegistration({
        name: input.name,
        username: input.username,
        email: input.email,
      }),
    );
    if (!current(generation) || attempt !== registrationAttempt) return false;
    if (!result.ok || result.value !== 'simulated') {
      submit(generation, 'registration', {
        status: 'failed',
        failure: result.ok ? { code: 'invalidResponse' } : result.failure,
      });
      return false;
    }
    submit(generation, 'registration', { status: 'simulated' });
    return true;
  }

  return {
    bootstrap: () => (get().generation === 0 ? restore() : Promise.resolve()),
    signIn,
    cancelLogin: () => {
      const { generation, login, session } = get();
      if (session.status !== 'signedOut' || login.status !== 'pending') return;
      if (loginCommitGeneration === generation) {
        // A started credential write must settle and be cleared before another login.
        return clear(false);
      }
      start({ status: 'signedOut' });
    },
    register,
    cancelRegistration: () => {
      registrationAttempt++;
      const { generation } = get();
      submit(generation, 'registration', { status: 'idle' });
    },
    retry: () => {
      const { session } = get();
      if (
        session.status !== 'recovery' ||
        Date.now() < retryAt(session.failure)
      )
        return Promise.resolve();
      return session.operation === 'restore'
        ? restore()
        : clear(session.reportSignOut);
    },
    useAnotherAccount: () => {
      const { session } = get();
      return session.status === 'recovery' && session.operation === 'restore'
        ? clear(false)
        : Promise.resolve();
    },
    signOut: () => {
      const { session, login } = get();
      if (session.status === 'signedOut' && login.status !== 'pending')
        return Promise.resolve();
      return clear(true);
    },
  };
}

export type AuthController = ReturnType<typeof createAuthController>;
