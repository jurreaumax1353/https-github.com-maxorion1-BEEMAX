import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/playwright",
  testIgnore: "**/marketplace/**",
  workers: 1,
  timeout: 30000,
  use: { baseURL: "http://localhost:5173", browserName: "chromium", trace: "retain-on-failure" },
  webServer: [
    { command: "npm run db:migrate:local && npm run dev:worker -- --local --var ENV:development --var ENVIRONMENT:development", url: "http://localhost:8787/health", reuseExistingServer: !process.env.CI, timeout: 60000 },
    { command: "npm run dev:pages", url: "http://localhost:5173/", reuseExistingServer: !process.env.CI, timeout: 60000 },
  ],
});
