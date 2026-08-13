import { afterEach, describe, expect, it, vi } from 'vitest'

/**
 * `robots.ts` reads `NEXT_PUBLIC_SITE_URL` through `lib/site-config`, which
 * captures it at module load. So each case sets the environment, then imports a
 * fresh copy of the module graph — `vi.resetModules()` is what makes the second
 * import actually re-evaluate rather than return the first one's cache.
 *
 * This exists because the Playwright suite runs against localhost, where the
 * "not indexable at all" branch is taken and the production rules are never
 * exercised. Without this test, `/admin` could be dropped from the disallow
 * list and every end-to-end test would still pass.
 */
async function loadRobots(env: Record<string, string | undefined>) {
  vi.resetModules()
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
  const robots = await import('./robots')
  return robots.default()
}

const ORIGINAL = { ...process.env }

afterEach(() => {
  process.env = { ...ORIGINAL }
})

describe('robots.txt', () => {
  it('disallows the admin portal on a production host', async () => {
    const result = await loadRobots({
      NEXT_PUBLIC_SITE_URL: 'https://thaianhgiang.vn',
      NEXT_PUBLIC_ALLOW_INDEXING: 'true',
    })

    const rules = Array.isArray(result.rules) ? result.rules : [result.rules]
    const disallow = rules.flatMap((rule) =>
      typeof rule.disallow === 'string' ? [rule.disallow] : (rule.disallow ?? []),
    )

    expect(disallow).toContain('/admin')
    expect(disallow).toContain('/api/')
    expect(rules[0]?.allow).toBe('/')
  })

  it('blocks everything on a preview or local host', async () => {
    for (const env of [
      { NEXT_PUBLIC_SITE_URL: 'http://localhost:3210', NEXT_PUBLIC_ALLOW_INDEXING: 'true' },
      { NEXT_PUBLIC_SITE_URL: 'https://thaianhgiang.vn', NEXT_PUBLIC_ALLOW_INDEXING: 'false' },
      { NEXT_PUBLIC_SITE_URL: 'https://thaianhgiang.vn', NEXT_PUBLIC_ALLOW_INDEXING: undefined },
    ]) {
      const result = await loadRobots(env)
      const rules = Array.isArray(result.rules) ? result.rules : [result.rules]
      expect(rules[0]?.disallow, JSON.stringify(env)).toBe('/')
      // A blanket block covers the portal too, so there is nothing to add.
      expect(result.sitemap).toBeUndefined()
    }
  })
})
