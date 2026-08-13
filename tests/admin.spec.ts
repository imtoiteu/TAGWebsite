import { expect, test } from '@playwright/test'

/**
 * The admin portal, from the outside.
 *
 * Split into two groups by what they need:
 *
 *   • Isolation and exposure — run everywhere. These assert the properties that
 *     must hold whether or not the portal is configured: that the public site
 *     carries none of the portal's weight, that `/admin` is not indexable, and
 *     that the two Content-Security-Policies do not collide.
 *
 *   • Access control — needs a configured Clerk instance, so they skip when
 *     the keys are absent, in the same way the three viewport-specific journey
 *     tests skip on mobile.
 *
 * What is deliberately NOT here: the authenticated flows (changing a status,
 * adding a note, exporting). Those are covered by the repository integration
 * tests in `src/lib/enquiries/repository.test.ts`, which exercise the same code
 * against a real Postgres without needing a signed-in browser. Driving Clerk's
 * hosted sign-in from Playwright would test Clerk, slowly.
 */

const PORTAL_CONFIGURED = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

test.describe('Portal isolation', () => {
  /**
   * The whole reason `/admin` is a second root layout.
   *
   * If Clerk's provider ever leaks into the public tree, every visitor
   * downloads an authentication bundle to read an article, and the site's
   * "no third-party scripts" privacy position quietly stops being true.
   */
  test('the public site ships no authentication code', async ({ request }) => {
    for (const path of ['/', '/about', '/resources', '/en/programs/english']) {
      const response = await request.get(path)
      expect(response.status(), path).toBe(200)

      const html = await response.text()
      expect(html, `${path} references Clerk`).not.toMatch(/clerk/i)
      expect(html, `${path} references the admin portal`).not.toMatch(/\/admin\b/)
    }
  })

  test('public pages keep the strict Content-Security-Policy', async ({ request }) => {
    const response = await request.get('/')
    const csp = response.headers()['content-security-policy']

    expect(csp).toBeTruthy()
    expect(csp).toContain("default-src 'self'")
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain("object-src 'none'")
    // No third-party origin has any business in the public policy.
    expect(csp).not.toMatch(/clerk/i)
  })

  /**
   * A response carrying two `Content-Security-Policy` headers is enforced as
   * the INTERSECTION of both. Since Clerk's middleware emits its own policy for
   * `/admin`, the strict public policy must not also match there or sign-in
   * breaks in a way that looks like a Clerk bug. `next.config.ts` excludes it
   * with a negative lookahead, and this is what proves the lookahead is right.
   */
  test('admin responses do not also carry the public policy', async ({ request }) => {
    const response = await request.get('/admin', { maxRedirects: 0, failOnStatusCode: false })
    const csp = response.headersArray().filter((h) => h.name.toLowerCase() === 'content-security-policy')

    expect(csp.length, 'admin must never carry two CSP headers').toBeLessThanOrEqual(1)
    if (csp[0]) {
      // Whatever policy is present must be Clerk's, not the public one — the
      // public one would have no way to allow Clerk's own scripts.
      expect(csp[0].value).not.toBe(
        (await request.get('/')).headers()['content-security-policy'],
      )
    }
  })

  test('the exclusion does not over-match similarly named public paths', async ({ request }) => {
    // `/administrator` is not the portal. If the lookahead were written as a
    // bare prefix it would silently drop the CSP from any such page.
    const response = await request.get('/administrator', { failOnStatusCode: false })
    expect(response.headers()['content-security-policy']).toBeTruthy()
  })

  /**
   * The portal must not be crawlable.
   *
   * Asserted as a property rather than as a literal string, because this suite
   * runs against `NEXT_PUBLIC_SITE_URL=http://localhost:…`, where `robots.ts`
   * correctly emits a blanket `Disallow: /` and never reaches the per-path
   * rules. Both outcomes satisfy the requirement; asserting the production
   * wording here would only test which branch the test environment took.
   *
   * That the production branch names `/admin` is covered deterministically by
   * `src/app/robots.test.ts`.
   */
  test('robots.txt does not allow crawling the portal', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text()
    const blanket = /^Disallow:\s*\/\s*$/m.test(body)
    const explicit = /^Disallow:\s*\/admin/m.test(body)
    expect(blanket || explicit, `robots.txt did not block /admin:\n${body}`).toBe(true)
  })

  test('the sitemap never lists an admin URL', async ({ request }) => {
    const body = await (await request.get('/sitemap.xml')).text()
    expect(body).not.toContain('/admin')
  })
})

test.describe('Portal access control', () => {
  test.skip(!PORTAL_CONFIGURED, 'Needs NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY at build time.')

  test('an anonymous visitor is sent to sign-in, not into the portal', async ({ page }) => {
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/admin\/sign-in/)
    // And must not see anything from behind the gate.
    await expect(page.getByRole('table')).toHaveCount(0)
  })

  for (const path of ['/admin/enquiries', '/admin/users', '/admin/audit']) {
    test(`${path} is not reachable anonymously`, async ({ page }) => {
      await page.goto(path)
      await expect(page).toHaveURL(/\/admin\/sign-in/)
    })
  }

  /**
   * The export endpoint is a route handler, and route handlers do NOT run the
   * layouts around them — so the portal layout's guard never fires for this
   * URL. If its own `requirePermission` call were ever removed, this would be
   * an unauthenticated endpoint serving every customer's name and phone number.
   */
  test('the CSV export refuses an anonymous request', async ({ request }) => {
    const response = await request.get('/admin/enquiries/export', {
      maxRedirects: 0,
      failOnStatusCode: false,
    })

    expect(response.status(), 'must not return the file').not.toBe(200)
    const body = await response.text().catch(() => '')
    expect(body).not.toContain('Điện thoại')
  })

  test('the sign-in page renders and offers a way back to the public site', async ({ page }) => {
    await page.goto('/admin/sign-in')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: /trang chủ/i })).toBeVisible()
  })

  test('admin pages are marked noindex', async ({ page }) => {
    await page.goto('/admin/sign-in')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /noindex/,
    )
  })

  test('the portal is Vietnamese', async ({ page }) => {
    await page.goto('/admin/sign-in')
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi')
  })
})
