import { makeStore } from '../src/app/store';
import { createAuthController } from '../src/features/auth';
import type {
  AuthProvider,
  ProtectedSessionStore,
} from '../src/features/auth/contracts';
import {
  fixtureIdentity,
  fixtureLogin,
  fixtureRecord,
  fixtureRegistration,
  testProvider,
  testStorage,
} from '../tests/fixtures/auth-session';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(complete => {
    resolve = complete;
  });
  return { promise, resolve };
}

function setup(provider = testProvider(), storage = testStorage()) {
  const store = makeStore();
  const dispatch = jest.spyOn(store, 'dispatch');
  const auth = createAuthController(store, { provider, storage });
  const snapshot = () => store.getState().auth;
  return { auth, snapshot, dispatch };
}

afterEach(() => jest.restoreAllMocks());

test('confirmed absence opens signed-out once for this store only', async () => {
  const read = jest.fn(testStorage().read);
  const verifyIdentity = jest.fn(testProvider().verifyIdentity);
  const first = setup(testProvider({ verifyIdentity }), testStorage({ read }));
  const second = setup();
  expect(first.snapshot().session.status).toBe('restoring');
  await Promise.all([first.auth.bootstrap(), first.auth.bootstrap()]);
  await first.auth.bootstrap();
  expect(read).toHaveBeenCalledTimes(1);
  expect(verifyIdentity).not.toHaveBeenCalled();
  expect(first.snapshot().session).toEqual({ status: 'signedOut' });
  expect(second.snapshot()).toMatchObject({
    generation: 0,
    session: { status: 'restoring' },
  });
});

test('read failure and transient online failure preserve the protected slot on Retry', async () => {
  const read = jest
    .fn()
    .mockRejectedValueOnce(new Error('unreadable private record'))
    .mockResolvedValue({ status: 'present', record: fixtureRecord });
  const verifyIdentity = jest
    .fn()
    .mockResolvedValueOnce({ ok: false, failure: { code: 'offline' } })
    .mockResolvedValue({ ok: true, value: { identity: fixtureIdentity } });
  const clear = jest.fn(testStorage().clear);
  const commit = jest.fn(testStorage().commit);
  const { auth, snapshot } = setup(
    testProvider({ verifyIdentity }),
    testStorage({ read, clear, commit }),
  );
  await auth.bootstrap();
  expect(snapshot().session).toMatchObject({
    status: 'recovery',
    operation: 'restore',
    failure: { code: 'storage' },
  });
  expect(verifyIdentity).not.toHaveBeenCalled();
  await auth.retry();
  expect(snapshot().session).toMatchObject({
    status: 'recovery',
    operation: 'restore',
    failure: { code: 'offline' },
  });
  await auth.retry();
  expect(snapshot().session).toEqual({
    status: 'signedIn',
    identity: fixtureIdentity,
  });
  expect(verifyIdentity).toHaveBeenCalledWith(
    fixtureRecord,
    'restore',
    expect.objectContaining({ aborted: false }),
  );
  expect(read).toHaveBeenCalledTimes(3);
  expect(clear).not.toHaveBeenCalled();
  expect(commit).not.toHaveBeenCalled();
});

test('a present deny-restore guard goes straight to local cleanup', async () => {
  const verifyIdentity = jest.fn(testProvider().verifyIdentity);
  const clear = jest
    .fn()
    .mockResolvedValueOnce('unconfirmed')
    .mockResolvedValueOnce('confirmedAbsent');
  const { auth, snapshot } = setup(
    testProvider({ verifyIdentity }),
    testStorage({ read: async () => ({ status: 'guarded' }), clear }),
  );
  await auth.bootstrap();
  expect(verifyIdentity).not.toHaveBeenCalled();
  expect(snapshot().session).toMatchObject({
    status: 'recovery',
    operation: 'clear',
  });
  await auth.retry();
  expect(snapshot().session).toEqual({ status: 'signedOut' });
  expect(clear).toHaveBeenCalledTimes(2);
});

test.each(['confirmed', 'unconfirmed'] as const)(
  'restoration with a replacement credential waits for %s persistence',
  async result => {
    const writing = deferred<void>();
    const persistence = deferred<typeof result>();
    const replacement = {
      ...fixtureRecord,
      accessToken: 'inert-replacement-value',
    };
    const commit = jest.fn(() => {
      writing.resolve();
      return persistence.promise;
    });
    const { auth, snapshot } = setup(
      testProvider({
        verifyIdentity: async () => ({
          ok: true,
          value: { identity: fixtureIdentity, replacement },
        }),
      }),
      testStorage({
        read: async () => ({ status: 'present', record: fixtureRecord }),
        commit,
      }),
    );
    const restoring = auth.bootstrap();
    await writing.promise;
    expect(snapshot().session.status).toBe('restoring');
    expect(commit).toHaveBeenCalledWith(replacement, expect.any(Function));
    persistence.resolve(result);
    await restoring;
    if (result === 'confirmed') {
      expect(snapshot().session).toEqual({
        status: 'signedIn',
        identity: fixtureIdentity,
      });
    } else {
      expect(snapshot().session).toMatchObject({
        status: 'recovery',
        operation: 'clear',
      });
    }
  },
);

