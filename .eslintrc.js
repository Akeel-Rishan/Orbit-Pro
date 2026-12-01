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
      files: [
        'App.tsx',
        'index.js',
        'index.*.js',
        'src/**/*.{js,jsx,cjs,mjs,ts,tsx}',
      ],
      rules: {
        'module-boundaries': 'error',
      },
    },
    {
      files: ['**/*.ts', '**/*.tsx'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'error',
      },
    },
  ],
};
