import { SignIn } from '@clerk/nextjs'
import { BrandMark } from '@/components/brand/BrandMark'
import Link from 'next/link'
import { adminRoutes } from '@/lib/admin/routes'

export const metadata = { title: 'Đăng nhập' }

/**
 * Sign-in.
 *
 * The optional catch-all segment (`[[...sign-in]]`) is required by Clerk: the
 * component drives multi-step flows — verification codes, second factors,
 * password reset — as sub-paths of this route, and without it those steps 404.
 *
 * Clerk's own component rather than a hand-built form, so password handling,
 * rate limiting, verification and MFA are its problem and not ours. It is
 * themed to the site's tokens rather than left on Clerk's defaults, because a
 * sign-in page that looks like a different product is the one screen where
 * somebody is deciding whether to trust the page with a password.
 *
 * Signing in successfully proves identity and nothing more. Authority is
 * decided afterwards, from `admin_users` — see `lib/admin/session.ts`.
 */
export default function AdminSignInPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-16">
      <div className="mb-8 flex items-center justify-center gap-2.5">
        <BrandMark className="size-9" />
        <span className="text-base font-semibold tracking-tight text-ink-950">Quản trị TAG</span>
      </div>

      <SignIn
        // Land on the dashboard, not on the public site.
        fallbackRedirectUrl={adminRoutes.dashboard}
        signUpUrl={adminRoutes.noAccess}
        /**
         * Values are literal hex rather than `var(--color-…)` because Clerk
         * derives scales from them (hover, disabled, focus ring) and needs a
         * parseable colour, not a custom property it would have to resolve.
         * They therefore have to track `globals.css` by hand — which is why
         * `npm run contrast:report` covers this pairing too.
         *
         * Variable names are Clerk v7's: `colorText` and `colorInputBackground`
         * were renamed in Core 3 and are silently ignored under the old spelling.
         */
        appearance={{
          variables: {
            colorPrimary: '#e00049',
            colorForeground: '#18171b',
            colorMutedForeground: '#6b666f',
            colorBackground: '#ffffff',
            colorInput: '#ffffff',
            colorInputForeground: '#18171b',
            colorBorder: '#e0dce6',
            colorDanger: '#c33127',
            colorSuccess: '#256f3b',
            colorWarning: '#b47c0c',
            borderRadius: '0.125rem',
            fontFamily: 'var(--font-be-vietnam), ui-sans-serif, system-ui, sans-serif',
          },
          elements: {
            card: 'shadow-raise border border-border',
            /**
             * Removes the "Không có tài khoản? Đăng ký" row.
             *
             * Accounts here are invite-only — `session.ts` binds a Clerk account
             * to an `admin_users` row created by an owner — so inviting a
             * stranger to sign up offers them a road to nowhere.
             *
             * A style object rather than a `hidden` class: Clerk ships its own
             * stylesheet in a cascade layer that wins against a utility class,
             * which is why the first attempt at this had no effect. Only the
             * sign-up row is hidden; `footer` itself still carries the "Secured
             * by Clerk" attribution the free plan requires.
             */
            footerAction: { display: 'none' },
          },
        }}
      />

      <p className="mt-6 max-w-sm text-center text-sm text-ink-600">
        Chỉ dành cho nhân sự TAG. Nếu bạn cần quyền truy cập, hãy liên hệ chủ tài khoản.
      </p>

      <p className="mt-4 text-center text-sm">
        <Link href="/" className="text-ink-600 hover:text-primary-ink hover:underline">
          ← Về trang chủ thaianhgiang.vn
        </Link>
      </p>
    </div>
  )
}
