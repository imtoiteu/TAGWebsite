import { getSettings } from '@/lib/settings/store'
import type { MetadataRoute } from 'next'
import { brand } from '@/lib/brand'
import { brandColors } from '@/lib/brand/palette.generated'
import { f } from '@/lib/site-config'

/**
 * Web app manifest.
 *
 * Vietnamese, because that is the default locale and the manifest is not
 * locale-negotiated — a single file describes the installed app.
 *
 * `display: 'browser'` rather than `standalone`: this is a marketing and
 * enrolment site, not an app. Claiming standalone would strip the browser
 * chrome from a site whose primary actions are a phone call and a form.
 *
 * Lives outside `[locale]` and is therefore **exempted from the locale proxy**
 * and linked explicitly from `lib/seo.ts`, for the same reason as the icons.
 */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const settings = await getSettings()
  return {
    name: f(settings.legalNameVi),
    short_name: f(settings.brandName),
    description:
      'Công ty dịch vụ và phát triển giáo dục: giáo dục ngôn ngữ, tư vấn du học và phát triển giáo dục.',
    lang: 'vi-VN',
    start_url: '/',
    scope: '/',
    display: 'browser',
    background_color: brandColors.canvas,
    theme_color: brandColors.canvas,
    icons: [
      {
        src: brand.assets.favicon,
        type: 'image/svg+xml',
        sizes: 'any',
        purpose: 'any',
      },
      { src: '/icon', type: 'image/png', sizes: '48x48' },
      { src: '/apple-icon', type: 'image/png', sizes: '180x180' },
    ],
  }
}
