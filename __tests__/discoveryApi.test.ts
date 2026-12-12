import { makeStore, type AppStore } from '../src/app/store';
import { academicDevelopment } from '../src/config/academic';
import { publicContentBaseUrl } from '../src/config/publicEndpoints';
import { createAuthController } from '../src/features/auth';
import {
  discoveryApi,
  normalizeDiscoveryError,
  normalizeDiscoverySearch,
  type DiscoverySearch,
} from '../src/features/discovery';
import {
  isAcademicContentId,
  type ContentId,
} from '../src/shared/contracts/contentId';
import {
  testProvider,
  testStorage,
  fixtureLogin,
} from '../tests/fixtures/auth-session';
import empty from '../tests/fixtures/providers/spaceflight-news/articles-empty.json';
import fixtureArticle from '../tests/fixtures/providers/spaceflight-news/article-detail.json';
import fixturePage from '../tests/fixtures/providers/spaceflight-news/articles-page.json';
import unusable from '../tests/fixtures/providers/spaceflight-news/articles-unusable.json';
import fixturePublishers from '../tests/fixtures/providers/spaceflight-news/info.json';

type ProbePage = { items: { id: ContentId; title: string }[] };

function decodePage(body: unknown): ProbePage | undefined {
  if (
    !body ||
    typeof body !== 'object' ||
    !('count' in body) ||
    typeof body.count !== 'number' ||
    !Number.isSafeInteger(body.count) ||
    !('results' in body) ||
    !Array.isArray(body.results) ||
    body.count < body.results.length ||
    (body.count > 0 && !body.results.length)
  ) {
    return undefined;
  }
  const items: ProbePage['items'] = [];
  for (const row of body.results) {
    if (
      !row ||
      typeof row.id !== 'number' ||
      typeof row.title !== 'string' ||
      !row.title.trim()
    )
      return undefined;
    const id = `snapi:${row.id}`;
    if (!isAcademicContentId(id)) return undefined;
    items.push({ id, title: row.title });
  }
  return { items };
}

const api = discoveryApi.injectEndpoints({
  endpoints: build => ({
    pageProbe: build.query<ProbePage, DiscoverySearch>({
      serializeQueryArgs: ({ queryArgs }) =>
        normalizeDiscoverySearch(queryArgs) ?? { invalid: true },
      async queryFn(args, _api, _extra, request) {
        const normalized = normalizeDiscoverySearch(args);
        if (!normalized)
          return { error: { kind: 'validation', retryable: false } };
        const result = await request({
          scope: normalized.scope,
          path: 'fixture/',
          params: {
            search: normalized.search || undefined,
            news_site: normalized.publisher,
          },
        });
        if (result.error) return { error: result.error };
        const decoded = decodePage(result.data);
        return decoded
          ? { data: decoded }
          : {
              error: {
                kind: 'invalidResponse',
                reason: 'shape',
                retryable: false,
              },
            };
      },
    }),
    anotherProbe: build.query<unknown, DiscoverySearch>({
      query: ({ scope }) => ({ scope, path: 'fixture/' }),
      serializeQueryArgs: ({ queryArgs }) =>
        normalizeDiscoverySearch(queryArgs) ?? { invalid: true },
    }),
    unsafeProbe: build.mutation<unknown, DiscoverySearch['scope']>({
      query: scope => ({ scope, path: 'fixture/', method: 'POST' }),
    }),
  }),
});

const scope = {
  provider: 'snapi',
  environment: academicDevelopment.environment,
} as const;
const artemis = { scope, search: 'Artemis', publisher: 'Orbit Desk' };
const stores: AppStore[] = [];

function setup(send: typeof fetch) {
  const store = makeStore({
    ...scope,
    baseUrl: publicContentBaseUrl,
    fetch: send,
  });
  stores.push(store);
  return store;
}

