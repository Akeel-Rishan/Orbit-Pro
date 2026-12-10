import type { AuthFailure, AuthResult } from './contracts';

export async function authRequest<T>(
  run: () => Promise<AuthResult<T>>,
): Promise<AuthResult<T>> {
  try {
    const result = await run();
    return result.ok
      ? result
      : { ok: false, failure: safeAuthFailure(result.failure) };
  } catch {
    return { ok: false, failure: { code: 'unknown' } };
  }
}

export function safeAuthFailure(failure: AuthFailure): AuthFailure {
  switch (failure.code) {
    case 'rateLimited':
      return Number.isSafeInteger(failure.retryAt) && (failure.retryAt ?? 0) > 0
        ? { code: 'rateLimited', retryAt: failure.retryAt }
        : { code: 'rateLimited' };
    case 'invalidCredentials':
    case 'invalidSession':
    case 'accessRejected':
    case 'validation':
    case 'offline':
    case 'network':
    case 'cancelled':
    case 'timeout':
    case 'serviceUnavailable':
    case 'invalidResponse':
    case 'storage':
    case 'invalidStoredSession':
    case 'persistenceUnavailable':
      return { code: failure.code };
    default:
      return { code: 'unknown' };
  }
}

export function retryAt(failure?: AuthFailure): number {
  return failure?.code === 'rateLimited' ? failure.retryAt ?? 0 : 0;
}

export function authFailureMessage(
  failure: AuthFailure,
  operation: 'login' | 'registration' | 'restore' | 'clear',
): string {
  switch (failure.code) {
    case 'invalidCredentials':
      return 'Check your username and password, then try again.';
    case 'validation':
      return 'Check the information you entered, then try again.';
    case 'offline':
      return 'You’re offline. Reconnect and try again.';
    case 'network':
      return 'Couldn’t reach the account service. Check your connection and try again.';
    case 'persistenceUnavailable':
      return 'Secure session storage is unavailable in this build. Demo registration is still available.';
    case 'invalidResponse':
      return 'The account service returned an unexpected response. Try again.';
    case 'accessRejected':
      return 'The account service couldn’t verify this sign-in. Try again.';
    case 'invalidStoredSession':
      return 'The saved session is damaged or from an unsupported version. Retry or use another account.';
    case 'timeout':
      return 'The request took too long. Try again.';
    case 'rateLimited':
      return 'Too many attempts. Wait before trying again.';
    case 'storage':
      return operation === 'clear'
        ? 'Local credentials couldn’t be confirmed clear. Retry sign-out.'
        : 'Saved session information couldn’t be read. Try again.';
    default:
      return operation === 'registration'
        ? 'Couldn’t complete demo registration. Try again.'
        : 'The account service couldn’t complete the request. Try again.';
  }
}
