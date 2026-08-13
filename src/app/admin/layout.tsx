import { ClerkProvider } from '@clerk/nextjs'
import { viVN } from '@clerk/localizations'
import type { Metadata, Viewport } from 'next'
import { Be_Vietnam_Pro } from 'next/font/google'
import '../globals.css'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THE ADMIN ROOT LAYOUT
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * This is a SECOND root layout. The app has no `app/layout.tsx`; the public
 * site's root is `app/[locale]/layout.tsx`, and this one is a sibling of it, so
 * the two render entirely separate documents and share nothing but the design
 * tokens in `globals.css`.
 *
 * That separation is the point:
 *
 *   • The public site stays statically prerendered with a strict CSP and no
 *     third-party scripts. Clerk's provider and its JavaScript exist only
 *     inside `/admin`, so a visitor reading an article downloads none of it and
 *     the site's privacy posture is unchanged.
 *   • The portal is free to be fully dynamic and JavaScript-heavy without
 *     costing the marketing site anything.
 *   • Neither can accidentally inherit the other's chrome. There is no code
 *     path where the public header appears above an enquiry table.
 *
 * The serif display face is deliberately not loaded here. It exists to give the
 * marketing site an editorial voice; a data table does not want one, and the
 * portal loads one font family instead of two.
 */

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-be-vietnam',
  weight: ['400', '500', '600', '700'],
})

/**
 * `noindex, nofollow` belt and braces. `robots.ts` already disallows `/admin`,
 * but robots.txt is a request and this is a directive — and a crawler that
 * reaches an admin URL from a pasted link never consults robots.txt for it.
 */
export const metadata: Metadata = {
  title: {
    default: 'Quản trị TAG',
    template: '%s | Quản trị TAG',
  },
  robots: { index: false, follow: false, nocache: true },
}

export const viewport: Viewport = {
  themeColor: '#f4f0f8',
  colorScheme: 'light',
}

/**
 * The name shown wherever Clerk refers to this application.
 *
 * Clerk interpolates `{{applicationName}}` from the Clerk instance, which the
 * Vercel integration names after the resource slug — so every screen in the
 * flow read "…đến tag-website-auth", including the sign-in card, the
 * new-device verification step and the emails Clerk sends.
 */
const APPLICATION_NAME = 'Quản trị TAG'

/**
 * Rewrites the token everywhere it appears, at any depth.
 *
 * Overriding the affected strings one at a time was the first attempt and it
 * does not hold: the slug surfaces in a dozen keys across sign-in, verification
 * and account screens, and a Clerk upgrade that adds a thirteenth would put the
 * slug back in front of staff with nothing to catch it. Rewriting the token
 * itself covers every string that exists now and every one added later.
 */
function withApplicationName<T>(value: T): T {
  if (typeof value === 'string') {
    return value.replace(/\{\{applicationName\}\}/g, APPLICATION_NAME) as T
  }
  if (Array.isArray(value)) return value.map(withApplicationName) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, inner]) => [key, withApplicationName(inner)]),
    ) as T
  }
  return value
}

const localization = withApplicationName({
  ...viVN,
  signIn: {
    ...viVN.signIn,
    start: {
      ...viVN.signIn?.start,
      title: 'Đăng nhập cổng quản trị',
      subtitle: 'Dành riêng cho nhân sự TAG.',
    },
  },
})

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider localization={localization}>
      <html lang="vi" className={beVietnamPro.variable} suppressHydrationWarning>
        <body className="min-h-dvh bg-canvas font-sans text-ink-800 antialiased">{children}</body>
      </html>
    </ClerkProvider>
  )
}