function json(body: unknown, status = 200, headers?: Record<string, string>) {
  return new Response(JSON.stringify(body), { status, headers });
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => {
    resolve = done;
  });
  return { promise, resolve };
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  for (const store of stores.splice(0))
    store.dispatch(api.util.resetApiState());
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('browsing cycles evict inactive search and Details entries without growing the Home page', async () => {
  const store = setup(async input => {
    const { pathname } = new URL(String(input));
    if (pathname.endsWith('/info/')) return json(fixturePublishers);
    if (pathname.endsWith('/1001/')) return json(fixtureArticle);
    return json(fixturePage);
  });
  const entries = () => Object.keys(store.getState().discoveryApi.queries);
  const home = store.dispatch(
    discoveryApi.endpoints.listArticles.initiate({ scope, search: '' }),
  );
  const catalogue = store.dispatch(
    discoveryApi.endpoints.publishers.initiate(scope),
  );
  const firstPage = await home.unwrap();
  await catalogue.unwrap();
  expect(firstPage.items.length).toBeGreaterThan(0);

  for (const search of ['Mars', 'Moon', 'Artemis']) {
    const filtered = store.dispatch(
      discoveryApi.endpoints.listArticles.initiate({
        scope,
        search,
        publisher: 'Orbit Desk',
      }),
    );
    const detail = store.dispatch(
      discoveryApi.endpoints.articleDetail.initiate({
        scope,
        id: firstPage.items[0].id,
      }),
    );
    await Promise.all([filtered.unwrap(), detail.unwrap()]);
    filtered.unsubscribe();
    detail.unsubscribe();
    await jest.advanceTimersByTimeAsync(59_999);
    expect(entries()).toHaveLength(4);
    await jest.advanceTimersByTimeAsync(1);
    expect(entries()).toHaveLength(2);
    expect(
      discoveryApi.endpoints.listArticles.select({ scope, search: '' })(
        store.getState(),
      ).data?.items,
    ).toEqual(firstPage.items);
  }

  home.unsubscribe();
  catalogue.unsubscribe();
});

test('equivalent simultaneous subscriptions share one encoded request and late publishers stay isolated', async () => {
  const older = deferred<Response>();
  const newer = deferred<Response>();
  const send = jest
    .fn()
    .mockReturnValueOnce(older.promise)
    .mockReturnValueOnce(newer.promise);
  const store = setup(send);
  const one = store.dispatch(
    api.endpoints.pageProbe.initiate({ ...artemis, search: ' Artemis ' }),
  );
  const two = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
  const alternate = { ...artemis, publisher: 'NASA & Partners' };
  const next = store.dispatch(api.endpoints.pageProbe.initiate(alternate));
  expect(send).toHaveBeenCalledTimes(2);
  expect(one.queryCacheKey).toBe(two.queryCacheKey);
  expect(next.queryCacheKey).not.toBe(one.queryCacheKey);
  expect(new URL(send.mock.calls[1][0]).searchParams.get('news_site')).toBe(
    'NASA & Partners',
  );
  expect(send.mock.calls[1][0]).toContain('NASA+%26+Partners');
  newer.resolve(json(empty));
  await expect(next.unwrap()).resolves.toEqual({ items: [] });
  older.resolve(json(fixturePage));
  await expect(one.unwrap()).resolves.toEqual(await two.unwrap());
  expect(
    api.endpoints.pageProbe.select(alternate)(store.getState()).data,
  ).toEqual({ items: [] });
  expect(
    api.endpoints.pageProbe.select(artemis)(store.getState()).data?.items[0]
      ?.id,
  ).toBe('snapi:1001');
  expect(Object.keys(store.getState().discoveryApi.queries)).toHaveLength(2);
});

test('All omits the publisher, while case, endpoint and environment remain cache boundaries', async () => {
  const send = jest.fn().mockImplementation(async () => json(empty));
  const store = setup(send);
  const all = { scope, search: '  ' };
  const first = store.dispatch(api.endpoints.pageProbe.initiate(all));
  const same = store.dispatch(
    api.endpoints.pageProbe.initiate({
      scope,
      search: '',
      publisher: undefined,
    }),
  );
  const upper = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
  const lower = store.dispatch(
    api.endpoints.pageProbe.initiate({ ...artemis, search: 'artemis' }),
  );
  const other = store.dispatch(api.endpoints.anotherProbe.initiate(all));
  const wrongScope = store.dispatch(
    api.endpoints.pageProbe.initiate({
      ...all,
      scope: { ...scope, environment: 'academic-release' },
    }),
  );
  await Promise.all([first, same, upper, lower, other, wrongScope]);
  expect(first.queryCacheKey).toBe(same.queryCacheKey);
  expect(send.mock.calls[0][0]).toBe(`${publicContentBaseUrl}/fixture/`);
  expect(send).toHaveBeenCalledTimes(4);
  expect(new URL(send.mock.calls[2][0]).searchParams.get('search')).toBe(
    'artemis',
  );
  expect(
    new Set(
      [first, upper, lower, other, wrongScope].map(run => run.queryCacheKey),
    ).size,
  ).toBe(5);
  await expect(wrongScope.unwrap()).rejects.toMatchObject({
    kind: 'validation',
  });
});

test.each([
  ['json', () => new Response('not JSON')],
  ['shape', () => json({ count: 0, results: 'not an array' })],
  ['shape', () => json(unusable)],
  ['shape', () => json({ count: 1, results: [] })],
] as const)(
  'rejects an invalid 200 response with reason %s',
  async (reason, response) => {
    const send = jest.fn().mockResolvedValueOnce(response());
    const store = setup(send);
    const result = await store.dispatch(
      api.endpoints.pageProbe.initiate(artemis),
    );
    expect(result.error).toEqual({
      kind: 'invalidResponse',
      reason,
      retryable: false,
    });
    expect(result.data).toBeUndefined();
    expect(send).toHaveBeenCalledTimes(1);
  },
);

