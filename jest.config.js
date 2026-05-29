/** @type {import('jest').Config} */
export default {
  projects: [
    {
      displayName: 'root',
      testEnvironment: 'node',
      roots: ['<rootDir>/__tests__'],
      moduleFileExtensions: ['js', 'json'],
    },
    '<rootDir>/server',
    '<rootDir>/client',
  ],
};