test.each([
  { ok: false, failure: { code: 'invalidSession' } },
  {
    ok: true,
    value: { identity: { subject: '73', name: 'Different subject' } },
  },
] satisfies Awaited<ReturnType<AuthProvider['verifyIdentity']>>[])(
  'terminal restore outcome %# requires positive absence',
  async outcome => {
    const clear = jest.fn(testStorage().clear);
    const { auth, snapshot } = setup(
      testProvider({ verifyIdentity: async () => outcome }),
      testStorage({
        read: async () => ({ status: 'present', record: fixtureRecord }),
        clear,
      }),
    );
    await auth.bootstrap();
    expect(clear).toHaveBeenCalledTimes(1);
    expect(snapshot().session).toEqual({ status: 'signedOut' });
  },
);

test('login stays separate and Redux only sees the verified projection and safe failure codes', async () => {
  const committed = deferred<'confirmed'>();
  const committing = deferred<void>();
  const raw = 'private-provider-details';
  const login = jest
    .fn()
    .mockResolvedValueOnce({
      ok: false,
      failure: { code: 'invalidCredentials', raw },
    })
    .mockResolvedValueOnce({ ok: true, value: fixtureRecord });
  const commit = jest.fn(() => {
    committing.resolve();
    return committed.promise;
  });
  const { auth, snapshot, dispatch } = setup(
    testProvider({
      login,
      verifyIdentity: async () => ({
        ok: true,
        value: {
          identity: {
            ...fixtureIdentity,
            accessToken: fixtureRecord.accessToken,
          },
        },
      }),
    }),
    testStorage({ commit }),
  );
  await auth.bootstrap();
  await auth.signIn({ username: '', password: fixtureLogin.password });
  expect(login).not.toHaveBeenCalled();
  await auth.signIn(fixtureLogin);
  expect(snapshot()).toMatchObject({
    session: { status: 'signedOut' },
    login: { status: 'failed', failure: { code: 'invalidCredentials' } },
  });
  const pending = auth.signIn(fixtureLogin);
  await auth.signIn(fixtureLogin);
  await committing.promise;
  expect(snapshot()).toMatchObject({
    session: { status: 'signedOut' },
    login: { status: 'pending' },
  });
  expect(login).toHaveBeenCalledTimes(2);
  expect(commit).toHaveBeenCalledWith(fixtureRecord, expect.any(Function));
  committed.resolve('confirmed');
  await pending;
  expect(snapshot().session).toEqual({
    status: 'signedIn',
    identity: fixtureIdentity,
  });
  const serialized = JSON.stringify({
    actions: dispatch.mock.calls,
    state: snapshot(),
  });
  for (const excluded of [
    raw,
    fixtureLogin.password,
    fixtureRecord.accessToken,
    fixtureRecord.refreshToken,
    'password',
    'accessToken',
    'refreshToken',
  ]) {
    expect(serialized).not.toContain(excluded);
  }
});

test('unconfirmed login persistence selects clearance recovery before another login', async () => {
  const { auth, snapshot } = setup(
    testProvider(),
    testStorage({
      commit: async () => {
        throw new Error('write error');
      },
    }),
  );
  await auth.bootstrap();
  await auth.signIn(fixtureLogin);
  expect(snapshot().session).toMatchObject({
    status: 'recovery',
    operation: 'clear',
    failure: { code: 'storage' },
    reportSignOut: false,
  });
  await auth.retry();
  expect(snapshot().session).toEqual({ status: 'signedOut' });
});

test('sign-out retires late verification before it can start persistence', async () => {
  const checking = deferred<void>();
  const response =
    deferred<Awaited<ReturnType<AuthProvider['verifyIdentity']>>>();
  const commit = jest.fn(testStorage().commit);
  const { auth, snapshot, dispatch } = setup(
    testProvider({
      verifyIdentity: () => {
        checking.resolve();
        return response.promise;
      },
    }),
    testStorage({ commit }),
  );
  await auth.bootstrap();
  const pending = auth.signIn(fixtureLogin);
  await checking.promise;
  await auth.signOut();
  const afterLogout = dispatch.mock.calls.length;
  response.resolve({ ok: true, value: { identity: fixtureIdentity } });
  await pending;
  expect(snapshot().session).toEqual({
    status: 'signedOut',
    localSignOut: true,
  });
  expect(commit).not.toHaveBeenCalled();
  expect(dispatch.mock.calls).toHaveLength(afterLogout);
});

test('cancelling Login retires a network request without clearing the slot', async () => {
  const late = deferred<Awaited<ReturnType<AuthProvider['login']>>>();
  const verifyIdentity = jest.fn(testProvider().verifyIdentity);
  const clear = jest.fn(testStorage().clear);
  const { auth, snapshot } = setup(
    testProvider({ login: () => late.promise, verifyIdentity }),
    testStorage({ clear }),
  );
  await auth.bootstrap();
  const pending = auth.signIn(fixtureLogin);
  await auth.cancelLogin();
  late.resolve({ ok: true, value: fixtureRecord });
  await pending;
  expect(snapshot()).toMatchObject({
    session: { status: 'signedOut' },
    login: { status: 'idle' },
  });
  expect(verifyIdentity).not.toHaveBeenCalled();
  expect(clear).not.toHaveBeenCalled();
});

