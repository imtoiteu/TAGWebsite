import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

/**
 * Unit tests.
 *
 * Playwright covers the site end to end, but it is the wrong tool for a
 * permission matrix: asserting that a consultant cannot export data should not
 * require booting a browser and signing somebody in, and a table of roles is
 * exactly the kind of thing that wants dozens of cheap assertions.
 *
 * Scoped to `src/**` so Vitest never tries to collect the Playwright specs in
 * `tests/`, which use a different `test`/`expect` and would fail on import.
 */
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',

    /**
     * Test FILES run one at a time.
     *
     * Two suites are backed by a real Postgres and both `truncate` every table
     * in `beforeEach` to start from a known state. Run in parallel they share
     * one database and delete each other's fixtures mid-test, which surfaces as
     * a scatter of unrelated-looking query failures — the kind of flake that
     * gets blamed on the database rather than on the runner.
     *
     * The alternative, a schema or database per file, buys parallelism this
     * suite does not need: the whole thing runs in about ten seconds.
     */
    fileParallelism: false,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
