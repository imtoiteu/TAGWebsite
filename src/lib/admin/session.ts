import { currentUser } from '@clerk/nextjs/server'
import { eq, sql } from 'drizzle-orm'
import { cache } from 'react'
import { getDb } from '@/db/client'
import { adminUsers, type AdminRole, type AdminUserRow } from '@/db/schema'
import { recordAudit } from './audit'
import { permissionsFor, type Permission } from './permissions'
import { claimInvitation } from './users'

/**
 * Resolving the current administrator.
 *
 * Identity comes from Clerk; authority comes from `admin_users`. A signed-in
 * Clerk user with no row here is NOT an administrator — they see a "no access"
 * page. That separation is what makes it safe for the Clerk instance to allow
 * sign-up at all: an account by itself grants nothing.
 */

export interface AdminIdentity {
  /** `admin_users.id` — the id used for assignment, notes and audit rows. */
  id: string
  clerkUserId: string
  email: string
  displayName: string
  role: AdminRole
  permissions: readonly Permission[]
}

export type AdminAccess =
  | { state: 'signed-out' }
  /** Signed into Clerk, but not an administrator of this application. */
  | { state: 'no-account'; email: string | null }
  /** Was an administrator; access has been withdrawn without destroying history. */
  | { state: 'suspended'; email: string }
  | { state: 'active'; admin: AdminIdentity }

function toIdentity(row: AdminUserRow, clerkUserId: string): AdminIdentity {
  return {
    id: row.id,
    clerkUserId,
    email: row.email,
    displayName: row.displayName,
    role: row.role,
    permissions: permissionsFor(row.role),
  }
}

/**
 * Only a verified address counts.
 *
 * Bootstrap trusts an email address to hand out ownership of the entire portal.
 * An unverified address is a claim, not a fact — on a Clerk instance that allows
 * sign-up, anyone could claim the bootstrap address and take the owner role.
 */
function verifiedEmail(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>): string | null {
  const primary = user.primaryEmailAddress
  if (primary?.verification?.status === 'verified') return primary.emailAddress
  const anyVerified = user.emailAddresses.find((e) => e.verification?.status === 'verified')
  return anyVerified?.emailAddress ?? null
}

function displayNameFor(
  user: NonNullable<Awaited<ReturnType<typeof currentUser>>>,
  email: string,
): string {
  const full = [user.firstName, user.lastName].filter(Boolean).join(' ').trim()
  return full || user.username || email
}

/**
 * Stable 64-bit key for the bootstrap advisory lock. Any constant works; it only
 * has to be the same in every process.
 */
const BOOTSTRAP_LOCK_KEY = 4_812_553_001

/**
 * Creates the very first owner.
 *
 * Somebody has to be able to sign in before anyone can be granted a role, and
 * seeding a password into the repository or exposing a "make me an owner" route
 * are both worse answers. So: if `admin_users` is empty AND the signed-in user's
 * verified email matches `ADMIN_BOOTSTRAP_EMAIL`, they become the owner, and the
 * event is written to the audit trail.
 *
 * The whole check runs inside a transaction holding an advisory lock, because
 * "count is zero, therefore insert" is a race — two simultaneous first requests
 * would otherwise both pass the check and create two owners.
 *
 * Once any row exists the variable is inert, so leaving it set is harmless.
 */
async function tryBootstrapOwner(
  clerkUserId: string,
  email: string,
  displayName: string,
): Promise<AdminUserRow | null> {
  const configured = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase()
  if (!configured || configured !== email.toLowerCase()) return null

  return getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${BOOTSTRAP_LOCK_KEY})`)

    const [existing] = await tx.select({ count: sql<number>`count(*)::int` }).from(adminUsers)
    if ((existing?.count ?? 0) > 0) return null

    const [created] = await tx
      .insert(adminUsers)
      .values({ clerkUserId, email, displayName, role: 'owner', status: 'active' })
      .returning()

    if (!created) return null

    await recordAudit(tx, {
      actor: { id: created.id, email: created.email, displayName: created.displayName },
      action: 'user.bootstrapped',
      subjectType: 'admin_user',
      subjectId: created.id,
      detail: { role: 'owner', reason: 'ADMIN_BOOTSTRAP_EMAIL matched on an empty admin_users' },
    })

    return created
  })
}

/** Writes at most once every five minutes, so a page view is not a write. */
const LAST_SEEN_THROTTLE_MS = 5 * 60 * 1000

async function touchLastSeen(row: AdminUserRow): Promise<void> {
  const last = row.lastSeenAt?.getTime() ?? 0
  if (Date.now() - last < LAST_SEEN_THROTTLE_MS) return
  try {
    await getDb()
      .update(adminUsers)
      .set({ lastSeenAt: new Date() })
      .where(eq(adminUsers.id, row.id))
  } catch (error) {
    // Presence tracking is not worth failing a page render over.
    console.error('[admin] failed to update last_seen_at', error)
  }
}

/**
 * The current administrator, or why there isn't one.
 *
 * Wrapped in React's `cache` so the layout, the page and any server action in
 * the same request share one resolution instead of each making its own round
 * trip to Clerk and the database.
 */
export const resolveAdminAccess = cache(async (): Promise<AdminAccess> => {
  const user = await currentUser()
  if (!user) return { state: 'signed-out' }

  const email = verifiedEmail(user)

  const [existing] = await getDb()
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.clerkUserId, user.id))
    .limit(1)

  let row = existing

  if (!row) {
    // Every remaining route to an account needs a proven email address.
    if (!email) return { state: 'no-account', email: null }
    const name = displayNameFor(user, email)

    row =
      (await claimInvitation(user.id, email, name)) ??
      (await tryBootstrapOwner(user.id, email, name)) ??
      undefined

    if (!row) return { state: 'no-account', email }
  }

  if (row.status === 'suspended') return { state: 'suspended', email: row.email }

  await touchLastSeen(row)
  return { state: 'active', admin: toIdentity(row, user.id) }
})
