import { makeStore, type AppStore } from '../src/app/store';
import { academicDevelopment } from '../src/config/academic';
import { publicContentBaseUrl } from '../src/config/publicEndpoints';
import { discoveryApi, type ArticleListArgs } from '../src/features/discovery';
import {
  isAcademicContentId,
  type ContentId,
} from '../src/shared/contracts/contentId';
import detail from '../tests/fixtures/providers/spaceflight-news/article-detail.json';
import missing from '../tests/fixtures/providers/spaceflight-news/article-missing.json';
import optional from '../tests/fixtures/providers/spaceflight-news/article-optional-fields.json';
import empty from '../tests/fixtures/providers/spaceflight-news/articles-empty.json';
import page from '../tests/fixtures/providers/spaceflight-news/articles-page.json';
import unusable from '../tests/fixtures/providers/spaceflight-news/articles-unusable.json';
import info from '../tests/fixtures/providers/spaceflight-news/info.json';

const scope = {
  provider: 'snapi',
  environment: academicDevelopment.environment,
} as const;
const browse = { scope, search: '', limit: 1 };
const { listArticles, articleDetail, publishers } = discoveryApi.endpoints;
const stores: AppStore[] = [];

function setup(fetch: typeof globalThis.fetch) {
  const store = makeStore({ ...scope, baseUrl: publicContentBaseUrl, fetch });
  stores.push(store);
  return store;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

function id(value: string) {
  if (!isAcademicContentId(value)) throw new Error('Invalid test article ID');
  return value;
}

afterEach(() => {
  for (const store of stores.splice(0))
    store.dispatch(discoveryApi.util.resetApiState());
  jest.useRealTimers();
});

test('list maps the shared domain article, and detail fetches the same ID from a fresh store', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(page))
    .mockResolvedValueOnce(json(detail));
  const first = setup(send);
  const list = await first.dispatch(listArticles.initiate(browse)).unwrap();
  expect(list.items).toEqual([
    {
      id: 'snapi:1001',
      title: detail.title,
      summary: detail.summary,
      publisher: detail.news_site,
      publishedAt: '2026-11-30T08:30:00.000Z',
      imageUrl: detail.image_url,
      sourceUrl: detail.url,
    },
  ]);
  expect(list.continuation).toBe(page.next);
  const fresh = setup(send);
  expect(listArticles.select(browse)(fresh.getState()).isUninitialized).toBe(
    true,
  );
  await expect(
    fresh
      .dispatch(articleDetail.initiate({ scope, id: list.items[0].id }))
      .unwrap(),
  ).resolves.toEqual(list.items[0]);
  expect(send.mock.calls.map(([url]) => url)).toEqual([
    `${publicContentBaseUrl}/articles/?limit=1&offset=0&ordering=-published_at`,
    `${publicContentBaseUrl}/articles/1001/`,
  ]);
  expect(listArticles.select(browse)(fresh.getState()).isUninitialized).toBe(
    true,
  );
  for (const [, options] of send.mock.calls) {
    expect(options).toMatchObject({ method: 'GET', credentials: 'omit' });
    expect(new Headers(options.headers).has('authorization')).toBe(false);
    expect(new Headers(options.headers).has('cookie')).toBe(false);
  }
});

test('drives the publisher filter from the cached info catalogue and trims and encodes the search', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(
      json({ ...info, news_sites: [...info.news_sites, info.news_sites[0]] }),
    )
    .mockResolvedValueOnce(json(empty));
  const store = setup(send);
  const supported = await store.dispatch(publishers.initiate(scope)).unwrap();
  expect(supported).toEqual(info.news_sites);
  const args = {
    ...browse,
    search: '  Artemis & Luna  ',
    publisher: supported[0],
  };
  const result = store.dispatch(listArticles.initiate(args));
  await expect(result.unwrap()).resolves.toEqual({ items: [] });
  const equivalent = store.dispatch(
    listArticles.initiate({ ...args, search: 'Artemis & Luna', offset: 0 }),
  );
  expect(equivalent.queryCacheKey).toBe(result.queryCacheKey);
  expect(send.mock.calls.map(([url]) => url)).toEqual([
    `${publicContentBaseUrl}/info/`,
    `${publicContentBaseUrl}/articles/?limit=1&offset=0&ordering=-published_at&search=Artemis+%26+Luna&news_site=Orbit+Desk`,
  ]);
  for (const publisher of ['orbit desk', 'All', 'Orbit Desk,Lunar Ledger']) {
    await expect(
      store.dispatch(listArticles.initiate({ ...browse, publisher })).unwrap(),
    ).rejects.toMatchObject({ kind: 'validation' });
  }
  expect(send).toHaveBeenCalledTimes(2);
});

