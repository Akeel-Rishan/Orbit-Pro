import { fireEvent, render, screen } from '@testing-library/react-native';
import { createAcademicRoot } from '../src/app/composition/academic';
import {
  academicAuthOrigin,
  academicDevelopment,
} from '../src/config/academic';
import { unprovisionedSessionStore } from '../src/features/auth';
import { discoveryApi } from '../src/features/discovery';
import { createDummyJsonAuth } from '../src/infrastructure/auth/dummyJson';
import {
  fixtureLogin,
  fixtureRecord,
  testStorage,
} from '../tests/fixtures/auth-session';
import { makeFeedStore } from '../tests/fixtures/discovery-store';
import identity from '../tests/fixtures/providers/dummyjson/current-user-success.json';
import invalid from '../tests/fixtures/providers/dummyjson/invalid-login.json';
import login from '../tests/fixtures/providers/dummyjson/login-success.json';
import registered from '../tests/fixtures/providers/dummyjson/registration-success.json';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));

jest.setTimeout(30_000);
const stores: ReturnType<typeof makeFeedStore>[] = [];
afterEach(() => {
  for (const store of stores.splice(0))
    store.dispatch(discoveryApi.util.resetApiState());
  jest.useRealTimers();
});

function json(value: unknown, status = 200, headers?: Record<string, string>) {
  return new Response(JSON.stringify(value), { status, headers });
}

async function openApp(send: typeof fetch, storage = testStorage()) {
  const Root = createAcademicRoot(academicDevelopment, {
    auth: { provider: createDummyJsonAuth(academicAuthOrigin, send), storage },
  });
  const store = makeFeedStore();
  stores.push(store);
  await render(<Root orbitBuild={academicDevelopment} initialStore={store} />);
  expect(await screen.findByRole('header', { name: 'Login' })).toBeVisible();
}

async function fillLogin() {
  await fireEvent.changeText(
    screen.getByLabelText('Username'),
    `  ${fixtureLogin.username} `,
  );
  await fireEvent.changeText(
    screen.getByLabelText('Password'),
    fixtureLogin.password,
  );
}

const signIn = () =>
  fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

test('login sends only username and password, then verifies the bearer identity before storing the pair', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json({ ...login, firstName: 'Login-only name' }))
    .mockResolvedValueOnce(json(identity));
  const commit = jest.fn(testStorage().commit);
  await openApp(send, testStorage({ commit }));
  await fillLogin();
  await signIn();

  expect(send).toHaveBeenCalledTimes(2);
  expect(send).toHaveBeenNthCalledWith(
    1,
    'https://dummyjson.com/auth/login',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify(fixtureLogin),
      credentials: 'omit',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Cache-Control': 'no-store',
      },
    }),
  );
  expect(send).toHaveBeenNthCalledWith(
    2,
    'https://dummyjson.com/auth/me',
    expect.objectContaining({
      method: 'GET',
      body: undefined,
      credentials: 'omit',
      headers: {
        Authorization: `Bearer ${login.accessToken}`,
        Accept: 'application/json',
        'Cache-Control': 'no-store',
      },
    }),
  );
  expect(commit).toHaveBeenCalledTimes(1);
  expect(commit).toHaveBeenCalledWith(
    {
      expectedSubject: String(identity.id),
      accessToken: login.accessToken,
      refreshToken: login.refreshToken,
    },
    expect.any(Function),
  );
  expect(
    await screen.findByRole('header', { name: 'Discoveries' }),
  ).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Profile' }));
  expect(
    await screen.findByRole('header', { name: 'Astra Fixture' }),
  ).toBeVisible();
});

test('rejected login displays safe credential feedback and skips identity lookup and persistence', async () => {
  const send = jest.fn().mockResolvedValueOnce(json(invalid, 400));
  const commit = jest.fn(testStorage().commit);
  await openApp(send, testStorage({ commit }));
  await fillLogin();
  await signIn();
  expect(
    await screen.findByText(
      'Check your username and password, then try again.',
    ),
  ).toBeVisible();
  expect(send).toHaveBeenCalledTimes(1);
  expect(commit).not.toHaveBeenCalled();
  expect(screen.queryByLabelText('Favourites')).toBeNull();
});

test('identity network error and mismatched subject leave Login available without a partial session', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(login))
    .mockRejectedValueOnce(new Error('Private transport details'))
    .mockResolvedValueOnce(json(login))
    .mockResolvedValueOnce(json({ ...identity, id: identity.id + 1 }))
    .mockResolvedValueOnce(json(login))
    .mockResolvedValueOnce(json(identity));
  const commit = jest.fn(testStorage().commit);
  await openApp(send, testStorage({ commit }));
  await fillLogin();
  await signIn();
  expect(
    await screen.findByText(
      'Couldn’t reach the account service. Check your connection and try again.',
    ),
  ).toBeVisible();
  expect(send).toHaveBeenCalledTimes(2);
  expect(commit).not.toHaveBeenCalled();
  await signIn();
  expect(
    await screen.findByText(
      'The account service returned an unexpected response. Try again.',
    ),
  ).toBeVisible();
  expect(commit).not.toHaveBeenCalled();
  expect(screen.queryByLabelText('Favourites')).toBeNull();
  await signIn();
  expect(
    await screen.findByRole('header', { name: 'Discoveries' }),
  ).toBeVisible();
  expect(commit).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledTimes(6);
});

