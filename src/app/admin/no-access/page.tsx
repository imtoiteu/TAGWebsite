import { SignOutButton } from '@clerk/nextjs'
import { GateLayout } from '@/components/admin/GateLayout'
import { adminRoutes } from '@/lib/admin/routes'
import { resolveAdminAccess } from '@/lib/admin/session'

export const metadata = { title: 'Chưa có quyền truy cập' }
export const dynamic = 'force-dynamic'

/**
 * Signed into Clerk, but not an administrator of this application.
 *
 * This is the screen that makes it safe for the Clerk instance to allow sign-up
 * at all. An account is proof of an email address and nothing else; authority
 * comes from a row in `admin_users` that somebody with `users:manage` created.
 *
 * The email is shown back deliberately. The commonest cause of landing here is
 * signing in with a personal address when the invitation went to a work one,
 * and seeing which address arrived is the whole diagnosis.
 */
export default async function NoAccessPage() {
  const access = await resolveAdminAccess()
  const email = access.state === 'no-account' ? access.email : null

  return (
    <GateLayout
      title="Tài khoản chưa được cấp quyền"
      footer={
        <SignOutButton redirectUrl={adminRoutes.signIn}>
          <button
            type="button"
            className="min-h-9 rounded-sm bg-surface px-3.5 text-sm font-semibold text-ink-900 ring-1 ring-inset ring-lilac-600 hover:bg-lilac-100"
          >
            Đăng xuất và thử email khác
          </button>
        </SignOutButton>
      }
    >
      <p>
        Bạn đã đăng nhập thành công, nhưng địa chỉ này chưa được cấp quyền vào cổng quản trị TAG.
      </p>

      {email ? (
        <p className="rounded-sm bg-surface-muted px-3 py-2">
          Bạn đang đăng nhập bằng <span className="font-medium text-ink-900">{email}</span>.
        </p>
      ) : (
        <p className="rounded-sm bg-warning-50 px-3 py-2 text-warning-900">
          Tài khoản của bạn chưa có địa chỉ email nào được xác thực. Hãy xác thực email trước, sau
          đó đăng nhập lại.
        </p>
      )}

      <p>
        Hãy nhờ chủ tài khoản mời chính địa chỉ email này trong mục <strong>Tài khoản</strong>. Ngay
        khi được mời, bạn chỉ cần tải lại trang.
      </p>
    </GateLayout>
  )
}
