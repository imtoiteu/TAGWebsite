'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/cn'
import { adminNav, isNavItemActive, type AdminNavItem } from './nav'

/**
 * The primary navigation.
 *
 * A client component only because it needs `usePathname` to mark the current
 * section. The items themselves are filtered on the server, so the browser
 * never receives a link the signed-in administrator is not allowed to follow.
 */
export function AdminNav({ items }: { items: readonly AdminNavItem[] }) {
  const pathname = usePathname()

  return (
    <nav aria-label="Khu vực quản trị">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {items.map((item) => {
          const active = isNavItemActive(item, pathname)
          return (
            <li key={item.href} className="shrink-0 lg:shrink">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'block rounded-sm px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-white'
                    : 'text-ink-700 hover:bg-lilac-100 hover:text-ink-950',
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export { adminNav }
