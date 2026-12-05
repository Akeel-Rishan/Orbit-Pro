import type {
  AuthProvider,
  ProtectedSession,
  ProtectedSessionStore,
  VerifiedIdentity,
} from '../../src/features/auth/contracts';

export const fixtureLogin = {
  username: 'fixture-user',
  password: 'synthetic-password',
};
export const fixtureRegistration = {
  name: 'Fixture Name',
  username: 'fixture-registration',
  email: 'fixture@example.test',
};
export const fixtureRecord: ProtectedSession = {
  expectedSubject: '42',
  accessToken: 'inert-access-value',
  refreshToken: 'inert-refresh-value',
};
export const fixtureIdentity: VerifiedIdentity = {
  subject: '42',
  name: 'Verified test user',
};

export function testProvider(
  overrides: Partial<AuthProvider> = {},
): AuthProvider {
  return {
    login: async () => ({ ok: true, value: fixtureRecord }),
    verifyIdentity: async () => ({
      ok: true,
      value: { identity: fixtureIdentity },
    }),
    simulateRegistration: async () => ({ ok: true, value: 'simulated' }),
    ...overrides,
  };
}

export function testStorage(
  overrides: Partial<ProtectedSessionStore> = {},
): ProtectedSessionStore {
  return {
    read: async () => ({ status: 'absent' }),
    commit: async () => 'confirmed',
    clear: async () => 'confirmedAbsent',
    ...overrides,
  };
}
