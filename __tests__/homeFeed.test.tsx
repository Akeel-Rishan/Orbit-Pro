import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import {
  AccessibilityInfo,
  AppState,
  Linking,
  RefreshControl,
} from 'react-native';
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
import { mockConnectivity } from '../tests/fixtures/connectivity';
import optional from '../tests/fixtures/providers/spaceflight-news/article-optional-fields.json';
import empty from '../tests/fixtures/providers/spaceflight-news/articles-empty.json';
import page from '../tests/fixtures/providers/spaceflight-news/articles-page.json';
import publisherCatalogue from '../tests/fixtures/providers/spaceflight-news/info.json';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));

jest.setTimeout(30_000);

const story = page.results[0];
const fornax = {
  ...story,
  id: 41163,
  title: 'Fornax image fixture',
  url: 'https://science.nasa.gov/image-article/apod-2026-december-11-galaxies-in-the-furnace/',
  image_url:
    'https://assets.science.nasa.gov/dynamicimage/assets/science/cds/apod/apod/2026/december/2000x1321NGRST_Fornax.jpg',
};
const spaceForce = {
  ...story,
  id: 41142,
  title: 'Space Force image fixture',
  url: 'https://spacenews.com/space-force-targets-budget-and-procurement-rules-in-next-phase-of-reforms/',
  image_url:
    'https://i0.wp.com/spacenews.com/wp-content/uploads/2026/12/261208-F-AT849-5349-scaled.jpg?fit=1024%2C681&ssl=1',
};
const feed = { ...page, next: null, count: 2, results: [story, optional] };
const scope = {
  provider: 'snapi',
  environment: academicDevelopment.environment,
} as const;
const browse = { scope, search: '' };
const feedUrl = `${publicContentBaseUrl}/articles/?limit=20&offset=0&ordering=-published_at`;
const detailUrl = `${publicContentBaseUrl}/articles/1001/`;
const publishersUrl = `${publicContentBaseUrl}/info/`;
const [orbitDesk, lunarLedger] = publisherCatalogue.news_sites;
const marsResult = { ...story, title: 'Mars keyword result' };
const marsFeed = { count: 1, next: null, results: [marsResult] };
const stores: ReturnType<typeof makeFeedStore>[] = [];

function json(body: unknown, status = 200, headers?: Record<string, string>) {
  return new Response(JSON.stringify(body), { status, headers });
}

async function openApp(
  send: typeof globalThis.fetch,
  loadPublishers: typeof globalThis.fetch = async () =>
    json(publisherCatalogue),
) {
  const store = makeFeedStore((url, options) =>
    String(url) === publishersUrl
      ? loadPublishers(url, options)
      : send(url, options),
  );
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
// The RN Jest preset exposes the mounted native-control mock here.
const refreshControl = () =>
  (RefreshControl as typeof RefreshControl & { latestRef: RefreshControl })
    .latestRef;

async function pullToRefresh(twice = false) {
  const { onRefresh } = refreshControl().props;
  await act(() => {
    onRefresh?.();
    if (twice) onRefresh?.();
  });
}

const searchField = () => screen.getByLabelText('Search articles');
const typeSearch = (input: string) =>
  fireEvent.changeText(searchField(), input);
const tick = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));
const button = (name: string) => screen.getByRole('button', { name });
const press = async (name: string | RegExp) =>
  fireEvent.press(await screen.findByRole('button', { name }));

function listQuery(input: unknown) {
  const url = new URL(String(input));
  return {
    search: url.searchParams.get('search'),
    publisher: url.searchParams.get('news_site'),
    offset: url.searchParams.get('offset'),
  };
}

function requestedQueries(calls: ReadonlyArray<ReadonlyArray<unknown>>) {
  return calls.map(([url]) => listQuery(url));
}

function providerPage(title: string, publisher = story.news_site) {
  return {
    count: 1,
    next: null,
    results: [{ ...story, title, news_site: publisher }],
  };
}

function keywordRequests(calls: ReadonlyArray<ReadonlyArray<unknown>>) {
  return calls.flatMap(([input]) => {
    const url = new URL(String(input));
    const search = url.searchParams.get('search');
    return url.pathname === '/v4/articles/' && search !== null ? [search] : [];
  });
}

test('AC-22 labels an exact in-memory match and treats an uncached offline publisher search as unavailable', async () => {
  const connection = mockConnectivity();
  try {
    let online = true;
    let retryProbe = false;
    const send = jest.fn(async (input: RequestInfo | URL) => {
      if (retryProbe) return json({}, 422);
      if (!online) throw new TypeError('Fixture offline');
      return json(listQuery(input).search === 'Mars' ? marsFeed : feed);
    });
    const store = await openApp(send);
    await screen.findByText(story.title);
    await typeSearch('Mars');
    await tick(500);
    await screen.findByText(marsResult.title);
    const select = discoveryApi.endpoints.listArticles.select({
      scope,
      search: 'Mars',
    });
    const firstUpdate = select(store.getState()).fulfilledTimeStamp!;
    await tick(100);
    online = false;
    await act(() => connection.setOnline(false));
    expect(screen.getByText('You’re offline')).toBeVisible();
    expect(screen.getByText(marsResult.title)).toBeVisible();
    expect(
      screen.getByText(
        `Showing the last successful results for this view. Last updated ${new Date(
          firstUpdate,
        ).toLocaleString()}.`,
      ),
    ).toBeVisible();

    await press(orbitDesk);
    expect(await screen.findByText('Search unavailable offline')).toBeVisible();
    expect(screen.queryByText(marsResult.title)).toBeNull();
    expect(screen.queryByText('No discoveries found')).toBeNull();
    await tick(2000);
    expect(button('Retry')).toBeEnabled();
    retryProbe = true;
    await press('Retry');
    expect(listQuery(send.mock.calls.at(-1)?.[0])).toEqual({
      search: 'Mars',
      publisher: orbitDesk,
      offset: '0',
    });

    await press('All');
    expect(await screen.findByText(marsResult.title)).toBeVisible();
    expect(select(store.getState()).fulfilledTimeStamp).toBe(firstUpdate);
    expect(screen.queryByText('Search unavailable offline')).toBeNull();
  } finally {
    connection.restore();
  }
});

