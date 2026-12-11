import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import { AppState, Platform, Share } from 'react-native';
import { createAcademicRoot } from '../src/app/composition/academic';
import { academicDevelopment } from '../src/config/academic';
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
import story from '../tests/fixtures/providers/spaceflight-news/article-detail.json';
import noLink from '../tests/fixtures/providers/spaceflight-news/article-optional-fields.json';
import catalogue from '../tests/fixtures/providers/spaceflight-news/info.json';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));

const library = {
  buildNamespace: 'actions-test',
  environment: academicDevelopment.environment,
  provider: 'dummyjson',
};
const first = { ...library, subject: fixtureIdentity.subject };
const second = { ...library, subject: '73' };
const stores: ReturnType<typeof makeFeedStore>[] = [];

function fixture() {
  const data = new Map<string, string>();
  const storage = {
    getItem: async (key: string) => data.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      data.set(key, value);
    },
  };
  const Root = createAcademicRoot(academicDevelopment, {
    auth: {
      provider: testProvider({
        login: async () => ({
          ok: true,
          value: { ...fixtureRecord, expectedSubject: second.subject },
        }),
        verifyIdentity: async record => ({
          ok: true,
          value:
            record.expectedSubject === second.subject
              ? { identity: { subject: second.subject, name: 'Second reader' } }
              : { identity: fixtureIdentity },
        }),
      }),
      storage: testStorage({
        read: async () => ({ status: 'present', record: fixtureRecord }),
      }),
    },
    favourites: { ...library, storage },
    likes: { ...library, storage },
  });
  return {
    data,
    async launch() {
      const store = makeFeedStore(async input => {
        const path = new URL(String(input)).pathname;
        const body = path.endsWith('/info/')
          ? catalogue
          : path.endsWith('/1001/')
          ? story
          : { count: 2, results: [story, noLink], next: null };
        return new Response(JSON.stringify(body));
      });
      stores.push(store);
      await render(
        <Root orbitBuild={academicDevelopment} initialStore={store} />,
      );
      await screen.findByText(story.title);
    },
  };
}

async function press(name: string | RegExp) {
  await fireEvent.press((await screen.findAllByRole('button', { name }))[0]);
}

afterEach(async () => {
  await cleanup();
  for (const store of stores.splice(0))
    store.dispatch(discoveryApi.util.resetApiState());
  jest.restoreAllMocks();
});

test('likes persist independently from bookmarks, agree across Home and Details, and stay scoped to the account', async () => {
  const app = fixture();
  const likedKey = favouriteKey(first, 'likes')!;
  const savedKey = favouriteKey(first)!;
  await app.launch();
  await press('Like article');
  expect(
    await screen.findByRole('button', {
      name: 'Unlike article',
      selected: true,
    }),
  ).toBeVisible();
  expect(JSON.parse(app.data.get(likedKey)!).entries).toEqual([
    { articleId: 'snapi:1001', savedAt: expect.any(String) },
  ]);
  expect(app.data.has(savedKey)).toBe(false);
  expect(screen.queryByRole('header', { name: 'Details' })).toBeNull();

  await press(/^Open article Fixture: orbital/);
  await screen.findByRole('header', { name: story.title });
  expect(
    screen.getByRole('button', { name: 'Unlike article', selected: true }),
  ).toBeVisible();
  await press('Save to favourites');
  expect(await screen.findByText('Saved on this device')).toBeVisible();
  expect(JSON.parse(app.data.get(savedKey)!).entries[0].articleId).toBe(
    'snapi:1001',
  );

  await cleanup();
  await app.launch();
  expect(
    await screen.findByRole('button', {
      name: 'Unlike article',
      selected: true,
    }),
  ).toBeVisible();
  expect(
    screen.getByRole('button', {
      name: 'Remove from favourites',
      selected: true,
    }),
  ).toBeVisible();

  await press('Unlike article');
  expect(screen.queryByRole('button', { name: 'Unlike article' })).toBeNull();
  expect(JSON.parse(app.data.get(likedKey)!).entries).toEqual([]);
  expect(
    screen.getByRole('button', {
      name: 'Remove from favourites',
      selected: true,
    }),
  ).toBeVisible();
  await press('Like article');
  await screen.findByRole('button', { name: 'Unlike article', selected: true });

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
  expect(await screen.findByText('Signed in as Second reader')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Unlike article' })).toBeNull();
  expect(
    screen.queryByRole('button', { name: 'Remove from favourites' }),
  ).toBeNull();
  expect(app.data.has(likedKey)).toBe(true);
  expect(app.data.has(favouriteKey(second, 'likes')!)).toBe(false);
});

test('share opens the native chooser with only the headline and validated link and can recover from failure', async () => {
  const share = jest
    .spyOn(Share, 'share')
    .mockRejectedValueOnce(new Error('Fixture share failure'))
    .mockResolvedValueOnce({
      action: Share.sharedAction,
      activityType: undefined,
    });
  await fixture().launch();
  const [available, unavailable] = screen.getAllByRole('button', {
    name: 'Share article',
  });
  expect(available).toBeEnabled();
  expect(unavailable).toBeDisabled();
  await fireEvent.press(unavailable);
  expect(share).not.toHaveBeenCalled();
  await fireEvent.press(available);
  expect(
    await screen.findByText('Couldn’t open sharing. Try Share again.'),
  ).toBeVisible();
  expect(screen.getByText(story.title)).toBeVisible();
  await press('Share article');
  expect(share).toHaveBeenCalledTimes(2);
  expect(share).toHaveBeenLastCalledWith(
    Platform.OS === 'ios'
      ? { message: story.title, url: story.url }
      : { title: story.title, message: `${story.title}\n${story.url}` },
  );
  expect(
    screen.queryByText('Couldn’t open sharing. Try Share again.'),
  ).toBeNull();
});

test.each(['Home', 'Details'])(
  'returning from Share restores %s after online session verification',
  async destination => {
    let changeState: ((state: 'background' | 'active') => void) | undefined;
    jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((event, listener) => {
        if (event === 'change') changeState = listener;
        return { remove: jest.fn() };
      });
    jest.spyOn(Share, 'share').mockResolvedValue({
      action: Share.dismissedAction,
      activityType: undefined,
    });
    await fixture().launch();
    const search = await screen.findByLabelText('Search articles');
    await fireEvent.changeText(search, 'Mars');
    await screen.findByRole('button', {
      name: /^Open article Fixture: orbital/,
    });
    if (destination === 'Details') {
      await press(/^Open article Fixture: orbital/);
      await screen.findByRole('header', { name: story.title });
    }
    await press('Share article');
    await act(() => changeState?.('background'));
    await act(() => changeState?.('active'));
    if (destination === 'Details') {
      expect(
        await screen.findByRole('header', { name: story.title }),
      ).toBeVisible();
      await press('Back');
    }
    expect(await screen.findByLabelText('Search articles')).toHaveProp(
      'value',
      'Mars',
    );
  },
);
