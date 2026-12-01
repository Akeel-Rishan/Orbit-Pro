import { validateCommercialConfig } from '../../config/commercial';
import { StartupUnavailable } from './StartupUnavailable';

export function CommercialRoot({ orbitBuild }: { orbitBuild?: unknown }) {
  const { reason } = validateCommercialConfig(orbitBuild);
  return <StartupUnavailable reason={reason} />;
}
