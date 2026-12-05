import type * as Keychain from 'react-native-keychain';
import {
  type ProtectedSessionRead,
  type ProtectedSessionStore,
  validRecord,
} from '../../features/auth/contracts';

type NativeKeychain = Pick<
  typeof Keychain,
  | 'ACCESSIBLE'
  | 'SECURITY_LEVEL'
  | 'STORAGE_TYPE'
  | 'getGenericPassword'
  | 'setGenericPassword'
  | 'resetGenericPassword'
>;

const credentialRole = 'orbit-session';
const guardRole = 'orbit-logout-guard';
const denyRestore = JSON.stringify({ schemaVersion: 1, state: 'denyRestore' });
const schemaVersion = 1;

// Load the native bridge only when an operation starts. Metro can supply a
// newer JS bundle to an older APK, and the Keychain package enforces linking.
function loadKeychain(): NativeKeychain {
  return require('react-native-keychain');
}

export function createProtectedSessionStore(
  services: { secureStoreService: string; logoutGuardService: string },
  native = loadKeychain,
): ProtectedSessionStore {
  const credential = { service: services.secureStoreService, cloudSync: false };
  const guard = { service: services.logoutGuardService, cloudSync: false };

  async function writeAndConfirm(
    keychain: NativeKeychain,
    options: typeof credential,
    role: string,
    value: string,
    isCurrent: () => boolean,
  ) {
    if (!isCurrent()) return false;
    const result = await keychain.setGenericPassword(role, value, {
      ...options,
      accessible: keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      securityLevel: keychain.SECURITY_LEVEL.SECURE_SOFTWARE,
      storage: keychain.STORAGE_TYPE.AES_GCM_NO_AUTH,
    });
    if (result === false || !isCurrent()) return false;
    const readback = await keychain.getGenericPassword(options);
    return (
      readback !== false &&
      readback.service === options.service &&
      readback.username === role &&
      readback.password === value
    );
  }

  return {
    async read(): Promise<ProtectedSessionRead> {
      try {
        const keychain = native();
        const marker = await keychain.getGenericPassword(guard);
        if (marker !== false) {
          return marker.service === guard.service &&
            marker.username === guardRole &&
            marker.password === denyRestore
            ? { status: 'guarded' }
            : { status: 'malformed' };
        }
        const stored = await keychain.getGenericPassword(credential);
        if (stored === false) return { status: 'absent' };
        if (
          stored.service !== credential.service ||
          stored.username !== credentialRole
        ) {
          return { status: 'malformed' };
        }
        try {
          const value: unknown = JSON.parse(stored.password);
          if (
            validRecord(value) &&
            'schemaVersion' in value &&
            value.schemaVersion === schemaVersion
          ) {
            const { expectedSubject, accessToken, refreshToken } = value;
            return {
              status: 'present',
              record: { expectedSubject, accessToken, refreshToken },
            };
          }
        } catch {
          return { status: 'malformed' };
        }
        return { status: 'malformed' };
      } catch {
        return { status: 'unreadable' };
      }
    },
    async commit(record, isCurrent = () => true) {
      try {
        const keychain = native();
        if (!validRecord(record)) return 'unconfirmed';
        const { expectedSubject, accessToken, refreshToken } = record;
        const value = JSON.stringify({
          schemaVersion,
          expectedSubject,
          accessToken,
          refreshToken,
        });
        if (
          !(await writeAndConfirm(
            keychain,
            guard,
            guardRole,
            denyRestore,
            isCurrent,
          )) ||
          !(await writeAndConfirm(
            keychain,
            credential,
            credentialRole,
            value,
            isCurrent,
          )) ||
          !isCurrent()
        ) {
          return 'unconfirmed';
        }
        await keychain.resetGenericPassword(guard);
        if (!isCurrent()) return 'unconfirmed';
        return (await keychain.getGenericPassword(guard)) === false
          ? 'confirmed'
          : 'unconfirmed';
      } catch {
        return 'unconfirmed';
      }
    },
    async clear() {
      try {
        const keychain = native();
        await writeAndConfirm(
          keychain,
          guard,
          guardRole,
          denyRestore,
          () => true,
        ).catch(() => false);
        // A rejected deletion can still have removed the record. Only a
        // successful, exact-service read confirming absence settles the result.
        await keychain.resetGenericPassword(credential).catch(() => undefined);
        return (await keychain.getGenericPassword(credential)) === false
          ? 'confirmedAbsent'
          : 'unconfirmed';
      } catch {
        return 'unconfirmed';
      }
    },
  };
}
