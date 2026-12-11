import {
  act,
  cleanup as cleanupRenderedTree,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { AppState, BackHandler } from 'react-native';
import { createAcademicRoot } from '../src/app/composition/academic';
import { academicDevelopment } from '../src/config/academic';
import type {
  AuthAdapters,
  AuthProvider,
  ProtectedSession,
  ProtectedSessionRead,
} from '../src/features/auth/contracts';
import { discoveryApi } from '../src/features/discovery';
import { parseDetailsParams } from '../src/navigation/routes';
import { isAcademicContentId } from '../src/shared/contracts/contentId';
import * as actions from '../src/theme/ui/Actions';
import { makeFeedStore } from '../tests/fixtures/discovery-store';
import {
  fixtureIdentity,
  fixtureLogin,
  fixtureRecord,
  fixtureRegistration,
  testProvider,
  testStorage,
} from '../tests/fixtures/auth-session';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));

jest.setTimeout(30_000);

const articleId = 'snapi:1001';
if (!isAcademicContentId(articleId)) {
  throw new Error('Invalid navigation fixture');
}
const article = {
  articleId,
  title: 'Curiosity finds evidence of an ancient Mars stream',
  publisher: 'SpaceNews',
};
const secondId = 'snapi:1002';
if (!isAcademicContentId(secondId)) {
  throw new Error('Invalid navigation fixture');
}
const unrelated = {
  articleId: secondId,
  title: 'Webb studies an exoplanet',
  publisher: 'SpaceNews',
};
const preview = { articles: [article, unrelated], saved: [article] };
const nextIdentity = { subject: '73', name: 'Second verified traveller' };
const nextRecord = { ...fixtureRecord, expectedSubject: nextIdentity.subject };
const nextArticle = { ...unrelated, title: 'Second traveller’s solar article' };
const signedOut = { status: 'absent' } as const;
const saved = { status: 'present', record: fixtureRecord } as const;
const stores: ReturnType<typeof makeFeedStore>[] = [];

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((complete, fail) => {
    resolve = complete;
    reject = fail;
  });
  return { promise, resolve, reject };
}

async function renderRoot(auth: AuthAdapters, withNextContent = false) {
  const Root = createAcademicRoot(academicDevelopment, {
    auth,
    fixtures: {
      contentFor: subject => {
        if (subject === fixtureIdentity.subject) return preview;
        if (withNextContent && subject === nextIdentity.subject) {
          return { articles: [nextArticle], saved: [nextArticle] };
        }
      },
    },
  });
  const store = makeFeedStore(
    async () =>
      new Response(
        JSON.stringify({
          id: 1001,
          title: 'Full Mars report',
          news_site: article.publisher,
        }),
      ),
  );
  stores.push(store);
  return render(<Root orbitBuild={academicDevelopment} initialStore={store} />);
}

async function fillLogin() {
  await fireEvent.changeText(
    await screen.findByLabelText('Username'),
    fixtureLogin.username,
  );
  await fireEvent.changeText(
    screen.getByLabelText('Password'),
    fixtureLogin.password,
  );
}

function pendingAction(name: string) {
  const click = screen.getByRole('button', { name }).props.onClick;
  return () => click({ stopPropagation: jest.fn() });
}

async function startPendingAction(name: string, repeat = false) {
  const invoke = pendingAction(name);
  // RNTL awaits the handler's promise. Keep the deferred operation pending
  // until the test has inspected the gated route.
  await act(() => {
    invoke();
    if (repeat) invoke();
  });
}

function observeAndroidBack() {
  const handlers: Parameters<typeof BackHandler.addEventListener>[1][] = [];
  jest
    .spyOn(BackHandler, 'addEventListener')
    .mockImplementation((_event, handler) => {
      handlers.unshift(handler);
      return {
        remove: () => {
          const index = handlers.indexOf(handler);
          if (index !== -1) handlers.splice(index, 1);
        },
      };
    });

  return async () => {
    let handled = false;
    await act(() => {
      handled = handlers.some(
        handler =>
          handler({ type: 'hardwareBackPress', timeStamp: 0 }) === true,
      );
    });
    return handled;
  };
}

afterEach(async () => {
  await cleanupRenderedTree();
  for (const store of stores.splice(0)) {
    store.dispatch(discoveryApi.util.resetApiState());
  }
  jest.restoreAllMocks();
});

