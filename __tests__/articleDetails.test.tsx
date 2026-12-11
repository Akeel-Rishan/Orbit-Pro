import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import { Linking } from 'react-native';
import { Provider } from 'react-redux';
import { academicDevelopment } from '../src/config/academic';
import { publicContentBaseUrl } from '../src/config/publicEndpoints';
import { discoveryApi } from '../src/features/discovery';
import { DetailsRoute } from '../src/navigation/DetailsRoute';
import { makeFeedStore } from '../tests/fixtures/discovery-store';
import article from '../tests/fixtures/providers/spaceflight-news/article-detail.json';
import optional from '../tests/fixtures/providers/spaceflight-news/article-optional-fields.json';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-vector-icons/feather/static', () => ({
  Feather: () => null,
}));

const scope = {
  provider: 'snapi',
  environment: academicDevelopment.environment,
} as const;
const params = { articleId: 'snapi:1001' };
const detailUrl = `${publicContentBaseUrl}/articles/1001/`;
const source = () =>
  screen.getByRole('button', { name: 'Open original source in browser' });
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });
const stores: ReturnType<typeof makeFeedStore>[] = [];

async function open(send: typeof fetch, initial: unknown = params) {
  const store = makeFeedStore(send);
  stores.push(store);
  const view = (route: unknown) => (
    <Provider store={store}>
      <DetailsRoute scope={scope} params={route} />
    </Provider>
  );
  const rendered = await render(view(initial));
  return (route: unknown) => rendered.rerender(view(route));
}

