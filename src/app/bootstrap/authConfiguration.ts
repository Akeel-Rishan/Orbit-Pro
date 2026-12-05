import type { AuthAdapters } from '../../features/auth/contracts';
import type { NavigationContent } from '../../navigation/content';

export type AcademicNavigationFixtures = {
  contentFor?: (subject: string) => NavigationContent | undefined;
};

export type AcademicDependencies = {
  auth?: AuthAdapters;
  fixtures?: AcademicNavigationFixtures;
};
