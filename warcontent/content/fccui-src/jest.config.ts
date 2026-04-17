// import type { Config } from 'jest';

// const config: Config = {
//   "preset": "jest-preset-angular",
//   "setupFilesAfterEnv": [
//     "<rootDir>/setup-jest.ts"
//   ],
//   "transformIgnorePatterns": [
//     "node_modules/(?!.*\\.mjs$)"
//   ],
//   "testPathIgnorePatterns": [
//     "<rootDir>/node_modules",
//     "<rootDir>/dist/",
//     "<rootDir>/src/test.ts",
//     "<rootDir>/dist/fccui-lib/package.json"
//   ],
//   "transform": {
//     "^.+\\.(ts|js|html)$": "jest-preset-angular"
//   },
//   "testMatch": [
//     "**/?(*.)+(jest).ts"
//   ],
//   "globals": {
//     "ts-jest": {
//       "tsconfig": '<rootDir>/tsconfig.spec.json',
//       "stringifyContentPathRegex": '\\.(html|svg)$'
//     }
//   },
//   "moduleNameMapper":{
//     "^uuid$": "uuid",
//     "primeng": "<rootDir>/node_modules/primeng"
//   },
//   "coveragePathIgnorePatterns": [
//     "<rootDir>/node_modules/*",
//     "<rootDir>/dist/*",
//     "src/.*\\.spec\\.ts"
//   ],
//   "testRunner": "jest-circus/runner",
//   "collectCoverage": true,
//   "collectCoverageFrom": ["src/app/**/*.ts"],
//   "coverageReporters": ["json", "lcov"],
//   "testResultsProcessor": "jest-sonar-reporter"
// };

// export default config;
// module.exports = {
//   transformIgnorePatterns: ['/node_modules/(?!.*\\.mjs$)'],
// };


import type { Config } from 'jest';

const config: Config = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$)'],
  testPathIgnorePatterns: [
    '<rootDir>/node_modules',
    '<rootDir>/dist/',
    '<rootDir>/src/test.ts',
    '<rootDir>/dist/fccui-lib/package.json'
  ],
  transform: {
    '^.+\\.(ts|js|html)$': 'jest-preset-angular'
  },
  testMatch: ['**/*.jest.ts'],
  globals: {
    'ts-jest': {
      tsconfig: '<rootDir>/tsconfig.spec.json',
      stringifyContentPathRegex: '\\.(html|svg)$'
    }
  },
  moduleNameMapper: {
    '^uuid$': 'uuid',
    'primeng': '<rootDir>/node_modules/primeng'
  },
  coveragePathIgnorePatterns: [
    '<rootDir>/node_modules/*',
    '<rootDir>/dist/*',
    'src/.*\\.spec\\.ts',
    'src/.*\\.jest\\.ts'
  ],
  testRunner: 'jest-circus/runner',
  collectCoverage: true,
  collectCoverageFrom: ['src/app/**/*.ts'],
  coverageReporters: ['json', 'lcov'],
  testResultsProcessor: 'jest-sonar-reporter'
};

export default config;
