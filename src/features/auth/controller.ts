import {
  type AuthAdapters,
  type AuthFailure,
  type LoginInput,
  type RegistrationInput,
  type VerifiedIdentity,
  validRecord,
} from './contracts';
import { authRequest, retryAt } from './failures';
import { createRestoreIdentityCheck, validIdentity } from './restoreIdentity';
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

// An older APK can load the new debug bundle without a linked protected slot.
export const unprovisionedSessionStore: AuthAdapters['storage'] = {
  read: async () => ({ status: 'absent' }),
  commit: async () => 'unavailable',
  clear: async () => 'unconfirmed',
};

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
  let sessionRequest = new AbortController();
  let registrationRequest: AbortController | undefined;
  let registrationAttempt = 0;
  let loginCommitGeneration: number | undefined;

  function start(session: SessionStatus, loginPending = false) {
    const next = get().generation + 1;
    const retiringSession = sessionRequest;
    const retiringRegistration = registrationRequest;
    sessionRequest = new AbortController();
    registrationRequest = undefined;
    store.dispatch(authActions.startGeneration({ session, loginPending }));
    retiringSession.abort();
    retiringRegistration?.abort();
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
    const generation = get().generation + 1;
    // Queue first so a synchronous abort listener can join the same completion.
    // Native work starts in a microtask, after the generation is retired.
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
    start({ status: 'signingOut', reportSignOut });
    return clearance;
  }

  function admit(generation: number, { subject, name }: VerifiedIdentity) {
    publish(generation, { status: 'signedIn', identity: { subject, name } });
  }

  async function restore(generation = start({ status: 'restoring' })) {
    const signal = sessionRequest.signal;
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
      recoverRestore(generation, {
        code:
          saved?.status === 'malformed' || saved?.status === 'present'
            ? 'invalidStoredSession'
            : 'storage',
      });
      return;
    }
    if (!provider) {
      recoverRestore(generation, { code: 'serviceUnavailable' });
      return;
    }

    const isCurrent = () => current(generation);
    const checkIdentity = createRestoreIdentityCheck(
      saved.record,
      provider,
      isCurrent,
      async replacement =>
        (await secure(generation, () =>
          storage.commit(replacement, isCurrent),
        )) === 'confirmed',
      signal,
    );
    const result = await checkIdentity();
    if (!current(generation)) return;
    if (!result.ok) {
      if (result.failure.code === 'invalidSession') await clear(false);
      else if (result.failure.code === 'storage')
        recoverClear(generation, false);
      else recoverRestore(generation, result.failure);
      return;
    }
    admit(generation, result.value);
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
    const signal = sessionRequest.signal;
    if (!current(generation)) return;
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

    const grant = await authRequest(() =>
      provider.login(
        { username: input.username, password: input.password },
        signal,
      ),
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
    const verification = await authRequest(() =>
      provider.verifyIdentity(grant.value, 'login', signal),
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
      return storage.commit(grant.value, () => current(generation));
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
    const request = new AbortController();
    registrationRequest = request;
    submit(generation, 'registration', { status: 'pending' });
    if (request.signal.aborted) return false;
    const result = await authRequest(() =>
      provider.simulateRegistration(
        {
          name: input.name,
          username: input.username,
          email: input.email,
        },
        request.signal,
      ),
    );
    if (registrationRequest === request) registrationRequest = undefined;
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
    revalidate: () => {
      const { generation, session } = get();
      if (session.status !== 'signedIn') return Promise.resolve();
      // The same account still owns an already-activated Profile sign-out.
      // Private navigation stays gated while the session is revalidated.
      publish(generation, { status: 'restoring' });
      return restore(generation);
    },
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
      const request = registrationRequest;
      registrationRequest = undefined;
      const { generation } = get();
      submit(generation, 'registration', { status: 'idle' });
      request?.abort();
    },
    retry: (owner = get().generation) => {
      const { session } = get();
      if (
        !current(owner) ||
        session.status !== 'recovery' ||
        Date.now() < retryAt(session.failure)
      )
        return Promise.resolve();
      return session.operation === 'restore'
        ? restore()
        : clear(session.reportSignOut);
    },
    useAnotherAccount: (owner = get().generation) => {
      const { session } = get();
      return current(owner) &&
        session.status === 'recovery' &&
        session.operation === 'restore'
        ? clear(false)
        : Promise.resolve();
    },
    signOut: (owner = get().generation) => {
      if (!current(owner)) return Promise.resolve();
      const { session, login } = get();
      if (session.status === 'signedOut' && login.status !== 'pending')
        return Promise.resolve();
      return clear(true);
    },
  };
}

export type AuthController = ReturnType<typeof createAuthController>;
