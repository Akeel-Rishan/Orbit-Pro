import type { AuthAdapters } from '../../features/auth/contracts';
import type { DiscoveryConfig } from '../../features/discovery';
import type { FavouriteDependencies } from '../../features/favourites';
import type { NavigationContent } from '../../navigation/content';
import type { AppearanceStorage } from '../../theme/appearanceSettings';

export type AcademicNavigationFixtures = {
  contentFor?: (subject: string) => NavigationContent | undefined;
};

export type AcademicDependencies = {
  auth?: AuthAdapters;
  discovery?: DiscoveryConfig;
  favourites?: FavouriteDependencies;
  likes?: FavouriteDependencies;
  appearance?: AppearanceStorage;
  fixtures?: AcademicNavigationFixtures;
};