test('AC-29 reconnect refreshes the focused search once, preserving last success until Retry succeeds', async () => {
  const connection = mockConnectivity();
  try {
    let respond!: (response: Response) => void;
    const pending = new Promise<Response>(resolve => {
      respond = resolve;
    });
    const send = jest
      .fn()
      .mockResolvedValueOnce(json(feed))
      .mockResolvedValueOnce(json(marsFeed))
      .mockReturnValueOnce(pending)
      .mockResolvedValueOnce(json(providerPage('Recovered Mars results')));
    const store = await openApp(send);
    await screen.findByText(story.title);
    await typeSearch('Mars');
    await tick(500);
    await screen.findByText(marsResult.title);
    const select = discoveryApi.endpoints.listArticles.select({
      scope,
      search: 'Mars',
    });
    const firstUpdate = select(store.getState()).fulfilledTimeStamp!;
    await tick(2000);
    await act(() => connection.setOnline(false));
    await act(() => {
      connection.setOnline(true);
      connection.setOnline(true);
    });
    await pullToRefresh(true);
    expect(keywordRequests(send.mock.calls)).toEqual(['Mars', 'Mars']);
    expect(screen.getByText(marsResult.title)).toBeVisible();
    expect(
      screen.getByText(
        `Last updated ${new Date(firstUpdate).toLocaleString()}.`,
      ),
    ).toBeVisible();
    await act(() => respond(json({}, 422)));
    expect(await screen.findByText('Couldn’t refresh articles')).toBeVisible();
    expect(select(store.getState()).fulfilledTimeStamp).toBe(firstUpdate);
    await press('Retry');
    expect(await screen.findByText('Recovered Mars results')).toBeVisible();
    expect(select(store.getState()).fulfilledTimeStamp).toBeGreaterThan(
      firstUpdate,
    );
    expect(keywordRequests(send.mock.calls)).toEqual(['Mars', 'Mars', 'Mars']);
  } finally {
    connection.restore();
  }
});

test('reconnect respects a provider Retry-After and Retry later keeps the filtered first page', async () => {
  const connection = mockConnectivity();
  try {
    let searches = 0;
    const send = jest.fn(async (input: RequestInfo | URL) => {
      const { search } = listQuery(input);
      if (search !== 'Mars') return json(feed);
      searches++;
      if (searches === 1) return json(marsFeed);
      if (searches === 2) return json({}, 429, { 'Retry-After': '8' });
      return json(providerPage('Mars after provider wait', orbitDesk));
    });
    const store = await openApp(send);
    await screen.findByText(story.title);
    await press(orbitDesk);
    await typeSearch('Mars');
    await tick(500);
    await screen.findByText(marsResult.title);
    const select = discoveryApi.endpoints.listArticles.select({
      scope,
      search: 'Mars',
      publisher: orbitDesk,
    });
    const firstUpdate = select(store.getState()).fulfilledTimeStamp;

    await pullToRefresh();
    expect(await screen.findByText('Too many requests')).toBeVisible();
    const deadline = normalizeDiscoveryError(
      select(store.getState()).error,
    )?.retryAt;
    if (!deadline) throw new Error('Provider retry deadline missing');
    await act(() => connection.setOnline(false));
    await act(() => connection.setOnline(true));
    expect(button('Retry')).toBeDisabled();
    await fireEvent.press(button('Retry'));
    await tick(deadline - Date.now() - 1);
    expect(button('Retry')).toBeDisabled();
    expect(searches).toBe(2);
    expect(screen.getByText(marsResult.title)).toBeVisible();
    expect(select(store.getState()).fulfilledTimeStamp).toBe(firstUpdate);

    await tick(1);
    expect(button('Retry')).toBeEnabled();
    await press('Retry');
    expect(await screen.findByText('Mars after provider wait')).toBeVisible();
    expect(searchField()).toHaveProp('value', 'Mars');
    expect(button(orbitDesk)).toBeSelected();
    expect(
      requestedQueries(send.mock.calls).filter(
        ({ search }) => search === 'Mars',
      ),
    ).toEqual([
      { search: 'Mars', publisher: orbitDesk, offset: '0' },
      { search: 'Mars', publisher: orbitDesk, offset: '0' },
      { search: 'Mars', publisher: orbitDesk, offset: '0' },
    ]);
  } finally {
    connection.restore();
  }
});

beforeEach(() => jest.useFakeTimers());

