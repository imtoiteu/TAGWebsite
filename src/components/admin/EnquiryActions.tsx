'use client'

import { useActionState, useId } from 'react'
import { enquiryStatuses, type AdminUserRow, type EnquiryStatus } from '@/db/schema'
import { idleState } from '@/lib/admin/action-state'
import { addNoteAction, assignAction, deleteEnquiryAction, updateStatusAction } from '@/lib/enquiries/actions'
import { statusPresentation } from '@/lib/enquiries/status'
import { ActionMessage, adminControl, AdminLabel, SubmitButton } from './forms'

/**
 * The three things staff do to an enquiry, plus deletion.
 *
 * Each is its own `<form>` posting to its own action, rather than one combined
 * editor with a save button. Two reasons: a status change and a note are
 * independent facts that should not be able to half-apply, and a single form
 * would make every submission a full-record write, which is exactly the shape
 * that produces "who overwrote my note" questions later.
 */

export function StatusForm({ enquiryId, current }: { enquiryId: string; current: EnquiryStatus }) {
  const [state, action] = useActionState(updateStatusAction, idleState)
  const selectId = useId()

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="id" value={enquiryId} />
      <AdminLabel htmlFor={selectId}>Trạng thái</AdminLabel>
      <div className="flex gap-2">
        <select id={selectId} name="status" defaultValue={current} className={adminControl}>
          {enquiryStatuses.map((status) => (
            <option key={status} value={status}>
              {statusPresentation(status).label}
            </option>
          ))}
        </select>
        <SubmitButton variant="secondary">Lưu</SubmitButton>
      </div>
      <p className="text-xs text-ink-500">{statusPresentation(current).description}</p>
      <ActionMessage state={state} />
    </form>
  )
}

export function AssignForm({
  enquiryId,
  current,
  admins,
}: {
  enquiryId: string
  current: string | null
  admins: AdminUserRow[]
}) {
  const [state, action] = useActionState(assignAction, idleState)
  const selectId = useId()

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="id" value={enquiryId} />
      <AdminLabel htmlFor={selectId}>Người phụ trách</AdminLabel>
      <div className="flex gap-2">
        <select
          id={selectId}
          name="assigneeId"
          defaultValue={current ?? ''}
          className={adminControl}
        >
          <option value="">Chưa phân công</option>
          {admins.map((admin) => (
            <option key={admin.id} value={admin.id}>
              {admin.displayName}
              {admin.clerkUserId === null ? ' (chưa đăng nhập)' : ''}
            </option>
          ))}
        </select>
        <SubmitButton variant="secondary">Lưu</SubmitButton>
      </div>
      <ActionMessage state={state} />
    </form>
  )
}

export function NoteForm({ enquiryId }: { enquiryId: string }) {
  const [state, action] = useActionState(addNoteAction, idleState)
  const fieldId = useId()

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="id" value={enquiryId} />
      <AdminLabel htmlFor={fieldId}>Thêm ghi chú nội bộ</AdminLabel>
      <textarea
        id={fieldId}
        name="body"
        rows={3}
        maxLength={4000}
        required
        placeholder="Đã gọi lúc 15:00, hẹn tư vấn lại thứ Năm…"
        className={`${adminControl} min-h-20 resize-y`}
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-ink-500">Chỉ nhân sự TAG nhìn thấy. Không gửi cho khách.</p>
        <SubmitButton>Lưu ghi chú</SubmitButton>
      </div>
      <ActionMessage state={state} />
    </form>
  )
}

/**
 * Deletion, behind a typed confirmation.
 *
 * The word has to be typed rather than a checkbox ticked because this is the
 * only irreversible action in the portal and the enquiry is somebody's actual
 * customer. The audit row survives the deletion.
 */
export function DeleteEnquiryForm({ enquiryId }: { enquiryId: string }) {
  const [state, action] = useActionState(deleteEnquiryAction, idleState)
  const fieldId = useId()

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="id" value={enquiryId} />
      <AdminLabel htmlFor={fieldId}>
        Nhập <span className="font-mono font-semibold">XOA</span> để xoá vĩnh viễn
      </AdminLabel>
      <div className="flex gap-2">
        <input
          id={fieldId}
          name="confirm"
          autoComplete="off"
          placeholder="XOA"
          className={adminControl}
        />
        <SubmitButton variant="danger">Xoá</SubmitButton>
      </div>
      <p className="text-xs text-ink-600">
        Không thể hoàn tác. Ghi chú kèm theo cũng bị xoá; nhật ký hoạt động vẫn được giữ lại.
      </p>
      <ActionMessage state={state} />
    </form>
  )
}
