import Link from 'next/link'
import { EnquiryFilters } from '@/components/admin/EnquiryFilters'
import { Pagination } from '@/components/admin/Pagination'
import {
  DatabaseUnavailable,
  EmptyState,
  EnquiryStatusBadge,
  PageHeader,
  TableScroll,
  Td,
  Th,
  TimeCell,
} from '@/components/admin/ui'
import { getDb } from '@/db/client'
import { enquiries } from '@/db/schema'
import { getAdminOrNull, requirePermission } from '@/lib/admin/guard'
import { can } from '@/lib/admin/permissions'
import { adminRoutes } from '@/lib/admin/routes'
import { tryQuery } from '@/lib/admin/safe'
import { listAssignableAdmins } from '@/lib/admin/users'
import { getContent } from '@/lib/content/source'
import { interestFilterOptions, interestLabel } from '@/lib/enquiries/interest'
import { parseEnquiryQuery, type RawSearchParams } from '@/lib/enquiries/query'
import { listEnquiries } from '@/lib/enquiries/repository'
import { learnerTypeShortLabels } from '@/lib/enquiries/status'

export const metadata = { title: 'Liên hệ' }

/** The distinct `interest` values present, so the filter offers only live options. */
async function usedInterests(): Promise<string[]> {
  const rows = await getDb().selectDistinct({ interest: enquiries.interest }).from(enquiries)
  return rows.map((row) => row.interest)
}

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>
}) {
  await requirePermission('enquiries:read')
  const admin = await getAdminOrNull()

  const content = await getContent()
  const query = parseEnquiryQuery(await searchParams)

  const result = await tryQuery(async () => {
    const [list, admins, interests] = await Promise.all([
      listEnquiries(query),
      listAssignableAdmins(),
      usedInterests(),
    ])
    return { list, admins, interests }
  })

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Liên hệ" />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const { list, admins, interests } = result.data
  const canExport = admin ? can(admin.role, 'enquiries:export') : false

  /**
   * The export link carries the current filters, so what you download is what
   * you are looking at. Rendered only for a role that holds the permission —
   * the route handler behind it checks the same permission itself.
   */
  const exportHref = `${adminRoutes.enquiriesExport}?${new URLSearchParams(
    Object.entries({
      q: query.q,
      status: query.status,
      assigned: query.assignedTo,
      interest: query.interest,
      learner: query.learnerType,
      contactTime: query.contactTime,
      locale: query.locale,
      from: query.from,
      to: query.to,
    }).filter((entry): entry is [string, string] => Boolean(entry[1])),
  ).toString()}`

  return (
    <>
      <PageHeader
        title="Liên hệ"
        description="Yêu cầu tư vấn gửi từ website."
        actions={
          canExport ? (
            <a
              href={exportHref}
              className="inline-flex min-h-9 items-center rounded-sm bg-surface px-3.5 text-sm font-semibold text-ink-900 ring-1 ring-inset ring-lilac-600 transition-colors hover:bg-lilac-100"
            >
              Tải CSV
            </a>
          ) : null
        }
      />

      <EnquiryFilters
        query={query}
        admins={admins}
        interests={interestFilterOptions(content, interests)}
      />

      <div className="mt-6">
        {list.items.length === 0 ? (
          <EmptyState
            title="Không có liên hệ nào khớp bộ lọc"
            description="Thử xoá bộ lọc hoặc mở rộng khoảng thời gian."
          />
        ) : (
          <TableScroll label="Danh sách liên hệ">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <Th>Thời điểm</Th>
                  <Th>Họ tên</Th>
                  <Th>Điện thoại</Th>
                  <Th>Quan tâm</Th>
                  <Th>Đối tượng</Th>
                  <Th>Trạng thái</Th>
                  <Th>Phụ trách</Th>
                </tr>
              </thead>
              <tbody>
                {list.items.map((enquiry) => (
                  <tr key={enquiry.id} className="hover:bg-surface-muted">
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
                      {enquiry.email ? (
                        <span className="mt-0.5 block truncate text-xs text-ink-500">
                          {enquiry.email}
                        </span>
                      ) : null}
                    </Td>
                    <Td className="whitespace-nowrap tabular-nums">
                      <a href={`tel:${enquiry.phone}`} className="hover:text-primary-ink">
                        {enquiry.phone}
                      </a>
                    </Td>
                    <Td className="max-w-[16rem] truncate" title={interestLabel(content, enquiry.interest)}>
                      {interestLabel(content, enquiry.interest)}
                    </Td>
                    <Td className="whitespace-nowrap text-ink-600">
                      {learnerTypeShortLabels[enquiry.learnerType]}
                    </Td>
                    <Td className="whitespace-nowrap">
                      <EnquiryStatusBadge status={enquiry.status} />
                    </Td>
                    <Td className="whitespace-nowrap text-ink-600">
                      {enquiry.assignedToName ?? '—'}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}

        <Pagination
          query={query}
          page={list.page}
          pageCount={list.pageCount}
          total={list.total}
        />
      </div>
    </>
  )
}
