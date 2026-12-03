/** @type {import('jest').Config} */
module.exports = {
  // Business logic tests: cycle maths, pricing ladder and resets, song
  // rotation, scripture matching, PIN security rules, shared server code.
  // These are pure TypeScript, so they run in plain Node with Babel
  // (babel-preset-expo) rather than the React Native preset.
  testEnvironment: 'node',
  testMatch: ['<rootDir>/__tests__/**/*.test.ts'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  transformIgnorePatterns: ['/node_modules/(?!(@noble)/)'],
};
