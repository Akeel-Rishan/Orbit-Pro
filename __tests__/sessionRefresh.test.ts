import { makeStore } from '../src/app/store';
import { academicAuthOrigin } from '../src/config/academic';
import { createAuthController } from '../src/features/auth';
import { createRestoreIdentityCheck } from '../src/features/auth/restoreIdentity';
import { createDummyJsonAuth } from '../src/infrastructure/auth/dummyJson';
import { fixtureRecord, testStorage } from '../tests/fixtures/auth-session';
import identity from '../tests/fixtures/providers/dummyjson/current-user-success.json';

const record = { ...fixtureRecord, expectedSubject: String(identity.id) };
const rotated = {
  accessToken: 'rotated-test-access',
  refreshToken: 'rotated-test-refresh',
};
const updated = { ...record, ...rotated };
const verifiedIdentity = {
  subject: record.expectedSubject,
  name: 'Astra Fixture',
};

function json(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), { status });
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(complete => {
    resolve = complete;
  });
  return { promise, resolve };
}

function setup(send: typeof fetch) {
  let saved = record as typeof record | undefined;
  const store = makeStore();
  const storage = testStorage({
    read: async () =>
      saved ? { status: 'present', record: saved } : { status: 'absent' },
    commit: jest.fn(async replacement => {
      saved = replacement;
      return 'confirmed';
    }),
    clear: jest.fn(async () => {
      saved = undefined;
      return 'confirmedAbsent';
    }),
  });
  const provider = createDummyJsonAuth(academicAuthOrigin, send);
  const auth = createAuthController(store, { provider, storage });
  return {
    auth,
    storage,
    provider,
    session: () => store.getState().auth.session,
  };
}

test('an expired access token refreshes with the stored refresh value and commits both replacements after identity verification', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json({}, 401))
    .mockResolvedValueOnce(json(rotated))
    .mockResolvedValueOnce(json(identity));
  const { auth, storage, session } = setup(send);
  await auth.bootstrap();
  expect(send).toHaveBeenNthCalledWith(
    2,
    'https://dummyjson.com/auth/refresh',
    expect.objectContaining({
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      body: JSON.stringify({ refreshToken: record.refreshToken }),
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-store',
        'Content-Type': 'application/json',
      },
    }),
  );
  expect(send).toHaveBeenNthCalledWith(
    3,
    'https://dummyjson.com/auth/me',
    expect.objectContaining({
      method: 'GET',
      headers: expect.objectContaining({
        Authorization: `Bearer ${rotated.accessToken}`,
      }),
    }),
  );
  expect(storage.commit).toHaveBeenCalledWith(updated, expect.any(Function));
  expect(await storage.read()).toEqual({ status: 'present', record: updated });
  expect(session()).toEqual({ status: 'signedIn', identity: verifiedIdentity });
  expect(send).toHaveBeenCalledTimes(3);
});

test('simultaneous 401 responses share one refresh, replay and confirmed storage result', async () => {
  const bothUnauthorized = deferred<Response>();
  const startedCommit = deferred<void>();
  const durable = deferred<boolean>();
  const waiting = jest.fn();
  const send = jest
    .fn()
    .mockImplementationOnce(() =>
      bothUnauthorized.promise.then(response => response.clone()),
    )
    .mockImplementationOnce(() =>
      bothUnauthorized.promise.then(response => response.clone()),
    )
    .mockResolvedValueOnce(json(rotated))
    .mockResolvedValueOnce(json(identity));
  const provider = createDummyJsonAuth(academicAuthOrigin, send);
  const commit = jest.fn(() => {
    startedCommit.resolve();
    return durable.promise;
  });
  const read = createRestoreIdentityCheck(record, provider, () => true, commit);
  const first = read().then(waiting);
  const second = read().then(waiting);
  bothUnauthorized.resolve(json({}, 401));
  await startedCommit.promise;
  expect(send.mock.calls.map(([url]) => url.split('.com')[1])).toEqual([
    '/auth/me',
    '/auth/me',
    '/auth/refresh',
    '/auth/me',
  ]);
  expect(commit).toHaveBeenCalledTimes(1);
  expect(waiting).not.toHaveBeenCalled();
  durable.resolve(true);
  await Promise.all([first, second]);
  expect(waiting).toHaveBeenCalledTimes(2);
  for (const [result] of waiting.mock.calls) {
    expect(result).toEqual({ ok: true, value: verifiedIdentity });
  }
});

test.each([
  { refreshStatus: 401, replayStatus: undefined, requests: 2 },
  { refreshStatus: 403, replayStatus: undefined, requests: 2 },
  { refreshStatus: 200, replayStatus: 401, requests: 3 },
])(
  'a definitive rejection clears the record with no further replay %#',
  async ({ refreshStatus, replayStatus, requests }) => {
    const send = jest
      .fn()
      .mockResolvedValueOnce(json({}, 401))
      .mockResolvedValueOnce(json(rotated, refreshStatus));
    if (replayStatus) send.mockResolvedValueOnce(json({}, replayStatus));
    const { auth, storage, session } = setup(send);
    await auth.bootstrap();
    expect(send).toHaveBeenCalledTimes(requests);
    expect(storage.commit).not.toHaveBeenCalled();
    expect(storage.clear).toHaveBeenCalledTimes(1);
    expect(session()).toEqual({ status: 'signedOut' });
  },
);

