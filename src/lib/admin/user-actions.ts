'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { adminRoles, adminStatuses } from '@/db/schema'
import { actionError, actionSuccess, type ActionState } from './action-state'
import { requirePermission } from './guard'
import { adminRoutes } from './routes'
import {
  changeRole,
  DuplicateEmailError,
  inviteAdminUser,
  LastOwnerError,
  removeAdminUser,
  setAdminStatus,
} from './users'

/**
 * Administrator account management. `users:manage` throughout — see the note in
 * `lib/enquiries/actions.ts` about why the check is here and not in a layout.
 */

const idSchema = z.string().uuid()

function requireId(formData: FormData): string {
  const parsed = idSchema.safeParse(formData.get('id'))
  if (!parsed.success) throw new Error('Invalid admin user id')
  return parsed.data
}

const inviteSchema = z.object({
  email: z.string().trim().min(1, 'emailRequired').email('emailInvalid').max(200),
  displayName: z.string().trim().max(120).optional(),
  role: z.enum(adminRoles),
})

export async function inviteUserAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('users:manage')

  const parsed = inviteSchema.safeParse({
    email: formData.get('email'),
    displayName: formData.get('displayName') ?? undefined,
    role: formData.get('role'),
  })

  if (!parsed.success) {
    const code = parsed.error.issues[0]?.message
    return actionError(
      code === 'emailRequired' ? 'Hãy nhập địa chỉ email.' : 'Địa chỉ email không hợp lệ.',
    )
  }

  try {
    await inviteAdminUser(
      {
        email: parsed.data.email,
        displayName: parsed.data.displayName ?? parsed.data.email,
        role: parsed.data.role,
      },
      admin,
    )
  } catch (error) {
    if (error instanceof DuplicateEmailError) {
      return actionError('Email này đã có tài khoản quản trị.')
    }
    throw error
  }

  revalidatePath(adminRoutes.users)
  return actionSuccess(
    `Đã mời ${parsed.data.email}. Họ sẽ có quyền truy cập ngay khi đăng nhập bằng email này.`,
  )
}

export async function changeRoleAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('users:manage')
  const id = requireId(formData)

  const role = z.enum(adminRoles).safeParse(formData.get('role'))
  if (!role.success) return actionError('Vai trò không hợp lệ.')

  try {
    const updated = await changeRole(id, role.data, admin)
    if (!updated) return actionError('Không tìm thấy tài khoản này.')
  } catch (error) {
    if (error instanceof LastOwnerError) {
      return actionError(
        'Đây là chủ tài khoản duy nhất còn hoạt động. Hãy chỉ định một chủ tài khoản khác trước.',
      )
    }
    throw error
  }

  revalidatePath(adminRoutes.users)
  return actionSuccess('Đã cập nhật vai trò.')
}

export async function setStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('users:manage')
  const id = requireId(formData)

  const status = z.enum(adminStatuses).safeParse(formData.get('status'))
  if (!status.success) return actionError('Trạng thái không hợp lệ.')

  // Locking yourself out is always a mistake, never an intention.
  if (id === admin.id && status.data === 'suspended') {
    return actionError('Bạn không thể tự khoá tài khoản của mình.')
  }

  try {
    const updated = await setAdminStatus(id, status.data, admin)
    if (!updated) return actionError('Không tìm thấy tài khoản này.')
  } catch (error) {
    if (error instanceof LastOwnerError) {
      return actionError('Không thể khoá chủ tài khoản duy nhất còn hoạt động.')
    }
    throw error
  }

  revalidatePath(adminRoutes.users)
  return actionSuccess(
    status.data === 'suspended' ? 'Đã khoá truy cập.' : 'Đã mở lại truy cập.',
  )
}

export async function removeUserAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('users:manage')
  const id = requireId(formData)

  if (id === admin.id) return actionError('Bạn không thể tự xoá tài khoản của mình.')

  try {
    const removed = await removeAdminUser(id, admin)
    if (!removed) return actionError('Không tìm thấy tài khoản này.')
  } catch (error) {
    if (error instanceof LastOwnerError) {
      return actionError('Không thể xoá chủ tài khoản duy nhất còn hoạt động.')
    }
    throw error
  }

  revalidatePath(adminRoutes.users)
  return actionSuccess('Đã xoá tài khoản.')
}
