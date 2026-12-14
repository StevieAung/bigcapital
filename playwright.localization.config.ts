import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e/localization",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 30_000 },
  outputDir: "test-results/localization",
  use: {
    baseURL: "http://127.0.0.1:4010",
    viewport: { width: 1440, height: 1000 },
    testIdAttribute: "data-testId",
    trace: "retain-on-failure",
  },
  webServer: {
    command:
      "pnpm --filter @bigcapital/webapp exec vite --host 127.0.0.1 --port 4010 --strictPort",
    url: "http://127.0.0.1:4010",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