test('invalid catalogue shapes fail instead of fabricating publisher values', async () => {
  const send = jest
    .fn()
    .mockResolvedValue(json({ ...info, news_sites: ['Orbit Desk', null] }));
  const store = setup(send);
  await expect(
    store.dispatch(publishers.initiate(scope)).unwrap(),
  ).rejects.toMatchObject({ kind: 'invalidResponse', reason: 'shape' });
  expect(send).toHaveBeenCalledTimes(1);
});

test('optional display fields are absent when unusable and a valid zoned timestamp normalizes to UTC', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(optional))
    .mockResolvedValueOnce(
      json({
        ...detail,
        title: 'Órbita lunar',
        published_at: '2026-11-30T14:00:00+05:30',
        url: 'https://demo:test@publisher.example.invalid/story',
        image_url: 'data:text/plain,fixture',
      }),
    )
    .mockResolvedValueOnce(
      json({
        ...optional,
        published_at: '2026-02-30T08:00:00Z',
        url: 'https://publisher.example.invalid:invalid/path',
      }),
    );
  const store = setup(send);
  const absent = { id: 'snapi:1002', title: optional.title };
  const fetch = (value: string) =>
    store
      .dispatch(
        articleDetail.initiate(
          { scope, id: id(value) },
          { forceRefetch: true },
        ),
      )
      .unwrap();
  await expect(fetch('snapi:1002')).resolves.toEqual(absent);
  await expect(fetch('snapi:1001')).resolves.toEqual({
    id: 'snapi:1001',
    title: 'Órbita lunar',
    summary: detail.summary,
    publisher: detail.news_site,
    publishedAt: '2026-11-30T08:30:00.000Z',
  });
  await expect(fetch('snapi:1002')).resolves.toEqual(absent);
});

test('a usable mixed page reports only the invalid-row count, while an unusable page fails', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(
      json({ count: 2, results: [detail, ...unusable.results] }),
    )
    .mockResolvedValueOnce(json(unusable))
    .mockResolvedValueOnce(json({ ...empty, count: 1 }));
  const store = setup(send);
  await expect(
    store.dispatch(listArticles.initiate({ ...browse, limit: 2 })).unwrap(),
  ).resolves.toMatchObject({
    items: [{ id: 'snapi:1001' }],
    invalidItemCount: 1,
  });
  for (const search of ['unusable', 'inconsistent count']) {
    const result = await store.dispatch(
      listArticles.initiate({ ...browse, search }),
    );
    expect(result.error).toMatchObject({
      kind: 'invalidResponse',
      reason: 'shape',
    });
    expect(result.data).toBeUndefined();
  }
});

test('a validated continuation is reconstructed as a bounded request and shares a cache key with the same offset', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(page))
    .mockResolvedValueOnce(
      json({ count: 2, previous: page.next, next: null, results: [optional] }),
    );
  const store = setup(send);
  const result = await store.dispatch(listArticles.initiate(browse)).unwrap();
  const forward = store.dispatch(
    listArticles.initiate({ ...browse, continuation: result.continuation }),
  );
  await expect(forward.unwrap()).resolves.toEqual({
    items: [{ id: 'snapi:1002', title: optional.title }],
  });
  const byOffset = store.dispatch(
    listArticles.initiate({ ...browse, offset: 1 }),
  );
  expect(byOffset.queryCacheKey).toBe(forward.queryCacheKey);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1][0]).toBe(
    `${publicContentBaseUrl}/articles/?limit=1&offset=1&ordering=-published_at`,
  );
});

test('duplicate pending continuation requests share a fetch and a late page stays with its original publisher', async () => {
  let completeNextPage!: (response: Response) => void;
  const nextPage = new Promise<Response>(resolve => {
    completeNextPage = resolve;
  });
  const orbit = { ...browse, search: 'Mars', publisher: info.news_sites[0] };
  const lunar = { ...orbit, publisher: info.news_sites[1] };
  const next = new URL(page.next);
  next.searchParams.set('search', orbit.search);
  next.searchParams.set('news_site', orbit.publisher);
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(info))
    .mockResolvedValueOnce(json({ ...page, next: next.href }))
    .mockReturnValueOnce(nextPage)
    .mockResolvedValueOnce(
      json({ ...empty, count: 1, results: [{ ...detail, id: 1003 }] }),
    );
  const store = setup(send);
  await store.dispatch(publishers.initiate(scope)).unwrap();
  const first = await store.dispatch(listArticles.initiate(orbit)).unwrap();
  const continuation = { ...orbit, continuation: first.continuation };
  const pending = store.dispatch(listArticles.initiate(continuation));
  const duplicate = store.dispatch(listArticles.initiate(continuation));

  const current = await store.dispatch(listArticles.initiate(lunar)).unwrap();
  expect(current.items.map(item => item.id)).toEqual(['snapi:1003']);
  const requests = send.mock.calls.slice(1).map(([url]) => {
    const params = new URL(String(url)).searchParams;
    return [
      params.get('search'),
      params.get('news_site'),
      params.get('offset'),
    ];
  });
  expect(requests).toEqual([
    ['Mars', orbit.publisher, '0'],
    ['Mars', orbit.publisher, '1'],
    ['Mars', lunar.publisher, '0'],
  ]);

  completeNextPage(json({ ...empty, count: 2, results: [optional] }));
  const results = await Promise.all([pending.unwrap(), duplicate.unwrap()]);
  for (const result of results) {
    expect(result.items.map(item => item.id)).toEqual(['snapi:1002']);
  }
  expect(listArticles.select(lunar)(store.getState()).data).toEqual(current);
  expect(listArticles.select(orbit)(store.getState()).data).toEqual(first);
});

