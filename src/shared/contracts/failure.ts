export type AppFailure = {
  kind:
    | 'validation'
    | 'invalidResponse'
    | 'unauthorised'
    | 'forbidden'
    | 'notFound'
    | 'rateLimited'
    | 'timeout'
    | 'transport'
    | 'upstream'
    | 'storage'
    | 'cancelled'
    | 'unknown';
  retryable: boolean;
  retryAfterMs?: number;
  reason?: 'json' | 'shape' | 'redirect' | 'continuation';
};