test('a transport failure and a temporary upstream failure recover on bounded jittered retries', async () => {
  jest.spyOn(Math, 'random').mockReturnValue(0.5);
  const send = jest
    .fn()
    .mockRejectedValueOnce(new Error('redact this native error'))
    .mockResolvedValueOnce(json({}, 503))
    .mockResolvedValueOnce(json(empty));
  const store = setup(send);
  const pending = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
  await jest.advanceTimersByTimeAsync(374);
  expect(send).toHaveBeenCalledTimes(1);
  await jest.advanceTimersByTimeAsync(1);
  expect(send).toHaveBeenCalledTimes(2);
  await jest.advanceTimersByTimeAsync(749);
  expect(send).toHaveBeenCalledTimes(2);
  await jest.advanceTimersByTimeAsync(1);
  await expect(pending.unwrap()).resolves.toEqual({ items: [] });
  expect(send).toHaveBeenCalledTimes(3);
});

test('an upstream failure stops after exactly three attempts and an unsafe operation stops after one', async () => {
  const send = jest.fn().mockImplementation(async () => json({}, 503));
  const store = setup(send);
  const safe = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
  await jest.advanceTimersByTimeAsync(6_000);
  await expect(safe.unwrap()).rejects.toMatchObject({ kind: 'upstream' });
  expect(send).toHaveBeenCalledTimes(3);
  const unsafe = store.dispatch(api.endpoints.unsafeProbe.initiate(scope));
  await expect(unsafe.unwrap()).rejects.toMatchObject({
    kind: 'upstream',
    retryable: false,
  });
  await jest.advanceTimersByTimeAsync(6_000);
  expect(send).toHaveBeenCalledTimes(4);
  expect(send.mock.calls[3][1].method).toBe('POST');
});

test.each([
  [403, 'forbidden'],
  [404, 'notFound'],
  [422, 'validation'],
  [418, 'unknown'],
  [501, 'upstream'],
])('HTTP %s is a permanent %s failure', async (status, kind) => {
  const send = jest.fn().mockResolvedValue(json({}, status));
  const store = setup(send);
  const result = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
  await expect(result.unwrap()).rejects.toEqual({ kind, retryable: false });
  await jest.advanceTimersByTimeAsync(6_000);
  expect(send).toHaveBeenCalledTimes(1);
});

test('the 15-second deadline covers the response body and exhaustion aborts all three attempts', async () => {
  const send = jest.fn().mockImplementation(
    async () =>
      ({
        ok: true,
        status: 200,
        text: () => new Promise(() => {}),
      } as Response),
  );
  const store = setup(send);
  const pending = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
  await jest.advanceTimersByTimeAsync(14_999);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0][1].signal.aborted).toBe(false);
  await jest.advanceTimersByTimeAsync(1);
  expect(send.mock.calls[0][1].signal.aborted).toBe(true);
  await jest.advanceTimersByTimeAsync(32_000);
  await expect(pending.unwrap()).rejects.toEqual({
    kind: 'timeout',
    retryable: true,
  });
  expect(send).toHaveBeenCalledTimes(3);
  expect(send.mock.calls.every(([, options]) => options.signal.aborted)).toBe(
    true,
  );
});

test.each(['backoff', 'request'] as const)(
  'cancellation during %s stops the read without retrying',
  async phase => {
    const send = jest
      .fn()
      .mockImplementation(() =>
        phase === 'backoff'
          ? Promise.resolve(json({}, 503))
          : new Promise(() => {}),
      );
    const store = setup(send);
    const pending = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
    await jest.advanceTimersByTimeAsync(phase === 'backoff' ? 100 : 0);
    pending.abort();
    const result = await pending;
    expect(normalizeDiscoveryError(result.error)).toEqual({
      kind: 'cancelled',
      retryable: false,
    });
    await jest.advanceTimersByTimeAsync(60_000);
    expect(send).toHaveBeenCalledTimes(1);
    if (phase === 'request')
      expect(send.mock.calls[0][1].signal.aborted).toBe(true);
  },
);

test.each(['3', 'Thu, 01 Jan 1970 00:00:13 GMT'])(
  '429 Retry-After %s delays retry until eligible',
  async header => {
    jest.setSystemTime(10_000);
    const send = jest
      .fn()
      .mockResolvedValueOnce(json({}, 429, { 'Retry-After': header }))
      .mockResolvedValueOnce(json(empty));
    const store = setup(send);
    const read = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
    await jest.advanceTimersByTimeAsync(2_999);
    expect(send).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    await expect(read.unwrap()).resolves.toEqual({ items: [] });
    expect(send).toHaveBeenCalledTimes(2);
  },
);

