import type { SerializedError } from '@reduxjs/toolkit';
import { createApi } from '@reduxjs/toolkit/query';
import type { AppFailure } from '../../shared/contracts/failure';
import { publicDiscoveryBaseQuery } from './publicDiscoveryBaseQuery';

export type { DiscoveryConfig } from './publicDiscoveryBaseQuery';
export {
  normalizeDiscoverySearch,
  type DiscoverySearch,
} from './queryIdentity';

export const discoveryApi = createApi({
  reducerPath: 'discoveryApi',
  baseQuery: publicDiscoveryBaseQuery,
  keepUnusedDataFor: 60,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  endpoints: () => ({}),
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
