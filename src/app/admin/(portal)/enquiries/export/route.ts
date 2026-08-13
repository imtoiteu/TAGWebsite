import type { NextRequest } from 'next/server'
import { formatDateTime, toBusinessDateInput } from '@/lib/admin/format'
import { requirePermission } from '@/lib/admin/guard'
import { toCsv } from '@/lib/enquiries/csv'
import { getContent } from '@/lib/content/source'
import { interestLabel } from '@/lib/enquiries/interest'
import { parseEnquiryQuery, type RawSearchParams } from '@/lib/enquiries/query'
import { listForExport, recordExport, EXPORT_LIMIT } from '@/lib/enquiries/repository'
import {
  contactTimeLabels,
  learnerTypeLabels,
  localeLabels,
  statusLabel,
} from '@/lib/enquiries/status'

/**
 * CSV export of the enquiry list.
 *
 * A route handler rather than a server action, because the response IS the file
 * — an action returns data to a React tree and cannot set
 * `Content-Disposition`.
 *
 * ── This handler guards itself ─────────────────────────────────────────────
 *
 * Route handlers do NOT run the layouts around them, so the `requireAdmin` in
 * `(portal)/layout.tsx` never executes for this URL. Without the call below,
 * `/admin/enquiries/export` would be an unauthenticated endpoint serving every
 * customer's name and phone number to anyone who guessed the path. It is
 * checked against `enquiries:export` specifically: a consultant can work every
 * enquiry in the portal and still not be able to walk out with the list.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const admin = await requirePermission('enquiries:export')

  const raw: RawSearchParams = Object.fromEntries(request.nextUrl.searchParams.entries())
  const query = parseEnquiryQuery(raw)

  const rows = await listForExport(query)
  const content = await getContent()

  const csv = toCsv([
    [
      'Thời điểm gửi',
      'Họ tên',
      'Điện thoại',
      'Email',
      'Quan tâm',
      'Đối tượng',
      'Giờ liên hệ',
      'Ngôn ngữ',
      'Trạng thái',
      'Phụ trách',
      'Nội dung',
    ],
    ...rows.map((row) => [
      formatDateTime(row.receivedAt),
      row.name,
      // Leading-zero phone numbers are why every cell goes through
      // `escapeCsvCell`; a spreadsheet would otherwise read 0912345678 as a
      // number and drop the zero.
      row.phone,
      row.email,
      interestLabel(content, row.interest),
      learnerTypeLabels[row.learnerType],
      contactTimeLabels[row.contactTime],
      localeLabels[row.locale],
      statusLabel(row.status),
      row.assignedToName,
      row.message,
    ]),
  ])

  // Audited because an export moves personal data outside every access control
  // this application has. Recorded after the read succeeds, before the response.
  await recordExport(query, rows.length, admin)

  const filename = `tag-lien-he-${toBusinessDateInput(new Date())}.csv`

  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      // Never store a file of customer records in a shared or browser cache.
      'Cache-Control': 'no-store, max-age=0',
      ...(rows.length >= EXPORT_LIMIT ? { 'X-Export-Truncated': 'true' } : {}),
    },
  })
}
