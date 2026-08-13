import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { AdminIdentity } from './session'

/**
 * Administrator accounts, against a real Postgres.
 *
 * This is the code that decides who can get into the portal and with what
 * authority, so the invariants are asserted rather than assumed: that an
 * invitation binds to exactly one account, that the binding is
 * case-insensitive, that an already-claimed row cannot be hijacked, and that
 * the portal cannot be left with nobody able to administer it.
 *
 * Requires `TEST_DATABASE_URL` — a different variable from `DATABASE_URL`, on
 * purpose. See the note in `lib/enquiries/repository.test.ts`.
 */
const TEST_URL = process.env.TEST_DATABASE_URL
const describeDb = TEST_URL ? describe : describe.skip

describeDb('admin users', () => {
  let db: typeof import('@/db/client')
  let schema: typeof import('@/db/schema')
  let users: typeof import('./users')
  let owner: AdminIdentity

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_URL
    db = await import('@/db/client')
    schema = await import('@/db/schema')
    users = await import('./users')

    const { migrate } = await import('drizzle-orm/node-postgres/migrator')
    await migrate(db.getDb(), { migrationsFolder: './src/db/migrations' })
  })

  afterAll(async () => {
    await db.closeDb()
  })

  beforeEach(async () => {
    const { sql } = await import('drizzle-orm')
    await db
      .getDb()
      .execute(
        sql`truncate table audit_events, enquiry_notes, enquiries, admin_users restart identity cascade`,
      )

    const [row] = await db
      .getDb()
      .insert(schema.adminUsers)
      .values({
        clerkUserId: 'user_owner',
        email: 'owner@tag.test',
        displayName: 'Chủ tài khoản',
        role: 'owner',
      })
      .returning()

    owner = {
      id: row!.id,
      clerkUserId: 'user_owner',
      email: row!.email,
      displayName: row!.displayName,
      role: 'owner',
      permissions: [],
    }
  })

  describe('invitation and claiming', () => {
    it('creates a pending row with no Clerk account attached', async () => {
      const invited = await users.inviteAdminUser(
        { email: 'an@tag.test', displayName: 'Nguyễn Văn An', role: 'consultant' },
        owner,
      )
      expect(invited.clerkUserId).toBeNull()

      const listed = await users.listAdminUsers()
      expect(listed.find((u) => u.email === 'an@tag.test')?.pending).toBe(true)
    })

    it('binds the invitation on first sign-in', async () => {
      await users.inviteAdminUser(
        { email: 'an@tag.test', displayName: 'Nguyễn Văn An', role: 'consultant' },
        owner,
      )

      const claimed = await users.claimInvitation('user_an', 'an@tag.test', 'An From Clerk')
      expect(claimed?.clerkUserId).toBe('user_an')
      expect(claimed?.role).toBe('consultant')
      // A real name was supplied at invite time, so it is kept.
      expect(claimed?.displayName).toBe('Nguyễn Văn An')
    })

    it('matches the invitation case-insensitively', async () => {
      await users.inviteAdminUser(
        { email: 'An@TAG.test', displayName: 'An', role: 'viewer' },
        owner,
      )
      const claimed = await users.claimInvitation('user_an', 'an@tag.TEST', 'An')
      expect(claimed).not.toBeNull()
    })

    it('replaces a placeholder display name with the real one', async () => {
      // An owner who left the name blank gets the email as a placeholder.
      await users.inviteAdminUser({ email: 'b@tag.test', displayName: '', role: 'viewer' }, owner)
      const claimed = await users.claimInvitation('user_b', 'b@tag.test', 'Trần Thị B')
      expect(claimed?.displayName).toBe('Trần Thị B')
    })

    /**
     * The hijack case. Once a row belongs to an account, a second Clerk account
     * presenting the same address must not be able to take it over — otherwise
     * anybody who can get that address verified inherits the role.
     */
    it('cannot claim a row that is already bound', async () => {
      await users.inviteAdminUser({ email: 'c@tag.test', displayName: 'C', role: 'manager' }, owner)
      expect(await users.claimInvitation('user_first', 'c@tag.test', 'First')).not.toBeNull()
      expect(await users.claimInvitation('user_second', 'c@tag.test', 'Second')).toBeNull()

      const listed = await users.listAdminUsers()
      expect(listed.find((u) => u.email === 'c@tag.test')?.clerkUserId).toBe('user_first')
    })

    it('grants nothing when there is no invitation', async () => {
      expect(await users.claimInvitation('user_x', 'stranger@example.com', 'X')).toBeNull()
    })

    it('refuses a duplicate email', async () => {
      await users.inviteAdminUser({ email: 'd@tag.test', displayName: 'D', role: 'viewer' }, owner)
      await expect(
        users.inviteAdminUser({ email: 'D@tag.TEST', displayName: 'D', role: 'owner' }, owner),
      ).rejects.toBeInstanceOf(users.DuplicateEmailError)
    })

    it('writes an audit row naming the invited address and role', async () => {
      await users.inviteAdminUser(
        { email: 'e@tag.test', displayName: 'E', role: 'manager' },
        owner,
      )
      const { listAuditEvents } = await import('./audit')
      const events = await listAuditEvents({ subjectType: 'admin_user' })
      const added = events.find((event) => event.action === 'user.added')
      expect(added?.detail).toMatchObject({ email: 'e@tag.test', role: 'manager' })
      expect(added?.actorEmail).toBe('owner@tag.test')
    })
  })

  /**
   * Losing the last owner means a portal nobody can administer: no way to add
   * users, change roles or restore access without editing the database by hand.
   * All three routes to it are refused.
   */
  describe('the last owner is protected', () => {
    it('cannot be demoted', async () => {
      await expect(users.changeRole(owner.id, 'viewer', owner)).rejects.toBeInstanceOf(
        users.LastOwnerError,
      )
    })

    it('cannot be suspended', async () => {
      await expect(users.setAdminStatus(owner.id, 'suspended', owner)).rejects.toBeInstanceOf(
        users.LastOwnerError,
      )
    })

    it('cannot be removed', async () => {
      await expect(users.removeAdminUser(owner.id, owner)).rejects.toBeInstanceOf(
        users.LastOwnerError,
      )
    })

    it('but can be, once a second active owner exists', async () => {
      const second = await users.inviteAdminUser(
        { email: 'owner2@tag.test', displayName: 'Owner Two', role: 'owner' },
        owner,
      )
      await users.claimInvitation('user_owner2', 'owner2@tag.test', 'Owner Two')

      const demoted = await users.changeRole(owner.id, 'manager', owner)
      expect(demoted?.role).toBe('manager')

      // …and now the remaining one is protected in turn.
      await expect(users.changeRole(second.id, 'viewer', owner)).rejects.toBeInstanceOf(
        users.LastOwnerError,
      )
    })

    it('does not count a suspended owner as cover', async () => {
      const second = await users.inviteAdminUser(
        { email: 'owner2@tag.test', displayName: 'Owner Two', role: 'owner' },
        owner,
      )
      await users.setAdminStatus(second.id, 'suspended', owner)

      // The second owner cannot sign in, so the first is still the last one
      // who can actually administer anything.
      await expect(users.changeRole(owner.id, 'viewer', owner)).rejects.toBeInstanceOf(
        users.LastOwnerError,
      )
    })
  })

  describe('assignment candidates', () => {
    it('includes pending invitations but excludes suspended accounts', async () => {
      await users.inviteAdminUser(
        { email: 'pending@tag.test', displayName: 'Pending', role: 'consultant' },
        owner,
      )
      const suspended = await users.inviteAdminUser(
        { email: 'gone@tag.test', displayName: 'Gone', role: 'consultant' },
        owner,
      )
      await users.setAdminStatus(suspended.id, 'suspended', owner)

      const emails = (await users.listAssignableAdmins()).map((u) => u.email)
      // A colleague who has been invited can be given work now and will see it
      // when they arrive; somebody whose access was withdrawn cannot.
      expect(emails).toContain('pending@tag.test')
      expect(emails).not.toContain('gone@tag.test')
    })
  })

  describe('removal', () => {
    it('detaches assigned enquiries rather than deleting them', async () => {
      const helper = await users.inviteAdminUser(
        { email: 'helper@tag.test', displayName: 'Helper', role: 'consultant' },
        owner,
      )
      const repo = await import('@/lib/enquiries/repository')
      const enquiry = await repo.insertEnquiry({
        name: 'Khách hàng',
        phone: '0912345678',
        interest: 'general',
        learnerType: 'self',
        contactTime: 'any',
        locale: 'vi',
        sourceHash: 'x',
      })
      await repo.assignEnquiry(enquiry.id, helper.id, owner)

      await users.removeAdminUser(helper.id, owner)

      const detail = await repo.getEnquiryDetail(enquiry.id)
      expect(detail).not.toBeNull()
      expect(detail?.enquiry.assignedToId).toBeNull()
    })

    it('keeps the audit trail readable after the account is gone', async () => {
      const helper = await users.inviteAdminUser(
        { email: 'helper@tag.test', displayName: 'Helper', role: 'consultant' },
        owner,
      )
      await users.removeAdminUser(helper.id, owner)

      const { listAuditEvents } = await import('./audit')
      const events = await listAuditEvents({ subjectType: 'admin_user', subjectId: helper.id })
      const removal = events.find((event) => event.action === 'user.removed')
      // Actor identity is copied onto the row, so it survives deletions.
      expect(removal?.actorName).toBe('Chủ tài khoản')
      expect(removal?.detail).toMatchObject({ email: 'helper@tag.test' })
    })
  })
})