afterEach(async () => {
  await cleanup();
  for (const store of stores.splice(0))
    store.dispatch(discoveryApi.util.resetApiState());
  jest.clearAllTimers();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('real Home renders the identity, ordered attributed cards and placeholders, then opens one ID-only Details route', async () => {
  let respond!: (value: Response) => void;
  const pending = new Promise<Response>(resolve => {
    respond = resolve;
  });
  const detail = {
    ...story,
    summary: 'The independent detail describes how the workshop operates.',
  };
  const send = jest
    .fn()
    .mockReturnValueOnce(pending)
    .mockResolvedValueOnce(json(detail));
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

  const pressStory = storyButton().props.onClick;
  await act(() => {
    pressStory({ stopPropagation: jest.fn() });
    pressStory({ stopPropagation: jest.fn() });
  });
  expect(await screen.findByText(detail.summary)).toBeVisible();
  expect(screen.queryByText(story.summary)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(await screen.findByText(story.title)).toBeVisible();
  expect(send.mock.calls.map(([url]) => url)).toEqual([
    feedUrl,
    `${publicContentBaseUrl}/articles/1001/`,
  ]);
});

test('browser return revalidates online before restoring the same Details and its Home origin', async () => {
  let changeState: ((value: 'active' | 'background') => void) | undefined;
  const originalListener = AppState.addEventListener;
  AppState.addEventListener = (_event, listener) => {
    if (_event === 'change') changeState = listener as typeof changeState;
    return { remove: jest.fn() };
  };
  const opener = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  try {
    const detail = { ...story, summary: 'Independent publisher summary' };
    const send = jest.fn(async (url: RequestInfo | URL) =>
      json(String(url) === feedUrl ? feed : detail),
    );
    await openApp(send);
    await fireEvent.press(
      await screen.findByRole('button', {
        name: /^Open article Fixture: orbital/,
      }),
    );
    expect(await screen.findByText(detail.summary)).toBeVisible();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Open original source in browser' }),
    );
    expect(opener.mock.calls).toEqual([[story.url]]);
    await act(() => {
      changeState?.('background');
    });
    await act(() => {
      changeState?.('active');
    });
    expect(await screen.findByText(detail.summary)).toBeVisible();
    expect(
      send.mock.calls.filter(([url]) => String(url).endsWith('/1001/')),
    ).toHaveLength(2);
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByText('Discoveries')).toBeVisible();
    expect(storyButton()).toBeVisible();
  } finally {
    AppState.addEventListener = originalListener;
    opener.mockRestore();
  }
});

test.each([
  {
    article: fornax,
    imageUrl: fornax.image_url,
    description: /^Roman Space Telescope image/,
    credit: /^Image: NASA, STScI, Caltech\/IPAC/,
  },
  {
    article: spaceForce,
    imageUrl:
      'https://d1ldvf68ux039x.cloudfront.net/thumbs/photos/2612/10143239/1000w_q95.jpg',
    description: /^Gen\. Douglas Schiess/,
    credit: /^U\.S\. Air Force photo by Senior Airman Malia Heemsoth/,
  },
  {
    article: {
      ...story,
      id: 41403,
      title: 'Fixture: free fall',
      url: 'https://www.nasa.gov/aeronautics/aeronautics-stem/bga/motion-of-free-falling-object/',
      image_url:
        'https://www.nasa.gov/wp-content/uploads/2025/06/bga-motion-of-free-falling.jpg',
    },
    imageUrl:
      'https://www.nasa.gov/wp-content/uploads/2025/06/bga-motion-of-free-falling.jpg',
    description: /^A ball and an airplane fall/,
    credit: /^Illustration: NASA\./,
  },
])(
  'only the reviewed photo for $article.id appears on Home and in Details',
  async ({ article, imageUrl, description, credit }) => {
    const alternate = { ...article, id: 1002, title: 'Unapproved reuse' };
    const send = jest.fn(async (url: RequestInfo | URL) =>
      json(
        String(url) === feedUrl
          ? { count: 2, next: null, results: [article, alternate] }
          : article,
      ),
    );
    await openApp(send);
    await screen.findByText(article.title);
    const visual = { includeHiddenElements: true };
    const homeImage = screen.getByTestId('feed-article-image', visual);
    expect(homeImage).toHaveProp('source', { uri: imageUrl });
    expect(
      screen.getAllByTestId('feed-article-image-fallback', visual),
    ).toHaveLength(2);
    await fireEvent(homeImage, 'load');
    expect(
      screen.getAllByTestId('feed-article-image-fallback', visual),
    ).toHaveLength(1);
    expect(screen.getByText(credit)).toBeVisible();

    await press(new RegExp(`^Open article ${article.title}`));
    const photos = await screen.findAllByTestId('feed-article-image', visual);
    await fireEvent(photos[photos.length - 1], 'load');
    expect(await screen.findByRole('image', { name: description })).toHaveProp(
      'source',
      { uri: imageUrl },
    );
    expect(screen.getByText(credit)).toBeVisible();
    expect(send.mock.calls.map(([url]) => url)).toEqual([
      feedUrl,
      `${publicContentBaseUrl}/articles/${article.id}/`,
    ]);
  },
);

test('an otherwise permitted image that fails falls back without changing the card action or truncating a long headline', async () => {
  const articleId = 'snapi:41163';
  if (!isAcademicContentId(articleId)) throw Error('Invalid fixture ID');
  const headline =
    'Scientists trace the unusually long and intricate history of a newly catalogued object in the outer Solar System';
  const onOpen = jest.fn();
  await render(
    <FeedArticleCard
      article={{
        id: articleId,
        title: headline,
        publisher: story.news_site,
        imageUrl: fornax.image_url,
        sourceUrl: fornax.url,
      }}
      onOpen={onOpen}
    />,
  );
  const visual = { includeHiddenElements: true };
  const photo = screen.getByTestId('feed-article-image', visual);
  await fireEvent(photo, 'load');
  expect(
    screen.queryByTestId('feed-article-image-fallback', visual),
  ).toBeNull();
  await fireEvent(photo, 'error', {
    nativeEvent: { error: 'controlled image failure' },
  });
  expect(screen.getByTestId('feed-article-image-fallback', visual)).toHaveProp(
    'source',
    require('../src/theme/assets/apollo11-moon.jpg'),
  );
  expect(screen.queryByTestId('feed-article-image', visual)).toBeNull();
  expect(screen.getByText('Illustrative photo · NASA Apollo 11')).toBeVisible();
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

test('AC-11 retains usable cards and freshness after a failed pull, then Retry replaces the first page', async () => {
  let finishRefresh!: (response: Response) => void;
  const pending = new Promise<Response>(resolve => {
    finishRefresh = resolve;
  });
  const first = { ...story, id: 2100, title: 'A new observatory opens' };
  const second = { ...story, id: 1700, title: 'New meteor observations' };
  const nextFeed = {
    count: 3,
    next: null,
    results: [first, second, { ...first, title: 'Duplicate to ignore' }],
  };
  const sendList = jest
    .fn()
    .mockResolvedValueOnce(json(feed))
    .mockReturnValueOnce(pending)
    .mockResolvedValueOnce(json(nextFeed));
  const detail = { ...story, title: 'Independent article during recovery' };
  const send = jest.fn((url: RequestInfo | URL) =>
    String(url) === detailUrl ? Promise.resolve(json(detail)) : sendList(url),
  );
  const store = await openApp(send);
  expect(await screen.findByText(story.title)).toBeVisible();
  const readFreshness = () =>
    discoveryApi.endpoints.listArticles.select(browse)(store.getState())
      .fulfilledTimeStamp!;
  const originalFreshness = readFreshness();
  expect(originalFreshness).toBeGreaterThan(0);
  await act(() => jest.advanceTimersByTimeAsync(60_000));

  await pullToRefresh(true);
  expect(sendList.mock.calls).toEqual([[feedUrl], [feedUrl]]);
  expect(refreshControl().props.refreshing).toBe(true);
  expect(screen.getByText('Refreshing articles…')).toBeBusy();
  expect(storyButton()).toBeEnabled();
  expect(readFreshness()).toBe(originalFreshness);

  await act(() => finishRefresh(json({}, 403)));
  expect(
    await screen.findByRole('header', { name: 'Couldn’t refresh articles' }),
  ).toBeVisible();
  expect(
    screen.getByText(
      `Showing the last successful results. Last updated ${new Date(
        originalFreshness,
      ).toLocaleString()}.`,
    ),
  ).toBeVisible();
  expect(readFreshness()).toBe(originalFreshness);
  expect(refreshControl().props.refreshing).toBe(false);
  expect(screen.queryByText('No articles available')).toBeNull();

  await fireEvent.press(storyButton());
  expect(await screen.findByText(detail.title)).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(storyButton()).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));

  expect(await screen.findByText(first.title)).toBeVisible();
  expect(
    screen
      .getAllByRole('button', { name: /^Open article / })
      .map(card => card.props.accessibilityLabel.split('. ')[0]),
  ).toEqual([`Open article ${first.title}`, `Open article ${second.title}`]);
  expect(screen.queryByText(story.title)).toBeNull();
  expect(screen.queryByText('Couldn’t refresh articles')).toBeNull();
  expect(readFreshness()).toBeGreaterThan(originalFreshness);
  expect(refreshControl().props.refreshing).toBe(false);
  expect(sendList.mock.calls).toEqual(Array(3).fill([feedUrl]));
});

test('a successful empty refresh replaces cards with browse-empty and stops the indicator', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(feed))
    .mockResolvedValueOnce(json(empty));
  await openApp(send);
  expect(await screen.findByText(story.title)).toBeVisible();
  await pullToRefresh();
  expect(await screen.findByText('No articles available')).toBeVisible();
  expect(screen.queryByRole('button', { name: /^Open article / })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  expect(refreshControl().props.refreshing).toBe(false);
  expect(send.mock.calls.map(([url]) => url)).toEqual([feedUrl, feedUrl]);
});

