import Link from 'next/link'
import type { ReactNode } from 'react'
import { BrandMark } from '@/components/brand/BrandMark'

/**
 * The frame for every unauthenticated screen: sign-in and the three denials.
 *
 * These pages sit outside the `(portal)` route group and therefore outside its
 * layout, which is deliberate — `requireAdmin` redirects here, so a page in this
 * set must never itself run the guard, or a refused visitor bounces between two
 * URLs forever.
 *
 * Every one of them offers a way back to the public site. Somebody who cannot
 * get in should not be left on a dead end.
 */
export function GateLayout({
  title,
  children,
  footer,
}: {
  title: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-center gap-2.5">
          <BrandMark className="size-9" />
          <span className="text-base font-semibold tracking-tight text-ink-950">Quản trị TAG</span>
        </div>

        <div className="rounded-sm border border-border bg-surface p-6 shadow-raise sm:p-8">
          <h1 className="text-xl font-semibold tracking-tight text-ink-950">{title}</h1>
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-ink-700">{children}</div>
          {footer ? <div className="mt-6 border-t border-border pt-4">{footer}</div> : null}
        </div>

        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-ink-600 hover:text-primary-ink hover:underline">
            ← Về trang chủ thaianhgiang.vn
          </Link>
        </p>
      </div>
    </div>
  )
}
