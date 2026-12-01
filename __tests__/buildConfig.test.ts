import {
  academicDevelopment,
  academicRelease,
  validateAcademicConfig,
} from '../src/config/academic';
import { storageIdentifiers, type CommercialBuild } from '../src/config/build';
import {
  commercialLocal,
  validateCommercialConfig,
} from '../src/config/commercial';
import { publicContentBaseUrl } from '../src/config/publicEndpoints';

test.each([academicDevelopment, academicRelease])(
  'accepts the academic $environment row with separate public content',
  build => {
    const result = validateAcademicConfig(build, build);
    expect(result).toMatchObject({
      ok: true,
      build,
      content: { provider: 'snapi', baseUrl: publicContentBaseUrl },
      auth: { provider: 'dummyjson' },
      storage: storageIdentifiers(build, 'dummyjson'),
    });
    if (result.ok) {
      expect(Object.keys(result.content).sort()).toEqual([
        'baseUrl',
        'provider',
      ]);
    }
  },
);

test.each([
  ['missing metadata', undefined],
  ['wrong product', { ...academicDevelopment, variant: 'commercial' }],
  ['wrong environment', { ...academicDevelopment, environment: 'local' }],
  ['wrong build type', { ...academicDevelopment, buildType: 'release' }],
  [
    'wrong app ID',
    { ...academicDevelopment, applicationId: 'com.example.other' },
  ],
])('rejects %s at the academic entry', (_label, native) => {
  expect(validateAcademicConfig(academicDevelopment, native)).toEqual({
    ok: false,
    reason: 'build-mismatch',
  });
});

test.each([
  ['malformed', 'not a URL'],
  ['unapproved origin', 'https://example.invalid/v4'],
  [
    'deceptive hostname',
    'https://api.spaceflightnewsapi.net.example.invalid/v4',
  ],
  ['credentials', 'https://sample:synthetic@api.spaceflightnewsapi.net/v4'],
  ['insecure scheme', 'http://api.spaceflightnewsapi.net/v4'],
  ['wrong base path', 'https://api.spaceflightnewsapi.net/v40'],
  ['unexpected query', 'https://api.spaceflightnewsapi.net/v4?a=b'],
  ['unexpected fragment', 'https://api.spaceflightnewsapi.net/v4#test'],
])(
  'rejects the %s content endpoint with a redacted code',
  (_label, contentBaseUrl) => {
    expect(
      validateAcademicConfig(academicDevelopment, academicDevelopment, {
        contentBaseUrl,
        authBaseUrl: 'https://dummyjson.com',
      }),
    ).toEqual({ ok: false, reason: 'content-endpoint' });
  },
);

test.each([
  ['alternate path', 'https://dummyjson.com/auth'],
  ['lookalike host', 'https://dummyjson.com.example.invalid'],
  ['user info', 'https://sample:synthetic@dummyjson.com'],
])(
  'rejects the %s auth endpoint with a redacted code',
  (_label, authBaseUrl) => {
    expect(
      validateAcademicConfig(academicRelease, academicRelease, {
        contentBaseUrl: publicContentBaseUrl,
        authBaseUrl,
      }),
    ).toEqual({ ok: false, reason: 'auth-endpoint' });
  },
);

test('derives distinct storage identifiers for every design row', () => {
  const futureRows: CommercialBuild[] = [
    {
      variant: 'commercial',
      environment: 'staging',
      buildType: 'release',
      applicationId: 'example.staging',
    },
    {
      variant: 'commercial',
      environment: 'production',
      buildType: 'release',
      applicationId: 'example.production',
    },
  ];
  const identifiers = [
    storageIdentifiers(academicDevelopment, 'dummyjson'),
    storageIdentifiers(academicRelease, 'dummyjson'),
    storageIdentifiers(commercialLocal),
    ...futureRows.map(build => storageIdentifiers(build)),
  ];
  expect(new Set(identifiers.map(row => row.storagePrefix)).size).toBe(5);
  const services = identifiers.flatMap(row => [
    row.secureStoreService,
    row.logoutGuardService,
  ]);
  expect(new Set(services).size).toBe(10);
  expect(identifiers[0]).toEqual({
    buildNamespace: 'a-development',
    storagePrefix: 'orbit-pro/a/a-development/',
    secureStoreService: 'com.orbitpro.dev.a-development.dummyjson.credentials',
    logoutGuardService: 'com.orbitpro.dev.a-development.dummyjson.logout-guard',
  });
  expect(identifiers[1].buildNamespace).toBe('a-academic-release');
});

test('fails closed for the unconfigured commercial build', () => {
  expect(validateCommercialConfig(commercialLocal)).toEqual({
    ok: false,
    reason: 'commercial-unconfigured',
  });
  expect(validateCommercialConfig(undefined)).toEqual({
    ok: false,
    reason: 'build-mismatch',
  });
});