test('a rate-limited refresh keeps cards and blocks gestures and Retry until eligible', async () => {
  const updated = { ...story, title: 'Article updated after the wait' };
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(feed))
    .mockResolvedValueOnce(json({}, 429, { 'Retry-After': '7' }))
    .mockResolvedValueOnce(json({ ...feed, results: [updated, optional] }));
  const store = await openApp(send);
  expect(await screen.findByText(story.title)).toBeVisible();
  await pullToRefresh();
  expect(await screen.findByText('Too many requests')).toBeVisible();
  expect(
    screen.getByText(/^Showing the last successful results/),
  ).toBeVisible();
  expect(refreshControl().props.enabled).toBe(false);
  expect(refreshControl().props.refreshing).toBe(false);
  expect(screen.getByRole('button', { name: 'Retry' })).toBeDisabled();
  await pullToRefresh(true);
  expect(send).toHaveBeenCalledTimes(2);
  const deadline = normalizeDiscoveryError(
    discoveryApi.endpoints.listArticles.select(browse)(store.getState()).error,
  )?.retryAt;
  await act(() => jest.advanceTimersByTimeAsync(deadline! - Date.now()));
  expect(refreshControl().props.enabled).toBe(true);
  await pullToRefresh();
  expect(await screen.findByText(updated.title)).toBeVisible();
  expect(screen.queryByText('Too many requests')).toBeNull();
  expect(send.mock.calls.map(([url]) => url)).toEqual(Array(3).fill(feedUrl));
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

test('AC-17 sends only Mars at 800 ms and restores search and results after Details Back', async () => {
  const announce = jest
    .spyOn(AccessibilityInfo, 'announceForAccessibility')
    .mockImplementation(() => {});
  announce.mockClear();
  let finishSearch!: (response: Response) => void;
  const pending = new Promise<Response>(resolve => {
    finishSearch = resolve;
  });
  const detail = { ...story, title: 'Independently fetched Mars story' };
  const searchStarted: number[] = [];
  const send = jest.fn((url: RequestInfo | URL) => {
    if (String(url) === feedUrl) return Promise.resolve(json(feed));
    if (String(url) === detailUrl) return Promise.resolve(json(detail));
    searchStarted.push(Date.now());
    return pending;
  });
  await openApp(send);
  expect(await screen.findByText(story.title)).toBeVisible();
  expect(send.mock.calls).toEqual([[feedUrl, expect.any(Object)]]);

  const started = Date.now();
  await typeSearch('M');
  expect(searchField()).toHaveProp('value', 'M');
  expect(screen.getByText('Searching…')).toBeVisible();
  expect(screen.getByText('Previous results')).toBeVisible();
  expect(storyButton()).toBeVisible();
  await tick(150);
  await typeSearch('Ma');
  expect(searchField()).toHaveProp('value', 'Ma');
  await tick(150);
  await typeSearch('Mars');
  expect(searchField()).toHaveProp('value', 'Mars');
  await tick(499);
  expect(Date.now() - started).toBe(799);
  expect(keywordRequests(send.mock.calls)).toEqual([]);
  await tick(1);
  expect(searchStarted.map(time => time - started)).toEqual([800]);
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars']);
  expect(
    new URL(String(send.mock.calls[1][0])).searchParams.get('offset'),
  ).toBe('0');
  expect(screen.getByText('Searching…')).toBeVisible();
  expect(screen.queryByText(story.title)).toBeNull();
  expect(screen.queryByText('Previous results')).toBeNull();
  expect(
    announce.mock.calls.filter(([message]) => message === 'Searching…'),
  ).toHaveLength(1);

  await act(() => finishSearch(json(marsFeed)));
  await fireEvent.press(
    await screen.findByRole('button', {
      name: /^Open article Mars keyword result/,
    }),
  );
  expect(
    await screen.findByRole('header', { name: detail.title }),
  ).toBeVisible();
  expect(send.mock.calls.map(([url]) => url).at(-1)).toBe(detailUrl);
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(searchField()).toHaveProp('value', 'Mars');
  expect(screen.getByText(marsResult.title)).toBeVisible();
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars']);
});

test.each(['', '   '])(
  'clear to %p cancels a pending keyword and restores browse immediately',
  async blank => {
    const send = jest.fn(async (url: RequestInfo | URL) =>
      json(String(url) === feedUrl ? feed : marsFeed),
    );
    await openApp(send);
    await screen.findByText(story.title);
    await typeSearch('Mars');
    await tick(500);
    await screen.findByText(marsResult.title);
    await typeSearch('Europa');
    await tick(200);
    await typeSearch(blank);
    expect(searchField()).toHaveProp('value', blank);
    expect(screen.getByText(story.title)).toBeVisible();
    expect(screen.queryByText(marsResult.title)).toBeNull();
    expect(screen.queryByText('Searching…')).toBeNull();
    await tick(600);
    expect(keywordRequests(send.mock.calls)).toEqual(['Mars']);
    expect(send).toHaveBeenCalledTimes(2); // The restored browse page was cached.
  },
);

test('equivalent whitespace preserves the original deadline and a cached keyword commits without another request', async () => {
  const send = jest.fn(async (url: RequestInfo | URL) =>
    json(String(url) === feedUrl ? feed : marsFeed),
  );
  const store = await openApp(send);
  await screen.findByText(story.title);
  await typeSearch('Mars');
  await tick(300);
  await typeSearch(' Mars ');
  expect(searchField()).toHaveProp('value', ' Mars ');
  await tick(199);
  expect(keywordRequests(send.mock.calls)).toEqual([]);
  await tick(1);
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars']);
  await screen.findByText(marsResult.title);
  await typeSearch('Mars  ');
  await tick(500);
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars']);
  const selectMars = discoveryApi.endpoints.listArticles.select({
    scope,
    search: 'Mars',
  });
  const fulfilledAt = selectMars(store.getState()).fulfilledTimeStamp;
  expect(fulfilledAt).toBeDefined();

  await typeSearch('');
  expect(screen.getByText(story.title)).toBeVisible();
  await typeSearch('Mars');
  await tick(499);
  expect(screen.getByText(story.title)).toBeVisible();
  await tick(1);
  expect(screen.getByText(marsResult.title)).toBeVisible();
  expect(selectMars(store.getState()).fulfilledTimeStamp).toBe(fulfilledAt);
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars']);
});

test('unmount cancels the pending keyword', async () => {
  const send = jest.fn(async (_url: RequestInfo | URL) => json(feed));
  await openApp(send);
  await screen.findByText(story.title);
  await typeSearch('Mars');
  await tick(300);
  await cleanup();
  await tick(500);
  expect(keywordRequests(send.mock.calls)).toEqual([]);
});

test('explicit Retry and refresh use the committed keyword while newer text is still pending', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(feed))
    .mockResolvedValueOnce(json({}, 403))
    .mockResolvedValueOnce(json(marsFeed))
    .mockResolvedValueOnce(json(empty));
  await openApp(send);
  await screen.findByText(story.title);
  await typeSearch('Mars');
  await tick(500);
  expect(await screen.findByText('Couldn’t search articles')).toBeVisible();
  await typeSearch('Venus');
  await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars', 'Mars']);
  await screen.findByText(marsResult.title);
  await pullToRefresh();
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars', 'Mars', 'Mars']);
  await typeSearch('Mars'); // The effective keyword is still Mars.
  expect(await screen.findByText('No discoveries found')).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Clear search' }));
  expect(screen.getByText(story.title)).toBeVisible();
});