test('Launch gates a cold signed-out session and registration returns to a fresh Login root', async () => {
  const cold = deferred<typeof signedOut>();
  const back = observeAndroidBack();
  await renderRoot({
    provider: testProvider(),
    storage: testStorage({ read: () => cold.promise }),
  });
  expect(screen.getByText('Checking your session…')).toBeVisible();
  expect(screen.queryByLabelText('Favourites')).toBeNull();
  expect(screen.queryByRole('header', { name: 'Login' })).toBeNull();
  await act(() => cold.resolve(signedOut));
  expect(await screen.findByRole('header', { name: 'Login' })).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Register' }));
  await fireEvent.changeText(
    await screen.findByLabelText('Full name'),
    fixtureRegistration.name,
  );
  await fireEvent.changeText(
    screen.getByLabelText('Username'),
    fixtureRegistration.username,
  );
  await fireEvent.changeText(
    screen.getByLabelText('Email'),
    fixtureRegistration.email,
  );
  await fireEvent.changeText(
    screen.getByLabelText('Password'),
    fixtureLogin.password,
  );
  await fireEvent.changeText(
    screen.getByLabelText('Confirm password'),
    fixtureLogin.password,
  );
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Submit demo registration' }),
  );
  expect(
    await screen.findByText(
      'Demo registration complete. These credentials can’t be used to sign in to DummyJSON. Use an existing demo account.',
    ),
  ).toBeVisible();
  expect(await back()).toBe(false);
  expect(screen.queryByLabelText('Full name')).toBeNull();
  expect(screen.queryByLabelText('Favourites')).toBeNull();
});

test('failed hydration stays neutral until a successful Retry opens the restored session', async () => {
  const retry = deferred<ProtectedSessionRead>();
  const restore = jest
    .fn()
    .mockRejectedValueOnce(new Error('Fixture failure'))
    .mockReturnValueOnce(retry.promise);
  await renderRoot({
    provider: testProvider(),
    storage: testStorage({ read: restore }),
  });
  expect(
    await screen.findByRole('header', { name: 'Couldn’t verify your session' }),
  ).toBeVisible();
  expect(screen.queryByLabelText('Home')).toBeNull();
  await startPendingAction('Retry');
  expect(screen.getByText('Checking your session…')).toBeVisible();
  expect(screen.queryByLabelText('Home')).toBeNull();
  await act(() => retry.resolve(saved));
  expect(await screen.findByLabelText('Search articles')).toBeVisible();
  expect(restore).toHaveBeenCalledTimes(2);
});

test('restored user returns from Home and Favourites Details to the originating context', async () => {
  const cold = deferred<ProtectedSessionRead>();
  const back = observeAndroidBack();
  await renderRoot({
    provider: testProvider(),
    storage: testStorage({ read: () => cold.promise }),
  });
  expect(screen.getByText('Checking your session…')).toBeVisible();
  await act(() => cold.resolve(saved));
  await fireEvent.changeText(
    await screen.findByLabelText('Search articles'),
    'Mars ',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'SpaceNews' }));
  await waitFor(() => expect(screen.queryByText('Searching…')).toBeNull());
  await fireEvent.press(screen.getByRole('button', { name: article.title }));
  expect(
    await screen.findByRole('header', { name: 'Full Mars report' }),
  ).toBeVisible();
  expect(screen.getAllByLabelText('Profile')).toHaveLength(1);
  await fireEvent.press(screen.getByLabelText('Profile'));
  expect(screen.getByLabelText('Profile')).toBeSelected();
  expect(await screen.findByText(fixtureIdentity.name)).toBeVisible();
  expect(await back()).toBe(true);
  expect(screen.getByLabelText('Home')).toBeSelected();
  expect(await screen.findByText('Full Mars report')).toBeVisible();
  await fireEvent.press(screen.getByLabelText('Favourites'));
  expect(screen.getByLabelText('Favourites')).toBeSelected();
  await fireEvent.press(screen.getByLabelText('Home'));
  expect(
    await screen.findByRole('header', { name: 'Full Mars report' }),
  ).toBeVisible();
  await fireEvent.press(screen.getByLabelText('Back'));
  expect(await screen.findByDisplayValue('Mars ')).toBeVisible();
  expect(
    screen.getByRole('button', { name: 'SpaceNews', selected: true }),
  ).toBeVisible();
  expect(screen.getByRole('button', { name: article.title })).toBeVisible();
  expect(screen.queryByRole('button', { name: unrelated.title })).toBeNull();

  await fireEvent.press(screen.getByLabelText('Favourites'));
  expect(screen.getByLabelText('Favourites')).toBeSelected();
  await fireEvent.press(
    await screen.findByRole('button', { name: article.title }),
  );
  expect(
    await screen.findByRole('header', { name: 'Full Mars report' }),
  ).toBeVisible();
  await fireEvent.press(screen.getByLabelText('Profile'));
  expect(screen.getByLabelText('Profile')).toBeSelected();
  await fireEvent.press(screen.getByLabelText('Favourites'));
  expect(await screen.findByText('Full Mars report')).toBeVisible();
  expect(await back()).toBe(true);
  expect(
    await screen.findByRole('button', { name: article.title }),
  ).toBeVisible();
  expect(screen.getByLabelText('Favourites')).toBeSelected();
  expect(await back()).toBe(true);
  expect(await screen.findByDisplayValue('Mars ')).toBeVisible();
});

