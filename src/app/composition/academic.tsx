import App from '../../../App';
import { validateAcademicConfig } from '../../config/academic';
import type { AcademicBuild } from '../../config/build';
import type { NavigationDependencies } from '../../navigation/RootNavigator';
import type { AppStore } from '../store';
import { StartupUnavailable } from './StartupUnavailable';

export function createAcademicRoot(
  build: AcademicBuild,
  navigation?: NavigationDependencies,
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
    return <App initialStore={initialStore} navigation={navigation} />;
  };
}
