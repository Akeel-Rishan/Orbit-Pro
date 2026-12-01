module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: [
    '/android/',
    '/ios/',
    '/spikes/',
    '/vendor/',
    '**/node_modules/',
    '**/build/',
    '**/dist/',
    '**/coverage/',
  ],
  overrides: [
    {
      files: ['**/*.ts', '**/*.tsx'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'error',
      },
    },
  ],
};