test('cancelling Login after persistence starts waits for clearance', async () => {
  const writing = deferred<void>();
  const saved = deferred<'confirmed'>();
  const clear = jest.fn(testStorage().clear);
  const { auth, snapshot } = setup(
    testProvider(),
    testStorage({
      commit: () => {
        writing.resolve();
        return saved.promise;
      },
      clear,
    }),
  );
  await auth.bootstrap();
  const pending = auth.signIn(fixtureLogin);
  await writing.promise;
  const retired = auth.cancelLogin();
  expect(snapshot().session.status).toBe('signingOut');
  expect(clear).not.toHaveBeenCalled();
  saved.resolve('confirmed');
  await Promise.all([pending, retired]);
  expect(clear).toHaveBeenCalledTimes(1);
  expect(snapshot().session).toEqual({ status: 'signedOut' });
});

test('sign-out waits for an active write and joins duplicate clearance requests', async () => {
  const writing = deferred<void>();
  const commit = deferred<'confirmed'>();
  const clear = jest
    .fn()
    .mockResolvedValueOnce('unconfirmed')
    .mockResolvedValueOnce('confirmedAbsent');
  const { auth, snapshot } = setup(
    testProvider(),
    testStorage({
      commit: () => {
        writing.resolve();
        return commit.promise;
      },
      clear,
    }),
  );
  await auth.bootstrap();
  const pending = auth.signIn(fixtureLogin);
  await writing.promise;
  const first = auth.signOut();
  expect(auth.signOut()).toBe(first);
  expect(snapshot().session.status).toBe('signingOut');
  expect(clear).not.toHaveBeenCalled();
  commit.resolve('confirmed');
  await Promise.all([pending, first]);
  expect(clear).toHaveBeenCalledTimes(1);
  expect(snapshot().session).toMatchObject({
    status: 'recovery',
    operation: 'clear',
    reportSignOut: true,
  });
  await auth.retry();
  expect(snapshot().session).toEqual({
    status: 'signedOut',
    localSignOut: true,
  });
});

test('registration omits password, discards a cancelled completion, and creates no session', async () => {
  const result =
    deferred<Awaited<ReturnType<AuthProvider['simulateRegistration']>>>();
  const registration = jest
    .fn()
    .mockReturnValueOnce(result.promise)
    .mockResolvedValueOnce({ ok: true, value: 'simulated' });
  const commit = jest.fn(testStorage().commit);
  const { auth, snapshot } = setup(
    testProvider({ simulateRegistration: registration }),
    testStorage({ commit }),
  );
  await auth.bootstrap();
  const withPassword = {
    ...fixtureRegistration,
    password: fixtureLogin.password,
  };
  const pending = auth.register(withPassword);
  expect(await auth.register(withPassword)).toBe(false);
  expect(registration).toHaveBeenCalledTimes(1);
  auth.cancelRegistration();
  expect(registration).toHaveBeenCalledWith(
    fixtureRegistration,
    expect.objectContaining({ aborted: true }),
  );
  result.resolve({ ok: true, value: 'simulated' });
  expect(await pending).toBe(false);
  expect(await auth.register(withPassword)).toBe(true);
  expect(snapshot()).toMatchObject({
    session: { status: 'signedOut' },
    registration: { status: 'simulated' },
  });
  expect(commit).not.toHaveBeenCalled();
});

test('provider Retry-After gates restoration and interactive retries', async () => {
  const now = jest.spyOn(Date, 'now').mockReturnValue(10_000);
  const throttled = {
    ok: false,
    failure: { code: 'rateLimited', retryAt: 12_000 },
  } as const;
  const read = jest
    .fn<ReturnType<ProtectedSessionStore['read']>, []>()
    .mockResolvedValueOnce({ status: 'present', record: fixtureRecord })
    .mockResolvedValueOnce({ status: 'absent' });
  const login = jest
    .fn()
    .mockResolvedValueOnce(throttled)
    .mockResolvedValueOnce({ ok: true, value: fixtureRecord });
  const verifyIdentity = jest
    .fn()
    .mockResolvedValueOnce(throttled)
    .mockResolvedValueOnce({ ok: true, value: { identity: fixtureIdentity } });
  const { auth, snapshot } = setup(
    testProvider({ login, verifyIdentity }),
    testStorage({ read }),
  );
  await auth.bootstrap();
  await auth.retry();
  expect(read).toHaveBeenCalledTimes(1);
  now.mockReturnValue(12_000);
  await auth.retry();
  now.mockReturnValue(11_000);
  await auth.signIn(fixtureLogin);
  await auth.signIn(fixtureLogin);
  expect(login).toHaveBeenCalledTimes(1);
  now.mockReturnValue(12_000);
  await auth.signIn(fixtureLogin);
  expect(snapshot().session.status).toBe('signedIn');
});
