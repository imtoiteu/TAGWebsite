import { SignOutButton } from '@clerk/nextjs'
import { GateLayout } from '@/components/admin/GateLayout'
import { adminRoutes } from '@/lib/admin/routes'

export const metadata = { title: 'Truy cập đã bị khoá' }
export const dynamic = 'force-dynamic'

/**
 * A withdrawn account.
 *
 * Separate from "no access" on purpose. These are different facts about the
 * world — one person was never granted access, the other had it taken away —
 * and telling somebody the second thing when the first is true (or the reverse)
 * sends them to the wrong colleague with the wrong question.
 *
 * Suspension is preferred over deletion precisely so that this state exists:
 * the person's notes keep their name and their audit trail stays intact.
 */
export default function SuspendedPage() {
  return (
    <GateLayout
      title="Truy cập đã bị khoá"
      footer={
        <SignOutButton redirectUrl={adminRoutes.signIn}>
          <button
            type="button"
            className="min-h-9 rounded-sm bg-surface px-3.5 text-sm font-semibold text-ink-900 ring-1 ring-inset ring-lilac-600 hover:bg-lilac-100"
          >
            Đăng xuất
          </button>
        </SignOutButton>
      }
    >
      <p>
        Tài khoản của bạn tồn tại nhưng đã bị tạm khoá, nên hiện không truy cập được cổng quản trị.
      </p>
      <p>
        Nếu bạn cho rằng đây là nhầm lẫn, hãy liên hệ chủ tài khoản để mở lại quyền truy cập. Dữ
        liệu và ghi chú trước đây của bạn vẫn được giữ nguyên.
      </p>
    </GateLayout>
  )
}
