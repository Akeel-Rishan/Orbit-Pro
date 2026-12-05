import type { NavigatorScreenParams } from '@react-navigation/native';
import {
  isAcademicContentId,
  type ContentId,
} from '../shared/contracts/contentId';

export type DetailsParams = { articleId: ContentId };
export type HomeParams = { Home: undefined; Details: DetailsParams };
export type FavouritesParams = {
  Favourites: undefined;
  Details: DetailsParams;
};
export type AuthParams = { Login: undefined; Register: undefined };
export type SettingsParams = { Profile: undefined };
export type TabParams = {
  HomeTab: NavigatorScreenParams<HomeParams> | undefined;
  FavouritesTab: NavigatorScreenParams<FavouritesParams> | undefined;
};
export type PrivateParams = {
  Tabs: NavigatorScreenParams<TabParams> | undefined;
  Settings: NavigatorScreenParams<SettingsParams> | undefined;
};
export type RootParams = {
  Launch: undefined;
  SessionRecovery: undefined;
  Auth: NavigatorScreenParams<AuthParams> | undefined;
  Private: NavigatorScreenParams<PrivateParams> | undefined;
};

export function parseDetailsParams(params: unknown): ContentId | undefined {
  if (!params || typeof params !== 'object' || Array.isArray(params)) {
    return undefined;
  }

  const keys = Reflect.ownKeys(params);
  if (
    keys.length !== 1 ||
    keys[0] !== 'articleId' ||
    !('articleId' in params)
  ) {
    return undefined;
  }

  return isAcademicContentId(params.articleId) ? params.articleId : undefined;
}
