import Link from 'next/link'
import { cn } from '@/lib/cn'
import { localePath, type Locale } from '@/lib/i18n/config'

export type Crumb = { name: string; path: string }

/**
 * Breadcrumb trail. The final item is the current page and is not a link;
 * it carries `aria-current="page"` instead.
 */
export function Breadcrumbs({
  items,
  locale,
  className,
  tone = 'light',
}: {
  items: Crumb[]
  locale: Locale
  className?: string
  tone?: 'light' | 'dark'
}) {
  const isDark = tone === 'dark'

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={item.path} className="flex items-center gap-2">
              {index > 0 ? (
                <span aria-hidden="true" className={isDark ? 'text-lilac-500' : 'text-ink-300'}>
                  /
                </span>
              ) : null}
              {isLast ? (
                <span
                  aria-current="page"
                  className={cn('font-medium', isDark ? 'text-white' : 'text-ink-800')}
                >
                  {item.name}
                </span>
              ) : (
                <Link
                  href={localePath(locale, item.path)}
                  className={cn(
                    'rounded-sm underline-offset-4 hover:underline',
                    isDark ? 'text-lilac-300 hover:text-white' : 'text-ink-500 hover:text-magenta-700',
                  )}
                >
                  {item.name}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
