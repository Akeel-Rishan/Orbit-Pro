import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { BackHandler } from 'react-native';
import { createAcademicRoot } from '../src/app/composition/academic';
import type { SessionDriver } from '../src/app/bootstrap/useSessionGate';
import { academicDevelopment } from '../src/config/academic';
import { parseDetailsParams } from '../src/navigation/routes';
import { isAcademicContentId } from '../src/shared/contracts/contentId';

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
const verified = {
  kind: 'verified',
  name: 'Verified test user',
  preview: { articles: [article, unrelated], saved: [article] },
} as const;
const signedOut = { kind: 'signedOut' } as const;

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(complete => {
    resolve = complete;
  });
  return { promise, resolve };
}

async function renderRoot(session: SessionDriver) {
  const Root = createAcademicRoot(academicDevelopment, {
    session,
  });
  return render(<Root orbitBuild={academicDevelopment} />);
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

afterEach(() => jest.restoreAllMocks());

test('Launch gates a cold signed-out session and registration returns to a fresh Login root', async () => {
  const cold = deferred<typeof signedOut>();
  const back = observeAndroidBack();
  await renderRoot({
    restore: () => cold.promise,
    clearLocalSession: async () => 'cleared',
    simulateRegistration: async () => 'simulated',
  });
  expect(screen.getByText('Checking your session…')).toBeVisible();
  expect(screen.queryByLabelText('Favourites')).toBeNull();
  expect(screen.queryByRole('header', { name: 'Login' })).toBeNull();
  await act(() => cold.resolve(signedOut));
  expect(await screen.findByRole('header', { name: 'Login' })).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Register' }));
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Complete demo registration' }),
  );
  expect(
    await screen.findByText(
      'Demo registration complete. Use the demo account to sign in.',
    ),
  ).toBeVisible();
  expect(await back()).toBe(false);
  expect(screen.queryByText('Demo registration')).toBeNull();
  expect(screen.queryByLabelText('Favourites')).toBeNull();
});

test('failed hydration stays neutral until a successful Retry opens the restored session', async () => {
  const retry = deferred<typeof verified>();
  const restore = jest
    .fn()
    .mockRejectedValueOnce(new Error('Fixture failure'))
    .mockReturnValueOnce(retry.promise);
  await renderRoot({ restore, clearLocalSession: async () => 'cleared' });
  expect(
    await screen.findByRole('header', { name: 'Couldn’t verify your session' }),
  ).toBeVisible();
  expect(screen.queryByLabelText('Home')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
  expect(screen.getByText('Checking your session…')).toBeVisible();
  expect(screen.queryByLabelText('Home')).toBeNull();
  await act(() => retry.resolve(verified));
  expect(await screen.findByLabelText('Search articles')).toBeVisible();
  expect(restore).toHaveBeenCalledTimes(2);
});

test('restored user returns from Home and Favourites Details to the originating context', async () => {
  const cold = deferred<typeof verified>();
  const back = observeAndroidBack();
  await renderRoot({
    restore: () => cold.promise,
    clearLocalSession: async () => 'cleared',
  });
  expect(screen.getByText('Checking your session…')).toBeVisible();
  await act(() => cold.resolve(verified));
  await fireEvent.changeText(
    await screen.findByLabelText('Search articles'),
    'Mars ',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'SpaceNews' }));
  await waitFor(() => expect(screen.queryByText('Searching…')).toBeNull());
  await fireEvent.press(screen.getByRole('button', { name: article.title }));
  expect(
    await screen.findByRole('header', { name: article.title }),
  ).toBeVisible();
  await fireEvent.press(screen.getByLabelText('Favourites'));
  expect(screen.getByLabelText('Favourites')).toBeSelected();
  await fireEvent.press(screen.getByLabelText('Home'));
  expect(
    await screen.findByRole('header', { name: article.title }),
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
    await screen.findByRole('header', { name: article.title }),
  ).toBeVisible();
  expect(await back()).toBe(true);
  expect(
    await screen.findByRole('button', { name: article.title }),
  ).toBeVisible();
  expect(screen.getByLabelText('Favourites')).toBeSelected();
  expect(await back()).toBe(true);
  expect(await screen.findByDisplayValue('Mars ')).toBeVisible();
});

test('login retires Auth, and logout from Details closes private Back history before clearance', async () => {
  const cleanup = deferred<'recovery'>();
  const clearLocalSession = jest
    .fn()
    .mockReturnValueOnce(cleanup.promise)
    .mockResolvedValueOnce('cleared');
  const back = observeAndroidBack();
  const signIn = jest
    .fn()
    .mockResolvedValueOnce(verified)
    .mockResolvedValueOnce({ kind: 'verified', name: 'Second verified user' });
  await renderRoot({
    restore: async () => signedOut,
    signIn,
    clearLocalSession,
  });
  await fireEvent.press(await screen.findByRole('button', { name: 'Sign in' }));
  expect(await screen.findByLabelText('Search articles')).toBeVisible();
  expect(await back()).toBe(false);
  await fireEvent.press(screen.getByRole('button', { name: article.title }));
  await fireEvent.press(screen.getByRole('button', { name: 'Profile' }));
  expect(
    await screen.findByRole('header', { name: verified.name }),
  ).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Sign out' }));
  expect(await screen.findByText('Checking local clearance…')).toBeVisible();
  expect(await back()).toBe(false);
  expect(screen.queryByLabelText('Home')).toBeNull();
  await act(() => cleanup.resolve('recovery'));
  expect(
    await screen.findByRole('button', { name: 'Retry sign-out' }),
  ).toBeVisible();
  expect(await back()).toBe(false);
  expect(screen.queryByText('Signed out on this device')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Retry sign-out' }));
  expect(await screen.findByText('Signed out on this device')).toBeVisible();
  expect(await back()).toBe(false);
  expect(screen.queryByRole('header', { name: article.title })).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('No articles available')).toBeVisible();
  await fireEvent.press(screen.getByLabelText('Favourites'));
  expect(await screen.findByText('No saved articles')).toBeVisible();
  expect(screen.queryByRole('button', { name: article.title })).toBeNull();
});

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
