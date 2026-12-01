import { matchesNativeBuild, type CommercialBuild } from './build';
import {
  publicContentBaseUrl,
  validatePublicContent,
  type ConfigFailure,
} from './publicEndpoints';

export const commercialLocal = {
  variant: 'commercial',
  environment: 'local',
  buildType: 'debug',
  applicationId: 'com.orbitpro.commercial.dev',
} as const satisfies CommercialBuild;

export function validateCommercialConfig(native: unknown): ConfigFailure {
  if (!matchesNativeBuild(commercialLocal, native)) {
    return { ok: false, reason: 'build-mismatch' };
  }
  if (!validatePublicContent(publicContentBaseUrl)) {
    return { ok: false, reason: 'content-endpoint' };
  }
  // There is no approved commercial account service for this build.
  return { ok: false, reason: 'commercial-unconfigured' };
}
