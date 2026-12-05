import App from '../../../App';
import { validateAcademicConfig } from '../../config/academic';
import type { AcademicBuild } from '../../config/build';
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
    return <App initialStore={initialStore} dependencies={dependencies} />;
  };
}
