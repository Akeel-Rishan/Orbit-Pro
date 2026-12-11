import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { createAcademicRoot } from '../src/app/composition/academic';
import { academicDevelopment } from '../src/config/academic';
import { storageIdentifiers } from '../src/config/build';
import { publicContentBaseUrl } from '../src/config/publicEndpoints';
import type {
  AuthProvider,
  ProtectedSession,
} from '../src/features/auth/contracts';
import { discoveryApi } from '../src/features/discovery';
import { favouriteKey } from '../src/features/favourites';
import {
  fixtureIdentity,
  fixtureLogin,
  fixtureRecord,
  testProvider,
  testStorage,
} from '../tests/fixtures/auth-session';
import { makeFeedStore } from '../tests/fixtures/discovery-store';
import { mockConnectivity } from '../tests/fixtures/connectivity';
import story from '../tests/fixtures/providers/spaceflight-news/article-detail.json';
import other from '../tests/fixtures/providers/spaceflight-news/article-optional-fields.json';
import publisherCatalogue from '../tests/fixtures/providers/spaceflight-news/info.json';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));

const namespace = {
  buildNamespace: storageIdentifiers(academicDevelopment).buildNamespace,
  environment: academicDevelopment.environment,
  provider: 'dummyjson',
};
const secondSubject = '73';
const keyA = favouriteKey({ ...namespace, subject: fixtureIdentity.subject })!;
const keyB = favouriteKey({ ...namespace, subject: secondSubject })!;
const x = 'snapi:1001';
const y = 'snapi:1002';
const detailUrl = `${publicContentBaseUrl}/articles/1001/`;
const date = '2026-12-01T08:00:00.000Z';
const feed = { count: 2, next: null, results: [story, other] };
const stores: ReturnType<typeof makeFeedStore>[] = [];

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}
function saved(...ids: string[]) {
  return JSON.stringify({
    schemaVersion: 1,
    entries: ids.map(articleId => ({ articleId, savedAt: date })),
  });
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

function fixture() {
  let session: ProtectedSession | undefined = fixtureRecord;
  const records = new Map<string, string>();
  const storage = {
    getItem: jest.fn(async (key: string) => records.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      records.set(key, value);
    }),
  };
  const verifyIdentity = jest.fn(
    async (
      record: ProtectedSession,
    ): ReturnType<AuthProvider['verifyIdentity']> => ({
      ok: true,
      value: {
        identity:
          record.expectedSubject === secondSubject
            ? { subject: secondSubject, name: 'Other verified reader' }
            : fixtureIdentity,
      },
    }),
  );
  const server = jest.fn(async (input: RequestInfo | URL) =>
    json(String(input) === detailUrl ? story : feed),
  );
  const Root = createAcademicRoot(academicDevelopment, {
    favourites: { ...namespace, storage },
    auth: {
      provider: testProvider({
        verifyIdentity,
        login: async input => ({
          ok: true,
          value: {
            ...fixtureRecord,
            expectedSubject:
              input.username === 'second-user'
                ? secondSubject
                : fixtureIdentity.subject,
          },
        }),
      }),
      storage: testStorage({
        read: async () =>
          session
            ? { status: 'present', record: session }
            : { status: 'absent' },
        commit: async record => {
          session = record;
          return 'confirmed';
        },
        clear: async () => {
          session = undefined;
          return 'confirmedAbsent';
        },
      }),
    },
  });
  return {
    records,
    storage,
    server,
    verifyIdentity,
    async launch() {
      const store = makeFeedStore(input =>
        String(input) === `${publicContentBaseUrl}/info/`
          ? Promise.resolve(json(publisherCatalogue))
          : server(input),
      );
      stores.push(store);
      await render(
        <Root initialStore={store} orbitBuild={academicDevelopment} />,
      );
      return store;
    },
  };
}

const rows = () =>
  screen.queryAllByRole('button', { name: /^Open saved article / });

async function tab(name: 'Home' | 'Favourites') {
  await fireEvent.press(await screen.findByLabelText(name));
}

async function press(name: string | RegExp) {
  await fireEvent.press(await screen.findByRole('button', { name }));
}

async function signOut() {
  await fireEvent.press(screen.getByLabelText('Profile'));
  await press('Sign out');
  expect(await screen.findByText('Signed out on this device')).toBeVisible();
}

async function signIn(username: string) {
  await fireEvent.changeText(
    await screen.findByLabelText('Username'),
    username,
  );
  await fireEvent.changeText(
    screen.getByLabelText('Password'),
    fixtureLogin.password,
  );
  await press('Sign in');
}

