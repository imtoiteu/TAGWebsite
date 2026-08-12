'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { GlobeIcon } from '@/components/icons'
import { cn } from '@/lib/cn'
import { localeNames, localePath, locales, stripLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'

/**
 * Switches locale while staying on the equivalent page.
 *
 * Content slugs differ per locale (`/courses/tieng-anh-giao-tiep` vs
 * `/courses/english-communication`), and this component cannot resolve one to
 * the other — it has only the URL. So detail pages pass `slugOverrides`, built
 * server-side from the content entry. Without an override the switcher falls
 * back to the section index, which is the correct behaviour: it is better to
 * land on `/courses` than on a 404.
 */
export function LanguageSwitcher({
  locale,
  slugOverrides,
  className,
  onNavigate,
}: {
  locale: Locale
  slugOverrides?: Partial<Record<Locale, string>>
  className?: string
  /** Lets the mobile header dismiss its panel when a locale link is used. */
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const dict = getDictionary(locale)
  const { path } = stripLocale(pathname)

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <GlobeIcon className="mr-1 size-4 text-ink-400" />
      <span className="sr-only">{dict.common.switchLanguage}</span>
      {locales.map((target, index) => {
        const isCurrent = target === locale
        const targetPath = slugOverrides?.[target] ?? path
        return (
          <span key={target} className="flex items-center">
            {index > 0 ? (
              <span aria-hidden="true" className="mx-1 text-ink-300">
                /
              </span>
            ) : null}
            <Link
              href={localePath(target, targetPath)}
              hrefLang={target}
              onClick={onNavigate}
              aria-current={isCurrent ? 'true' : undefined}
              /* Below `sm` only the two-letter code is visible, which would
                 leave the accessible name as "EN". The label keeps the name
                 stable and meaningful at every viewport. */
              aria-label={localeNames[target]}
              className={cn(
                'rounded-sm px-1 py-0.5 text-sm transition-colors',
                isCurrent
                  ? 'font-semibold text-ink-900'
                  : 'text-ink-500 hover:text-magenta-700 underline-offset-4 hover:underline',
              )}
            >
              {/* Short code on small screens, full name where there is room. */}
              <span className="sm:hidden">{target.toUpperCase()}</span>
              <span className="hidden sm:inline">{localeNames[target]}</span>
            </Link>
          </span>
        )
      })}
    </div>
  )
}
