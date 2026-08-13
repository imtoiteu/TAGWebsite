import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  AssignForm,
  DeleteEnquiryForm,
  NoteForm,
  StatusForm,
} from '@/components/admin/EnquiryActions'
import {
  DatabaseUnavailable,
  DetailRow,
  EnquiryStatusBadge,
  PageHeader,
  Panel,
} from '@/components/admin/ui'
import { formatDateTime } from '@/lib/admin/format'
import { requirePermission } from '@/lib/admin/guard'
import { can } from '@/lib/admin/permissions'
import { adminRoutes } from '@/lib/admin/routes'
import { tryQuery } from '@/lib/admin/safe'
import { listAssignableAdmins } from '@/lib/admin/users'
import { getContent } from '@/lib/content/source'
import { interestLabel } from '@/lib/enquiries/interest'
import { getEnquiryDetail } from '@/lib/enquiries/repository'
import { contactTimeLabels, learnerTypeLabels, localeLabels } from '@/lib/enquiries/status'
import { describeAuditEvent } from '@/lib/admin/audit-copy'

export const metadata = { title: 'Chi tiết liên hệ' }

export default async function EnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const admin = await requirePermission('enquiries:read')
  const { id } = await params

  const content = await getContent()
  const result = await tryQuery(async () => {
    const [detail, admins] = await Promise.all([getEnquiryDetail(id), listAssignableAdmins()])
    return { detail, admins }
  })

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Chi tiết liên hệ" />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const { detail, admins } = result.data
  if (!detail) notFound()

  const { enquiry, notes, history } = detail
  const canWrite = can(admin.role, 'enquiries:write')
  const canDelete = can(admin.role, 'enquiries:delete')

  return (
    <>
      <p className="mb-4">
        <Link
          href={adminRoutes.enquiries}
          className="text-sm font-medium text-primary-ink hover:underline"
        >
          ← Tất cả liên hệ
        </Link>
      </p>

      <PageHeader
        title={enquiry.name}
        description={`Gửi lúc ${formatDateTime(enquiry.receivedAt)}`}
        actions={<EnquiryStatusBadge status={enquiry.status} />}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Panel title="Thông tin gửi lên">
            {/*
              These fields are a record of what the visitor actually submitted
              and are never editable — a mistyped number is corrected in a note,
              not by rewriting history. See `db/schema.ts`.
            */}
            <dl>
              <DetailRow label="Điện thoại">
                <a
                  href={`tel:${enquiry.phone}`}
                  className="font-medium tabular-nums text-primary-ink hover:underline"
                >
                  {enquiry.phone}
                </a>
              </DetailRow>
              <DetailRow label="Email">
                {enquiry.email ? (
                  <a href={`mailto:${enquiry.email}`} className="text-primary-ink hover:underline">
                    {enquiry.email}
                  </a>
                ) : (
                  <span className="text-ink-500">Không cung cấp</span>
                )}
              </DetailRow>
              <DetailRow label="Quan tâm">{interestLabel(content, enquiry.interest)}</DetailRow>
              <DetailRow label="Đối tượng">{learnerTypeLabels[enquiry.learnerType]}</DetailRow>
              <DetailRow label="Giờ liên hệ">{contactTimeLabels[enquiry.contactTime]}</DetailRow>
              <DetailRow label="Ngôn ngữ">{localeLabels[enquiry.locale]}</DetailRow>
              <DetailRow label="Phụ trách">
                {enquiry.assignedToName ?? <span className="text-ink-500">Chưa phân công</span>}
              </DetailRow>
            </dl>

            <div className="mt-5 border-t border-border pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                Nội dung
              </h3>
              {enquiry.message ? (
                // `whitespace-pre-wrap` keeps the line breaks the visitor typed;
                // it is their message, not prose to be reflowed.
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-900">
                  {enquiry.message}
                </p>
              ) : (
                <p className="mt-2 text-sm text-ink-500">Không có nội dung kèm theo.</p>
              )}
            </div>
          </Panel>

          <Panel title="Ghi chú nội bộ" description={`${notes.length} ghi chú.`}>
            {notes.length === 0 ? (
              <p className="text-sm text-ink-600">Chưa có ghi chú nào.</p>
            ) : (
              <ol className="space-y-4">
                {notes.map((note) => (
                  <li key={note.id} className="border-l-2 border-lilac-300 pl-3.5">
                    <p className="text-xs text-ink-500">
                      <span className="font-medium text-ink-800">{note.authorName}</span>
                      {' · '}
                      {formatDateTime(note.createdAt)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink-900">
                      {note.body}
                    </p>
                  </li>
                ))}
              </ol>
            )}

            {canWrite ? (
              <div className="mt-5 border-t border-border pt-4">
                <NoteForm enquiryId={enquiry.id} />
              </div>
            ) : null}
          </Panel>
        </div>

        <div className="space-y-6">
          {canWrite ? (
            <Panel title="Cập nhật">
              <div className="space-y-5">
                <StatusForm enquiryId={enquiry.id} current={enquiry.status} />
                <div className="border-t border-border pt-5">
                  <AssignForm
                    enquiryId={enquiry.id}
                    current={enquiry.assignedToId}
                    admins={admins}
                  />
                </div>
              </div>
            </Panel>
          ) : (
            <Panel title="Cập nhật">
              <p className="text-sm text-ink-600">
                Vai trò của bạn chỉ có quyền xem. Liên hệ chủ tài khoản nếu bạn cần cập nhật trạng
                thái hoặc ghi chú.
              </p>
            </Panel>
          )}

          <Panel title="Lịch sử" description="Mọi thay đổi do nhân sự thực hiện.">
            {history.length === 0 ? (
              <p className="text-sm text-ink-600">Chưa có thay đổi nào.</p>
            ) : (
              <ol className="space-y-3">
                {history.map((event) => (
                  <li key={event.id} className="text-sm">
                    <p className="text-ink-900">{describeAuditEvent(event)}</p>
                    <p className="mt-0.5 text-xs text-ink-500">
                      {event.actorName} · {formatDateTime(event.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>

          {canDelete ? (
            <Panel title="Xoá liên hệ">
              <DeleteEnquiryForm enquiryId={enquiry.id} />
            </Panel>
          ) : null}
        </div>
      </div>
    </>
  )
}