test('a late response from the previous committed keyword never replaces the new results', async () => {
  let finishMars!: (response: Response) => void;
  const pending = new Promise<Response>(resolve => {
    finishMars = resolve;
  });
  const venusResult = { ...story, title: 'Venus keyword result' };
  const send = jest.fn((url: RequestInfo | URL) => {
    if (String(url) === feedUrl) return Promise.resolve(json(feed));
    if (String(url).endsWith('search=Mars')) return pending;
    return Promise.resolve(
      json({ count: 1, next: null, results: [venusResult] }),
    );
  });
  await openApp(send);
  await screen.findByText(story.title);
  await typeSearch('Mars');
  await tick(500);
  await typeSearch('Venus');
  await tick(500);
  expect(await screen.findByText(venusResult.title)).toBeVisible();
  await act(() => finishMars(json(marsFeed)));
  expect(screen.getByText(venusResult.title)).toBeVisible();
  expect(screen.queryByText(marsResult.title)).toBeNull();
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars', 'Venus']);
});

test('AC-18 combines Mars with the selected catalogue value and keeps it on Details Back', async () => {
  const combined = 'Mars from Orbit Desk';
  const send = jest.fn(async (input: RequestInfo | URL) => {
    if (String(input) === detailUrl)
      return json({ ...story, title: 'Independent article detail' });
    return json(
      listQuery(input).publisher ? providerPage(combined, orbitDesk) : feed,
    );
  });
  await openApp(send);
  await screen.findByText(story.title);
  expect(button('All')).toBeSelected();
  await typeSearch('Mars');
  await tick(500);
  await press(orbitDesk);
  expect(button(orbitDesk)).toBeSelected();
  expect(button(lunarLedger)).not.toBeSelected();
  expect(button('All')).not.toBeSelected();
  expect(await screen.findByText(combined)).toBeVisible();
  expect(requestedQueries(send.mock.calls)).toEqual([
    { search: null, publisher: null, offset: '0' },
    { search: 'Mars', publisher: null, offset: '0' },
    { search: 'Mars', publisher: orbitDesk, offset: '0' },
  ]);
  await press(/^Open article Mars from Orbit Desk/);
  expect(
    await screen.findByRole('header', { name: 'Independent article detail' }),
  ).toBeVisible();
  await press('Back');
  expect(searchField()).toHaveProp('value', 'Mars');
  expect(button(orbitDesk)).toBeSelected();
  expect(screen.getByText(combined)).toBeVisible();
  expect(send.mock.calls.map(([url]) => url).at(-1)).toBe(detailUrl);
});