test('an excessive Retry-After surfaces the delay and makes no automatic replay', async () => {
  const receivedAt = Date.now();
  const send = jest
    .fn()
    .mockResolvedValue(json({}, 429, { 'Retry-After': '6' }));
  const store = setup(send);
  const read = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
  await expect(read.unwrap()).rejects.toEqual({
    kind: 'rateLimited',
    retryable: true,
    retryAfterMs: 6_000,
    retryAt: receivedAt + 6_000,
  });
  await jest.advanceTimersByTimeAsync(60_000);
  expect(send).toHaveBeenCalledTimes(1);
});

test('a failed refresh keeps last successful current-query data and exposes the error', async () => {
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(fixturePage))
    .mockResolvedValueOnce(json({}, 403));
  const store = setup(send);
  const original = await store
    .dispatch(api.endpoints.pageProbe.initiate(artemis))
    .unwrap();
  const refresh = store.dispatch(
    api.endpoints.pageProbe.initiate(artemis, { forceRefetch: true }),
  );
  await expect(refresh.unwrap()).rejects.toMatchObject({ kind: 'forbidden' });
  expect(
    api.endpoints.pageProbe.select(artemis)(store.getState()),
  ).toMatchObject({
    data: original,
    error: { kind: 'forbidden' },
    isError: true,
  });
});

test('a public 401 forwards no credentials or raw diagnostics and leaves the academic session intact', async () => {
  const rawSecret = 'test-only-header-and-body-canary';
  const logs = jest.spyOn(console, 'error').mockImplementation(() => {});
  const warnings = jest.spyOn(console, 'warn').mockImplementation(() => {});
  const send = jest.fn().mockResolvedValue(
    json({ message: rawSecret }, 401, {
      Authorization: rawSecret,
    }),
  );
  const store = setup(send);
  const refresh = jest.fn();
  const auth = createAuthController(store, {
    provider: testProvider({ refresh }),
    storage: testStorage(),
  });
  await auth.bootstrap();
  await auth.signIn(fixtureLogin);
  const signedIn = store.getState().auth;
  const read = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
  await expect(read.unwrap()).rejects.toEqual({
    kind: 'unauthorised',
    retryable: false,
  });
  const [, options] = send.mock.calls[0];
  expect(options.credentials).toBe('omit');
  expect(new Headers(options.headers).has('authorization')).toBe(false);
  expect(new Headers(options.headers).has('cookie')).toBe(false);
  expect(store.getState().auth).toBe(signedIn);
  expect(refresh).not.toHaveBeenCalled();
  expect(send).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(store.getState())).not.toContain(rawSecret);
  expect(logs).not.toHaveBeenCalled();
  expect(warnings).not.toHaveBeenCalled();
});

test('unused entries expire after 60 seconds and separate stores never share results', async () => {
  const send = jest.fn().mockImplementation(async () => json(empty));
  const first = setup(send);
  const other = setup(send);
  const read = first.dispatch(api.endpoints.pageProbe.initiate(artemis));
  await read;
  expect(
    api.endpoints.pageProbe.select(artemis)(other.getState()).isUninitialized,
  ).toBe(true);
  read.unsubscribe();
  await jest.advanceTimersByTimeAsync(59_999);
  expect(
    api.endpoints.pageProbe.select(artemis)(first.getState()).isSuccess,
  ).toBe(true);
  await jest.advanceTimersByTimeAsync(1);
  expect(
    api.endpoints.pageProbe.select(artemis)(first.getState()).isUninitialized,
  ).toBe(true);
});

test('logout clears the discovery cache at intent and a late response cannot repopulate it', async () => {
  const stale = deferred<Response>();
  const clearance = deferred<'confirmedAbsent'>();
  const send = jest.fn().mockReturnValueOnce(stale.promise);
  const store = setup(send);
  const auth = createAuthController(store, {
    provider: testProvider(),
    storage: testStorage({ clear: () => clearance.promise }),
  });
  await auth.bootstrap();
  await auth.signIn(fixtureLogin);
  const request = store.dispatch(api.endpoints.pageProbe.initiate(artemis));
  const signingOut = auth.signOut();
  expect(store.getState().auth.session.status).toBe('signingOut');
  expect(send.mock.calls[0][1].signal.aborted).toBe(true);
  stale.resolve(json(fixturePage));
  expect(normalizeDiscoveryError((await request).error)?.kind).toBe(
    'cancelled',
  );
  expect(
    api.endpoints.pageProbe.select(artemis)(store.getState()).isUninitialized,
  ).toBe(true);
  clearance.resolve('confirmedAbsent');
  await signingOut;
});
