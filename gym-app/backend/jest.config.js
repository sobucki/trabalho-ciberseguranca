module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/__tests__/**/*.ts?(x)", "**/?(*.)+(spec|test).ts?(x)"],
  setupFiles: ["<rootDir>/tests/setupEnv.ts"],
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/services/supabase.ts",
    "!src/index.ts",
    "!coverage/**",
    "!src/shared/container/**",
    "!jest.config.js",
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 80,
      lines: 80,
      statements: -100,
    },
  },
};