test('AC-18 changing publisher during a draft queries the committed keyword and preserves the deadline', async () => {
  const send = jest.fn(async (input: RequestInfo | URL) => {
    const { search, publisher } = listQuery(input);
    return json(
      search ? providerPage(`${search} at ${publisher ?? 'All'}`) : feed,
    );
  });
  await openApp(send);
  await screen.findByText(story.title);
  await typeSearch('Mars');
  await tick(500);
  await screen.findByText('Mars at All');
  const started = Date.now();
  await typeSearch('Venus');
  await tick(300);
  await press(lunarLedger);
  expect(screen.getByText('Searching…')).toBeVisible();
  expect(await screen.findByText(`Mars at ${lunarLedger}`)).toBeVisible();
  expect(
    screen.getByText(`Previous results for “Mars” from ${lunarLedger}`),
  ).toBeVisible();
  expect(requestedQueries(send.mock.calls).at(-1)).toEqual({
    search: 'Mars',
    publisher: lunarLedger,
    offset: '0',
  });
  await tick(started + 499 - Date.now());
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars', 'Mars']);
  await tick(1);
  expect(requestedQueries(send.mock.calls).at(-1)).toEqual({
    search: 'Venus',
    publisher: lunarLedger,
    offset: '0',
  });
  expect(await screen.findByText(`Venus at ${lunarLedger}`)).toBeVisible();
  expect(screen.queryByText(/^Previous results/)).toBeNull();
});

