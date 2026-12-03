module.exports = {
  root: true,
  env: {
    browser: true,
    es6: true,
    node: true,
  },
  extends: [
    'react-app'
  ],
  rules: {
    // Custom rules
    'no-unused-vars': 'warn',
    'no-console': 'off',
  },
  overrides: [
    {
      // Service Worker specific configuration
      files: ['public/sw.js', 'src/sw.js', '**/sw.js'],
      env: {
        browser: false,
        serviceworker: true,
        es6: true,
      },
      globals: {
        self: 'readonly',
        clients: 'readonly',
        caches: 'readonly',
        skipWaiting: 'readonly',
        registration: 'readonly',
      },
      rules: {
        'no-restricted-globals': 'off',
        'no-undef': 'off',
      },
    },
  ],
};
