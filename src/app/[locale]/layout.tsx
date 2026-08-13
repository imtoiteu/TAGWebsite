import { getSettings } from '@/lib/settings/store'
import type { Metadata, Viewport } from 'next'
import { Be_Vietnam_Pro, Newsreader } from 'next/font/google'
import { notFound } from 'next/navigation'
import '../globals.css'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { JsonLd } from '@/components/JsonLd'
import { PlaceholderNotice } from '@/components/PlaceholderNotice'
import { DraftNotice } from '@/components/DraftNotice'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getContent } from '@/lib/content/source'
import { statusPresentation } from '@/lib/status'
import { routes } from '@/lib/routes'
import { isLocale, locales, localeTags, type Locale } from '@/lib/i18n/config'
import { brandIcons, manifestUrl, organizationJsonLd } from '@/lib/seo'
import { f, siteUrl } from '@/lib/site-config'

/**
 * Fonts are loaded through `next/font`, which downloads and self-hosts them at
 * build time. That removes the render-blocking request to Google, eliminates a
 * third-party origin from the CSP, and lets Next inline the `@font-face` rules
 * with a matched fallback so there is no layout shift when they swap in.
 *
 * The `vietnamese` subset is mandatory: without it, diacritics fall back to a
 * system font and headings render with visibly mismatched glyphs.
 */
const newsreader = Newsreader({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-newsreader',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
})

/**
 * 800 is added for this experiment: headings moved from the serif to this
 * face at extrabold, which is where most of the new energy comes from. It is
 * one extra weight over the wire (~14 kB for the Vietnamese + Latin subsets)
 * and it replaces the three Newsreader weights on every page that has no
 * article prose, so the typical page is lighter, not heavier.
 */
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-be-vietnam',
  weight: ['400', '500', '600', '700', '800'],
})

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

/** How many programs each pillar shows in the areas menu. See `areaNav` below. */
const MENU_PROGRAM_LIMIT = 3

/**
 * `themeColor` is the lavender canvas rather than the magenta accent: on mobile
 * it tints the browser chrome, and matching the page makes the chrome continuous
 * with the site instead of a magenta band above it.
 *
 * Next's Viewport API takes a literal, so this is one of only two hex values
 * outside `globals.css` — the other is the OG card, which renders through
 * Satori and cannot read CSS variables. Both must track `--color-canvas`.
 */
export const viewport: Viewport = {
  themeColor: '#fffbf5',
  colorScheme: 'light',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}

  const isVi = locale === 'vi'
  const settings = await getSettings()
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: isVi
        ? `${f(settings.brandNameFull)} — Giáo dục và Phát triển Đào tạo`
        : `${f(settings.brandNameFull)} — Educational Development and Services`,
      template: `%s | ${f(settings.brandName)}`,
    },
    description: isVi
      ? 'Công ty giáo dục và phát triển đào tạo. Chương trình tiếng Anh theo chuẩn CEFR, lớp quy mô nhỏ, kiểm tra trình độ và tư vấn lộ trình miễn phí.'
      : 'An educational development and services company. CEFR-aligned English programs, small classes, and a free placement assessment and pathway consultation.',
    applicationName: f(settings.brandNameFull),
    authors: [{ name: f(settings.legalNameEn) }],
    formatDetection: { telephone: false },
    // Declared here rather than relying on the `app/icon.tsx` file convention:
    // that convention injects into the head of the layout it sits beside, and
    // the root layout is this file, inside `[locale]`. See `lib/seo.ts`.
    icons: brandIcons,
    manifest: manifestUrl,
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const typedLocale = locale as Locale
  const dict = getDictionary(typedLocale)

  // The areas menu is resolved on the server and passed to the client Header,
  // so the navigation reflects real content without shipping the content layer
  // to the browser.
  //
  // Programs are capped at MENU_PROGRAM_LIMIT. Navigation should explain the
  // shape of the company, not mirror the content database — and the columns are
  // only legible as three equal pillars if they are the same height. Programs
  // arrive sorted by status, so the cap keeps what a visitor can act on today
  // and drops the tail; the area page lists everything.
  const content = await getContent()
  const areaNav = content.getAreas().map((area) => {
    const programs = content.getProgramsByArea(area.id)
    return {
      href: routes.area(typedLocale, area.slug[typedLocale]),
      label: area.name[typedLocale],
      description: area.tagline[typedLocale],
      status: content.isAreaActive(area.id) ? dict.common.availableNow : dict.common.inDevelopment,
      isActive: content.isAreaActive(area.id),
      total: programs.length,
      programs: programs.slice(0, MENU_PROGRAM_LIMIT).map((program) => ({
        href: routes.program(typedLocale, program.slug[typedLocale]),
        label: program.name[typedLocale],
        status: statusPresentation(program.status, typedLocale).label,
        isOperating: statusPresentation(program.status, typedLocale).isOperating,
      })),
    }
  })

  return (
    <html
      lang={localeTags[typedLocale]}
      className={`${newsreader.variable} ${beVietnamPro.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#main" className="skip-link rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
          {dict.common.skipToContent}
        </a>
        <DraftNotice />
        <PlaceholderNotice />
        <Header locale={typedLocale} areaNav={areaNav} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer locale={typedLocale} />
        <JsonLd data={await organizationJsonLd(typedLocale)} />
      </body>
    </html>
  )
}