test.each(['success', 'rejection'])(
  'AC-19 a late %s from A leaves B’s cards and status intact',
  async outcome => {
    let resolveA!: (response: Response) => void;
    let rejectA!: (failure: Error) => void;
    const late = new Promise<Response>((resolve, reject) => {
      resolveA = resolve;
      rejectA = reject;
    });
    const send = jest.fn((input: RequestInfo | URL) => {
      const { publisher } = listQuery(input);
      if (publisher === orbitDesk) return late;
      return Promise.resolve(
        json(
          publisher
            ? providerPage('B has the current articles', lunarLedger)
            : feed,
        ),
      );
    });
    const store = await openApp(send);
    await screen.findByText(story.title);
    await typeSearch('Mars');
    await tick(500);
    await press(orbitDesk);
    expect(screen.getByText('Searching…')).toBeVisible();
    await press(lunarLedger);
    expect(await screen.findByText('B has the current articles')).toBeVisible();
    await act(() => {
      if (outcome === 'success')
        resolveA(json(providerPage('A has unrelated older articles')));
      else rejectA(Error('Synthetic transport failure for A'));
    });
    if (outcome === 'rejection') await tick(1_600);
    const oldEntry = discoveryApi.endpoints.listArticles.select({
      scope,
      search: 'Mars',
      publisher: orbitDesk,
    })(store.getState());
    expect(oldEntry.status).toBe(
      outcome === 'success' ? 'fulfilled' : 'rejected',
    );
    expect(screen.getByText('B has the current articles')).toBeVisible();
    expect(button(lunarLedger)).toBeSelected();
    expect(screen.queryByText('A has unrelated older articles')).toBeNull();
    expect(screen.queryByText('Couldn’t search articles')).toBeNull();
    expect(screen.queryByText('Searching…')).toBeNull();
  },
);

test('AC-19 a late success from A cannot clear B’s active error', async () => {
  let resolveA!: (response: Response) => void;
  const late = new Promise<Response>(resolve => {
    resolveA = resolve;
  });
  const send = jest.fn((input: RequestInfo | URL) => {
    const { publisher } = listQuery(input);
    if (publisher === orbitDesk) return late;
    return Promise.resolve(publisher ? json({}, 403) : json(feed));
  });
  await openApp(send);
  await screen.findByText(story.title);
  await typeSearch('Mars');
  await tick(500);
  await press(orbitDesk);
  await press(lunarLedger);
  expect(await screen.findByText('Couldn’t search articles')).toBeVisible();
  await act(() => resolveA(json(providerPage('A completed late'))));
  expect(screen.getByText('Couldn’t search articles')).toBeVisible();
  expect(
    screen.getByText(
      `Try loading articles for “Mars” from ${lunarLedger} again.`,
    ),
  ).toBeVisible();
  expect(button('Retry')).toBeEnabled();
  expect(screen.queryByText('A completed late')).toBeNull();
});

