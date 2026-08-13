import { AdminShell } from '@/components/admin/AdminShell'
import { requireAdmin } from '@/lib/admin/guard'

/**
 * The authenticated portal.
 *
 * Sign-in and the three denial screens deliberately sit OUTSIDE this route
 * group, because they are the pages `requireAdmin` redirects to — putting them
 * inside would make the guard redirect to a page that runs the guard.
 *
 * The `requireAdmin` call here establishes who is signed in and renders the
 * chrome for them. It is NOT the authorization boundary: every page and every
 * server action checks its own permission, because a server action does not run
 * its route's layout. See `lib/admin/guard.ts`.
 */

/**
 * Nothing here may be prerendered or cached — every page reads the session and
 * live data. Clerk already forces this by reading cookies; stating it means a
 * future page that happens not to touch the session cannot silently become a
 * static file showing one administrator's view to another.
 */
export const dynamic = 'force-dynamic'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin()
  return <AdminShell admin={admin}>{children}</AdminShell>
}
