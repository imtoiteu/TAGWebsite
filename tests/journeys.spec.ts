import { expect, test, type Page } from '@playwright/test'

/**
 * Core user journeys.
 *
 * These follow the paths a real visitor takes rather than asserting on
 * implementation details, so they keep working when markup changes but break
 * when the product does.
 */

/** Fails the test if the browser logged an error, so console noise cannot accumulate silently. */
function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(String(error)))
  return errors
}

test.describe('Homepage', () => {
  test('renders, has one h1, and logs no console errors', async ({ page }) => {
    const errors = trackConsoleErrors(page)
    await page.goto('/')

    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page).toHaveTitle(/TAG/i)

    // The document language must be Vietnamese on the default locale.
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi-VN')

    expect(errors, `console errors: ${errors.join(' | ')}`).toHaveLength(0)
  })

  /**
   * Positioning guard.
   *
   * The company must not read as an English centre. This asserts the first
   * screen speaks for the company and shows all three fields — the failure mode
   * a previous revision had, where a CEFR ladder in the hero hard-coded
   * "English centre" into the most prominent position on the site.
   */
  test('hero positions TAG as an education company, not an English centre', async ({ page }) => {
    await page.goto('/')

    const h1 = await page.locator('h1').innerText()
    expect(h1).not.toMatch(/tiếng anh|english/i)

    // All three fields must be reachable from the first screen.
    const hero = page.locator('section').first()
    for (const field of [/Giáo dục Ngôn ngữ/i, /Tư vấn Du học/i, /Phát triển Giáo dục/i]) {
      await expect(hero.getByText(field).first()).toBeVisible()
    }
  })

  test('exposes the primary conversion action', async ({ page }) => {
    await page.goto('/')
    const cta = page.getByRole('link', { name: /Đăng ký tư vấn/i }).first()
    await expect(cta).toBeVisible()
    await cta.click()
    await expect(page).toHaveURL(/\/consultation$/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})

test.describe('Discovery journey: home → areas → course → consultation', () => {
  test('a visitor can reach a course and then the enquiry form', async ({ page, isMobile }) => {
    await page.goto('/')

    if (isMobile) await page.getByRole('button', { name: /Mở menu/i }).click()
    await page.getByRole('link', { name: 'Lĩnh vực', exact: true }).first().click()
    await expect(page).toHaveURL(/\/areas$/)

    // Reach a specific course from the areas page.
    const courseLink = page.getByRole('link', { name: /Tiếng Anh giao tiếp/i }).first()
    await expect(courseLink).toBeVisible()
    await courseLink.click()
    await expect(page).toHaveURL(/\/courses\//)

    // Key decision facts must be present on a course page.
    await expect(page.getByText(/Trình độ/).first()).toBeVisible()
    await expect(page.getByText(/Sĩ số tối đa/).first()).toBeVisible()
    await expect(page.getByText(/Học phí/).first()).toBeVisible()

    await page.getByRole('link', { name: /Đăng ký tư vấn/i }).first().click()
    await expect(page).toHaveURL(/\/consultation$/)
  })
})

test.describe('Locale routing', () => {
  test('/vi redirects to the canonical unprefixed URL', async ({ page }) => {
    const response = await page.goto('/vi/areas')
    expect(response?.status()).toBe(200)
    expect(new URL(page.url()).pathname).toBe('/areas')
  })

  test('English locale serves under /en with correct lang', async ({ page }) => {
    await page.goto('/en')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('link', { name: /Book a consultation/i }).first()).toBeVisible()
  })

  test('language switcher moves between locales', async ({ page, isMobile }) => {
    await page.goto('/areas')

    // On small viewports the switcher lives inside the collapsed menu.
    if (isMobile) {
      await page.getByRole('button', { name: /Mở menu/i }).click()
    }

    await page.getByRole('link', { name: 'English', exact: true }).first().click()
    await expect(page).toHaveURL(/\/en\/areas$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('every page declares a canonical and hreflang alternates', async ({ page }) => {
    await page.goto('/areas')
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
    // vi, en and x-default.
    await expect(page.locator('link[rel="alternate"]')).toHaveCount(3)
  })
})

test.describe('Enquiry form', () => {
  test('shows validation errors and does not submit an empty form', async ({ page }) => {
    await page.goto('/consultation')

    await page.getByRole('button', { name: /Gửi thông tin/i }).click()

    // A localised error must appear, and the form must still be on screen.
    await expect(page.getByText(/Vui lòng nhập họ và tên/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /Gửi thông tin/i })).toBeVisible()
  })

  test('rejects a malformed phone number with a specific message', async ({ page }) => {
    await page.goto('/consultation')

    await page.getByLabel(/Họ và tên/i).fill('Nguyễn Văn A')
    await page.getByLabel(/Số điện thoại/i).fill('123')
    await page.getByRole('button', { name: /Gửi thông tin/i }).click()

    await expect(page.getByText(/Số điện thoại không hợp lệ/i)).toBeVisible()
  })

  test('submits successfully and confirms receipt', async ({ page }) => {
    await page.goto('/consultation')

    await page.getByLabel(/Họ và tên/i).fill('Trần Thị B')
    await page.getByLabel(/Số điện thoại/i).fill('0912345678')
    await page.getByLabel(/^Email/i).fill('tran.b@example.com')
    await page.getByLabel(/Nội dung cần trao đổi/i).fill('Tôi muốn tìm hiểu khoá giao tiếp.')

    /**
     * Click until the POST actually leaves the browser.
     *
     * The submit handler only exists once the form has hydrated. Under a full
     * parallel run the click can land first and is then silently swallowed —
     * no request, no error, the form just sits there.
     *
     * An earlier version waited for `networkidle` before clicking. That is the
     * wrong tool and caused the very hang it was meant to prevent: Playwright
     * discourages it precisely because under concurrent load the network may
     * never go quiet for 500ms, so the wait burns the entire test timeout and
     * the failure reads as a broken form rather than a busy machine.
     *
     * Retrying a real click is bounded, needs no guess about hydration timing,
     * and cannot hang. The success view replaces the form on the first
     * accepted submission, so the loop stops rather than double-submitting.
     */
    const submitButton = page.getByRole('button', { name: /Gửi thông tin/i })
    const isLeadPost = (response: import('@playwright/test').Response) =>
      response.url().includes('/api/leads') && response.request().method() === 'POST'

    let response: import('@playwright/test').Response | null = null
    for (let attempt = 0; attempt < 5 && !response; attempt += 1) {
      if (!(await submitButton.isVisible())) break
      const pending = page.waitForResponse(isLeadPost, { timeout: 5_000 }).catch(() => null)
      await submitButton.click()
      response = await pending
    }

    expect(response, 'the form never issued a POST to /api/leads').not.toBeNull()
    expect(response!.status(), 'the enquiry endpoint rejected a valid submission').toBe(201)

    await expect(page.getByText(/Đã nhận được thông tin của bạn/i)).toBeVisible({ timeout: 15_000 })
  })
})

test.describe('Content pages', () => {
  test('article renders body prose and metadata', async ({ page }) => {
    await page.goto('/resources')
    await page.getByRole('link', { name: /phụ âm cuối/i }).first().click()

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('article p').first()).toBeVisible()
    // Scoped to the FIRST article: the "more writing" cards below are also
    // <article> elements and each renders its own <time>.
    await expect(page.locator('article').first().locator('time')).toHaveCount(1)
  })

  test('planned program is labelled as in development, not bookable', async ({ page }) => {
    await page.goto('/programs/dao-tao-doanh-nghiep')
    await expect(page.getByText(/Đang phát triển/i).first()).toBeVisible()
  })

  test('unknown URL returns a 404 page', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page.getByText(/Không tìm thấy trang/i)).toBeVisible()
  })
})

test.describe('Structured data', () => {
  test('course page emits valid Course and Breadcrumb JSON-LD', async ({ page }) => {
    await page.goto('/courses/tieng-anh-giao-tiep')

    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
    expect(blocks.length).toBeGreaterThan(0)

    const parsed = blocks.flatMap((block) => {
      const data = JSON.parse(block)
      return Array.isArray(data) ? data : [data]
    })

    const types = parsed.map((item) => item['@type'])
    expect(types).toContain('Course')
    expect(types).toContain('BreadcrumbList')
    expect(types).toContain('EducationalOrganization')

    // A fabricated rating would be a false claim; assert we never emit one.
    expect(JSON.stringify(parsed)).not.toContain('aggregateRating')
  })
})

test.describe('Three business areas', () => {
  const areas = [
    { path: '/areas/giao-duc-ngon-ngu', name: /Giáo dục Ngôn ngữ/i, operating: true },
    { path: '/areas/tu-van-du-hoc', name: /Tư vấn Du học/i, operating: false },
    { path: '/areas/phat-trien-giao-duc', name: /Phát triển Giáo dục/i, operating: false },
  ]

  for (const area of areas) {
    test(`${area.path} is a complete page, not a placeholder`, async ({ page }) => {
      await page.goto(area.path)

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(area.name)

      // "In development" must not mean "unfinished". Every area page needs
      // substantive content and its own programs.
      const headings = await page.locator('h2').count()
      expect(headings, 'area page should have several content sections').toBeGreaterThan(2)

      const paragraphs = await page.locator('p').count()
      expect(paragraphs, 'area page should have real prose').toBeGreaterThan(8)

      await expect(page.getByRole('link', { name: /Tìm hiểu lĩnh vực|Xem chi tiết/i }).first().or(
        page.locator('article').first(),
      )).toBeVisible()
    })
  }

  test('non-operating areas never invite immediate enrolment', async ({ page }) => {
    for (const path of ['/areas/tu-van-du-hoc', '/areas/phat-trien-giao-duc']) {
      await page.goto(path)
      // "Đăng ký ngay" would promise something TAG cannot deliver today.
      await expect(page.getByText(/Đăng ký ngay/i)).toHaveCount(0)
      await expect(page.getByText(/Đang phát triển/i).first()).toBeVisible()
    }
  })
})

test.describe('Status system', () => {
  test('each status renders its own label and call to action', async ({ page }) => {
    // active
    await page.goto('/programs/tieng-anh')
    await expect(page.getByText(/Đang tuyển sinh/i).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Đăng ký tư vấn/i }).first()).toBeVisible()

    // coming_soon
    await page.goto('/programs/tieng-trung')
    await expect(page.getByText(/Sắp ra mắt/i).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Nhận thông tin khi triển khai/i }).first()).toBeVisible()

    // in_development
    await page.goto('/programs/dao-tao-doanh-nghiep')
    await expect(page.getByText(/Đang phát triển/i).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Đăng ký quan tâm/i }).first()).toBeVisible()
  })
})

