import type { AcademicBuild } from '../../config/build';
import type { ArticleQuery } from './contracts';

export type DiscoveryScope = {
  provider: 'snapi';
  environment: AcademicBuild['environment'];
};

export type DiscoverySearch = ArticleQuery & { scope: DiscoveryScope };

export function normalizeDiscoverySearch(query: DiscoverySearch) {
  if (
    typeof query.search !== 'string' ||
    (query.publisher !== undefined &&
      (typeof query.publisher !== 'string' ||
        !query.publisher.trim() ||
        query.publisher.includes(',')))
  ) {
    return undefined;
  }
  return {
    scope: {
      provider: query.scope.provider,
      environment: query.scope.environment,
    },
    search: query.search.trim(),
    publisher: query.publisher,
  };
}
