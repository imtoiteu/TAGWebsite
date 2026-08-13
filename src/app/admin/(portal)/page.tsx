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
import { can } from '@/lib/admin/permissions'
import { listAuditEvents } from '@/lib/admin/audit'
import { describeAuditEvent } from '@/lib/admin/audit-copy'
import { formatDateTime, formatRelative } from '@/lib/admin/format'
import { adminRoutes, enquiryListHref } from '@/lib/admin/routes'
import { tryQuery } from '@/lib/admin/safe'
import { contentTypeList } from '@/lib/content/registry'
import { countDocuments, listDueScheduled, listPublishedDemoDocuments } from '@/lib/content/store'
import { countByStatus, recentEnquiries } from '@/lib/enquiries/repository'
import { getContent } from '@/lib/content/source'
import { interestLabel } from '@/lib/enquiries/interest'
import { openStatuses, statusOrder, statusPresentation } from '@/lib/enquiries/status'

export const metadata = { title: 'Tổng quan' }

export default async function AdminDashboard() {
  const admin = await requirePermission('enquiries:read')

  const canReadContent = can(admin.role, 'content:read')
  const canReadAudit = can(admin.role, 'audit:read')

  const content = await getContent()
  const result = await tryQuery(async () => {
    const [counts, recent, contentCounts, publishedDemo, activity, due] = await Promise.all([
      countByStatus(),
      recentEnquiries(8),
      // A consultant has no content permission, so the content widgets are not
      // rendered for them — and the queries behind them are not run either.
      // Hiding a panel while still paying for its query is the shape that makes
      // a dashboard slow for the people who get the least out of it.
      canReadContent ? countDocuments() : null,
      canReadContent ? listPublishedDemoDocuments() : null,
      canReadAudit ? listAuditEvents({ limit: 6 }) : null,
      canReadContent ? listDueScheduled() : null,
    ])
    return { counts, recent, contentCounts, publishedDemo, activity, due }
  })

  if (!result.ok) {
    return (
      <>
        <PageHeader title={`Xin chào, ${admin.displayName}`} />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const { counts, recent, contentCounts, publishedDemo, activity, due } = result.data
  const waiting = openStatuses.reduce((total, status) => total + counts[status], 0)
  const newest = recent[0]

  const contentTotals = contentCounts
    ? contentTypeList.map((definition) => ({
        definition,
        counts: contentCounts[definition.type],
      }))
    : []
  const totalDrafts = contentTotals.reduce((sum, entry) => sum + entry.counts.draft, 0)
  const totalPublished = contentTotals.reduce((sum, entry) => sum + entry.counts.published, 0)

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
                    <Td className="max-w-[18rem] truncate" title={interestLabel(content, enquiry.interest)}>
                      {interestLabel(content, enquiry.interest)}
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

      {/*
        Content state.
        Only two numbers are given headline treatment — what is live, and what
        is waiting unfinished — because those are the two an editor acts on.
        A per-type breakdown belongs on the content hub, one click away, not
        here competing with the enquiry queue.
      */}
      {contentCounts ? (
        <Panel
          title="Nội dung website"
          className="mt-8"
          description={`${totalPublished} mục đang hiển thị công khai.`}
        >
          {publishedDemo && publishedDemo.length > 0 ? (
            <p className="mb-4 rounded-sm border-l-2 border-danger-700 bg-danger-50 px-4 py-3 text-sm text-danger-700">
              <strong>{publishedDemo.length} nội dung mẫu đang hiển thị công khai.</strong> Đây là
              dữ liệu không có thật mà khách truy cập đang nhìn thấy.{' '}
              <Link href={adminRoutes.checklist} className="underline underline-offset-2">
                Xem danh sách
              </Link>
              .
            </p>
          ) : null}

          {due && due.length > 0 ? (
            <p className="mb-4 rounded-sm border-l-2 border-warning-500 bg-warning-50 px-4 py-3 text-sm text-warning-900">
              {due.length} mục đã tới giờ hẹn đăng và đang hiển thị công khai. Chuyển sang “Xuất
              bản” để trạng thái phản ánh đúng thực tế.
            </p>
          ) : null}

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {contentTotals.map(({ definition, counts: typeCounts }) => (
              <li key={definition.type}>
                <Link
                  href={adminRoutes.contentList(definition.segment)}
                  className="block rounded-sm border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-muted"
                >
                  <span className="block text-2xl font-semibold tabular-nums text-ink-950">
                    {typeCounts.published}
                  </span>
                  <span className="mt-1 block text-sm text-ink-600">{definition.labelPlural}</span>
                  {typeCounts.draft > 0 ? (
                    <span className="mt-1 block text-xs text-ink-500">
                      {typeCounts.draft} bản nháp
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>

          {totalDrafts > 0 ? (
            <p className="mt-4 text-sm text-ink-600">
              {totalDrafts} mục đang ở dạng bản nháp và chưa hiển thị trên website.
            </p>
          ) : null}
        </Panel>
      ) : null}

      {activity && activity.length > 0 ? (
        <Panel
          title="Hoạt động gần đây"
          className="mt-8"
          description="Những thay đổi mới nhất trong hệ thống quản trị."
        >
          <ol className="flex flex-col gap-3">
            {activity.map((event) => (
              <li key={event.id} className="text-sm leading-relaxed">
                <span className="text-ink-900">{describeAuditEvent(event)}</span>
                <span className="mt-0.5 block text-xs text-ink-500">
                  {event.actorName} · {formatDateTime(event.createdAt)}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-4">
            <Link
              href={adminRoutes.audit}
              className="text-sm font-semibold text-primary-ink hover:underline"
            >
              Xem toàn bộ nhật ký →
            </Link>
          </p>
        </Panel>
      ) : null}
    </>
  )
}
