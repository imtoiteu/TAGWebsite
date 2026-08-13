import { and, asc, eq, isNotNull, isNull, sql } from 'drizzle-orm'
import { getDb } from '@/db/client'
import { adminUsers, type AdminRole, type AdminStatus, type AdminUserRow } from '@/db/schema'
import { recordAudit } from './audit'
import type { AdminIdentity } from './session'

/**
 * Administrator accounts.
 *
 * All access control on these operations lives in the calling action, which
 * checks `users:manage` — see `lib/admin/guard.ts` for why that check is not in
 * a layout. This module enforces the invariants that access control cannot:
 * that the portal never ends up with nobody who can administer it.
 */

export type AdminUserWithState = AdminUserRow & { pending: boolean }

function withState(row: AdminUserRow): AdminUserWithState {
  return { ...row, pending: row.clerkUserId === null }
}

export async function listAdminUsers(): Promise<AdminUserWithState[]> {
  const rows = await getDb().select().from(adminUsers).orderBy(asc(adminUsers.createdAt))
  return rows.map(withState)
}

/**
 * Administrators an enquiry can be assigned to.
 *
 * Suspended accounts are excluded — assigning work to somebody whose access has
 * been withdrawn produces an enquiry nobody is looking at. Pending invitations
 * ARE included: a colleague who has been invited but has not yet signed in is a
 * real person who can be given the lead now and will see it when they arrive.
 */
export async function listAssignableAdmins(): Promise<AdminUserRow[]> {
  return getDb()
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.status, 'active'))
    .orderBy(asc(adminUsers.displayName))
}

/**
 * Binds a pending invitation to the Clerk account that just signed in.
 *
 * An owner invites `an@tag.vn` as a consultant, and the row exists with a null
 * `clerk_user_id`. The first time somebody signs in holding that address as a
 * VERIFIED email, the row becomes theirs.
 *
 * The `clerk_user_id is null` guard lives inside the UPDATE rather than in a
 * preceding SELECT, which makes the claim atomic: two concurrent sign-ins race
 * on a single statement and exactly one of them updates a row.
 *
 * **Verification is what makes this safe.** Clerk lets an account add an
 * arbitrary address; only a verified one proves control of the mailbox. The
 * caller (`session.ts`) passes a verified address only — claiming on an
 * unverified one would let anybody who can guess a colleague's work email
 * inherit their role.
 */
export async function claimInvitation(
  clerkUserId: string,
  email: string,
  displayName: string,
): Promise<AdminUserRow | null> {
  const [claimed] = await getDb()
    .update(adminUsers)
    .set({
      clerkUserId,
      /**
       * Overwrite only the placeholder. An owner who typed a real name when
       * inviting has said what this person should be called; an owner who left
       * it as the email address has not, so Clerk's name is an improvement.
       */
      displayName: sql`case when ${adminUsers.displayName} = ${adminUsers.email}
                            then ${displayName} else ${adminUsers.displayName} end`,
    })
    .where(
      and(isNull(adminUsers.clerkUserId), sql`lower(${adminUsers.email}) = lower(${email})`),
    )
    .returning()

  return claimed ?? null
}

export async function getAdminUser(id: string): Promise<AdminUserRow | null> {
  const [row] = await getDb().select().from(adminUsers).where(eq(adminUsers.id, id)).limit(1)
  return row ?? null
}

/** Counts owners who can still sign in. See `assertNotLastOwner`. */
async function activeOwnerCount(
  db: Pick<ReturnType<typeof getDb>, 'select'>,
  excludingId?: string,
): Promise<number> {
  const [row] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(adminUsers)
    .where(
      sql`${adminUsers.role} = 'owner' and ${adminUsers.status} = 'active'
          ${excludingId ? sql`and ${adminUsers.id} <> ${excludingId}` : sql``}`,
    )
  return row?.total ?? 0
}

export class LastOwnerError extends Error {
  constructor() {
    super('lastOwner')
    this.name = 'LastOwnerError'
  }
}

export class DuplicateEmailError extends Error {
  constructor() {
    super('duplicateEmail')
    this.name = 'DuplicateEmailError'
  }
}

