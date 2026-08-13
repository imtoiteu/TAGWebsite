'use client'

import { useActionState, useId, useState } from 'react'
import { adminRoles, type AdminRole, type AdminStatus } from '@/db/schema'
import { idleState } from '@/lib/admin/action-state'
import { roleLabels } from '@/lib/admin/permissions'
import {
  changeRoleAction,
  inviteUserAction,
  removeUserAction,
  setStatusAction,
} from '@/lib/admin/user-actions'
import { ActionMessage, adminControl, AdminLabel, SubmitButton } from './forms'

/**
 * Account management controls.
 *
 * Each row's controls are separate forms for the same reason the enquiry
 * controls are: changing a role and revoking access are different decisions and
 * should not be able to half-apply.
 *
 * `isSelf` disables the destructive controls on your own row. The server checks
 * this too — see `user-actions.ts` — because hiding a button is not a control.
 * It is here so the interface does not offer somebody an action that will be
 * refused.
 */

export function InviteUserForm() {
  const [state, action] = useActionState(inviteUserAction, idleState)
  const emailId = useId()
  const nameId = useId()
  const roleId = useId()

  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <AdminLabel htmlFor={emailId}>Email</AdminLabel>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            autoComplete="off"
            placeholder="an@thaianhgiang.vn"
            className={`${adminControl} mt-1`}
          />
        </div>
        <div>
          <AdminLabel htmlFor={nameId}>Tên hiển thị</AdminLabel>
          <input
            id={nameId}
            name="displayName"
            autoComplete="off"
            placeholder="Nguyễn Văn An"
            className={`${adminControl} mt-1`}
          />
        </div>
        <div>
          <AdminLabel htmlFor={roleId}>Vai trò</AdminLabel>
          <select id={roleId} name="role" defaultValue="consultant" className={`${adminControl} mt-1`}>
            {adminRoles.map((role) => (
              <option key={role} value={role}>
                {roleLabels[role].name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-ink-600">
        Người được mời chỉ cần đăng nhập bằng chính email này. Tài khoản sẽ tự động được gắn vào
        quyền đã chọn.
      </p>

      <SubmitButton>Mời tài khoản</SubmitButton>
      <ActionMessage state={state} />
    </form>
  )
}

export function RoleForm({
  userId,
  current,
  disabled,
}: {
  userId: string
  current: AdminRole
  disabled: boolean
}) {
  const [state, action] = useActionState(changeRoleAction, idleState)
  const selectId = useId()

  return (
    <form action={action} className="space-y-1.5">
      <input type="hidden" name="id" value={userId} />
      <label htmlFor={selectId} className="sr-only">
        Vai trò
      </label>
      <div className="flex gap-1.5">
        <select
          id={selectId}
          name="role"
          defaultValue={current}
          disabled={disabled}
          className={`${adminControl} disabled:bg-surface-muted disabled:text-ink-500`}
        >
          {adminRoles.map((role) => (
            <option key={role} value={role}>
              {roleLabels[role].name}
            </option>
          ))}
        </select>
        {disabled ? null : <SubmitButton variant="secondary">Lưu</SubmitButton>}
      </div>
      <ActionMessage state={state} />
    </form>
  )
}

/**
 * Suspending is REVERSIBLE, so it is a secondary control.
 *
 * It was originally the solid danger button while "Xoá" — which is permanent —
 * was a quiet outline, which is exactly backwards: the heaviest treatment on
 * the row belonged to the action you can undo. Weight now follows consequence.
 */
export function StatusToggleForm({
  userId,
  current,
  disabled,
}: {
  userId: string
  current: AdminStatus
  disabled: boolean
}) {
  const [state, action] = useActionState(setStatusAction, idleState)
  const next: AdminStatus = current === 'active' ? 'suspended' : 'active'

  if (disabled) return null

  return (
    <form action={action} className="space-y-1.5">
      <input type="hidden" name="id" value={userId} />
      <input type="hidden" name="status" value={next} />
      <SubmitButton variant="secondary">
        {next === 'suspended' ? 'Khoá truy cập' : 'Mở lại'}
      </SubmitButton>
      <ActionMessage state={state} />
    </form>
  )
}

/**
 * Deleting an account is permanent and takes two clicks.
 *
 * It detaches the person from every enquiry they were assigned and from their
 * own notes, and there is no undo — so a single mis-click in a dense table of
 * rows that all look alike must not be able to do it. The first click arms the
 * control and says what will happen; the second carries it out.
 *
 * Deliberately lighter than the typed `XOA` confirmation an enquiry deletion
 * needs: an enquiry is a customer's record and cannot be recreated, whereas an
 * administrator can simply be invited again.
 */
export function RemoveUserForm({
  userId,
  displayName,
  disabled,
}: {
  userId: string
  displayName: string
  disabled: boolean
}) {
  const [state, action] = useActionState(removeUserAction, idleState)
  const [armed, setArmed] = useState(false)

  if (disabled) return null

  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        className="inline-flex min-h-9 items-center justify-center whitespace-nowrap rounded-sm px-3.5 text-sm font-semibold text-danger-700 ring-1 ring-inset ring-border-strong transition-colors hover:bg-danger-50"
      >
        Xoá
      </button>
    )
  }

  return (
    <form action={action} className="space-y-1.5">
      <input type="hidden" name="id" value={userId} />
      <p className="text-xs text-ink-700">
        Xoá vĩnh viễn <span className="font-medium">{displayName}</span>?
      </p>
      <div className="flex gap-1.5">
        <SubmitButton variant="danger">Xoá vĩnh viễn</SubmitButton>
        <button
          type="button"
          onClick={() => setArmed(false)}
          className="min-h-9 rounded-sm px-2 text-sm font-medium text-ink-700 hover:bg-lilac-100"
        >
          Huỷ
        </button>
      </div>
      <ActionMessage state={state} />
    </form>
  )
}
