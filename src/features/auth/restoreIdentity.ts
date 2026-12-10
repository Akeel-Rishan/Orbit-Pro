import {
  type AuthFailure,
  type AuthProvider,
  type AuthResult,
  type ProtectedSession,
  type VerifiedIdentity,
  validRecord,
  validSubject,
} from './contracts';
import { authRequest } from './failures';

export function validIdentity(
  identity: VerifiedIdentity | undefined,
): identity is VerifiedIdentity {
  return Boolean(
    identity &&
      validSubject(identity.subject) &&
      typeof identity.name === 'string' &&
      identity.name.trim(),
  );
}

function failure(code: AuthFailure['code']): AuthResult<never> {
  return { ok: false, failure: { code } };
}

// One episode belongs to one expected subject and one session generation. The
// only authenticated read in this step is GET /auth/me. Its successful replay
// serves all waiters once the replacement pair has been stored and read back.
export function createRestoreIdentityCheck(
  record: ProtectedSession,
  provider: AuthProvider,
  isCurrent: () => boolean,
  commit: (replacement: ProtectedSession) => Promise<boolean>,
  signal?: AbortSignal,
) {
  let renewal: Promise<AuthResult<VerifiedIdentity>> | undefined;

  async function accept(
    identity: VerifiedIdentity | undefined,
    replacement?: ProtectedSession,
  ): Promise<AuthResult<VerifiedIdentity>> {
    if (!isCurrent()) return failure('invalidSession');
    if (!validIdentity(identity)) return failure('invalidResponse');
    if (identity.subject !== record.expectedSubject)
      return failure('invalidSession');
    if (replacement) {
      if (
        !validRecord(replacement) ||
        replacement.expectedSubject !== record.expectedSubject
      ) {
        return failure('invalidResponse');
      }
      if (!(await commit(replacement))) return failure('storage');
    }
    return isCurrent()
      ? { ok: true, value: identity }
      : failure('invalidSession');
  }

  async function refresh(): Promise<AuthResult<VerifiedIdentity>> {
    const renew = provider.refresh;
    if (!renew) return failure('invalidSession');
    const updated = await authRequest(() => renew(record, signal));
    if (!isCurrent()) return failure('invalidSession');
    if (!updated.ok) return updated;
    if (
      !validRecord(updated.value) ||
      updated.value.expectedSubject !== record.expectedSubject
    ) {
      return failure('invalidResponse');
    }
    const replay = await authRequest(() =>
      provider.verifyIdentity(updated.value, 'restore', signal),
    );
    if (!replay.ok) {
      return replay.failure.code === 'accessRejected'
        ? failure('invalidSession')
        : replay;
    }
    if (replay.value?.replacement) return failure('invalidResponse');
    return accept(replay.value?.identity, updated.value);
  }

  return async (): Promise<AuthResult<VerifiedIdentity>> => {
    if (!isCurrent()) return failure('invalidSession');
    if (renewal) return renewal;
    const result = await authRequest(() =>
      provider.verifyIdentity(record, 'restore', signal),
    );
    if (!isCurrent()) return failure('invalidSession');
    if (renewal) return renewal;
    if (!result.ok) {
      if (result.failure.code !== 'accessRejected') return result;
      renewal = refresh();
      return renewal;
    }
    return accept(result.value?.identity, result.value?.replacement);
  };
}
