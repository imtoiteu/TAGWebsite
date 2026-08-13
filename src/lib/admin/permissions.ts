import { adminRoles, type AdminRole } from '@/db/schema'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  AUTHORIZATION
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Clerk answers *who is this*. This file answers *what may they do*. The two
 * are kept apart on purpose: a Clerk account by itself grants nothing, so if
 * sign-up is ever opened on the Clerk instance, a stranger who signs up gets an
 * account with no `admin_users` row and therefore no access to anything.
 *
 * ── Why the matrix is code, not data ───────────────────────────────────────
 *
 * Roles could live in the database with an editable permission table. They do
 * not, because a permission change is a security change: it should arrive as a
 * reviewable diff, be unit-tested, and deploy atomically with the code that
 * relies on it. A checkbox in an admin screen that silently grants
 * `enquiries:export` to every viewer is exactly the change that should require
 * a pull request. Which role a *person* holds is data, and lives in
 * `admin_users.role`.
 *
 * ── Extending this ─────────────────────────────────────────────────────────
 *
 * The `content:*` permissions are already defined and assigned, but nothing
 * checks them yet — content is still served from TypeScript files. When
 * programs, courses, teachers and articles move into the database, their pages
 * and actions call `requirePermission('content:write')` and the role model
 * needs no revision. Add a permission here, add it to the roles that should
 * hold it, and the unit test will tell you if you have changed anything you
 * did not mean to.
 */

export const permissions = [
  /** See the enquiry list and any individual enquiry. */
  'enquiries:read',
  /** Change status, assign, and add internal notes. */
  'enquiries:write',
  /** Download the enquiry list as CSV. Separated because export removes the
      data from every access control this application has. */
  'enquiries:export',
  /** Permanently delete an enquiry. */
  'enquiries:delete',

  'content:read',
  'content:write',
  /**
   * Make content publicly visible, as distinct from editing a draft.
   *
   * Held separately because publishing is the decision with consequences: a
   * `content:write` holder can draft anything they like and nobody outside the
   * company sees it. Note the asymmetry deliberately built on top of this in
   * `lib/content/actions.ts` — TAKING something off the site needs only
   * `content:write`, because stopping the publication of something wrong must
   * never wait for the one person who holds the publish right.
   */
  'content:publish',
  /**
   * Permanently destroy a content document. Archiving is the normal removal and
   * needs only `content:write`; this is for the case where a record must
   * genuinely cease to exist, such as a person asking for their profile to be
   * erased.
   */
  'content:delete',

  /** Invite admins, change roles, suspend accounts. */
  'users:manage',
  /** Read the audit trail. */
  'audit:read',
] as const

export type Permission = (typeof permissions)[number]

/**
 * The matrix. Every role must appear; `Record` makes adding a role without
 * assigning its permissions a compile error rather than a silent grant of
 * nothing.
 */
const rolePermissions: Record<AdminRole, readonly Permission[]> = {
  owner: permissions,

  manager: [
    'enquiries:read',
    'enquiries:write',
    'enquiries:export',
    'enquiries:delete',
    'content:read',
    'content:write',
    'content:publish',
    'audit:read',
  ],

  /** Handles enquiries end to end, but cannot take the data out of the system. */
  consultant: ['enquiries:read', 'enquiries:write'],

  viewer: ['enquiries:read', 'content:read'],
}

export function permissionsFor(role: AdminRole): readonly Permission[] {
  return rolePermissions[role]
}

export function can(role: AdminRole, permission: Permission): boolean {
  return rolePermissions[role].includes(permission)
}

/** True when the role holds every one of the given permissions. */
export function canAll(role: AdminRole, required: readonly Permission[]): boolean {
  return required.every((permission) => can(role, permission))
}

// ── Presentation ────────────────────────────────────────────────────────────

/**
 * Vietnamese role names, shown wherever a role is displayed or chosen.
 *
 * The description is written for the person assigning the role, so it says what
 * the role can do rather than restating its name.
 */
export const roleLabels: Record<AdminRole, { name: string; description: string }> = {
  owner: {
    name: 'Chủ tài khoản',
    description:
      'Toàn quyền: quản lý tài khoản quản trị, nội dung, cấu hình và xoá vĩnh viễn.',
  },
  manager: {
    name: 'Quản lý',
    description:
      'Vận hành website: soạn và xuất bản nội dung, chỉnh cấu hình, toàn quyền với liên hệ. Không quản lý tài khoản, không xoá vĩnh viễn nội dung.',
  },
  consultant: {
    name: 'Tư vấn viên',
    description:
      'Xem liên hệ, đổi trạng thái và ghi chú nội bộ. Không xuất dữ liệu, không sửa nội dung website.',
  },
  viewer: {
    name: 'Chỉ xem',
    description: 'Chỉ xem liên hệ và nội dung. Không thay đổi được bất kỳ dữ liệu nào.',
  },
}

/** Ordered most privileged first — the order roles are listed in the UI. */
export const roleOrder: readonly AdminRole[] = adminRoles

export function isAdminRole(value: string): value is AdminRole {
  return (adminRoles as readonly string[]).includes(value)
}
