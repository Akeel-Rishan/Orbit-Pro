import {
  matchesNativeBuild,
  storageIdentifiers,
  type AcademicBuild,
} from './build';
import {
  isApprovedEndpoint,
  publicContentBaseUrl,
  validatePublicContent,
  type ConfigFailure,
} from './publicEndpoints';

export const academicAuthOrigin = 'https://dummyjson.com';

export const academicDevelopment = {
  variant: 'academic',
  environment: 'development',
  buildType: 'debug',
  applicationId: 'com.orbitpro.dev',
} as const satisfies AcademicBuild;

export const academicRelease = {
  variant: 'academic',
  environment: 'academic-release',
  buildType: 'release',
  applicationId: 'com.orbitpro.academic',
} as const satisfies AcademicBuild;

export type AcademicEndpoints = {
  contentBaseUrl: unknown;
  authBaseUrl: unknown;
};

const academicEndpoints = {
  contentBaseUrl: publicContentBaseUrl,
  authBaseUrl: academicAuthOrigin,
};

type AcademicConfig = {
  ok: true;
  build: AcademicBuild;
  content: NonNullable<ReturnType<typeof validatePublicContent>>;
  auth: { provider: 'dummyjson'; baseUrl: string };
  storage: ReturnType<typeof storageIdentifiers>;
};

export function validateAcademicConfig(
  expected: AcademicBuild,
  native: unknown,
  endpoints: AcademicEndpoints = academicEndpoints,
): AcademicConfig | ConfigFailure {
  if (!matchesNativeBuild(expected, native)) {
    return { ok: false, reason: 'build-mismatch' };
  }
  const content = validatePublicContent(endpoints.contentBaseUrl);
  if (!content) {
    return { ok: false, reason: 'content-endpoint' };
  }
  if (!isApprovedEndpoint(endpoints.authBaseUrl, academicAuthOrigin, '/')) {
    return { ok: false, reason: 'auth-endpoint' };
  }
  return {
    ok: true,
    build: expected,
    content,
    auth: { provider: 'dummyjson', baseUrl: endpoints.authBaseUrl },
    storage: storageIdentifiers(expected, 'dummyjson'),
  };
}
