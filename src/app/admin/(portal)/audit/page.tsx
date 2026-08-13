import {
  DatabaseUnavailable,
  EmptyState,
  PageHeader,
  TableScroll,
  Td,
  Th,
} from '@/components/admin/ui'
import { listAuditEvents } from '@/lib/admin/audit'
import { describeAuditEvent } from '@/lib/admin/audit-copy'
import { formatDateTime } from '@/lib/admin/format'
import { requirePermission } from '@/lib/admin/guard'
import { adminRoutes } from '@/lib/admin/routes'
import { tryQuery } from '@/lib/admin/safe'
import Link from 'next/link'

export const metadata = { title: 'Nhật ký hoạt động' }

const RECENT_LIMIT = 200

export default async function AuditPage() {
  await requirePermission('audit:read')

  const result = await tryQuery(() => listAuditEvents({ limit: RECENT_LIMIT }))
  if (!result.ok) {
    return (
      <>
        <PageHeader title="Nhật ký hoạt động" />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const events = result.data

  return (
    <>
      <PageHeader
        title="Nhật ký hoạt động"
        description={
          // The limit, not a count — saying "200 thao tác gần nhất" above a
          // list of eleven reads as though 189 rows failed to load.
          events.length < RECENT_LIMIT
            ? `${events.length} thao tác của nhân sự trong cổng quản trị.`
            : `${RECENT_LIMIT} thao tác gần nhất của nhân sự trong cổng quản trị.`
        }
      />

      {events.length === 0 ? (
        <EmptyState title="Chưa có thao tác nào được ghi lại" />
      ) : (
        <TableScroll label="Nhật ký hoạt động">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <Th>Thời điểm</Th>
                <Th>Người thực hiện</Th>
                <Th>Nội dung</Th>
                <Th>Đối tượng</Th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <Td className="whitespace-nowrap tabular-nums text-ink-600">
                    {formatDateTime(event.createdAt)}
                  </Td>
                  <Td>
                    <span className="block font-medium text-ink-900">{event.actorName}</span>
                    <span className="mt-0.5 block text-xs text-ink-500">{event.actorEmail}</span>
                  </Td>
                  <Td>{describeAuditEvent(event)}</Td>
                  <Td>
                    {/*
                      A deleted enquiry still has an audit row and no page to
                      link to. The link is rendered anyway — following it to a
                      404 is a clearer answer than a bare id, and confirms the
                      record really is gone.
                    */}
                    {event.subjectType === 'enquiry' && event.subjectId ? (
                      <Link
                        href={adminRoutes.enquiry(event.subjectId)}
                        className="text-primary-ink hover:underline"
                      >
                        Liên hệ
                      </Link>
                    ) : (
                      <span className="text-ink-500">
                        {event.subjectType === 'admin_user' ? 'Tài khoản' : 'Hệ thống'}
                      </span>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      )}
    </>
  )
}