test('a transient refresh failure preserves the old pair and Recovery can retry it', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json({}, 401))
    .mockRejectedValueOnce(new Error('private transport detail'))
    .mockResolvedValueOnce(json({}, 401))
    .mockResolvedValueOnce(json(rotated))
    .mockResolvedValueOnce(json(identity));
  const { auth, storage, session } = setup(send);
  await auth.bootstrap();
  expect(session()).toEqual({
    status: 'recovery',
    operation: 'restore',
    failure: { code: 'network' },
  });
  expect(await storage.read()).toEqual({ status: 'present', record });
  expect(storage.commit).not.toHaveBeenCalled();
  expect(storage.clear).not.toHaveBeenCalled();
  await auth.retry();
  expect(session()).toEqual({ status: 'signedIn', identity: verifiedIdentity });
  expect(await storage.read()).toEqual({ status: 'present', record: updated });
});

test('logout during active-session refresh fences the response and a new controller finds no session', async () => {
  const refreshStarted = deferred<void>();
  const refreshResponse = deferred<Response>();
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(identity))
    .mockResolvedValueOnce(json({}, 401))
    .mockImplementationOnce(() => {
      refreshStarted.resolve();
      return refreshResponse.promise;
    });
  const { auth, storage, provider, session } = setup(send);
  await auth.bootstrap();
  expect(session().status).toBe('signedIn');
  const revalidate = auth.revalidate();
  await refreshStarted.promise;
  expect(session().status).toBe('restoring');
  await auth.signOut();
  expect(session()).toEqual({ status: 'signedOut', localSignOut: true });
  refreshResponse.resolve(json(rotated));
  await revalidate;
  expect(send).toHaveBeenCalledTimes(3);
  expect(storage.commit).not.toHaveBeenCalled();
  const restarted = makeStore();
  await createAuthController(restarted, { storage, provider }).bootstrap();
  expect(send).toHaveBeenCalledTimes(3);
  expect(restarted.getState().auth.session).toEqual({ status: 'signedOut' });
});

test('logout waits for an already-started refresh write before confirming credential absence', async () => {
  const writing = deferred<void>();
  const written = deferred<void>();
  const send = jest
    .fn()
    .mockResolvedValueOnce(json({}, 401))
    .mockResolvedValueOnce(json(rotated))
    .mockResolvedValueOnce(json(identity));
  const store = makeStore();
  let saved = record as typeof record | undefined;
  const commit = jest.fn(async (replacement: typeof record) => {
    writing.resolve();
    await written.promise;
    saved = replacement;
    return 'confirmed' as const;
  });
  const clear = jest.fn(async () => {
    saved = undefined;
    return 'confirmedAbsent' as const;
  });
  const auth = createAuthController(store, {
    provider: createDummyJsonAuth(academicAuthOrigin, send),
    storage: testStorage({
      read: async () =>
        saved ? { status: 'present', record: saved } : { status: 'absent' },
      commit,
      clear,
    }),
  });

  const restoring = auth.bootstrap();
  await writing.promise;
  const logout = auth.signOut();
  expect(store.getState().auth.session).toMatchObject({ status: 'signingOut' });
  expect(clear).not.toHaveBeenCalled();
  written.resolve();
  await Promise.all([restoring, logout]);
  expect(saved).toBeUndefined();
  expect(clear).toHaveBeenCalledTimes(1);
  expect(store.getState().auth.session).toEqual({
    status: 'signedOut',
    localSignOut: true,
  });
});

test('an incomplete replacement pair goes to recovery without clearing the old record', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json({}, 401))
    .mockResolvedValueOnce(json({ accessToken: rotated.accessToken }));
  const { auth, storage, session } = setup(send);
  await auth.bootstrap();
  expect(session()).toEqual({
    status: 'recovery',
    operation: 'restore',
    failure: { code: 'invalidResponse' },
  });
  expect(storage.commit).not.toHaveBeenCalled();
  expect(storage.clear).not.toHaveBeenCalled();
});

test('a malformed local slot has its own recovery and produces no provider requests', async () => {
  const send = jest.fn<Promise<Response>, Parameters<typeof fetch>>();
  const clear = jest.fn(testStorage().clear);
  const store = makeStore();
  const auth = createAuthController(store, {
    provider: createDummyJsonAuth(academicAuthOrigin, send),
    storage: testStorage({
      read: async () => ({ status: 'malformed' }),
      clear,
    }),
  });
  await auth.bootstrap();
  expect(store.getState().auth.session).toEqual({
    status: 'recovery',
    operation: 'restore',
    failure: { code: 'invalidStoredSession' },
  });
  expect(send).not.toHaveBeenCalled();
  expect(clear).not.toHaveBeenCalled();
});
