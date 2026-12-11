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
import { discoveryApi } from '../src/features/discovery';
import {
  createFavouriteRepository,
  favouriteKey,
  type FavouriteStorage,
} from '../src/features/favourites';
import { isAcademicContentId } from '../src/shared/contracts/contentId';
import {
  fixtureIdentity,
  fixtureLogin,
  fixtureRecord,
  testProvider,
  testStorage,
} from '../tests/fixtures/auth-session';
import { makeFeedStore } from '../tests/fixtures/discovery-store';
import story from '../tests/fixtures/providers/spaceflight-news/article-detail.json';
import other from '../tests/fixtures/providers/spaceflight-news/article-optional-fields.json';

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
const accountA = { ...namespace, subject: fixtureIdentity.subject };
const accountB = { ...namespace, subject: '73' };
const aKey = favouriteKey(accountA)!;
const bKey = favouriteKey(accountB)!;
const articleId = 'snapi:1001';
const otherId = 'snapi:1002';
if (!isAcademicContentId(articleId)) throw new Error('Invalid article fixture');
const oldDate = '2026-12-01T08:00:00.000Z';
const save = 'Save to favourites';
const remove = 'Remove from favourites';
const checked = 'Saved on this device';
const stores: ReturnType<typeof makeFeedStore>[] = [];

