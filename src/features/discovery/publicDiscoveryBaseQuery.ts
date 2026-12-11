import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import { validatePublicContent } from '../../config/publicEndpoints';
import type { AppFailure } from '../../shared/contracts/failure';
import type { DiscoveryScope } from './queryIdentity';

export type DiscoveryConfig = DiscoveryScope & {
  baseUrl: string;
  fetch?: typeof fetch;
};

type PublicRequest = {
  scope: DiscoveryScope;
  path: string;
  params?: Record<string, string | number | undefined>;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
};

type Attempt = { data: unknown } | { error: AppFailure };

const attemptTimeoutMs = 15_000;
const maxRetries = 2;
const maxRetryWaitMs = 5_000;
const cancelled: AppFailure = { kind: 'cancelled', retryable: false };

function retryAfterMs(header: string | null) {
  const value = header?.trim();
  if (!value) return undefined;
  if (/^\d+$/.test(value)) {
    return Math.min(Number(value) * 1_000, Number.MAX_SAFE_INTEGER);
  }
  if (
    !/^[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(value)
  )
    return undefined;
  const date = Date.parse(value);
  return Number.isFinite(date) ? Math.max(0, date - Date.now()) : undefined;
}

function httpFailure(response: Response): AppFailure {
  switch (response.status) {
    case 400:
    case 422:
      return { kind: 'validation', retryable: false };
    case 401:
      return { kind: 'unauthorised', retryable: false };
    case 403:
      return { kind: 'forbidden', retryable: false };
    case 404:
    case 410:
      return { kind: 'notFound', retryable: false };
    case 408:
      return { kind: 'timeout', retryable: true };
    case 429:
    case 503: {
      const delay = retryAfterMs(response.headers.get('Retry-After'));
      return {
        kind: response.status === 429 ? 'rateLimited' : 'upstream',
        retryable: true,
        ...(delay === undefined
          ? {}
          : {
              retryAfterMs: delay,
              retryAt: Math.min(Date.now() + delay, Number.MAX_SAFE_INTEGER),
            }),
      };
    }
    case 500:
    case 502:
    case 504:
      return { kind: 'upstream', retryable: true };
    default:
      return {
        kind:
          response.status >= 500 && response.status < 600
            ? 'upstream'
            : 'unknown',
        retryable: false,
      };
  }
}

function encodeUrl(baseUrl: string, { path, params }: PublicRequest) {
  if (!/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\/?$/.test(path)) return undefined;
  const pairs = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined) pairs.append(key, String(value));
  }
  const query = pairs.toString();
  return `${baseUrl}/${path}${query ? `?${query}` : ''}`;
}

async function requestOnce(
  send: typeof fetch,
  url: string,
  method: NonNullable<PublicRequest['method']>,
  signal: AbortSignal,
): Promise<Attempt> {
  if (signal.aborted) return { error: cancelled };
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let onAbort: (() => void) | undefined;
  const interrupted = new Promise<Attempt>(resolve => {
    onAbort = () => {
      resolve({ error: cancelled });
      controller.abort();
    };
    signal.addEventListener('abort', onAbort);
    timer = setTimeout(() => {
      resolve({ error: { kind: 'timeout', retryable: true } });
      controller.abort();
    }, attemptTimeoutMs);
  });

  async function sendAndRead(): Promise<Attempt> {
    const options: RequestInit & { redirect: 'error' } = {
      method,
      headers: { Accept: 'application/json', 'Cache-Control': 'no-store' },
      credentials: 'omit',
      redirect: 'error',
      signal: controller.signal,
    };
    try {
      const response = await send(url, options);
      if (
        response.redirected ||
        (response.url && response.url !== url) ||
        (response.status >= 300 && response.status < 400)
      ) {
        return {
          error: {
            kind: 'invalidResponse',
            reason: 'redirect',
            retryable: false,
          },
        };
      }
      if (!response.ok) return { error: httpFailure(response) };
      const body = await response.text();
      try {
        return { data: JSON.parse(body) };
      } catch {
        return {
          error: { kind: 'invalidResponse', reason: 'json', retryable: false },
        };
      }
    } catch {
      return { error: { kind: 'transport', retryable: true } };
    }
  }

  try {
    return await Promise.race([interrupted, sendAndRead()]);
  } finally {
    clearTimeout(timer);
    if (onAbort) signal.removeEventListener('abort', onAbort);
  }
}

function waitForRetry(ms: number, signal: AbortSignal) {
  return new Promise<boolean>(resolve => {
    if (signal.aborted) {
      resolve(false);
      return;
    }
    const timer = setTimeout(() => finish(true), ms);
    function abort() {
      finish(false);
    }
    function finish(ready: boolean) {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      resolve(ready);
    }
    signal.addEventListener('abort', abort);
  });
}

export const publicDiscoveryBaseQuery: BaseQueryFn<
  PublicRequest,
  unknown,
  AppFailure
> = async (request, { extra, signal, type }) => {
  const config = extra as DiscoveryConfig | undefined;
  if (
    !config ||
    !validatePublicContent(config.baseUrl) ||
    request.scope.provider !== config.provider ||
    request.scope.environment !== config.environment
  ) {
    return { error: { kind: 'validation', retryable: false } };
  }
  const url = encodeUrl(config.baseUrl, request);
  if (!url) return { error: { kind: 'validation', retryable: false } };

  const method = request.method ?? 'GET';
  const attempts = type === 'query' && method === 'GET' ? maxRetries + 1 : 1;
  for (let attempt = 0; ; attempt++) {
    const outcome = await requestOnce(
      config.fetch ?? fetch,
      url,
      method,
      signal,
    );
    if ('data' in outcome) return outcome;
    const { error } = outcome;
    if (attempts === 1 && error.retryable) {
      return { error: { ...error, retryable: false } };
    }
    const suggested = error.retryAfterMs ?? 0;
    if (
      !error.retryable ||
      attempt + 1 >= attempts ||
      suggested > maxRetryWaitMs
    )
      return outcome;
    const base = 250 * 2 ** attempt;
    const jittered = base + Math.floor(Math.random() * base);
    if (!(await waitForRetry(Math.max(suggested, jittered), signal))) {
      return { error: cancelled };
    }
  }
};
