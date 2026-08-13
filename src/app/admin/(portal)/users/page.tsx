import {
  InviteUserForm,
  RemoveUserForm,
  RoleForm,
  StatusToggleForm,
} from '@/components/admin/UserRows'
import {
  DatabaseUnavailable,
  PageHeader,
  Panel,
  TableScroll,
  Td,
  Th,
} from '@/components/admin/ui'
import { Badge } from '@/components/ui/Badge'
import { formatDateTime } from '@/lib/admin/format'
import { requirePermission } from '@/lib/admin/guard'
import { roleLabels, roleOrder } from '@/lib/admin/permissions'
import { tryQuery } from '@/lib/admin/safe'
import { listAdminUsers } from '@/lib/admin/users'

export const metadata = { title: 'Tài khoản' }

export default async function AdminUsersPage() {
  const admin = await requirePermission('users:manage')

  const result = await tryQuery(listAdminUsers)
  if (!result.ok) {
    return (
      <>
        <PageHeader title="Tài khoản quản trị" />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const users = result.data
  const activeOwners = users.filter((u) => u.role === 'owner' && u.status === 'active').length

  return (
    <>
      <PageHeader
        title="Tài khoản quản trị"
        description="Ai được vào cổng quản trị, và với quyền gì."
      />

      <Panel title="Mời tài khoản mới" className="mb-6">
        <InviteUserForm />
      </Panel>

      <TableScroll label="Tài khoản quản trị">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <Th>Người dùng</Th>
              <Th>Vai trò</Th>
              <Th>Trạng thái</Th>
              <Th>Đăng nhập gần nhất</Th>
              <Th>Thao tác</Th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isSelf = user.id === admin.id
              /**
               * The last remaining owner cannot be demoted, suspended or
               * removed — that would leave a portal nobody can administer, with
               * no way back short of editing the database by hand. The server
               * refuses it too (`LastOwnerError`); this stops the interface from
               * offering it.
               */
              const isLastOwner =
                user.role === 'owner' && user.status === 'active' && activeOwners === 1

              return (
                <tr key={user.id}>
                  <Td>
                    <span className="block font-medium text-ink-900">{user.displayName}</span>
                    <span className="mt-0.5 block text-xs text-ink-500">{user.email}</span>
                    {isSelf ? (
                      <span className="mt-1 inline-block text-xs font-medium text-primary-ink">
                        Đây là bạn
                      </span>
                    ) : null}
                  </Td>

                  <Td className="min-w-[13rem]">
                    <RoleForm
                      userId={user.id}
                      current={user.role}
                      disabled={isLastOwner || isSelf}
                    />
                    {isSelf ? (
                      <p className="mt-1 text-xs text-ink-500">
                        Bạn không thể tự đổi vai trò của mình.
                      </p>
                    ) : null}
                    {isLastOwner && !isSelf ? (
                      <p className="mt-1 text-xs text-ink-500">
                        Chủ tài khoản duy nhất còn hoạt động.
                      </p>
                    ) : null}
                  </Td>

                  <Td className="whitespace-nowrap">
                    {user.pending ? (
                      <Badge tone="notice">Chờ đăng nhập</Badge>
                    ) : user.status === 'active' ? (
                      <Badge tone="active" dot>
                        Đang hoạt động
                      </Badge>
                    ) : (
                      <Badge tone="neutral">Đã khoá</Badge>
                    )}
                  </Td>

                  <Td className="whitespace-nowrap tabular-nums text-ink-600">
                    {user.lastSeenAt ? formatDateTime(user.lastSeenAt) : '—'}
                  </Td>

                  <Td>
                    <div className="flex flex-wrap gap-2">
                      <StatusToggleForm
                        userId={user.id}
                        current={user.status}
                        disabled={isSelf || isLastOwner}
                      />
                      <RemoveUserForm
                        userId={user.id}
                        displayName={user.displayName}
                        disabled={isSelf || isLastOwner}
                      />
                    </div>
                  </Td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </TableScroll>

      <Panel title="Các vai trò" className="mt-8">
        <dl className="space-y-3">
          {roleOrder.map((role) => (
            <div key={role} className="grid gap-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-3">
              <dt className="text-sm font-semibold text-ink-900">{roleLabels[role].name}</dt>
              <dd className="text-sm text-ink-600">{roleLabels[role].description}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </>
  )
}
