import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright configuration.
 *
 * Tests run against a production build (`next build && next start`), not the
 * dev server: dev-only overlays and unminified behaviour differ enough from
 * production that a passing dev test can hide a real production failure.
 *
 * Port 3210 rather than 3000, which is commonly occupied by other services.
 */
const PORT = Number(process.env.PLAYWRIGHT_PORT ?? 3210)
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],

  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],

  webServer: {
    command: `npx next start --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      NEXT_PUBLIC_SITE_URL: baseURL,
      LEAD_SINK: 'console',
      LEAD_HASH_SECRET: 'playwright-test-salt',
    },
  },
})