test('AC-20 confirmed empty combined query offers an action that broadens it', async () => {
  const send = jest.fn(async (input: RequestInfo | URL) => {
    const { search, publisher } = listQuery(input);
    return json(
      publisher && search
        ? empty
        : publisher
        ? providerPage('Publisher browse', publisher)
        : feed,
    );
  });
  await openApp(send);
  await screen.findByText(story.title);
  await typeSearch('Mars');
  await tick(500);
  await press(orbitDesk);
  expect(await screen.findByText('No discoveries found')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  await press('Clear search');
  expect(searchField()).toHaveProp('value', '');
  expect(button(orbitDesk)).toBeSelected();
  expect(await screen.findByText('Publisher browse')).toBeVisible();
  expect(requestedQueries(send.mock.calls).slice(-2)).toEqual([
    { search: 'Mars', publisher: orbitDesk, offset: '0' },
    { search: null, publisher: orbitDesk, offset: '0' },
  ]);
});

test('AC-20 timeout offers Retry for the same keyword and publisher', async () => {
  let combinedAttempts = 0;
  const send = jest.fn((input: RequestInfo | URL) => {
    const { search, publisher } = listQuery(input);
    if (search === 'Mars' && publisher === orbitDesk) {
      combinedAttempts++;
      if (combinedAttempts <= 3) return new Promise<Response>(() => {});
      return Promise.resolve(
        json(providerPage('Combined query recovered', publisher)),
      );
    }
    return Promise.resolve(json(feed));
  });
  const store = await openApp(send);
  await screen.findByText(story.title);
  await typeSearch('Mars');
  await tick(500);
  await press(orbitDesk);
  await tick(47_000);
  expect(await screen.findByText('Couldn’t search articles')).toBeVisible();
  expect(screen.queryByText('No discoveries found')).toBeNull();
  const combined = { scope, search: 'Mars', publisher: orbitDesk };
  expect(
    normalizeDiscoveryError(
      discoveryApi.endpoints.listArticles.select(combined)(store.getState())
        .error,
    )?.kind,
  ).toBe('timeout');
  await press('Retry');
  expect(await screen.findByText('Combined query recovered')).toBeVisible();
  expect(searchField()).toHaveProp('value', 'Mars');
  expect(button(orbitDesk)).toBeSelected();
  expect(requestedQueries(send.mock.calls).slice(2)).toEqual(
    Array(4).fill({ search: 'Mars', publisher: orbitDesk, offset: '0' }),
  );
});

test('a failed combined refresh keeps current cards and retries the active first page', async () => {
  let combinedAttempts = 0;
  const send = jest.fn(async (input: RequestInfo | URL) => {
    const { search, publisher } = listQuery(input);
    if (search !== 'Mars' || publisher !== orbitDesk) return json(feed);
    combinedAttempts++;
    if (combinedAttempts === 2) return json({}, 403);
    return json(
      providerPage(
        combinedAttempts === 3
          ? 'Refreshed combined results'
          : 'Usable combined results',
        publisher,
      ),
    );
  });
  await openApp(send);
  await screen.findByText(story.title);
  await typeSearch('Mars');
  await tick(500);
  await press(orbitDesk);
  await screen.findByText('Usable combined results');
  await pullToRefresh();
  expect(await screen.findByText('Couldn’t refresh articles')).toBeVisible();
  expect(screen.getByText('Usable combined results')).toBeVisible();
  expect(
    screen.getByText(/^Showing the last successful results/),
  ).toBeVisible();
  await press('Retry');
  expect(await screen.findByText('Refreshed combined results')).toBeVisible();
  expect(screen.queryByText('Couldn’t refresh articles')).toBeNull();
  expect(requestedQueries(send.mock.calls).slice(2)).toEqual(
    Array(3).fill({ search: 'Mars', publisher: orbitDesk, offset: '0' }),
  );
});

test('AC-21 reset keeps the pending timer, while Clear search and Clear all retire pending work', async () => {
  const send = jest.fn(async (input: RequestInfo | URL) => {
    const { search, publisher } = listQuery(input);
    return json(
      search || publisher
        ? providerPage(`${search ?? 'Browse'} at ${publisher ?? 'All'}`)
        : feed,
    );
  });
  await openApp(send);
  await screen.findByText(story.title);
  await press(orbitDesk);
  await screen.findByText(`Browse at ${orbitDesk}`);
  await typeSearch('Mars');
  await tick(500);
  await screen.findByText(`Mars at ${orbitDesk}`);
  await typeSearch('Uncommitted');
  await tick(300);
  await press('Clear search');
  expect(searchField()).toHaveProp('value', '');
  expect(button(orbitDesk)).toBeSelected();
  expect(screen.getByText(`Browse at ${orbitDesk}`)).toBeVisible();
  await tick(500);
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars']);

  await typeSearch('Mars');
  await tick(500); // The combined result is already in the cache.
  const started = Date.now();
  await typeSearch('Mercury');
  await tick(200);
  await press('Reset publisher');
  expect(button('All')).toBeSelected();
  expect(searchField()).toHaveProp('value', 'Mercury');
  expect(await screen.findByText('Mars at All')).toBeVisible();
  await tick(started + 499 - Date.now());
  expect(keywordRequests(send.mock.calls)).toEqual(['Mars', 'Mars']);
  await tick(1);
  expect(await screen.findByText('Mercury at All')).toBeVisible();

  await press(lunarLedger);
  await screen.findByText(`Mercury at ${lunarLedger}`);
  const finalDraftStarted = Date.now();
  await typeSearch('Europa');
  await tick(499);
  expect(Date.now() - finalDraftStarted).toBe(499);
  const beforeClear = send.mock.calls.length;
  await press('Clear all');
  expect(button('All')).toBeSelected();
  expect(searchField()).toHaveProp('value', '');
  expect(screen.getByText(story.title)).toBeVisible();
  await tick(600);
  expect(send).toHaveBeenCalledTimes(beforeClear);
  expect(keywordRequests(send.mock.calls)).not.toContain('Europa');
});

test('publisher catalogue failure leaves All and search usable and retries only the catalogue', async () => {
  const catalogue = jest
    .fn()
    .mockResolvedValueOnce(json({}, 403))
    .mockResolvedValueOnce(json(publisherCatalogue));
  const send = jest.fn(async (input: RequestInfo | URL) =>
    json(listQuery(input).search ? marsFeed : feed),
  );
  await openApp(send, catalogue);
  expect(await screen.findByText('Couldn’t load publishers')).toBeVisible();
  expect(button('All')).toBeSelected();
  expect(screen.queryByRole('button', { name: orbitDesk })).toBeNull();
  await typeSearch('Mars');
  await tick(500);
  expect(await screen.findByText(marsResult.title)).toBeVisible();
  await press('Retry publishers');
  expect(await screen.findByRole('button', { name: orbitDesk })).toBeVisible();
  expect(screen.queryByText('Couldn’t load publishers')).toBeNull();
  expect(catalogue.mock.calls.map(([url]) => url)).toEqual([
    publishersUrl,
    publishersUrl,
  ]);
  expect(requestedQueries(send.mock.calls)).toEqual([
    { search: null, publisher: null, offset: '0' },
    { search: 'Mars', publisher: null, offset: '0' },
  ]);
});
