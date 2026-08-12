import type { Metadata } from 'next'
import { Be_Vietnam_Pro, Newsreader } from 'next/font/google'
import Link from 'next/link'
import './globals.css'

import { defaultLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { localeTags } from '@/lib/i18n/config'
import { routes } from '@/lib/routes'

/**
 * Global 404.
 *
 * A URL that matches no route never enters the `[locale]` segment, so
 * `[locale]/not-found.tsx` is not used for it and Next would otherwise render
 * its own unstyled default page. This convention renders the whole document,
 * which is why it repeats the font setup and `<html>` shell.
 *
 * It is served for unknown URLs in every locale, so it uses the default locale
 * and keeps the wording simple.
 */
const newsreader = Newsreader({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-newsreader',
  weight: ['400', '500', '600'],
})

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-be-vietnam',
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  title: 'Không tìm thấy trang | TAG',
  robots: { index: false, follow: false },
}

export default function GlobalNotFound() {
  const dict = getDictionary(defaultLocale)

  return (
    <html
      lang={localeTags[defaultLocale]}
      className={`${newsreader.variable} ${beVietnamPro.variable}`}
    >
      <body className="flex min-h-dvh flex-col bg-canvas text-ink-800 antialiased">
        <main className="flex flex-1 items-center">
          <div className="mx-auto w-full max-w-3xl px-5 py-24 sm:px-8">
            <p className="font-serif text-h1 font-medium text-magenta-700">404</p>
            <h1 className="mt-4 text-h1 font-medium text-ink-950">{dict.notFound.title}</h1>
            <p className="mt-5 text-lead text-ink-600">{dict.notFound.body}</p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Link
                href={routes.home(defaultLocale)}
                className="inline-flex min-h-12 items-center justify-center rounded-sm bg-primary px-7 py-3.5 font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                {dict.notFound.backHome}
              </Link>
              <Link
                href={routes.areas(defaultLocale)}
                className="inline-flex min-h-12 items-center justify-center rounded-sm bg-surface px-7 py-3.5 font-semibold text-ink-900 ring-1 ring-inset ring-lilac-600 transition-colors hover:bg-magenta-50 hover:text-magenta-800 hover:ring-magenta-400"
              >
                {dict.notFound.browsePrograms}
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  )
}
