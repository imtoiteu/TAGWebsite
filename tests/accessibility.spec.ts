import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

/**
 * Automated accessibility checks.
 *
 * axe-core catches roughly a third to a half of real accessibility defects —
 * it cannot judge whether alt text is meaningful or whether a focus order makes
 * sense. The keyboard tests below cover some of what it misses, but neither
 * replaces manual testing with a screen reader before launch.
 */

const pages = [
  { name: 'home (vi)', path: '/' },
  { name: 'home (en)', path: '/en' },
  { name: 'areas index', path: '/areas' },
  { name: 'area: language education', path: '/areas/giao-duc-ngon-ngu' },
  { name: 'area: study abroad (developing)', path: '/areas/tu-van-du-hoc' },
  { name: 'area: educational development', path: '/areas/phat-trien-giao-duc' },
  { name: 'program: english (active)', path: '/programs/tieng-anh' },
  { name: 'program: chinese (coming soon)', path: '/programs/tieng-trung' },
  { name: 'program: study abroad service', path: '/programs/tu-van-lo-trinh-du-hoc' },
  { name: 'program: corporate training', path: '/programs/dao-tao-doanh-nghiep' },
  { name: 'program: interest-only', path: '/programs/phat-trien-chuong-trinh' },
  { name: 'faq', path: '/faq' },
  { name: 'course detail', path: '/courses/tieng-anh-giao-tiep' },
  { name: 'teachers', path: '/teachers' },
  { name: 'resources', path: '/resources' },
  { name: 'resources: topic index', path: '/resources/topic/study-abroad' },
  { name: 'article', path: '/resources/vi-sao-nguoi-viet-hay-nuot-phu-am-cuoi' },
  { name: 'about', path: '/about' },
  { name: 'contact', path: '/contact' },
  { name: 'consultation', path: '/consultation' },
  { name: 'privacy', path: '/privacy' },
]

for (const target of pages) {
  test(`${target.name} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(target.path)

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()

    // Print a readable summary before asserting, so a failure is diagnosable
    // from the test output alone.
    if (results.violations.length > 0) {
      console.error(
        `\n${target.path} violations:\n` +
          results.violations
            .map(
              (violation) =>
                `  [${violation.impact}] ${violation.id}: ${violation.help}\n` +
                violation.nodes.map((node) => `      ${node.html.slice(0, 120)}`).join('\n'),
            )
            .join('\n'),
      )
    }

    expect(results.violations).toEqual([])
  })
}

test.describe('Keyboard operation', () => {
  test('skip link is the first tab stop and moves focus to main', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')

    const skipLink = page.locator(':focus')
    await expect(skipLink).toHaveText(/Chuyển đến nội dung chính/i)

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
  })

  test('FAQ disclosures open with the keyboard', async ({ page }) => {
    await page.goto('/contact')

    const summary = page.locator('summary').first()
    await summary.focus()
    await page.keyboard.press('Enter')

    const details = page.locator('details').first()
    await expect(details).toHaveAttribute('open', '')
  })

  test('form controls all have accessible names', async ({ page }) => {
    await page.goto('/consultation')

    // Every visible control must expose a name; an unnamed field is unusable
    // with a screen reader.
    const controls = page.locator(
      'form input:not([type=hidden]), form select, form textarea',
    )
    const count = await controls.count()
    expect(count).toBeGreaterThan(0)

    for (let index = 0; index < count; index += 1) {
      const control = controls.nth(index)
      if (!(await control.isVisible())) continue
      const name = await control.evaluate((element) => {
        const id = element.getAttribute('id')
        const label = id ? document.querySelector(`label[for="${id}"]`) : null
        return (
          label?.textContent?.trim() ??
          element.getAttribute('aria-label') ??
          element.getAttribute('title') ??
          ''
        )
      })
      expect(name, `control ${index} has no accessible name`).not.toBe('')
    }
  })
})

test.describe('Mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('menu opens, is escapable, and returns focus to the toggle', async ({ page }) => {
    await page.goto('/')

    const toggle = page.getByRole('button', { name: /Mở menu/i })
    await expect(toggle).toBeVisible()
    await toggle.click()

    await expect(page.getByRole('button', { name: /Đóng menu/i })).toBeVisible()
    await expect(page.locator('#mobile-menu')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.locator('#mobile-menu')).toHaveCount(0)
    await expect(page.getByRole('button', { name: /Mở menu/i })).toBeFocused()
  })
})
