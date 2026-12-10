import type { AuthAdapters } from '../../features/auth/contracts';
import type { DiscoveryConfig } from '../../features/discovery';
import type { NavigationContent } from '../../navigation/content';

export type AcademicNavigationFixtures = {
  contentFor?: (subject: string) => NavigationContent | undefined;
};

export type AcademicDependencies = {
  auth?: AuthAdapters;
  discovery?: DiscoveryConfig;
  fixtures?: AcademicNavigationFixtures;
};
