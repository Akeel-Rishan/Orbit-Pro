import { makeStore } from '../../src/app/store';
import { academicDevelopment } from '../../src/config/academic';
import { publicContentBaseUrl } from '../../src/config/publicEndpoints';
import empty from './providers/spaceflight-news/articles-empty.json';

export function makeFeedStore(fetch: typeof globalThis.fetch = async () => new Response(JSON.stringify(empty))) {
  return makeStore({ provider: 'snapi', environment: academicDevelopment.environment, baseUrl: publicContentBaseUrl, fetch });
}
