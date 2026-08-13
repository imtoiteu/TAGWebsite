import { SignOutButton } from '@clerk/nextjs'
import Link from 'next/link'
import { BrandMark } from '@/components/brand/BrandMark'
import { adminRoutes } from '@/lib/admin/routes'
import { can, roleLabels } from '@/lib/admin/permissions'
import type { AdminIdentity } from '@/lib/admin/session'
import { AdminNav } from './AdminNav'
import { adminNav } from './nav'

/**
 * The signed-in chrome: brand, navigation, current user, sign out.
 *
 * Navigation items are filtered here, on the server, against the
 * administrator's role — so a consultant's browser never receives a link to the
 * accounts screen. The pages themselves still check their own permission; this
 * only keeps the interface honest about what is available.
 */
export function AdminShell({
  admin,
  children,
}: {
  admin: AdminIdentity
  children: React.ReactNode
}) {
  const items = adminNav.filter((item) => !item.permission || can(admin.role, item.permission))

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <a
        href="#admin-main"
        className="skip-link rounded-sm bg-primary px-4 py-2 text-sm font-semibold text-white"
      >
        Tới nội dung chính
      </a>

      <header className="border-b border-border bg-surface lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-4 px-5 py-4 lg:flex-col lg:items-stretch lg:gap-6 lg:px-4">
          <Link
            href={adminRoutes.dashboard}
            className="flex items-center gap-2.5 text-ink-950"
            aria-label="Trang tổng quan quản trị"
          >
            <BrandMark className="size-8 shrink-0" />
            <span className="text-sm font-semibold tracking-tight">Quản trị TAG</span>
          </Link>

          <div className="hidden lg:block">
            <AdminNav items={items} />
          </div>

          {/* Pushed to the bottom of the sidebar on desktop, inline on mobile. */}
          <div className="lg:mt-auto lg:border-t lg:border-border lg:pt-4">
            <p className="truncate text-sm font-medium text-ink-900" title={admin.email}>
              {admin.displayName}
            </p>
            <p className="mt-0.5 text-xs text-ink-500">{roleLabels[admin.role].name}</p>
            <SignOutButton redirectUrl={adminRoutes.signIn}>
              <button
                type="button"
                className="mt-2 min-h-9 rounded-sm px-2 text-sm font-medium text-primary-ink transition-colors hover:bg-magenta-50"
              >
                Đăng xuất
              </button>
            </SignOutButton>
          </div>
        </div>

        <div className="border-t border-border px-5 py-2 lg:hidden">
          <AdminNav items={items} />
        </div>
      </header>

      <main id="admin-main" className="min-w-0 flex-1 px-5 py-8 lg:px-8 lg:py-10">
        {children}
      </main>
    </div>
  )
}
