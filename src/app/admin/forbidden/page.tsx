import Link from 'next/link'
import { GateLayout } from '@/components/admin/GateLayout'
import { getAdminOrNull } from '@/lib/admin/guard'
import { permissions, roleLabels, type Permission } from '@/lib/admin/permissions'
import { adminRoutes } from '@/lib/admin/routes'

export const metadata = { title: 'Không đủ quyền' }
export const dynamic = 'force-dynamic'

/**
 * Signed in as a real administrator, but the role does not hold the permission
 * the page needed.
 *
 * `requirePermission` passes the missing permission along in `?need=`. It is
 * echoed back only after being checked against the known list — reflecting an
 * arbitrary query parameter into the page is how a harmless error screen becomes
 * a way to put someone else's words on your domain.
 */
function knownPermission(value: string | undefined): Permission | null {
  return value && (permissions as readonly string[]).includes(value) ? (value as Permission) : null
}

const permissionDescriptions: Record<Permission, string> = {
  'enquiries:read': 'xem danh sách liên hệ',
  'enquiries:write': 'cập nhật trạng thái và ghi chú liên hệ',
  'enquiries:export': 'xuất danh sách liên hệ ra tệp',
  'enquiries:delete': 'xoá liên hệ',
  'content:read': 'xem nội dung website',
  'content:write': 'sửa nội dung website',
  'content:publish': 'xuất bản nội dung website',
  'content:delete': 'xoá vĩnh viễn nội dung website',
  'users:manage': 'quản lý tài khoản quản trị',
  'audit:read': 'xem nhật ký hoạt động',
}

export default async function ForbiddenPage({
  searchParams,
}: {
  searchParams: Promise<{ need?: string }>
}) {
  const { need } = await searchParams
  const permission = knownPermission(need)
  const admin = await getAdminOrNull()

  return (
    <GateLayout
      title="Không đủ quyền"
      footer={
        <Link
          href={adminRoutes.dashboard}
          className="inline-flex min-h-9 items-center rounded-sm bg-primary px-3.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Về trang tổng quan
        </Link>
      }
    >
      <p>
        {permission
          ? `Trang này cần quyền ${permissionDescriptions[permission]}.`
          : 'Bạn không có quyền mở trang này.'}
      </p>

      {admin ? (
        <p className="rounded-sm bg-surface-muted px-3 py-2">
          Vai trò hiện tại của bạn là{' '}
          <span className="font-medium text-ink-900">{roleLabels[admin.role].name}</span> —{' '}
          {roleLabels[admin.role].description}
        </p>
      ) : null}

      <p>Nếu bạn cần quyền này, hãy đề nghị chủ tài khoản thay đổi vai trò của bạn.</p>
    </GateLayout>
  )
}
