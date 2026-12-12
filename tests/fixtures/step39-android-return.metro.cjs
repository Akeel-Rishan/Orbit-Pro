const { mergeConfig } = require('@react-native/metro-config');
const entry = '/tests/fixtures/step39-android-return.bundle';

module.exports = mergeConfig(require('../../metro.config'), {
  server: {
    rewriteRequestUrl: url => url.replace(/\/index\.bundle(?=\?|$)/, entry),
  },
});
