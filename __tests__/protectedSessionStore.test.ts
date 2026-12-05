import { storageIdentifiers } from '../src/config/build';
import { academicDevelopment } from '../src/config/academic';
import { createProtectedSessionStore } from '../src/infrastructure/auth/protectedSessionStore';
import { fixtureRecord } from '../tests/fixtures/auth-session';
import {
  ACCESSIBLE,
  SECURITY_LEVEL,
  STORAGE_TYPE,
} from 'react-native-keychain';

jest.mock('react-native-keychain', () => ({
  ACCESSIBLE: {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
  },
  SECURITY_LEVEL: { SECURE_SOFTWARE: 'SECURE_SOFTWARE' },
  STORAGE_TYPE: { AES_GCM_NO_AUTH: 'KeystoreAESGCM_NoAuth' },
}));

const { secureStoreService, logoutGuardService } = storageIdentifiers(
  academicDevelopment,
  'dummyjson',
);

function setup() {
  const records = new Map<
    string,
    {
      service: string;
      username: string;
      password: string;
      storage: STORAGE_TYPE;
    }
  >();
  const keychain = {
    ACCESSIBLE,
    SECURITY_LEVEL,
    STORAGE_TYPE,
    setGenericPassword: jest.fn(
      async (
        username: string,
        password: string,
        { service = '' }: { service?: string } = {},
      ): Promise<false | { service: string; storage: STORAGE_TYPE }> => {
        const storage = STORAGE_TYPE.AES_GCM_NO_AUTH;
        records.set(service, { service, username, password, storage });
        return { service, storage };
      },
    ),
    getGenericPassword: jest.fn(
      async ({ service = '' }: { service?: string } = {}) =>
        records.get(service) ?? (false as const),
    ),
    resetGenericPassword: jest.fn(
      async ({ service = '' }: { service?: string } = {}) => {
        records.delete(service);
        return true;
      },
    ),
  };
  const create = () =>
    createProtectedSessionStore(
      { secureStoreService, logoutGuardService },
      () => keychain,
    );
  return { create, keychain, records };
}

test('stores only the versioned pair and expected subject in one protected item', async () => {
  const { create, keychain, records } = setup();
  const storage = create();
  expect(await storage.read()).toEqual({ status: 'absent' });
  expect(await storage.commit(fixtureRecord)).toBe('confirmed');
  expect(records.size).toBe(1);
  expect(JSON.parse(records.get(secureStoreService)!.password)).toEqual({
    schemaVersion: 1,
    ...fixtureRecord,
  });
  expect(keychain.setGenericPassword).toHaveBeenNthCalledWith(
    1,
    'orbit-logout-guard',
    JSON.stringify({ schemaVersion: 1, state: 'denyRestore' }),
    expect.objectContaining({ service: logoutGuardService }),
  );
  expect(keychain.setGenericPassword).toHaveBeenNthCalledWith(
    2,
    'orbit-session',
    expect.any(String),
    {
      service: secureStoreService,
      cloudSync: false,
      accessible: ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      securityLevel: SECURITY_LEVEL.SECURE_SOFTWARE,
      storage: STORAGE_TYPE.AES_GCM_NO_AUTH,
    },
  );
  expect(await create().read()).toEqual({
    status: 'present',
    record: fixtureRecord,
  });
});

test.each([
  '{',
  '{"schemaVersion":2}',
  '{"schemaVersion":1,"accessToken":"legacy-only"}',
])(
  'malformed and unsupported records are preserved for recovery',
  async payload => {
    const { create, keychain, records } = setup();
    await keychain.setGenericPassword('orbit-session', payload, {
      service: secureStoreService,
    });
    expect(await create().read()).toEqual({ status: 'malformed' });
    expect(records.has(secureStoreService)).toBe(true);
    keychain.getGenericPassword.mockRejectedValueOnce(
      new Error('storage unavailable'),
    );
    expect(await create().read()).toEqual({ status: 'unreadable' });
  },
);

test('guard precedes the credential and remains durable after a failed deletion', async () => {
  const { create, keychain, records } = setup();
  const storage = create();
  await storage.commit(fixtureRecord);
  keychain.resetGenericPassword.mockRejectedValueOnce(
    new Error('deletion not confirmed'),
  );
  expect(await storage.clear()).toBe('unconfirmed');
  expect(records.has(secureStoreService)).toBe(true);
  keychain.getGenericPassword.mockClear();
  expect(await create().read()).toEqual({ status: 'guarded' });
  expect(keychain.getGenericPassword).toHaveBeenCalledTimes(1);
  expect(await create().clear()).toBe('confirmedAbsent');
  expect(records.has(secureStoreService)).toBe(false);
});

test('a failed guard write cannot turn an uncertain deletion into success', async () => {
  const { create, keychain, records } = setup();
  const storage = create();
  await storage.commit(fixtureRecord);
  keychain.setGenericPassword.mockRejectedValueOnce(
    new Error('guard unavailable'),
  );
  keychain.getGenericPassword.mockRejectedValueOnce(
    new Error('readback unavailable'),
  );
  expect(await storage.clear()).toBe('unconfirmed');
  expect(records.has(secureStoreService)).toBe(false);
  expect(await create().clear()).toBe('confirmedAbsent');
});

test('a failed or retired commit keeps its guard and never acknowledges a partial pair', async () => {
  const { create, keychain, records } = setup();
  const storage = create();
  keychain.setGenericPassword
    .mockImplementationOnce(
      keychain.setGenericPassword.getMockImplementation()!,
    )
    .mockResolvedValueOnce(false);
  expect(await storage.commit(fixtureRecord)).toBe('unconfirmed');
  expect(await create().read()).toEqual({ status: 'guarded' });
  expect(records.has(secureStoreService)).toBe(false);

  keychain.setGenericPassword.mockClear();
  let current = true;
  keychain.setGenericPassword.mockImplementationOnce(async (...args) => {
    const saved = await keychain.setGenericPassword(...args);
    current = false;
    return saved;
  });
  expect(await storage.commit(fixtureRecord, () => current)).toBe(
    'unconfirmed',
  );
  expect(records.has(secureStoreService)).toBe(false);
  expect(records.has(logoutGuardService)).toBe(true);
});
