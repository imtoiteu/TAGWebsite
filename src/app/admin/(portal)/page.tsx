import Link from 'next/link'
import {
  DatabaseUnavailable,
  EmptyState,
  EnquiryStatusBadge,
  PageHeader,
  Panel,
  TableScroll,
  Td,
  Th,
  TimeCell,
} from '@/components/admin/ui'
import { requirePermission } from '@/lib/admin/guard'
import { formatDateTime, formatRelative } from '@/lib/admin/format'
import { adminRoutes, enquiryListHref } from '@/lib/admin/routes'
import { tryQuery } from '@/lib/admin/safe'
import { countByStatus, recentEnquiries } from '@/lib/enquiries/repository'
import { interestLabel } from '@/lib/enquiries/interest'
import { openStatuses, statusOrder, statusPresentation } from '@/lib/enquiries/status'

export const metadata = { title: 'Tổng quan' }

export default async function AdminDashboard() {
  const admin = await requirePermission('enquiries:read')

  const result = await tryQuery(async () => {
    const [counts, recent] = await Promise.all([countByStatus(), recentEnquiries(8)])
    return { counts, recent }
  })

  if (!result.ok) {
    return (
      <>
        <PageHeader title={`Xin chào, ${admin.displayName}`} />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const { counts, recent } = result.data
  const waiting = openStatuses.reduce((total, status) => total + counts[status], 0)
  const newest = recent[0]

  return (
    <>
      <PageHeader
        title={`Xin chào, ${admin.displayName}`}
        description={
          waiting === 0
            ? 'Không có liên hệ nào đang chờ xử lý.'
            : `${waiting} liên hệ đang chờ xử lý.`
        }
      />

      {/*
        One card per status, each a link into the filtered list. The count is the
        headline and the label sits under it, because the number is what somebody
        is scanning for when they open this page in the morning.
      */}
      {/* Two per row on a phone: five stacked cards push the actual list of
          enquiries below a full screen of scrolling. */}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statusOrder.map((status) => {
          const presentation = statusPresentation(status)
          return (
            <li key={status}>
              <Link
                href={enquiryListHref({ status, page: 1 })}
                className="block rounded-sm border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-muted"
              >
                <span className="block text-2xl font-semibold tabular-nums text-ink-950">
                  {counts[status]}
                </span>
                <span className="mt-1 block text-sm text-ink-600">{presentation.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>

      {newest ? (
        <p className="mt-4 text-sm text-ink-600">
          Liên hệ gần nhất: {formatRelative(newest.receivedAt)} ({formatDateTime(newest.receivedAt)}
          ).
        </p>
      ) : null}

      <Panel
        title="Liên hệ mới nhất"
        className="mt-8"
        description="Tám liên hệ gần nhất, không phụ thuộc trạng thái."
      >
        {recent.length === 0 ? (
          <EmptyState
            title="Chưa có liên hệ nào"
            description="Khi có người gửi form tư vấn trên website, liên hệ sẽ xuất hiện ở đây."
          />
        ) : (
          <TableScroll label="Liên hệ mới nhất">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <Th>Thời điểm</Th>
                  <Th>Họ tên</Th>
                  <Th>Điện thoại</Th>
                  <Th>Quan tâm</Th>
                  <Th>Trạng thái</Th>
                  <Th>Phụ trách</Th>
                </tr>
              </thead>
              <tbody>
                {recent.map((enquiry) => (
                  <tr key={enquiry.id} className="last:[&>td]:border-b-0">
                    <Td className="text-ink-600">
                      <TimeCell value={enquiry.receivedAt} />
                    </Td>
                    <Td className="whitespace-nowrap">
                      <Link
                        href={adminRoutes.enquiry(enquiry.id)}
                        className="font-medium text-primary-ink underline decoration-magenta-300 underline-offset-2 hover:decoration-magenta-600"
                      >
                        {enquiry.name}
                      </Link>
                    </Td>
                    <Td className="whitespace-nowrap tabular-nums">
                      <a href={`tel:${enquiry.phone}`} className="hover:text-primary-ink">
                        {enquiry.phone}
                      </a>
                    </Td>
                    <Td className="max-w-[18rem] truncate" title={interestLabel(enquiry.interest)}>
                      {interestLabel(enquiry.interest)}
                    </Td>
                    <Td className="whitespace-nowrap">
                      <EnquiryStatusBadge status={enquiry.status} />
                    </Td>
                    <Td className="text-ink-600">{enquiry.assignedToName ?? '—'}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}

        <p className="mt-4">
          <Link
            href={adminRoutes.enquiries}
            className="text-sm font-semibold text-primary-ink hover:underline"
          >
            Xem tất cả liên hệ →
          </Link>
        </p>
      </Panel>
    </>
  )
}