test('missing protected persistence leaves the verified pair unpublished and Login usable', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(login))
    .mockResolvedValueOnce(json(identity));
  await openApp(send, unprovisionedSessionStore);
  await fillLogin();
  await signIn();
  expect(
    await screen.findByText(/Secure session storage is unavailable/),
  ).toBeVisible();
  expect(screen.getByRole('header', { name: 'Login' })).toBeVisible();
  expect(screen.queryByLabelText('Favourites')).toBeNull();
});

test('registration submits four public fields, reports the simulation, and never establishes a session', async () => {
  const send = jest.fn().mockResolvedValueOnce(json(registered, 201));
  const commit = jest.fn(testStorage().commit);
  await openApp(send, testStorage({ commit }));
  await fireEvent.press(screen.getByRole('button', { name: 'Register' }));
  for (const [label, value] of [
    ['Full name', '  Élodie  Vũ de Sá  '],
    ['Username', 'step23fixture'],
    ['Email', 'fixture@example.test'],
    ['Password', 'local-only'],
    ['Confirm password', 'local-only'],
  ])
    await fireEvent.changeText(screen.getByLabelText(label), value);
  await fireEvent.press(
    screen.getByRole('button', { name: 'Submit demo registration' }),
  );
  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith(
    'https://dummyjson.com/users/add',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        firstName: 'Élodie',
        lastName: 'Vũ de Sá',
        username: 'step23fixture',
        email: 'fixture@example.test',
      }),
      credentials: 'omit',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Cache-Control': 'no-store',
      },
    }),
  );
  expect(
    await screen.findByText(
      /These credentials can’t be used to sign in to DummyJSON/,
    ),
  ).toBeVisible();
  expect(screen.getByRole('header', { name: 'Login' })).toBeVisible();
  expect(screen.queryByLabelText('Favourites')).toBeNull();
  expect(commit).not.toHaveBeenCalled();
});

test('one-part names use an empty surname and service errors stay distinct from credential rejection', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(registered, 201))
    .mockResolvedValueOnce(json(invalid, 503));
  const provider = createDummyJsonAuth(academicAuthOrigin, send);
  expect(
    await provider.simulateRegistration({
      name: 'Ástra',
      username: 'probe',
      email: 'probe@example.test',
    }),
  ).toEqual({ ok: true, value: 'simulated' });
  expect(send.mock.calls[0][1].body).toBe(
    JSON.stringify({
      firstName: 'Ástra',
      lastName: '',
      username: 'probe',
      email: 'probe@example.test',
    }),
  );
  expect(await provider.login(fixtureLogin)).toEqual({
    ok: false,
    failure: { code: 'serviceUnavailable' },
  });
});

test.each([
  () => new Response('not JSON', { status: 200 }),
  () => json({ ...login, accessToken: 'bad\nheader' }),
  () => json({ ...login, id: '81001' }),
  () =>
    new Response(null, {
      status: 307,
      headers: { Location: 'https://example.test' },
    }),
])(
  'malformed or redirected login response %# stays blocked',
  async response => {
    const send = jest.fn().mockResolvedValueOnce(response());
    const provider = createDummyJsonAuth(academicAuthOrigin, send);
    expect(await provider.login(fixtureLogin)).toEqual({
      ok: false,
      failure: { code: 'invalidResponse' },
    });
    expect(send).toHaveBeenCalledTimes(1);
  },
);

test('transport only targets the validated origin and bounds requests', async () => {
  jest.useFakeTimers();
  const send = jest.fn().mockImplementation(() => new Promise(() => {}));
  const bad = createDummyJsonAuth('https://dummyjson.com.example.test', send);
  await expect(bad.login(fixtureLogin)).resolves.toEqual({
    ok: false,
    failure: { code: 'serviceUnavailable' },
  });
  expect(send).not.toHaveBeenCalled();
  const provider = createDummyJsonAuth(academicAuthOrigin, send);
  const pending = provider.login(fixtureLogin);
  jest.advanceTimersByTime(15_000);
  await expect(pending).resolves.toEqual({
    ok: false,
    failure: { code: 'timeout' },
  });
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0][1].signal.aborted).toBe(true);
});

test('retiring an account aborts in-flight transport and refuses a replay with the same signal', async () => {
  const outgoing = new AbortController();
  const send = jest.fn().mockImplementation(() => new Promise(() => {}));
  const provider = createDummyJsonAuth(academicAuthOrigin, send);
  const refresh = provider.refresh?.(fixtureRecord, outgoing.signal);
  expect(send).toHaveBeenCalledTimes(1);
  const nativeSignal = send.mock.calls[0][1].signal;
  expect(nativeSignal.aborted).toBe(false);

  outgoing.abort();
  expect(nativeSignal.aborted).toBe(true);
  await expect(refresh).resolves.toEqual({
    ok: false,
    failure: { code: 'cancelled' },
  });
  await expect(
    provider.verifyIdentity(fixtureRecord, 'restore', outgoing.signal),
  ).resolves.toEqual({
    ok: false,
    failure: { code: 'cancelled' },
  });
  expect(send).toHaveBeenCalledTimes(1);
});

test.each(['10', 'Thu, 01 Jan 1970 00:00:20 GMT'])(
  'normalizes Retry-After %s without retrying the request',
  async retry => {
    jest.useFakeTimers().setSystemTime(10_000);
    const send = jest
      .fn()
      .mockResolvedValueOnce(json({}, 429, { 'Retry-After': retry }));
    const provider = createDummyJsonAuth(academicAuthOrigin, send);
    await expect(provider.login(fixtureLogin)).resolves.toEqual({
      ok: false,
      failure: { code: 'rateLimited', retryAt: 20_000 },
    });
    expect(send).toHaveBeenCalledTimes(1);
  },
);
