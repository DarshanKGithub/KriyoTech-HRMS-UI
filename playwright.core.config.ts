import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './e2e', testMatch: 'core-real.spec.ts', workers: 1,
  timeout: 90_000, expect: { timeout: 15_000 }, reporter: 'list',
  outputDir: '.next/core-browser-results',
  use: { baseURL: 'http://localhost:3011', headless: true, launchOptions: { executablePath: process.env.E2E_CHROMIUM_PATH }, trace: 'retain-on-failure' },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }],
});