test.describe('Areas navigation', () => {
  test('desktop dropdown opens, lists all three areas, and closes on Escape', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Dropdown is desktop-only; mobile uses the inline panel.')
    await page.goto('/')

    const toggle = page.getByRole('button', { name: /Lĩnh vực/i })
    await toggle.click()
    await expect(page.locator('#areas-menu')).toBeVisible()

    for (const name of [/Giáo dục Ngôn ngữ/, /Tư vấn Du học/, /Phát triển Giáo dục/]) {
      await expect(page.locator('#areas-menu').getByRole('link', { name }).first()).toBeVisible()
    }

    await page.keyboard.press('Escape')
    await expect(page.locator('#areas-menu')).toHaveCount(0)
    await expect(toggle).toBeFocused()
  })
})

test.describe('Article reading experience', () => {
  test('long-form article uses a measured column, not the full window width', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'The two-column composition is a large-desktop layout.')
    await page.setViewportSize({ width: 1600, height: 1000 })
    await page.goto('/resources/cach-chon-trung-tam-tieng-anh-phu-hop')

    // The reading column must stay in the range a person can actually track a
    // line across. This regressed once in the other direction — a 608px column
    // on a 1920 screen — and the fix must not overshoot into full-bleed text.
    const width = await page
      .locator('article p')
      .first()
      .evaluate((node) => node.getBoundingClientRect().width)
    expect(width).toBeGreaterThan(680)
    expect(width).toBeLessThan(900)
  })

  test('an article with enough sections gets a working table of contents', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'The contents rail is shown from 1280px up.')
    await page.setViewportSize({ width: 1600, height: 1000 })
    await page.goto('/resources/cach-chon-trung-tam-tieng-anh-phu-hop')

    const contents = page.getByRole('navigation', { name: /Nội dung bài viết/i })
    await expect(contents).toBeVisible()

    // Every entry must resolve to a heading that exists on the page: a contents
    // list generated by a second, slightly different parse is a link to nowhere.
    const hrefs = await contents.getByRole('link').evaluateAll((links) =>
      links.map((link) => link.getAttribute('href') ?? ''),
    )
    expect(hrefs.length).toBeGreaterThanOrEqual(3)
    for (const href of hrefs) {
      await expect(page.locator(href)).toHaveCount(1)
    }
  })
})

