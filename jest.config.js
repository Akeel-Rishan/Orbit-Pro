module.exports = {
  preset: '@react-native/jest-preset',
  moduleNameMapper: {
    '^@react-native-community/netinfo$':
      '@react-native-community/netinfo/jest/netinfo-mock.js',
    '^@react-native-async-storage/async-storage$':
      '@react-native-async-storage/async-storage/jest',
  },
  testPathIgnorePatterns: [
    '/node_modules/',
    '<rootDir>/(android|ios|spikes)/',
    '<rootDir>/tests/fixtures/',
    '<rootDir>/(?:.*/)?(build|coverage|dist)/',
  ],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community|-async-storage)?|@react-navigation|react-native-safe-area-context|react-native-screens|react-is|sf-symbols-typescript|standard-navigation|react-redux|@reduxjs/toolkit|immer)/)',
  ],
  collectCoverageFrom: [
    'index.js',
    'index.academic-release.js',
    'index.commercial.js',
    'App.tsx',
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/*.{test,spec}.{js,jsx,ts,tsx}',
  ],
  coverageReporters: ['text', 'json-summary', 'lcovonly'],
};
