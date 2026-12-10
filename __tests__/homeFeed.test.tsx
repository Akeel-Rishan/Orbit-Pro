import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { createAcademicRoot } from '../src/app/composition/academic';
import { academicDevelopment } from '../src/config/academic';
import { publicContentBaseUrl } from '../src/config/publicEndpoints';
import {
  discoveryApi,
  normalizeDiscoveryError,
} from '../src/features/discovery';
import { FeedArticleCard } from '../src/navigation/FeedArticleCard';
import { isAcademicContentId } from '../src/shared/contracts/contentId';
import {
  fixtureIdentity,
  fixtureRecord,
  testProvider,
  testStorage,
} from '../tests/fixtures/auth-session';
import { makeFeedStore } from '../tests/fixtures/discovery-store';
import optional from '../tests/fixtures/providers/spaceflight-news/article-optional-fields.json';
import empty from '../tests/fixtures/providers/spaceflight-news/articles-empty.json';
import page from '../tests/fixtures/providers/spaceflight-news/articles-page.json';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));

jest.setTimeout(30_000);

const story = page.results[0];
const feed = { ...page, next: null, count: 2, results: [story, optional] };
const scope = {
  provider: 'snapi',
  environment: academicDevelopment.environment,
} as const;
const browse = { scope, search: '' };
const feedUrl = `${publicContentBaseUrl}/articles/?limit=20&offset=0&ordering=-published_at`;
const stores: ReturnType<typeof makeFeedStore>[] = [];

function json(body: unknown, status = 200, headers?: Record<string, string>) {
  return new Response(JSON.stringify(body), { status, headers });
}

async function openApp(send: typeof globalThis.fetch) {
  const store = makeFeedStore(send);
  stores.push(store);
  const Root = createAcademicRoot(academicDevelopment, {
    auth: {
      provider: testProvider(),
      storage: testStorage({
        read: async () => ({ status: 'present', record: fixtureRecord }),
      }),
    },
  });
  await render(<Root orbitBuild={academicDevelopment} initialStore={store} />);
  return store;
}

const storyButton = () =>
  screen.getByRole('button', {
    name: new RegExp(`^Open article ${story.title}`),
  });

beforeAll(() => jest.useFakeTimers());
afterAll(() => jest.useRealTimers());

afterEach(() => {
  for (const store of stores.splice(0))
    store.dispatch(discoveryApi.util.resetApiState());
});

test('real Home renders the identity, ordered attributed cards and placeholders, then opens one ID-only Details route', async () => {
  let respond!: (value: Response) => void;
  const pending = new Promise<Response>(resolve => {
    respond = resolve;
  });
  const send = jest.fn().mockReturnValue(pending);
  await openApp(send);
  expect(
    await screen.findByText(`Signed in as ${fixtureIdentity.name}`),
  ).toBeVisible();
  expect(screen.getByText('Loading articles…')).toBeBusy();
  expect(screen.queryByText('No articles available')).toBeNull();
  expect(send.mock.calls.map(([url]) => url)).toEqual([feedUrl]);

  await act(() => respond(json(feed)));
  expect(await screen.findByText(story.title)).toBeVisible();
  expect(screen.getByText(/Orbit Desk · /)).toBeVisible();
  expect(screen.getByText(story.summary)).toBeVisible();
  expect(screen.getByText('Summary unavailable')).toBeVisible();
  expect(
    screen.getByText('Spaceflight News API / The Space Devs'),
  ).toBeVisible();
  const visual = { includeHiddenElements: true };
  expect(
    screen.getAllByTestId('feed-article-image-fallback', visual),
  ).toHaveLength(2);
  expect(screen.queryByTestId('feed-article-image', visual)).toBeNull();
  expect(
    screen
      .getAllByRole('button', { name: /^Open article / })
      .map(card => card.props.accessibilityLabel),
  ).toEqual([
    expect.stringContaining(story.title),
    expect.stringContaining(optional.title),
  ]);

  const press = storyButton().props.onClick;
  await act(() => {
    press({ stopPropagation: jest.fn() });
    press({ stopPropagation: jest.fn() });
  });
  // The existing Details placeholder only renders the ID after validating
  // that articleId is canonical and is the sole navigation parameter.
  expect(
    await screen.findByRole('header', { name: 'snapi:1001' }),
  ).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(await screen.findByText(story.title)).toBeVisible();
  expect(send).toHaveBeenCalledTimes(1);
});