afterEach(async () => {
  await cleanup();
  for (const store of stores.splice(0))
    store.dispatch(discoveryApi.util.resetApiState());
});

test('AC-05 and AC-15 restore the verified reader and saved ID on a fresh store and navigate back to the same list', async () => {
  const app = fixture();
  const originalStore = await app.launch();
  await screen.findByText(story.title);
  await fireEvent.press(
    (
      await screen.findAllByRole('button', { name: 'Save to favourites' })
    )[0],
  );
  expect(await screen.findByText('Saved on this device')).toBeVisible();
  expect(JSON.parse(app.records.get(keyA)!).entries).toEqual([
    { articleId: x, savedAt: expect.any(String) },
  ]);
  await cleanup();

  const restart = deferred<Response>();
  app.server.mockClear();
  app.server.mockReturnValueOnce(restart.promise);
  const newStore = await app.launch();
  expect(newStore).not.toBe(originalStore);
  expect(
    await screen.findByText(`Signed in as ${fixtureIdentity.name}`),
  ).toBeVisible();
  await tab('Favourites');
  expect(
    await screen.findByRole('button', { name: `Open saved article ${x}` }),
  ).toBeVisible();
  expect(rows()).toHaveLength(1);
  expect(
    app.server.mock.calls.every(([input]) => String(input) !== detailUrl),
  ).toBe(true);
  expect(app.verifyIdentity).toHaveBeenCalledTimes(2);
  expect(app.storage.setItem).toHaveBeenCalledTimes(1);

  await press(`Open saved article ${x}`);
  expect(
    await screen.findByRole('header', { name: story.title }),
  ).toBeVisible();
  expect(
    app.server.mock.calls.filter(([input]) => String(input) === detailUrl),
  ).toHaveLength(1);
  await press('Back');
  expect(await screen.findByTestId('favourites-list')).toBeVisible();
  expect(screen.getByLabelText('Favourites')).toBeSelected();
  expect(rows()).toHaveLength(1);
  await act(() => restart.resolve(json(feed)));
});

test.each(['success', 'error'])(
  'AC-26 keeps B isolated when A’s delayed read finishes with %s',
  async outcome => {
    const app = fixture();
    app.records.set(keyA, saved(x));
    const lateA = deferred<string | null>();
    const loadingB = deferred<string | null>();
    const readNormal = app.storage.getItem.getMockImplementation()!;
    app.storage.getItem
      .mockImplementationOnce(() => lateA.promise)
      .mockImplementationOnce(() => loadingB.promise);
    const store = await app.launch();
    await tab('Favourites');
    expect(await screen.findByText('Loading saved articles…')).toBeVisible();
    expect(rows()).toHaveLength(0);
    await signOut();
    await signIn('second-user');
    expect(
      await screen.findByText('Signed in as Other verified reader'),
    ).toBeVisible();
    await tab('Favourites');
    expect(await screen.findByText('Loading saved articles…')).toBeVisible();
    expect(
      screen.queryByRole('button', { name: 'Explore articles' }),
    ).toBeNull();
    expect(rows()).toHaveLength(0);
    await act(() => loadingB.resolve(null));
    await press('Explore articles');
    expect(screen.getByLabelText('Home')).toBeSelected();
    await fireEvent.press(
      (
        await screen.findAllByRole('button', { name: 'Save to favourites' })
      )[1],
    );
    expect(await screen.findByText('Saved on this device')).toBeVisible();
    await tab('Favourites');
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveAccessibleName(`Open saved article ${other.title}`);

    await act(() => {
      if (outcome === 'success') lateA.resolve(saved(x));
      else lateA.reject(Error('Controlled retired read failure'));
    });
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveAccessibleName(`Open saved article ${other.title}`);
    expect(screen.queryByText('Couldn’t load saved articles')).toBeNull();
    expect(
      store.getState().favourites.entries.map(entry => entry.articleId),
    ).toEqual([y]);
    expect(app.storage.setItem.mock.calls.map(([key]) => key)).toEqual([keyB]);
    expect(await readNormal(keyA)).toBe(saved(x));

    await signOut();
    await signIn(fixtureLogin.username);
    expect(
      await screen.findByText(`Signed in as ${fixtureIdentity.name}`),
    ).toBeVisible();
    await tab('Favourites');
    await waitFor(() => expect(rows()).toHaveLength(1));
    expect(rows()[0].props.accessibilityLabel).toMatch(
      new RegExp(`(?:${x}|Fixture: orbital workshop opens)$`),
    );
    expect(
      store.getState().favourites.entries.map(entry => entry.articleId),
    ).toEqual([x]);
    expect(JSON.parse(app.records.get(keyB)!).entries[0].articleId).toBe(y);
  },
);

