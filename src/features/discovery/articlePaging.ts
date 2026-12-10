import { publicContentBaseUrl } from '../../config/publicEndpoints';
import { hasUnsafeUrlCharacters } from './providerUrl';
import {
  normalizeDiscoverySearch,
  type DiscoverySearch,
} from './queryIdentity';

export type ArticleListArgs = DiscoverySearch & {
  limit?: number;
  offset?: number;
  continuation?: string;
};

export type ArticlePageQuery = DiscoverySearch & {
  limit: number;
  offset: number;
};

export const articlePath = 'articles/';
const articleUrl = `${publicContentBaseUrl}/${articlePath}`;
export const maxArticleOffset = 10_000;
const defaultLimit = 20;
const maxLimit = 100;

export function listParams(query: ArticlePageQuery) {
  return {
    limit: query.limit,
    offset: query.offset,
    ordering: '-published_at',
    search: query.search || undefined,
    news_site: query.publisher,
  };
}

// Parse a provider link into an offset; the public client always rebuilds
// requests from the validated fields instead of following the supplied URL.
export function continuationOffset(value: unknown, page: ArticlePageQuery) {
  if (
    typeof value !== 'string' ||
    !value.startsWith(`${articleUrl}?`) ||
    value.includes('#') ||
    hasUnsafeUrlCharacters(value)
  ) {
    return undefined;
  }
  try {
    const params = new URL(value).searchParams;
    const decimal = params.get('offset');
    if (!decimal || !/^[1-9][0-9]*$/.test(decimal)) return undefined;
    const offset = Number(decimal);
    if (!Number.isSafeInteger(offset) || String(offset) !== decimal)
      return undefined;
    const expected = { ...listParams(page), offset };
    for (const [key, entry] of Object.entries(expected)) {
      const actual = params.getAll(key);
      if (
        entry === undefined
          ? actual.length !== 0
          : actual.length !== 1 || actual[0] !== String(entry)
      ) {
        return undefined;
      }
      params.delete(key);
    }
    return params.toString() ? undefined : offset;
  } catch {
    return undefined;
  }
}

export function normalizeArticlePage(
  args: ArticleListArgs,
): ArticlePageQuery | undefined {
  const query = normalizeDiscoverySearch(args);
  const { limit = defaultLimit, offset = 0 } = args;
  if (
    !query ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > maxLimit ||
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    offset > maxArticleOffset
  ) {
    return undefined;
  }
  const page = { ...query, limit, offset };
  if (args.continuation === undefined) return page;
  if (args.offset !== undefined) return undefined;
  const next = continuationOffset(args.continuation, page);
  return next !== undefined && next <= maxArticleOffset
    ? { ...page, offset: next }
    : undefined;
}

export function pageCacheKey(args: ArticleListArgs) {
  return normalizeArticlePage(args) ?? { invalid: true };
}
