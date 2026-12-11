import type { SerializedError } from '@reduxjs/toolkit';
import { createApi } from '@reduxjs/toolkit/query/react';
import {
  isAcademicContentId,
  type ContentId,
} from '../../shared/contracts/contentId';
import type { AppFailure } from '../../shared/contracts/failure';
import {
  decodeArticle,
  decodeArticlePage,
  decodePublishers,
} from './articleDecoding';
import {
  articlePath,
  listParams,
  normalizeArticlePage,
  pageCacheKey,
  type ArticleListArgs,
} from './articlePaging';
import type { Article, Page } from './contracts';
import { publicDiscoveryBaseQuery } from './publicDiscoveryBaseQuery';
import type { DiscoveryScope } from './queryIdentity';

export type { DiscoveryConfig } from './publicDiscoveryBaseQuery';
export {
  normalizeDiscoverySearch,
  type DiscoveryScope,
  type DiscoverySearch,
} from './queryIdentity';
export { safeArticleUrl } from './providerUrl';
export type { Article, ArticleQuery, Page } from './contracts';
export type { ArticleListArgs } from './articlePaging';

const invalidResponse = {
  error: { kind: 'invalidResponse', reason: 'shape', retryable: false },
} as const;
const invalidRequest = {
  error: { kind: 'validation', retryable: false },
} as const;

const publisherApi = createApi({
  reducerPath: 'discoveryApi',
  baseQuery: publicDiscoveryBaseQuery,
  keepUnusedDataFor: 60,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  endpoints: build => ({
    publishers: build.query<string[], DiscoveryScope>({
      async queryFn(scope, _api, _extra, request) {
        const result = await request({ scope, path: 'info/' });
        if (result.error) return { error: result.error };
        const data = decodePublishers(result.data);
        return data ? { data } : invalidResponse;
      },
    }),
  }),
});

export const discoveryApi = publisherApi.injectEndpoints({
  endpoints: build => ({
    listArticles: build.query<Page, ArticleListArgs>({
      serializeQueryArgs: ({ queryArgs }) => pageCacheKey(queryArgs),
      async queryFn(args, api, _extra, request) {
        const query = normalizeArticlePage(args);
        if (!query) return invalidRequest;
        if (query.publisher !== undefined) {
          const select = publisherApi.endpoints.publishers.select(query.scope);
          const catalogue = select(
            api.getState() as Parameters<typeof select>[0],
          ).data;
          if (!catalogue?.includes(query.publisher)) return invalidRequest;
        }
        const result = await request({
          scope: query.scope,
          path: articlePath,
          params: listParams(query),
        });
        if (result.error) return { error: result.error };
        const data = decodeArticlePage(result.data, query);
        return data ? { data } : invalidResponse;
      },
    }),
    articleDetail: build.query<
      Article,
      { scope: DiscoveryScope; id: ContentId }
    >({
      async queryFn({ scope, id }, _api, _extra, request) {
        if (!isAcademicContentId(id)) return invalidRequest;
        const providerId = id.slice('snapi:'.length);
        const result = await request({
          scope,
          path: `${articlePath}${providerId}/`,
        });
        if (result.error) return { error: result.error };
        const data = decodeArticle(result.data);
        return data?.id === id ? { data } : invalidResponse;
      },
    }),
  }),
});

export function normalizeDiscoveryError(
  error?: AppFailure | SerializedError,
): AppFailure | undefined {
  if (!error || 'kind' in error) return error;
  return {
    kind: error.name === 'AbortError' ? 'cancelled' : 'unknown',
    retryable: false,
  };
}
