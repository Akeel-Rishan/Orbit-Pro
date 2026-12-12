import { AppRegistry, LogBox } from 'react-native';
import { name } from '../../app.json';
import { createAcademicRoot } from '../../src/app/composition/academic';
import { academicDevelopment } from '../../src/config/academic';
import {
  fixtureRecord,
  testProvider,
  testStorage,
} from './auth-session';
import { makeFeedStore } from './discovery-store';
import article from './providers/spaceflight-news/article-detail.json';
import catalogue from './providers/spaceflight-news/info.json';

LogBox.ignoreAllLogs();

const articles = Array.from({ length: 18 }, (_, index) => ({
  ...article,
  id: 1101 + index,
  title: `Mars field report ${index + 1}`,
}));
const snapshot = JSON.stringify({
  schemaVersion: 1,
  entries: articles.map(({ id }) => ({
    articleId: `snapi:${id}`,
    savedAt: '2026-11-30T09:00:00.000Z',
  })),
});
const store = makeFeedStore(async input => {
  const { pathname, searchParams } = new URL(String(input));
  const publisher = searchParams.get('news_site');
  const keyword = searchParams.get('search') ?? '';
  const rows = articles.filter(
    item => (!publisher || publisher === item.news_site) && item.title.includes(keyword),
  );
  const detailId = pathname.match(/\/articles\/(\d+)\/$/)?.[1];
  const body = detailId
    ? articles.find(item => String(item.id) === detailId)
    : pathname.endsWith('/info/')
    ? catalogue
    : { count: rows.length, results: rows, next: null };
  return new Response(JSON.stringify(body), { status: body ? 200 : 404 });
});
const Root = createAcademicRoot(academicDevelopment, {
  auth: {
    provider: testProvider(),
    storage: testStorage({
      read: async () => ({ status: 'present', record: fixtureRecord }),
    }),
  },
  favourites: {
    buildNamespace: 'a-development',
    environment: 'development',
    provider: 'dummyjson',
    storage: {
      getItem: async () => snapshot,
      setItem: async () => {},
    },
  },
});

AppRegistry.registerComponent(name, () =>
  function AndroidReturn({ orbitBuild }: { orbitBuild?: unknown }) {
    return <Root orbitBuild={orbitBuild} initialStore={store} />;
  },
);
