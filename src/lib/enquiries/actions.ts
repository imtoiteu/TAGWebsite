'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { enquiryStatuses } from '@/db/schema'
import { actionError, actionSuccess, type ActionState } from '@/lib/admin/action-state'
import { requirePermission } from '@/lib/admin/guard'
import { adminRoutes } from '@/lib/admin/routes'
import { addNote, assignEnquiry, changeStatus, deleteEnquiry } from './repository'

/**
 * Enquiry mutations.
 *
 * Every one begins with `requirePermission`. That is not belt-and-braces on top
 * of the UI hiding a button — it is the only actual control. A server action is
 * a POST endpoint with a stable id; it can be invoked directly, and it does NOT
 * run its route's layout first, so a check that lives in `layout.tsx` protects
 * nothing here.
 */

const idSchema = z.string().uuid()

/** Long enough for a real note, short enough not to be a storage vector. */
const noteSchema = z
  .string()
  .trim()
  .min(1, 'empty')
  .max(4000, 'tooLong')

function requireId(formData: FormData): string {
  const parsed = idSchema.safeParse(formData.get('id'))
  // A malformed id cannot come from the UI, so there is no message worth
  // showing — this is a bug or a probe, and both deserve the error boundary.
  if (!parsed.success) throw new Error('Invalid enquiry id')
  return parsed.data
}

export async function updateStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('enquiries:write')
  const id = requireId(formData)

  const status = z.enum(enquiryStatuses).safeParse(formData.get('status'))
  if (!status.success) return actionError('Trạng thái không hợp lệ.')

  const updated = await changeStatus(id, status.data, admin)
  if (!updated) return actionSuccess('Trạng thái không thay đổi.')

  revalidatePath(adminRoutes.enquiry(id))
  revalidatePath(adminRoutes.enquiries)
  revalidatePath(adminRoutes.dashboard)
  return actionSuccess('Đã cập nhật trạng thái.')
}

export async function assignAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requirePermission('enquiries:write')
  const id = requireId(formData)

  const raw = formData.get('assigneeId')
  const value = typeof raw === 'string' ? raw.trim() : ''
  // The empty option in the selector means "nobody".
  const assigneeId = value === '' ? null : idSchema.safeParse(value).data

  if (value !== '' && !assigneeId) return actionError('Người phụ trách không hợp lệ.')

  const updated = await assignEnquiry(id, assigneeId ?? null, admin)
  if (!updated) return actionError('Không tìm thấy liên hệ này.')

  revalidatePath(adminRoutes.enquiry(id))
  revalidatePath(adminRoutes.enquiries)
  return actionSuccess(assigneeId ? 'Đã giao phụ trách.' : 'Đã bỏ phân công.')
}

export async function addNoteAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requirePermission('enquiries:write')
  const id = requireId(formData)

  const body = noteSchema.safeParse(formData.get('body'))
  if (!body.success) {
    return actionError(
      body.error.issues[0]?.message === 'tooLong'
        ? 'Ghi chú quá dài (tối đa 4000 ký tự).'
        : 'Hãy nhập nội dung ghi chú.',
    )
  }

  const note = await addNote(id, body.data, admin)
  if (!note) return actionError('Không tìm thấy liên hệ này.')

  revalidatePath(adminRoutes.enquiry(id))
  return actionSuccess('Đã thêm ghi chú.')
}

/**
 * Deletes permanently.
 *
 * Redirects on success rather than returning a message, because the page the
 * person is standing on no longer exists. The audit row is written first and
 * outlives the enquiry — see `repository.ts#deleteEnquiry`.
 */
export async function deleteEnquiryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('enquiries:delete')
  const id = requireId(formData)

  // A typed confirmation, because this is the one action with no undo.
  if (formData.get('confirm') !== 'XOA') {
    return actionError('Nhập XOA để xác nhận xoá vĩnh viễn.')
  }

  const deleted = await deleteEnquiry(id, admin)
  if (!deleted) return actionError('Không tìm thấy liên hệ này.')

  revalidatePath(adminRoutes.enquiries)
  revalidatePath(adminRoutes.dashboard)
  redirect(adminRoutes.enquiries)
}