test('AC-27 marks a definitive removal, leaves it saved, and persists an explicit removal across reload', async () => {
  const app = fixture();
  app.records.set(keyA, saved(x));
  app.server.mockImplementation(async input =>
    String(input) === detailUrl ? json({}, 410) : json(feed),
  );
  await app.launch();
  await tab('Favourites');
  await press(/^Open saved article /);
  expect(await screen.findByText('Article unavailable')).toBeVisible();
  expect(
    screen.getByRole('button', { name: 'Remove from favourites' }),
  ).toBeEnabled();
  await press('Back');
  expect(await screen.findByText('Article unavailable')).toBeVisible();
  expect(app.records.get(keyA)).toBe(saved(x));
  expect(app.storage.setItem).not.toHaveBeenCalled();
  await press(`Remove ${x} from favourites`);
  expect(await screen.findByText('No saved articles')).toBeVisible();
  await cleanup();
  await app.launch();
  await tab('Favourites');
  expect(await screen.findByText('No saved articles')).toBeVisible();
  expect(rows()).toHaveLength(0);
  expect(app.records.get(keyA)).toBe(saved());
});

test('AC-27 keeps transient detail failures retryable and retains saved-row ordering', async () => {
  const app = fixture();
  const entries = [
    { articleId: x, savedAt: date },
    { articleId: y, savedAt: date },
  ];
  app.records.set(keyA, saved(x, y));
  let failures = 3;
  app.server.mockImplementation(async input => {
    if (String(input) !== detailUrl) return json(feed);
    return failures-- > 0 ? json({}, 503) : json(story);
  });
  const store = await app.launch();
  await tab('Favourites');
  await waitFor(() => expect(rows()).toHaveLength(2));
  expect(rows().map(row => row.props.accessibilityLabel)).toEqual([
    expect.stringMatching(
      new RegExp(`(?:${x}|Fixture: orbital workshop opens)$`),
    ),
    expect.stringMatching(
      new RegExp(`(?:${y}|Fixture: missing display fields)$`),
    ),
  ]);
  expect(
    app.server.mock.calls.filter(([input]) => String(input) === detailUrl),
  ).toHaveLength(0);
  await fireEvent.press(rows()[0]);
  expect(
    await screen.findByText(
      'Couldn’t load this article',
      {},
      { timeout: 4000 },
    ),
  ).toBeVisible();
  expect(screen.getByRole('button', { name: 'Retry' })).toBeEnabled();
  await press('Back');
  expect(screen.queryByText('Article unavailable')).toBeNull();
  expect(rows()).toHaveLength(2);
  expect(store.getState().favourites.entries).toEqual(entries);
  await fireEvent.press(rows()[0]);
  expect(
    await screen.findByRole('header', { name: story.title }),
  ).toBeVisible();
  expect(app.storage.setItem).not.toHaveBeenCalled();
});

test('a definitive detail response during hydration applies to the subsequently confirmed saved row', async () => {
  const app = fixture();
  const hydration = deferred<string | null>();
  app.storage.getItem.mockReturnValueOnce(hydration.promise);
  app.server.mockImplementation(async input =>
    String(input) === detailUrl ? json({}, 404) : json(feed),
  );
  await app.launch();
  await press(/^Open article Fixture: orbital/);
  expect(await screen.findByText('Article unavailable')).toBeVisible();
  await act(() => hydration.resolve(saved(x)));
  await press('Back');
  await tab('Favourites');
  expect(await screen.findByText('Article unavailable')).toBeVisible();
  expect(
    screen.getByRole('button', { name: `Remove ${x} from favourites` }),
  ).toBeEnabled();
  expect(app.storage.setItem).not.toHaveBeenCalled();
});

