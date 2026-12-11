import { Platform } from 'react-native';
import App from '../../../App';
import { validateAcademicConfig } from '../../config/academic';
import type { AcademicBuild } from '../../config/build';
import { unprovisionedSessionStore } from '../../features/auth';
import { createDummyJsonAuth } from '../../infrastructure/auth/dummyJson';
import { createProtectedSessionStore } from '../../infrastructure/auth/protectedSessionStore';
import { createAcademicAppearanceStorage } from '../../infrastructure/storage/academicAppearance';
import { createAcademicFavouriteStorage } from '../../infrastructure/storage/academicFavourites';
import type { AcademicDependencies } from '../bootstrap/authConfiguration';
import type { AppStore } from '../store';
import { StartupUnavailable } from './StartupUnavailable';

export function createAcademicRoot(
  build: AcademicBuild,
  dependencies?: AcademicDependencies,
) {
  return function AcademicRoot({
    orbitBuild,
    initialStore,
  }: {
    orbitBuild?: unknown;
    initialStore?: AppStore;
  }) {
    const config = validateAcademicConfig(build, orbitBuild);
    if (!config.ok) {
      return <StartupUnavailable reason={config.reason} />;
    }
    const hasNativeRedirectGuard =
      Platform.OS === 'android' &&
      typeof orbitBuild === 'object' &&
      orbitBuild !== null &&
      'authRefreshRedirectGuard' in orbitBuild &&
      orbitBuild.authRefreshRedirectGuard === true;
    const auth = dependencies?.auth ?? {
      // The Android client blocks auth redirects before a credential-bearing
      // request can be replayed. Native iOS fetch has no equivalent guard yet.
      provider: hasNativeRedirectGuard
        ? createDummyJsonAuth(config.auth.baseUrl)
        : undefined,
      storage:
        hasNativeRedirectGuard || Platform.OS === 'ios'
          ? createProtectedSessionStore(config.storage)
          : unprovisionedSessionStore,
    };
    const library = {
      buildNamespace: config.storage.buildNamespace,
      environment: config.build.environment,
      provider: config.auth.provider,
      storage: createAcademicFavouriteStorage(config.storage.buildNamespace),
    };
    return (
      <App
        initialStore={initialStore}
        dependencies={{
          ...dependencies,
          auth,
          appearance:
            dependencies?.appearance ??
            createAcademicAppearanceStorage(
              config.storage.buildNamespace,
              config.build.environment,
            ),
          favourites: dependencies?.favourites ?? library,
          likes: dependencies?.likes ?? library,
          discovery: {
            ...config.content,
            environment: config.build.environment,
          },
        }}
      />
    );
  };
}
