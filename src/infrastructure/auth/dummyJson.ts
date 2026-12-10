import { academicAuthOrigin } from '../../config/academic';
import {
  type AuthFailure,
  type AuthProvider,
  type AuthResult,
  validToken,
} from '../../features/auth/contracts';

const timeoutMs = 15_000;
const endpoints = {
  login: { path: '/auth/login', method: 'POST', status: 200 },
  identity: { path: '/auth/me', method: 'GET', status: 200 },
  refresh: { path: '/auth/refresh', method: 'POST', status: 200 },
  registration: { path: '/users/add', method: 'POST', status: 201 },
} as const;

type Operation = keyof typeof endpoints;

function failure(code: AuthFailure['code']): {
  ok: false;
  failure: AuthFailure;
} {
  return { ok: false, failure: { code } };
}

function object(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function subject(id: unknown): string | undefined {
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0
    ? String(id)
    : undefined;
}

function namePart(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function retryAfter(header: string | null, now: number): number | undefined {
  const value = header?.trim();
  if (!value) return undefined;
  const at = /^\d+$/.test(value)
    ? now + Number(value) * 1000
    : Date.parse(value);
  return Number.isSafeInteger(at) && at > now ? at : undefined;
}

async function classify(
  operation: Operation,
  response: Response,
): Promise<AuthResult<never>> {
  const { status } = response;
  if (status === 429) {
    return {
      ok: false,
      failure: {
        code: 'rateLimited',
        retryAt: retryAfter(response.headers.get('Retry-After'), Date.now()),
      },
    };
  }
  if (operation === 'login' && (status === 400 || status === 401)) {
    const body = object(await response.json().catch(() => undefined));
    if (status === 401 || body?.message === 'Invalid credentials')
      return failure('invalidCredentials');
  }
  if (operation === 'identity' && status === 401)
    return failure('accessRejected');
  if (operation === 'refresh' && (status === 401 || status === 403))
    return failure('invalidSession');
  if (operation === 'registration' && (status === 400 || status === 422))
    return failure('validation');
  return failure(
    status >= 200 && status < 300 ? 'invalidResponse' : 'serviceUnavailable',
  );
}

export function createDummyJsonAuth(
  baseUrl: string,
  send: typeof fetch = fetch,
): AuthProvider {
  async function request<T>(
    operation: Operation,
    decode: (value: Record<string, unknown>) => T | undefined,
    {
      payload,
      accessToken,
      signal,
    }: {
      payload?: Record<string, string>;
      accessToken?: string;
      signal?: AbortSignal;
    },
  ): Promise<AuthResult<T>> {
    if (signal?.aborted) return failure('cancelled');
    if (baseUrl !== academicAuthOrigin) return failure('serviceUnavailable');
    const endpoint = endpoints[operation];
    const url = baseUrl + endpoint.path;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let onAbort: (() => void) | undefined;

    async function sendAndDecode(): Promise<AuthResult<T>> {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'Cache-Control': 'no-store',
      };
      if (payload) headers['Content-Type'] = 'application/json';
      if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
      const options: RequestInit & { redirect: 'error' } = {
        method: endpoint.method,
        headers,
        body: payload && JSON.stringify(payload),
        credentials: 'omit',
        redirect: 'error',
        signal: controller.signal,
      };
      const response = await send(url, options);
      if (
        response.redirected ||
        (response.url && response.url !== url) ||
        (response.status >= 300 && response.status < 400)
      ) {
        return failure('invalidResponse');
      }
      if (response.status !== endpoint.status)
        return classify(operation, response);
      const body = object(await response.json().catch(() => undefined));
      const value = body && decode(body);
      return value === undefined
        ? failure('invalidResponse')
        : { ok: true, value };
    }

    const interruption = new Promise<AuthResult<T>>(resolve => {
      const interrupt = (code: 'cancelled' | 'timeout') => {
        resolve(failure(code));
        controller.abort();
      };
      onAbort = () => interrupt('cancelled');
      signal?.addEventListener('abort', onAbort);
      timer = setTimeout(() => interrupt('timeout'), timeoutMs);
    });
    try {
      return await Promise.race([interruption, sendAndDecode()]);
    } catch {
      return failure('network');
    } finally {
      clearTimeout(timer);
      if (onAbort) signal?.removeEventListener('abort', onAbort);
    }
  }

  return {
    login: ({ username, password }, signal) =>
      request(
        'login',
        body => {
          const expectedSubject = subject(body.id);
          if (
            expectedSubject &&
            validToken(body.accessToken) &&
            validToken(body.refreshToken)
          ) {
            return {
              expectedSubject,
              accessToken: body.accessToken,
              refreshToken: body.refreshToken,
            };
          }
        },
        { payload: { username, password }, signal },
      ),
    verifyIdentity: async (record, _purpose, signal) => {
      if (!validToken(record.accessToken)) return failure('invalidResponse');
      return request(
        'identity',
        body => {
          const id = subject(body.id);
          const first = namePart(body.firstName);
          const last = namePart(body.lastName);
          if (id && first && last)
            return { identity: { subject: id, name: `${first} ${last}` } };
        },
        { accessToken: record.accessToken, signal },
      );
    },
    refresh: async ({ expectedSubject, refreshToken }, signal) => {
      if (!validToken(refreshToken)) return failure('invalidResponse');
      return request(
        'refresh',
        body => {
          if (validToken(body.accessToken) && validToken(body.refreshToken)) {
            return {
              expectedSubject,
              accessToken: body.accessToken,
              refreshToken: body.refreshToken,
            };
          }
        },
        { payload: { refreshToken }, signal },
      );
    },
    simulateRegistration: ({ name, username, email }, signal) => {
      const fullName = name.trim();
      const boundary = fullName.search(/\s/u);
      const firstName = boundary < 0 ? fullName : fullName.slice(0, boundary);
      const lastName = boundary < 0 ? '' : fullName.slice(boundary).trimStart();
      return request(
        'registration',
        body => (subject(body.id) ? ('simulated' as const) : undefined),
        { payload: { firstName, lastName, username, email }, signal },
      );
    },
  };
}
