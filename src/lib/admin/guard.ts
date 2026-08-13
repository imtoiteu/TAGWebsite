import { redirect } from 'next/navigation'
import { adminRoutes } from './routes'
import { can, type Permission } from './permissions'
import { resolveAdminAccess, type AdminIdentity } from './session'

/**
 * The authorization gate.
 *
 * ── Call this in every page AND every server action ─────────────────────────
 *
 * Not once in the layout. A layout guard protects rendering, and nothing else:
 * a server action is a POST endpoint that the browser can invoke directly, and
 * it does not run its route's layout first. So a portal that checks permissions
 * only in `layout.tsx` will happily let a suspended viewer replay a status
 * change they captured earlier.
 *
 * Every mutation in `lib/enquiries/actions.ts` therefore starts with its own
 * `requirePermission(...)` call. The UI hiding a button is a courtesy; this is
 * the control.
 */

/** Signed in, holds a live admin account. Says nothing about permissions. */
export async function requireAdmin(): Promise<AdminIdentity> {
  const access = await resolveAdminAccess()

  switch (access.state) {
    case 'active':
      return access.admin
    case 'signed-out':
      redirect(adminRoutes.signIn)
    // A Clerk account that is not an administrator, and a withdrawn one, are
    // genuinely different situations for the person looking at the screen —
    // "ask an owner for access" versus "your access was removed" — so they get
    // different pages rather than one generic denial.
    case 'no-account':
      redirect(adminRoutes.noAccess)
    case 'suspended':
      redirect(adminRoutes.suspended)
  }
}

export async function requirePermission(permission: Permission): Promise<AdminIdentity> {
  const admin = await requireAdmin()
  if (!can(admin.role, permission)) redirect(adminRoutes.forbidden(permission))
  return admin
}

/**
 * Resolves the administrator without redirecting.
 *
 * For deciding whether to render an optional control — a delete button, an
 * export link — where the answer "no" means "omit it", not "leave the page".
 */
export async function getAdminOrNull(): Promise<AdminIdentity | null> {
  const access = await resolveAdminAccess()
  return access.state === 'active' ? access.admin : null
}