function deferred() {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

function memoryStorage() {
  const data = new Map<string, string>();
  const getItem = jest.fn(async (key: string) => data.get(key) ?? null);
  const setItem = jest.fn(async (key: string, value: string) => {
    data.set(key, value);
  });
  return { data, getItem, setItem };
}

async function openApp(storage: FavouriteStorage, switching = false) {
  const store = makeFeedStore(async input => {
    const body = String(input).endsWith('/1001/')
      ? story
      : { count: 2, results: [story, other], next: null };
    return new Response(JSON.stringify(body));
  });
  stores.push(store);
  const Root = createAcademicRoot(academicDevelopment, {
    favourites: { ...namespace, storage },
    auth: {
      provider: testProvider({
        login: async () => ({
          ok: true,
          value: switching
            ? { ...fixtureRecord, expectedSubject: accountB.subject }
            : fixtureRecord,
        }),
        verifyIdentity: async record => ({
          ok: true,
          value: {
            identity:
              record.expectedSubject === accountB.subject
                ? { subject: accountB.subject, name: 'Second verified account' }
                : fixtureIdentity,
          },
        }),
      }),
      storage: testStorage({
        read: async () => ({ status: 'present', record: fixtureRecord }),
      }),
    },
  });
  await render(<Root orbitBuild={academicDevelopment} initialStore={store} />);
  await screen.findByText(story.title);
  return store;
}

async function press(label: string, index = 0) {
  const targets = await screen.findAllByRole('button', { name: label });
  await fireEvent.press(targets[index]);
}

async function openDetails() {
  await fireEvent.press(
    screen.getByRole('button', { name: /^Open article Fixture: orbital/ }),
  );
  expect(
    await screen.findByRole('header', { name: story.title }),
  ).toBeVisible();
}

async function freshRead(storage: FavouriteStorage) {
  const repository = createFavouriteRepository(storage).bind(
    accountA,
    () => true,
  )!;
  const result = await repository.load();
  if (result.kind !== 'loaded')
    throw new Error('Fresh repository could not open fixture');
  return result.snapshot.entries;
}

afterEach(async () => {
  await cleanup();
  for (const store of stores.splice(0))
    store.dispatch(discoveryApi.util.resetApiState());
});

test('AC-23 shares one confirmed favourite across Home and Details and keeps duplicate Save idempotent', async () => {
  const storage = memoryStorage();
  const firstWrite = deferred();
  storage.setItem.mockImplementationOnce(async (key, value) => {
    await firstWrite.promise;
    storage.data.set(key, value);
  });
  await openApp(storage);
  expect(
    (await screen.findAllByRole('button', { name: save }))[0],
  ).toBeEnabled();
  await press(save);
  expect(await screen.findByText('Saving…')).toBeVisible();
  expect(screen.queryByRole('header', { name: story.title })).toBeNull();
  expect(screen.queryByText(checked)).toBeNull();
  expect(storage.data.has(aKey)).toBe(false);

  await openDetails();
  expect(screen.getByText('Saving…')).toBeVisible();
  await act(() => firstWrite.resolve());
  expect(await screen.findByText(checked)).toBeVisible();
  const original = await freshRead(storage);
  expect(original).toEqual([{ articleId, savedAt: expect.any(String) }]);
  const repo = createFavouriteRepository(storage).bind(accountA, () => true)!;
  await repo.setSaved({ articleId, desired: true, savedAt: oldDate });
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(await freshRead(storage)).toEqual(original);

  await press(remove);
  expect(await screen.findByRole('button', { name: save })).toBeEnabled();
  await press('Back');
  expect(
    await screen.findByRole('button', {
      name: /^Open article Fixture: orbital/,
    }),
  ).toBeVisible();
  expect(screen.queryByText(checked)).toBeNull();
  expect(screen.getAllByRole('button', { name: save })).toHaveLength(2);
  expect(await freshRead(storage)).toEqual([]);
});

test('AC-24 accepts Save / Remove / Save in order and serializes an overlapping save of another article', async () => {
  const storage = memoryStorage();
  const held = deferred();
  storage.setItem.mockImplementationOnce(async (key, value) => {
    await held.promise;
    storage.data.set(key, value);
  });
  await openApp(storage);
  await press(save);
  await press(remove);
  expect(await screen.findByText('Removing…')).toBeVisible();
  await press(save);
  await press(save); // The only remaining Save control belongs to article 1002.
  expect(screen.getAllByText('Saving…')).toHaveLength(2);
  expect(screen.queryByText(checked)).toBeNull();
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  await act(() => held.resolve());
  await waitFor(() => expect(screen.getAllByText(checked)).toHaveLength(2));
  expect(
    storage.setItem.mock.calls.map(([, value]) =>
      JSON.parse(value)
        .entries.map((entry: { articleId: string }) => entry.articleId)
        .sort(),
    ),
  ).toEqual([[articleId], [], [articleId], [articleId, otherId]]);
  expect(
    (await freshRead(storage)).map(entry => entry.articleId).sort(),
  ).toEqual([articleId, otherId]);
});

test('AC-25 rejection rereads the exact key and Retry reuses the prior intent and timestamp', async () => {
  const storage = memoryStorage();
  storage.setItem.mockRejectedValueOnce(new Error('Synthetic write refusal'));
  await openApp(storage);
  await press(save);
  expect(await screen.findByText('Couldn’t save this article')).toBeVisible();
  expect(screen.queryByText(checked)).toBeNull();
  expect(storage.data.has(aKey)).toBe(false);
  expect(storage.getItem.mock.calls).toEqual([[aKey], [aKey], [aKey]]);
  await press('Retry save');
  expect(await screen.findByText(checked)).toBeVisible();
  expect(storage.setItem.mock.calls[0]).toEqual(storage.setItem.mock.calls[1]);
  expect(await freshRead(storage)).toHaveLength(1);
});

test.each([
  ['read failure', undefined],
  ['broken JSON', '{invalid'],
  ['future version', '{"schemaVersion":7,"keep":"unchanged"}'],
  [
    'duplicate IDs',
    JSON.stringify({
      schemaVersion: 1,
      entries: [
        { articleId, savedAt: oldDate },
        { articleId, savedAt: oldDate },
      ],
    }),
  ],
  [
    'oldest first',
    JSON.stringify({
      schemaVersion: 1,
      entries: [
        { articleId, savedAt: oldDate },
        { articleId: otherId, savedAt: '2026-12-02T08:00:00.000Z' },
      ],
    }),
  ],
  [
    'rolled-over date',
    JSON.stringify({
      schemaVersion: 1,
      entries: [{ articleId, savedAt: '2026-02-30T08:00:00.000Z' }],
    }),
  ],
  [
    'unapproved saved metadata',
    JSON.stringify({
      schemaVersion: 1,
      entries: [
        { articleId, savedAt: oldDate, display: { summary: 'Fixture only' } },
      ],
    }),
  ],
])(
  'AC-25 %s blocks mutations until an explicit successful reread',
  async (state, bytes) => {
    const storage = memoryStorage();
    const valid = JSON.stringify({
      schemaVersion: 1,
      entries: [{ articleId, savedAt: oldDate }],
    });
    const original = bytes ?? valid;
    storage.data.set(aKey, original);
    if (state === 'read failure')
      storage.getItem.mockRejectedValueOnce(Error());
    await openApp(storage);
    expect(
      await screen.findByText('Couldn’t load saved articles'),
    ).toBeVisible();
    expect(screen.getAllByRole('button', { name: save })[0]).toBeDisabled();
    await press(save);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.data.get(aKey)).toBe(original);
    storage.data.set(aKey, valid); // Controlled repair outside the repository.
    await press('Retry saved articles');
    expect(await screen.findByText(checked)).toBeVisible();
    expect(storage.setItem).not.toHaveBeenCalled();
  },
);

