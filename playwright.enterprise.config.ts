import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e', testMatch: 'enterprise.spec.ts', fullyParallel: true, workers: 1,
  timeout: 45_000, expect: { timeout: 15_000 },
  reporter: 'list', outputDir: '.next/enterprise-test-results',
  use: { baseURL: process.env.E2E_BASE_URL || 'http://localhost:3011', headless: true, launchOptions: { executablePath: process.env.E2E_CHROMIUM_PATH }, trace: 'retain-on-failure' },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }],
});
