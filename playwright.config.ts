import { defineConfig, devices } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'

/**
 * Load `.env.local` into this process.
 *
 * Next reads that file itself when it boots the server, but the Playwright
 * runner is a separate process and does not — so `tests/admin.spec.ts`, which
 * skips itself when Clerk is unconfigured, saw no keys and skipped even on a
 * fully configured machine. Silently skipping is the worst failure mode a guard
 * like that can have: the suite reports green while testing nothing.
 *
 * Values already in the environment win, so CI secrets and one-off overrides on
 * the command line are not clobbered.
 */
function loadEnvLocal() {
  if (!existsSync('.env.local')) return
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const match = /^([A-Z_][A-Z0-9_]*)=(.*)$/.exec(line.trim())
    if (!match) continue
    const [, key, raw] = match
    if (key && process.env[key] === undefined) {
      process.env[key] = raw?.replace(/^["']|["']$/g, '') ?? ''
    }
  }
}

loadEnvLocal()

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
      // The public-site journeys must never write to the real database.
      LEAD_SINK: 'console',
      LEAD_HASH_SECRET: 'playwright-test-salt',

      /**
       * Admin credentials are forwarded when present and omitted when not, so
       * the public-site suite runs anywhere while the portal specs light up
       * only where the portal can actually work. `tests/admin.spec.ts` skips
       * itself on the same condition.
       *
       * Note `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is inlined at BUILD time, not
       * read at runtime — passing it here only helps if it was also set for
       * `next build`. That is why the specs probe for a working portal rather
       * than trusting this variable alone.
       */
      ...(process.env.CLERK_SECRET_KEY ? { CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY } : {}),
      ...(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
        ? { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY }
        : {}),
      /**
       * `TEST_DATABASE_URL` wins over `DATABASE_URL`.
       *
       * The loader above reads `.env.local`, which on a configured machine
       * holds the **production** Neon connection string — so without this,
       * `npm test` would point the server under test at the live customer
       * database. Nothing in the suite writes to it today (an unauthenticated
       * request returns `signed-out` before `getDb()` is ever called, and the
       * public journeys use the console sink), but that is safety by accident:
       * the first authenticated admin spec anybody adds would inherit it.
       *
       * Naming the test database explicitly makes it safety by construction,
       * and matches the rule the repository integration tests already follow.
       */
      ...(process.env.TEST_DATABASE_URL
        ? { DATABASE_URL: process.env.TEST_DATABASE_URL }
        : process.env.DATABASE_URL
          ? { DATABASE_URL: process.env.DATABASE_URL }
          : {}),
    },
  },
})