/**
 * Invites somebody by email.
 *
 * The row is created before that person has a Clerk account. `session.ts` binds
 * it to their account on their first sign-in with this address verified.
 */
export async function inviteAdminUser(
  input: { email: string; displayName: string; role: AdminRole },
  actor: AdminIdentity,
): Promise<AdminUserRow> {
  const email = input.email.trim()
  const displayName = input.displayName.trim() || email

  return getDb().transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(sql`lower(${adminUsers.email}) = lower(${email})`)
      .limit(1)

    if (existing) throw new DuplicateEmailError()

    const [created] = await tx
      .insert(adminUsers)
      .values({ email, displayName, role: input.role, status: 'active' })
      .returning()

    if (!created) throw new Error('Insert returned no row')

    await recordAudit(tx, {
      actor,
      action: 'user.added',
      subjectType: 'admin_user',
      subjectId: created.id,
      detail: { email, role: input.role },
    })

    return created
  })
}

export async function changeRole(
  id: string,
  role: AdminRole,
  actor: AdminIdentity,
): Promise<AdminUserRow | null> {
  return getDb().transaction(async (tx) => {
    const [before] = await tx.select().from(adminUsers).where(eq(adminUsers.id, id)).limit(1)
    if (!before) return null
    if (before.role === role) return before

    /**
     * Demoting the last owner would leave a portal nobody can administer —
     * no way to add users, change roles, or restore access, short of editing
     * the database by hand. Refused rather than warned about.
     */
    if (before.role === 'owner' && role !== 'owner') {
      if ((await activeOwnerCount(tx, id)) === 0) throw new LastOwnerError()
    }

    const [updated] = await tx
      .update(adminUsers)
      .set({ role })
      .where(eq(adminUsers.id, id))
      .returning()

    if (!updated) return null

    await recordAudit(tx, {
      actor,
      action: 'user.role_changed',
      subjectType: 'admin_user',
      subjectId: id,
      detail: { email: before.email, from: before.role, to: role },
    })

    return updated
  })
}

export async function setAdminStatus(
  id: string,
  status: AdminStatus,
  actor: AdminIdentity,
): Promise<AdminUserRow | null> {
  return getDb().transaction(async (tx) => {
    const [before] = await tx.select().from(adminUsers).where(eq(adminUsers.id, id)).limit(1)
    if (!before) return null
    if (before.status === status) return before

    if (before.role === 'owner' && status === 'suspended') {
      if ((await activeOwnerCount(tx, id)) === 0) throw new LastOwnerError()
    }

    const [updated] = await tx
      .update(adminUsers)
      .set({ status })
      .where(eq(adminUsers.id, id))
      .returning()

    if (!updated) return null

    await recordAudit(tx, {
      actor,
      action: 'user.status_changed',
      subjectType: 'admin_user',
      subjectId: id,
      detail: { email: before.email, from: before.status, to: status },
    })

    return updated
  })
}

/**
 * Removes an account.
 *
 * Prefer suspending. Deleting detaches this person from the enquiries they were
 * assigned (`ON DELETE SET NULL`) and from their own notes, which then read as
 * having been written by a name with no account behind it. The audit trail
 * survives either way, because it stores the actor's name and email as text.
 */
export async function removeAdminUser(id: string, actor: AdminIdentity): Promise<boolean> {
  return getDb().transaction(async (tx) => {
    const [before] = await tx.select().from(adminUsers).where(eq(adminUsers.id, id)).limit(1)
    if (!before) return false

    if (before.role === 'owner' && (await activeOwnerCount(tx, id)) === 0) {
      throw new LastOwnerError()
    }

    await recordAudit(tx, {
      actor,
      action: 'user.removed',
      subjectType: 'admin_user',
      subjectId: id,
      detail: { email: before.email, role: before.role },
    })

    await tx.delete(adminUsers).where(eq(adminUsers.id, id))
    return true
  })
}

/** True when at least one account has ever signed in. Drives the setup notice. */
export async function hasClaimedAccount(): Promise<boolean> {
  const [row] = await getDb()
    .select({ total: sql<number>`count(*)::int` })
    .from(adminUsers)
    .where(isNotNull(adminUsers.clerkUserId))
  return (row?.total ?? 0) > 0
}