test('rejected login stays on Login, and logout from Details closes private Back history before clearance', async () => {
  let persisted: ProtectedSession | undefined;
  const cleanup = deferred<'unconfirmed'>();
  const clearLocalSession = jest
    .fn()
    .mockReturnValueOnce(cleanup.promise)
    .mockImplementationOnce(async () => {
      persisted = undefined;
      return 'confirmedAbsent';
    });
  const back = observeAndroidBack();
  const signIn = jest
    .fn()
    .mockResolvedValueOnce({
      ok: false,
      failure: { code: 'invalidCredentials' },
    })
    .mockResolvedValueOnce({ ok: true, value: fixtureRecord })
    .mockResolvedValueOnce({
      ok: true,
      value: { ...fixtureRecord, expectedSubject: '73' },
    });
  const adapters = {
    provider: testProvider({
      login: signIn,
      verifyIdentity: async record => ({
        ok: true,
        value: {
          identity: {
            subject: record.expectedSubject,
            name: fixtureIdentity.name,
          },
        },
      }),
    }),
    storage: testStorage({
      read: async () =>
        persisted ? { status: 'present', record: persisted } : signedOut,
      commit: async record => {
        persisted = record;
        return 'confirmed';
      },
      clear: clearLocalSession,
    }),
  };
  const root = await renderRoot(adapters);
  await fillLogin();
  await fireEvent.press(await screen.findByRole('button', { name: 'Sign in' }));
  expect(
    await screen.findByText(
      'Check your username and password, then try again.',
    ),
  ).toBeVisible();
  expect(screen.getByRole('header', { name: 'Login' })).toBeVisible();
  expect(screen.queryByLabelText('Home')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByLabelText('Search articles')).toBeVisible();
  expect(await back()).toBe(false);
  await fireEvent.press(screen.getByRole('button', { name: article.title }));
  await fireEvent.press(screen.getByLabelText('Profile'));
  expect(
    await screen.findByRole('header', { name: fixtureIdentity.name }),
  ).toBeVisible();
  await startPendingAction('Sign out', true);
  expect(await screen.findByText('Checking local clearance…')).toBeVisible();
  expect(screen.queryByLabelText('Profile')).toBeNull();
  expect(screen.getByText('Checking local clearance…')).toBeBusy();
  expect(clearLocalSession).toHaveBeenCalledTimes(1);
  expect(await back()).toBe(false);
  expect(screen.queryByLabelText('Home')).toBeNull();
  await act(() => cleanup.resolve('unconfirmed'));
  expect(
    await screen.findByRole('button', { name: 'Retry sign-out' }),
  ).toBeVisible();
  expect(await back()).toBe(false);
  expect(screen.queryByText('Signed out on this device')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Retry sign-out' }));
  expect(await screen.findByText('Signed out on this device')).toBeVisible();
  expect(clearLocalSession).toHaveBeenCalledTimes(2);
  expect(await back()).toBe(false);
  expect(screen.queryByRole('header', { name: article.title })).toBeNull();
  await root.unmount();
  await renderRoot(adapters);
  expect(await screen.findByRole('header', { name: 'Login' })).toBeVisible();
  expect(await back()).toBe(false);
  expect(screen.queryByLabelText('Home')).toBeNull();
  await fillLogin();
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('No articles available')).toBeVisible();
  await fireEvent.press(screen.getByLabelText('Favourites'));
  expect(await screen.findByText('No saved articles')).toBeVisible();
  expect(screen.queryByRole('button', { name: article.title })).toBeNull();
});