beforeEach(() => jest.useFakeTimers());
afterEach(async () => {
  await cleanup();
  for (const store of stores.splice(0))
    store.dispatch(discoveryApi.util.resetApiState());
  jest.clearAllTimers();
  jest.useRealTimers();
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

test('one ID fetches independent content from a fresh store and opens the exact source once', async () => {
  const send = jest.fn().mockResolvedValueOnce(json(article));
  const opener = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await open(send);
  expect(
    await screen.findByRole('header', { name: article.title }),
  ).toBeVisible();
  expect(screen.getByText('Publisher’s summary')).toBeVisible();
  expect(screen.getByText(article.summary)).toBeVisible();
  expect(screen.getByText(/Orbit Desk · .*2026/)).toBeVisible();
  expect(
    screen.getByTestId('feed-article-image-fallback', {
      includeHiddenElements: true,
    }),
  ).toBeOnTheScreen();
  await fireEvent.press(source());
  expect(opener.mock.calls).toEqual([[article.url]]);
  expect(send.mock.calls.map(([url]) => url)).toEqual([detailUrl]);
});

test.each([404, 410])(
  'HTTP %i replaces even a previously cached article with Article unavailable',
  async status => {
    const send = jest
      .fn()
      .mockResolvedValueOnce(json(article))
      .mockResolvedValueOnce(json({}, status));
    const change = await open(send);
    expect(await screen.findByText(article.summary)).toBeVisible();
    await change({});
    await change(params);
    expect(
      await screen.findByText(
        'The news service no longer returns this article.',
      ),
    ).toBeVisible();
    expect(screen.getByText('Article unavailable')).toBeVisible();
    expect(screen.queryByText(article.summary)).toBeNull();
    expect(
      screen.queryByRole('button', { name: /original source/ }),
    ).toBeNull();
    expect(send.mock.calls.map(([url]) => url)).toEqual([detailUrl, detailUrl]);
  },
);

test.each([
  {},
  { articleId: 'other:7' },
  { articleId: 'snapi:01' },
  { ...params, title: 'extra' },
])('invalid route %j never starts a request', async invalid => {
  const send = jest.fn();
  await open(send, invalid);
  expect(screen.getByText('Article unavailable')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  expect(send).not.toHaveBeenCalled();
});

test.each(['timeout', 'malformed'])(
  '%s gives a same-ID Retry and then the independent result',
  async kind => {
    const send = jest.fn();
    if (kind === 'timeout') {
      for (let i = 0; i < 3; i++)
        send.mockImplementationOnce(() => new Promise(() => {}));
    } else send.mockResolvedValueOnce(json({ ...article, id: 1002 }));
    send.mockResolvedValueOnce(json(article));
    await open(send);
    if (kind === 'timeout') {
      expect(screen.getByText('Loading article…')).toBeBusy();
      await act(() => jest.advanceTimersByTimeAsync(47_000));
    }
    expect(await screen.findByText('Couldn’t load this article')).toBeVisible();
    await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText(article.summary)).toBeVisible();
    expect(send.mock.calls.map(([url]) => url)).toEqual(
      Array(kind === 'timeout' ? 4 : 2).fill(detailUrl),
    );
  },
);

test('re-entry refetches cached detail and labels it while pending and after a connection failure', async () => {
  let reject!: () => void;
  const send = jest
    .fn()
    .mockResolvedValueOnce(json(article))
    .mockImplementationOnce(
      () =>
        new Promise((_ok, fail) => {
          reject = () => fail(Error());
        }),
    )
    .mockRejectedValue(Error());
  const change = await open(send);
  expect(await screen.findByText(article.summary)).toBeVisible();
  await change({});
  await change(params);
  expect(await screen.findByText('Refreshing article…')).toBeBusy();
  expect(screen.getByText(/^Cached article · Last updated/)).toBeVisible();
  expect(screen.getByText(article.summary)).toBeVisible();
  await act(async () => {
    reject();
    await jest.advanceTimersByTimeAsync(1_600);
  });
  expect(
    await screen.findByText('Couldn’t refresh this article'),
  ).toBeVisible();
  expect(screen.getByText(article.summary)).toBeVisible();
  expect(screen.getByText(/^Cached article/)).toBeVisible();
  expect(source()).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Retry' })).toBeEnabled();
});

test('late A detail cannot replace B after the route changes', async () => {
  let complete!: (value: Response) => void;
  const send = jest
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise(resolve => {
          complete = resolve;
        }),
    )
    .mockResolvedValueOnce(json(optional));
  const change = await open(send);
  expect(screen.getByText('Loading article…')).toBeBusy();
  await change({ articleId: 'snapi:1002' });
  expect(await screen.findByText(optional.title)).toBeVisible();
  await act(() => complete(json(article)));
  expect(screen.getByText(optional.title)).toBeVisible();
  expect(screen.getByText('Summary unavailable')).toBeVisible();
  expect(screen.queryByText(article.title)).toBeNull();
});

test.each([
  null,
  '/relative/story',
  'https://',
  'https://news..example/story',
  'https://[::1::2]/story',
  'https://[abcd:ef12:3456:7890:abcd:ef12:3456:7890::]/story',
  'https://[::ffff:192.0.2.999]/story',
  'https://256.0.0.1/story',
  'ftp://publisher.example/story',
  'https://user@publisher.example/story',
])('an unusable source %p is explained and makes zero OS calls', async url => {
  const opener = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await open(jest.fn().mockResolvedValueOnce(json({ ...article, url })));
  expect(await screen.findByText(/^Source link unavailable/)).toBeVisible();
  expect(source()).toBeDisabled();
  await fireEvent.press(source());
  expect(opener).not.toHaveBeenCalled();
});

test('a valid IPv6 address with an IPv4 tail stays intact when opening the publisher', async () => {
  const url = 'https://[::ffff:192.0.2.5]:8443/story';
  const opener = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await open(jest.fn().mockResolvedValueOnce(json({ ...article, url })));
  await screen.findByText(article.title);
  expect(source()).toBeEnabled();
  await fireEvent.press(source());
  expect(opener.mock.calls).toEqual([[url]]);
});

test('a browser failure leaves the summary readable and opening can be retried independently', async () => {
  const url = 'http://publisher.example.invalid/@writer/story?a=1#section';
  const opener = jest
    .spyOn(Linking, 'openURL')
    .mockRejectedValueOnce(Error())
    .mockResolvedValueOnce(undefined);
  const send = jest.fn().mockResolvedValueOnce(json({ ...article, url }));
  await open(send);
  expect(await screen.findByText(article.summary)).toBeVisible();
  await fireEvent.press(source());
  expect(await screen.findByText(/^Couldn’t open the publisher/)).toBeVisible();
  expect(screen.getByText(article.summary)).toBeVisible();
  await fireEvent.press(source());
  expect(screen.queryByText(/^Couldn’t open the publisher/)).toBeNull();
  expect(opener.mock.calls).toEqual([[url], [url]]);
  expect(send).toHaveBeenCalledTimes(1);
});
