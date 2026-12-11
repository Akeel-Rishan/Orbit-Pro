import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import type { AppearanceStorage } from '../../theme/appearanceSettings';

export function createAcademicAppearanceStorage(
  buildNamespace: string,
  environment: string,
): AppearanceStorage {
  const storage = createAsyncStorage(`orbit-pro-${buildNamespace}-preferences`);
  const key = `orbit-pro/a/theme/${encodeURIComponent(
    buildNamespace,
  )}/${encodeURIComponent(environment)}`;
  return {
    read: () => storage.getItem(key),
    write: choice => storage.setItem(key, choice),
  };
}