test.each(['success', 'rejection'] as const)(
  'a retired refresh %s and a queued Profile action cannot change the next account',
  async outcome => {
    const back = observeAndroidBack();
    const renderedButtons = jest.spyOn(actions, 'AppButton');
    let appState: ((state: 'active' | 'background') => void) | undefined;
    jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_type, listener) => {
        appState = listener;
        return { remove: jest.fn() };
      });
    const started = deferred<AbortSignal | undefined>();
    const response =
      deferred<Awaited<ReturnType<NonNullable<AuthProvider['refresh']>>>>();
    let persisted: ProtectedSession | undefined = fixtureRecord;
    const commit = jest.fn(async (record: ProtectedSession) => {
      persisted = record;
      return 'confirmed' as const;
    });
    const clear = jest.fn(async () => {
      persisted = undefined;
      return 'confirmedAbsent' as const;
    });
    const verifyIdentity = jest
      .fn<
        ReturnType<AuthProvider['verifyIdentity']>,
        Parameters<AuthProvider['verifyIdentity']>
      >()
      .mockResolvedValueOnce({ ok: true, value: { identity: fixtureIdentity } })
      .mockResolvedValueOnce({ ok: false, failure: { code: 'accessRejected' } })
      .mockResolvedValueOnce({ ok: true, value: { identity: nextIdentity } });
    await renderRoot(
      {
        provider: testProvider({
          verifyIdentity,
          refresh: (_record, signal) => {
            started.resolve(signal);
            return response.promise; // An adapter that deliberately ignores cancellation.
          },
          login: async () => ({ ok: true, value: nextRecord }),
        }),
        storage: testStorage({
          read: async () =>
            persisted ? { status: 'present', record: persisted } : signedOut,
          clear,
          commit,
        }),
      },
      true,
    );
    await fireEvent.changeText(
      await screen.findByLabelText('Search articles'),
      'Mars',
    );
    await fireEvent.press(screen.getByLabelText('Favourites'));
    await fireEvent.press(
      await screen.findByRole('button', { name: article.title }),
    );
    await fireEvent.press(screen.getByLabelText('Profile'));
    expect(
      await screen.findByRole('header', { name: fixtureIdentity.name }),
    ).toBeVisible();
    // Capture the action passed by the real Profile, representing a tap
    // already dispatched before the native control is unmounted.
    const signOutFromOldProfile = renderedButtons.mock.calls.find(
      ([props]) => props.label === 'Sign out',
    )?.[0].onPress;
    if (!signOutFromOldProfile) throw new Error('Profile action was not wired');

    await act(() => {
      appState?.('background');
      appState?.('active');
    });
    const signal = await started.promise;
    expect(signal?.aborted).toBe(false);
    expect(await screen.findByText('Checking your session…')).toBeVisible();
    expect(screen.queryByLabelText('Favourites')).toBeNull();
    await act(() => {
      signOutFromOldProfile();
    });
    expect(signal?.aborted).toBe(true);
    expect(await screen.findByText('Signed out on this device')).toBeVisible();
    expect(await back()).toBe(false);

    await fillLogin();
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByLabelText('Home')).toBeSelected();
    expect(screen.getByLabelText('Search articles')).toHaveProp('value', '');
    expect(
      screen.getByRole('button', { name: nextArticle.title }),
    ).toBeVisible();
    await fireEvent.press(screen.getByLabelText('Profile'));
    expect(
      await screen.findByRole('header', { name: nextIdentity.name }),
    ).toBeVisible();

    await act(() => {
      if (outcome === 'success') {
        response.resolve({
          ok: true,
          value: { ...fixtureRecord, accessToken: 'late-test-access' },
        });
      } else {
        response.reject(new Error('Late synthetic provider rejection'));
      }
      signOutFromOldProfile();
    });
    expect(
      await screen.findByRole('header', { name: nextIdentity.name }),
    ).toBeVisible();
    expect(
      screen.queryByRole('header', { name: fixtureIdentity.name }),
    ).toBeNull();
    expect(screen.queryByText('Couldn’t verify your session')).toBeNull();
    expect(await back()).toBe(true);
    expect(screen.getByLabelText('Home')).toBeSelected();
    expect(screen.queryByRole('button', { name: article.title })).toBeNull();
    expect(
      screen.getByRole('button', { name: nextArticle.title }),
    ).toBeVisible();
    expect(clear).toHaveBeenCalledTimes(1);
    expect(commit).toHaveBeenCalledTimes(1);
    expect(persisted).toEqual(nextRecord);
    expect(verifyIdentity).toHaveBeenCalledTimes(3);
  },
);

test('Details accepts exactly one canonical academic article identifier', () => {
  expect(parseDetailsParams({ articleId })).toBe(articleId);
  for (const invalid of [
    undefined,
    {},
    { articleId, title: 'Extra data' },
    { articleId: 'snapi:01001' },
    { articleId: 'snapi:0' },
    { articleId: 'snapi:9007199254740992' },
    { articleId: 'other:1001' },
    { articleId: 'snapi:1001\n' },
  ]) {
    expect(parseDetailsParams(invalid)).toBeUndefined();
  }
});