test('a rejected write with a conflicting valid snapshot requires read recovery and drops the queued reversal', async () => {
  const storage = memoryStorage();
  const held = deferred();
  const bytes = (entries: { articleId: string; savedAt: string }[]) =>
    JSON.stringify({ schemaVersion: 1, entries });
  const prior = [{ articleId: otherId, savedAt: oldDate }];
  const conflicting = [{ articleId, savedAt: oldDate }];
  storage.data.set(aKey, bytes(prior));
  storage.setItem.mockReturnValueOnce(held.promise);
  const store = await openApp(storage);
  await screen.findByText(checked);

  await press(save);
  await waitFor(() => expect(storage.setItem).toHaveBeenCalledTimes(1));
  await press(remove); // Reverse the pending save while its native outcome is unknown.
  storage.data.set(aKey, bytes(conflicting));
  await act(() => held.reject(new Error('Controlled acknowledgement loss')));

  expect(await screen.findByText('Couldn’t load saved articles')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Retry save' })).toBeNull();
  expect(store.getState().favourites.entries).toEqual(prior);
  expect(storage.data.get(aKey)).toBe(bytes(conflicting));
  expect(storage.setItem).toHaveBeenCalledTimes(1);

  await press('Retry saved articles');
  await waitFor(() =>
    expect(store.getState().favourites.entries).toEqual(conflicting),
  );
  expect(await screen.findByText(checked)).toBeVisible();
  expect(await freshRead(storage)).toEqual(conflicting);
  expect(storage.setItem).toHaveBeenCalledTimes(1);
});

test('a valid V1 display field stays off the active projection and the next save rewrites IDs and timestamps only', async () => {
  const storage = memoryStorage();
  const prior = { articleId, savedAt: oldDate };
  const original = JSON.stringify({
    schemaVersion: 1,
    entries: [
      {
        ...prior,
        display: {
          title: 'Stored fixture caption',
          publisher: 'Fixture Desk',
          publishedAt: oldDate,
        },
      },
    ],
  });
  storage.data.set(aKey, original);
  const store = await openApp(storage);
  await screen.findByText(checked);
  expect(store.getState().favourites.entries).toEqual([prior]);
  expect(screen.queryByText('Stored fixture caption')).toBeNull();
  expect(storage.data.get(aKey)).toBe(original);

  await press(save);
  await waitFor(() => expect(screen.getAllByText(checked)).toHaveLength(2));
  const saved = await freshRead(storage);
  expect(saved).toHaveLength(2);
  expect(saved).toContainEqual(prior);
  expect(saved.map(item => item.articleId)).toContain(otherId);
  expect(JSON.parse(storage.data.get(aKey)!)).toEqual({
    schemaVersion: 1,
    entries: saved,
  });
  expect(storage.setItem).toHaveBeenCalledTimes(1);
});

test('a rejected acknowledgement of a committed write confirms readback without issuing another write', async () => {
  const storage = memoryStorage();
  storage.setItem.mockImplementationOnce(async (key, value) => {
    storage.data.set(key, value);
    throw new Error('Controlled lost acknowledgement');
  });
  await openApp(storage);
  await press(save);
  expect(await screen.findByText(checked)).toBeVisible();
  expect(screen.queryByText('Couldn’t save this article')).toBeNull();
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(await freshRead(storage)).toHaveLength(1);
});

test('a stale Retry cannot replay a save after a newer choice has removed it', async () => {
  const storage = memoryStorage();
  storage.setItem.mockRejectedValueOnce(Error());
  await openApp(storage);
  await press(save);
  const retry = (await screen.findByRole('button', { name: 'Retry save' }))
    .props.onClick;
  await press(save);
  expect(await screen.findByText(checked)).toBeVisible();
  await press(remove);
  await waitFor(() => expect(screen.queryByText(checked)).toBeNull());
  await act(async () => {
    await retry({ stopPropagation: jest.fn() });
  });
  expect(storage.setItem).toHaveBeenCalledTimes(3);
  expect(await freshRead(storage)).toEqual([]);
});

test('ambiguous write with an unreadable readback blocks queued writes and never auto-replays them', async () => {
  const storage = memoryStorage();
  const held = deferred();
  storage.setItem.mockReturnValueOnce(held.promise);
  await openApp(storage);
  await press(save);
  await waitFor(() => expect(storage.setItem).toHaveBeenCalledTimes(1));
  await press(save);
  storage.getItem.mockRejectedValueOnce(Error());
  await act(() => held.reject(Error()));
  expect(await screen.findByText('Couldn’t load saved articles')).toBeVisible();
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(screen.queryByText(checked)).toBeNull();
  await press('Retry saved articles');
  await waitFor(() =>
    expect(screen.getAllByRole('button', { name: save })[0]).toBeEnabled(),
  );
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(storage.data.has(aKey)).toBe(false);
});

test('scope keys preserve encoded subjects, and removing an absent article writes nothing', async () => {
  expect(favouriteKey({ ...namespace, subject: 'Étoile/7' })).toMatch(
    /\/dummyjson\/%C3%89toile%2F7$/,
  );
  expect(favouriteKey({ ...namespace, subject: 'pilot/17' })).not.toBe(
    favouriteKey({ ...namespace, subject: 'pilot%2F17' }),
  );
  expect(favouriteKey({ ...namespace, subject: '\ud800' })).toBeUndefined();
  const storage = memoryStorage();
  const repo = createFavouriteRepository(storage).bind(accountA, () => true)!;
  expect(
    await repo.setSaved({ articleId, desired: false, savedAt: oldDate }),
  ).toEqual({ kind: 'confirmed', snapshot: { schemaVersion: 1, entries: [] } });
  expect(storage.setItem).not.toHaveBeenCalled();
});

test.each(['success', 'rejection'])(
  'an A write with late %s cannot publish or write into B',
  async outcome => {
    const storage = memoryStorage();
    const held = deferred();
    storage.setItem.mockImplementationOnce(async (key, value) => {
      await held.promise;
      storage.data.set(key, value);
    });
    const existingB = JSON.stringify({
      schemaVersion: 1,
      entries: [{ articleId: otherId, savedAt: oldDate }],
    });
    storage.data.set(bKey, existingB);
    const store = await openApp(storage, true);
    await press(save);
    await waitFor(() => expect(storage.setItem).toHaveBeenCalledTimes(1));
    await press(remove); // A queued intent must be dropped before native I/O.
    await fireEvent.press(screen.getByLabelText('Profile'));
    await press('Sign out');
    await fireEvent.changeText(
      await screen.findByLabelText('Username'),
      fixtureLogin.username,
    );
    await fireEvent.changeText(
      screen.getByLabelText('Password'),
      fixtureLogin.password,
    );
    await press('Sign in');
    expect(
      await screen.findByText('Signed in as Second verified account'),
    ).toBeVisible();
    await waitFor(() =>
      expect(store.getState().favourites.entries).toEqual([
        { articleId: otherId, savedAt: oldDate },
      ]),
    );
    await act(() => {
      if (outcome === 'success') held.resolve();
      else held.reject(Error('Controlled A failure'));
    });

    expect(store.getState().favourites.entries).toEqual([
      { articleId: otherId, savedAt: oldDate },
    ]);
    expect(store.getState().favourites.operations).toEqual({});
    expect(screen.getAllByText(checked)).toHaveLength(1);
    expect(screen.queryByText('Couldn’t save this article')).toBeNull();
    expect(storage.setItem.mock.calls.map(([key]) => key)).toEqual([aKey]);
    expect(storage.data.get(bKey)).toBe(existingB);
  },
);