test('unreadable storage offers same-scope Retry and confirmed empty offers Explore articles', async () => {
  const app = fixture();
  app.storage.getItem.mockRejectedValueOnce(Error());
  await app.launch();
  await tab('Favourites');
  expect(await screen.findByText('Couldn’t load saved articles')).toBeVisible();
  expect(screen.queryByText('No saved articles')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Explore articles' })).toBeNull();
  await press('Retry saved articles');
  expect(await screen.findByText('No saved articles')).toBeVisible();
  expect(app.storage.getItem.mock.calls).toEqual([[keyA], [keyA]]);
  expect(app.storage.setItem).not.toHaveBeenCalled();
  await press('Explore articles');
  expect(screen.getByLabelText('Home')).toBeSelected();
  expect(await screen.findByText('Discoveries')).toBeVisible();
});

test('offline saved Details stays removable and reconnect refreshes that article only', async () => {
  const connection = mockConnectivity();
  try {
    const app = fixture();
    app.records.set(keyA, saved(x));
    let online = true;
    app.server.mockImplementation(async input => {
      if (String(input) !== detailUrl) return json(feed);
      if (!online) throw new TypeError('Fixture offline');
      return json(story);
    });
    await app.launch();
    await screen.findByText(story.title);
    online = false;
    await act(() => connection.setOnline(false));
    await tab('Favourites');
    await waitFor(() => expect(rows()).toHaveLength(1));
    await fireEvent.press(rows()[0]);
    expect(
      await screen.findByText('Article unavailable offline'),
    ).toBeVisible();
    expect(screen.queryByText('Article unavailable')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Remove from favourites' }),
    ).toBeEnabled();
    await press('Back');
    expect(rows()).toHaveLength(1);
    await fireEvent.press(rows()[0]);
    await waitFor(
      () => expect(screen.getByRole('button', { name: 'Retry' })).toBeEnabled(),
      { timeout: 4000 },
    );
    expect(app.records.get(keyA)).toBe(saved(x));
    const beforeReconnect = app.server.mock.calls.length;
    online = true;
    await act(() => {
      connection.setOnline(true);
      connection.setOnline(true);
    });
    expect(
      await screen.findByRole('header', { name: story.title }),
    ).toBeVisible();
    expect(
      app.server.mock.calls
        .slice(beforeReconnect)
        .map(([input]) => String(input)),
    ).toEqual([detailUrl]);
    await press('Back');
    expect(rows()).toHaveLength(1);
    expect(screen.queryByText('Article unavailable')).toBeNull();
    expect(app.storage.setItem).not.toHaveBeenCalled();
  } finally {
    connection.restore();
  }
});

test('an old reconnect result cannot repopulate discovery or the library after switching accounts', async () => {
  const connection = mockConnectivity();
  try {
    const app = fixture();
    app.records.set(keyA, saved(x));
    app.records.set(keyB, saved(y));
    const reconnect = deferred<Response>();
    const newStory = { ...other, title: 'Second account current feed' };
    app.server
      .mockResolvedValueOnce(json(feed))
      .mockReturnValueOnce(reconnect.promise)
      .mockResolvedValueOnce(json({ ...feed, results: [newStory], count: 1 }));
    const store = await app.launch();
    await screen.findByText(story.title);
    await act(() => connection.setOnline(false));
    await act(() => connection.setOnline(true));
    expect(app.server).toHaveBeenCalledTimes(2);
    await signOut();
    await signIn('second-user');
    expect(
      await screen.findByText('Signed in as Other verified reader'),
    ).toBeVisible();
    expect(await screen.findByText(newStory.title)).toBeVisible();
    await act(() => reconnect.resolve(json(feed)));
    expect(screen.queryByText(story.title)).toBeNull();
    expect(screen.getByText(newStory.title)).toBeVisible();
    await tab('Favourites');
    await waitFor(() => expect(rows()).toHaveLength(1));
    expect(
      store.getState().favourites.entries.map(entry => entry.articleId),
    ).toEqual([y]);
    expect(app.records.get(keyA)).toBe(saved(x));
    expect(app.records.get(keyB)).toBe(saved(y));
  } finally {
    connection.restore();
  }
});

test('an offline cold launch waits for online identity verification before querying or reading saved IDs', async () => {
  const connection = mockConnectivity();
  try {
    const app = fixture();
    app.records.set(keyA, saved(x));
    app.verifyIdentity.mockResolvedValueOnce({
      ok: false,
      failure: { code: 'network' },
    });
    await app.launch();
    await act(() => connection.setOnline(false));
    expect(
      await screen.findByText('Reconnect and retry to verify your session.'),
    ).toBeVisible();
    expect(screen.queryByLabelText('Favourites')).toBeNull();
    expect(app.storage.getItem).not.toHaveBeenCalled();
    expect(app.server).not.toHaveBeenCalled();

    await act(() => connection.setOnline(true));
    expect(app.verifyIdentity).toHaveBeenCalledTimes(1);
    await press('Retry');
    await tab('Favourites');
    await waitFor(() => expect(rows()).toHaveLength(1));
    expect(app.verifyIdentity).toHaveBeenCalledTimes(2);
    expect(app.storage.getItem).toHaveBeenCalledWith(keyA);
    expect(app.records.get(keyA)).toBe(saved(x));
  } finally {
    connection.restore();
  }
});
