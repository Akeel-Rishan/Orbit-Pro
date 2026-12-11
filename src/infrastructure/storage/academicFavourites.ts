import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import type { FavouriteStorage } from '../../features/favourites';

export function createAcademicFavouriteStorage(
  buildNamespace: string,
): FavouriteStorage {
  return createAsyncStorage(`orbit-pro-${buildNamespace}`);
}
