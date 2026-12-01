type VariantIdentity = { applicationId: string };

export type AcademicBuild = VariantIdentity & { variant: 'academic' } & (
    | { environment: 'development'; buildType: 'debug' }
    | { environment: 'academic-release'; buildType: 'release' }
  );

export type CommercialBuild = VariantIdentity & { variant: 'commercial' } & (
    | { environment: 'local'; buildType: 'debug' }
    | { environment: 'staging' | 'production'; buildType: 'release' }
  );

type Build = AcademicBuild | CommercialBuild;

export function matchesNativeBuild(expected: Build, native: unknown): boolean {
  return (
    typeof native === 'object' &&
    native !== null &&
    'variant' in native &&
    native.variant === expected.variant &&
    'environment' in native &&
    native.environment === expected.environment &&
    'buildType' in native &&
    native.buildType === expected.buildType &&
    'applicationId' in native &&
    native.applicationId === expected.applicationId
  );
}

export function storageIdentifiers(build: Build, authProvider?: string) {
  const code = build.variant === 'academic' ? 'a' : 'c';
  const buildNamespace = `${code}-${build.environment}`;
  const serviceScope = authProvider
    ? `${build.applicationId}.${buildNamespace}.${authProvider}`
    : `${build.applicationId}.${buildNamespace}`;
  return {
    buildNamespace,
    storagePrefix: `orbit-pro/${code}/${buildNamespace}/`,
    secureStoreService: `${serviceScope}.credentials`,
    logoutGuardService: `${serviceScope}.logout-guard`,
  };
}