test.describe('Resources topic filter', () => {
  test('filters to a real, linkable, prerendered URL', async ({ page }) => {
    await page.goto('/resources')
    await page.getByRole('link', { name: 'Du học', exact: true }).click()

    await expect(page).toHaveURL(/\/resources\/topic\/study-abroad$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Du học')

    // Reloading a filtered view must work without client JavaScript having run.
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Du học')
  })
})

test.describe('Brand assets', () => {
  test('favicon, app icon, manifest and social card all resolve', async ({ page, request }) => {
    await page.goto('/')

    for (const selector of [
      'link[rel="icon"][type="image/svg+xml"]',
      'link[rel="icon"][type="image/png"]',
      'link[rel="apple-touch-icon"]',
      'link[rel="manifest"]',
    ]) {
      const href = await page.locator(selector).first().getAttribute('href')
      expect(href, selector).toBeTruthy()
      const response = await request.get(href as string)
      expect(response.status(), `${selector} -> ${href}`).toBe(200)
    }

    // The card lives outside the [locale] segment and must not be redirected —
    // social crawlers routinely do not follow redirects for images.
    const card = await request.get('/opengraph-image', { maxRedirects: 0 })
    expect(card.status()).toBe(200)
    expect(card.headers()['content-type']).toContain('image/png')
  })
})

test.describe('Enquiry form context', () => {
  test('a program CTA preselects that program in the form', async ({ page }) => {
    await page.goto('/programs/tu-van-lo-trinh-du-hoc')
    await page.getByRole('link', { name: /Đăng ký quan tâm/i }).first().click()

    await expect(page).toHaveURL(/\/consultation\?interest=program:study-abroad-advisory/)
    await expect(page.getByLabel(/Bạn quan tâm đến/i)).toHaveValue(
      'program:study-abroad-advisory',
    )
  })

  test('an unknown interest value falls back to the neutral default', async ({ page }) => {
    await page.goto('/consultation?interest=program:does-not-exist')
    await expect(page.getByLabel(/Bạn quan tâm đến/i)).toHaveValue('general')
  })
})

test.describe('FAQ page', () => {
  test('groups questions by topic and expands them', async ({ page }) => {
    await page.goto('/faq')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    const groups = await page.locator('section[id^="faq-"]').count()
    expect(groups).toBeGreaterThan(3)

    const first = page.locator('details').first()
    await first.locator('summary').click()
    await expect(first).toHaveAttribute('open', '')
  })
})

test.describe('Demo content containment', () => {
  test('no placeholder markers leak into rendered pages', async ({ page }) => {
    for (const path of ['/', '/areas', '/teachers', '/programs/tieng-anh', '/faq']) {
      await page.goto(path)
      const body = await page.locator('body').innerText()
      expect(body, `${path} leaks a marker`).not.toMatch(/PLACEHOLDER|Lorem ipsum|TODO|isDemo/i)
    }
  })
})