test('an otherwise permitted image that fails falls back without changing the card action or truncating a long headline', async () => {
  const articleId = 'snapi:1001';
  if (!isAcademicContentId(articleId)) throw Error('Invalid fixture ID');
  const headline =
    'Scientists trace the unusually long and intricate history of a newly catalogued object in the outer Solar System';
  const onOpen = jest.fn();
  await render(
    <FeedArticleCard
      article={{ id: articleId, title: headline, publisher: story.news_site }}
      permittedImageUrl={story.image_url}
      onOpen={onOpen}
    />,
  );
  const visual = { includeHiddenElements: true };
  await fireEvent(screen.getByTestId('feed-article-image', visual), 'error', {
    nativeEvent: { error: 'controlled image failure' },
  });
  expect(
    screen.getByTestId('feed-article-image-fallback', visual),
  ).toBeOnTheScreen();
  expect(screen.getByText(headline)).toBeVisible();
  expect(screen.getByText(headline).props.numberOfLines).toBeUndefined();
  await fireEvent.press(
    screen.getByRole('button', { name: /^Open article Scientists trace/ }),
  );
  expect(onOpen).toHaveBeenCalledTimes(1);
});

test('confirmed empty browse shows its own state without an error or fabricated cards', async () => {
  const send = jest.fn().mockResolvedValue(json(empty));
  await openApp(send);
  expect(
    await screen.findByRole('header', { name: 'No articles available' }),
  ).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  expect(screen.queryByRole('button', { name: /^Open article / })).toBeNull();
});

test('malformed article data renders an error instead of a browse-empty state', async () => {
  const send = jest
    .fn()
    .mockResolvedValue(json({ count: 1, results: [{ ...story, id: null }] }));
  await openApp(send);
  expect(
    await screen.findByRole('header', { name: 'Couldn’t load articles' }),
  ).toBeVisible();
  expect(screen.getByRole('button', { name: 'Retry' })).toBeEnabled();
  expect(screen.queryByText('No articles available')).toBeNull();
  expect(send).toHaveBeenCalledTimes(1);
});

test('a network failure gives Retry after bounded attempts and retries precisely the same browse URL', async () => {
  const send = jest
    .fn()
    .mockRejectedValueOnce(new Error('fixture network failure'))
    .mockRejectedValueOnce(new Error('fixture network failure'))
    .mockRejectedValueOnce(new Error('fixture network failure'))
    .mockResolvedValueOnce(json(feed));
  await openApp(send);
  await act(() => jest.advanceTimersByTimeAsync(1_600));
  expect(
    await screen.findByRole('header', { name: 'Couldn’t load articles' }),
  ).toBeVisible();
  expect(send).toHaveBeenCalledTimes(3);
  await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText(story.title)).toBeVisible();
  expect(send.mock.calls.map(([url]) => url)).toEqual(Array(4).fill(feedUrl));
});

test('a failed refresh leaves cards and freshness visible while offering Retry', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(feed))
    .mockResolvedValueOnce(json({}, 403));
  const store = await openApp(send);
  expect(await screen.findByText(story.title)).toBeVisible();
  await act(() => {
    store.dispatch(
      discoveryApi.endpoints.listArticles.initiate(browse, {
        forceRefetch: true,
        subscribe: false,
      }),
    );
  });
  expect(
    await screen.findByRole('header', { name: 'Couldn’t refresh articles' }),
  ).toBeVisible();
  expect(
    screen.getByText(/Showing the last successful results\. Last updated/),
  ).toBeVisible();
  expect(storyButton()).toBeVisible();
  expect(screen.getByRole('button', { name: 'Retry' })).toBeEnabled();
});

test('Retry-After disables manual retry until the actual provider deadline', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json({}, 429, { 'Retry-After': '7' }))
    .mockResolvedValueOnce(json(feed));
  const store = await openApp(send);
  expect(
    await screen.findByRole('header', { name: 'Too many requests' }),
  ).toBeVisible();
  const failure = normalizeDiscoveryError(
    discoveryApi.endpoints.listArticles.select(browse)(store.getState()).error,
  );
  expect(failure?.retryAt).toBeDefined();
  expect(failure!.retryAt! - Date.now()).toBeGreaterThan(0);
  const retry = () => screen.getByRole('button', { name: 'Retry' });
  expect(retry()).toBeDisabled();
  await fireEvent.press(retry());
  await fireEvent.press(retry());
  expect(send).toHaveBeenCalledTimes(1);
  await act(() =>
    jest.advanceTimersByTimeAsync((failure?.retryAt ?? 0) - Date.now() - 1),
  );
  expect(retry()).toBeDisabled();
  await act(() => jest.advanceTimersByTimeAsync(1));
  expect(retry()).toBeEnabled();
  await fireEvent.press(retry());
  expect(await screen.findByText(story.title)).toBeVisible();
  expect(send.mock.calls.map(([url]) => url)).toEqual([feedUrl, feedUrl]);
});