test.each([
  page.next.replace('api.spaceflightnewsapi.net', 'other.example.invalid'),
  page.next.replace('https:', 'http:'),
  page.next.replace('/articles/', '/blogs/'),
  page.next.replace('offset=1', 'offset=0'),
  page.next + '&offset=2',
  page.next + '&search=Mars',
  page.next + '&news_site=Lunar+Ledger',
  page.next + '&event=unexpected',
  page.next + '#fragment',
  page.next.replace('limit=1', 'limit=2'),
])(
  'invalid continuation %# keeps usable current data and cannot issue another request',
  async continuation => {
    const send = jest
      .fn()
      .mockResolvedValueOnce(json({ ...page, next: continuation }));
    const store = setup(send);
    const current = await store
      .dispatch(listArticles.initiate(browse))
      .unwrap();
    expect(current.items).toHaveLength(1);
    expect(current.continuation).toBeUndefined();
    expect(current.continuationError).toMatchObject({
      kind: 'invalidResponse',
      reason: 'continuation',
    });
    await expect(
      store
        .dispatch(listArticles.initiate({ ...browse, continuation }))
        .unwrap(),
    ).rejects.toMatchObject({ kind: 'validation' });
    expect(send).toHaveBeenCalledTimes(1);
  },
);

test('a repeated offset and a non-string next value become page errors; the upper offset is terminal', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json({ ...page, count: 3 }))
    .mockResolvedValueOnce(json({ ...page, next: 8 }))
    .mockResolvedValueOnce(
      json({
        ...page,
        count: 10_002,
        next: page.next.replace('offset=1', 'offset=10001'),
      }),
    );
  const store = setup(send);
  for (const args of [
    { ...browse, offset: 1 },
    { ...browse, offset: 0 },
  ]) {
    const result = await store.dispatch(listArticles.initiate(args)).unwrap();
    expect(result.continuation).toBeUndefined();
    expect(result.continuationError?.reason).toBe('continuation');
  }
  const ceiling = await store
    .dispatch(listArticles.initiate({ ...browse, offset: 10_000 }))
    .unwrap();
  expect(ceiling.items).toHaveLength(1);
  expect(ceiling.continuation).toBeUndefined();
  expect(ceiling.continuationError).toBeUndefined();
  const invalid: ArticleListArgs[] = [
    { ...browse, offset: 10_001 },
    { ...browse, limit: 0 },
    { ...browse, continuation: page.next, offset: 1 },
  ];
  for (const args of invalid) {
    await expect(
      store.dispatch(listArticles.initiate(args)).unwrap(),
    ).rejects.toMatchObject({ kind: 'validation' });
  }
  expect(send).toHaveBeenCalledTimes(3);
});

test('detail rejects noncanonical IDs locally and rejects a valid wrong-ID response', async () => {
  const send = jest.fn().mockResolvedValueOnce(json(optional));
  const store = setup(send);
  for (const invalid of [
    'snapi:001',
    'other:1001',
    'snapi:9007199254740993',
    'snapi:1001/',
  ]) {
    await expect(
      store
        .dispatch(articleDetail.initiate({ scope, id: invalid as ContentId }))
        .unwrap(),
    ).rejects.toMatchObject({ kind: 'validation' });
  }
  expect(send).not.toHaveBeenCalled();
  await expect(
    store
      .dispatch(articleDetail.initiate({ scope, id: id('snapi:1001') }))
      .unwrap(),
  ).rejects.toMatchObject({ kind: 'invalidResponse', reason: 'shape' });
  expect(send).toHaveBeenCalledTimes(1);
});

test.each([
  ['notFound', 1, () => Promise.resolve(json(missing, 404))],
  ['upstream', 3, () => Promise.resolve(json({}, 503))],
  ['timeout', 3, () => new Promise<Response>(() => {})],
] as const)(
  'detail distinguishes %s with the existing retry policy',
  async (kind, attempts, outcome) => {
    jest.useFakeTimers();
    const send = jest.fn(outcome);
    const store = setup(send);
    const pending = store.dispatch(
      articleDetail.initiate({ scope, id: id('snapi:1001') }),
    );
    await jest.advanceTimersByTimeAsync(47_000);
    await expect(pending.unwrap()).rejects.toMatchObject({ kind });
    expect(send).toHaveBeenCalledTimes(attempts);
  },
);
