import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { AdminIdentity } from '@/lib/admin/session'
import { parseEnquiryQuery } from './query'

/**
 * Integration tests for the enquiry repository, against a real Postgres.
 *
 * These exercise the things a mock cannot: that the trigram index and `ILIKE`
 * actually find a Vietnamese name typed without diacritics, that the date
 * filters land on the right side of midnight in Hanoi, and that a status change
 * and its audit row commit or roll back together.
 *
 * ── Why TEST_DATABASE_URL and not DATABASE_URL ─────────────────────────────
 *
 * This suite truncates every table between tests. Reading the ordinary
 * `DATABASE_URL` would mean that running the tests with a production `.env.local`
 * loaded destroys the customer database — a mistake somebody makes exactly once,
 * and cannot undo. Requiring a separate variable makes that impossible to do by
 * accident, and the suite skips rather than fails when it is absent so the unit
 * tests still run anywhere.
 *
 *   docker run -d --name tag-test-db -e POSTGRES_PASSWORD=devpass \
 *     -e POSTGRES_USER=tag -e POSTGRES_DB=tag_test -p 54329:5432 postgres:17
 *   TEST_DATABASE_URL=postgresql://tag:devpass@localhost:54329/tag_test npm run test:unit
 */
const TEST_URL = process.env.TEST_DATABASE_URL
const describeDb = TEST_URL ? describe : describe.skip

describeDb('enquiry repository', () => {
  let db: typeof import('@/db/client')
  let schema: typeof import('@/db/schema')
  let repo: typeof import('./repository')
  let actor: AdminIdentity

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_URL
    db = await import('@/db/client')
    schema = await import('@/db/schema')
    repo = await import('./repository')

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
        clerkUserId: 'user_test_actor',
        email: 'owner@tag.test',
        displayName: 'Chủ tài khoản',
        role: 'owner',
      })
      .returning()

    actor = {
      id: row!.id,
      clerkUserId: 'user_test_actor',
      email: row!.email,
      displayName: row!.displayName,
      role: 'owner',
      permissions: [],
    }
  })

  const baseEnquiry = {
    phone: '0912345678',
    interest: 'general',
    learnerType: 'self' as const,
    contactTime: 'any' as const,
    locale: 'vi' as const,
    sourceHash: 'abc123',
  }

  async function seed(name: string, overrides: Partial<Parameters<typeof repo.insertEnquiry>[0]> = {}) {
    return repo.insertEnquiry({ ...baseEnquiry, name, ...overrides })
  }

  describe('search', () => {
    it('finds a Vietnamese name typed without diacritics', async () => {
      await seed('Nguyễn Thị Hà')
      const result = await repo.listEnquiries(parseEnquiryQuery({ q: 'nguyen thi ha' }))
      expect(result.total).toBe(1)
      expect(result.items[0]?.name).toBe('Nguyễn Thị Hà')
    })

    it('finds a name containing đ typed as d', async () => {
      // The case that silently breaks with Postgres `unaccent` instead of the
      // application's own folding.
      await seed('Trần Đình Đức')
      const result = await repo.listEnquiries(parseEnquiryQuery({ q: 'tran dinh duc' }))
      expect(result.total).toBe(1)
    })

    it('finds a phone number typed with separators', async () => {
      await seed('An', { phone: '0987654321' })
      const result = await repo.listEnquiries(parseEnquiryQuery({ q: '0987 654 321' }))
      expect(result.total).toBe(1)
    })

    it('searches the message body', async () => {
      await seed('An', { message: 'Muốn thi IELTS mục tiêu 7.0' })
      expect((await repo.listEnquiries(parseEnquiryQuery({ q: 'muc tieu' }))).total).toBe(1)
    })

    it('cannot be used to inject LIKE wildcards', async () => {
      await seed('An')
      await seed('Bình')

      // A bare `%` or `_` would match every row if it reached the pattern. Both
      // are stripped by folding, leaving nothing searchable — which reports no
      // matches rather than quietly returning the whole table.
      for (const term of ['%', '_', '%%', '???']) {
        expect((await repo.listEnquiries(parseEnquiryQuery({ q: term }))).total).toBe(0)
      }

      // A term with a wildcard AND real text matches only on the real text.
      await seed('Anh Tuấn')
      const mixed = await repo.listEnquiries(parseEnquiryQuery({ q: 'anh%' }))
      expect(mixed.total).toBe(1)
      expect(mixed.items[0]?.name).toBe('Anh Tuấn')
    })

    it('returns nothing for a term that matches nothing', async () => {
      await seed('An')
      expect((await repo.listEnquiries(parseEnquiryQuery({ q: 'zzzzz' }))).total).toBe(0)
    })
  })

  describe('filters', () => {
    it('filters by status and by assignment', async () => {
      const a = await seed('A')
      await seed('B')
      await repo.changeStatus(a.id, 'enrolled', actor)
      await repo.assignEnquiry(a.id, actor.id, actor)

      expect((await repo.listEnquiries(parseEnquiryQuery({ status: 'enrolled' }))).total).toBe(1)
      expect((await repo.listEnquiries(parseEnquiryQuery({ status: 'new' }))).total).toBe(1)
      expect(
        (await repo.listEnquiries(parseEnquiryQuery({ assigned: 'unassigned' }))).total,
      ).toBe(1)
      expect((await repo.listEnquiries(parseEnquiryQuery({ assigned: actor.id }))).total).toBe(1)
    })

    it('includes both endpoints of a date range, in Vietnam time', async () => {
      const { sql } = await import('drizzle-orm')
      const row = await seed('Late night')
      // 00:30 in Hanoi on 12 Aug — 17:30 UTC on 11 Aug. A UTC-anchored filter
      // would file this under the 11th.
      await db
        .getDb()
        .execute(
          sql`update enquiries set received_at = '2026-08-12T00:30:00+07:00' where id = ${row.id}`,
        )

      expect(
        (await repo.listEnquiries(parseEnquiryQuery({ from: '2026-08-12', to: '2026-08-12' })))
          .total,
      ).toBe(1)
      expect(
        (await repo.listEnquiries(parseEnquiryQuery({ from: '2026-08-11', to: '2026-08-11' })))
          .total,
      ).toBe(0)
    })
  })

  describe('pagination', () => {
    it('clamps a page beyond the end rather than returning nothing', async () => {
      await seed('Only one')
      const result = await repo.listEnquiries(parseEnquiryQuery({ page: '99' }))
      expect(result.page).toBe(1)
      expect(result.items).toHaveLength(1)
    })

    it('reports a total independent of the page size', async () => {
      for (let i = 0; i < 30; i += 1) await seed(`Người ${i}`)
      const result = await repo.listEnquiries(parseEnquiryQuery({}))
      expect(result.total).toBe(30)
      expect(result.items).toHaveLength(25)
      expect(result.pageCount).toBe(2)
    })
  })

  describe('mutations write an audit row atomically', () => {
    it('records a status change with its before and after', async () => {
      const enquiry = await seed('An')
      await repo.changeStatus(enquiry.id, 'contacted', actor)

      const detail = await repo.getEnquiryDetail(enquiry.id)
      expect(detail?.enquiry.status).toBe('contacted')
      expect(detail?.history).toHaveLength(1)
      expect(detail?.history[0]?.action).toBe('enquiry.status_changed')
      expect(detail?.history[0]?.detail).toMatchObject({ from: 'new', to: 'contacted' })
    })

    it('does not record a no-op transition', async () => {
      const enquiry = await seed('An')
      expect(await repo.changeStatus(enquiry.id, 'new', actor)).toBeNull()
      expect((await repo.getEnquiryDetail(enquiry.id))?.history).toHaveLength(0)
    })

    it('keeps the note body out of the audit detail', async () => {
      const enquiry = await seed('An')
      await repo.addNote(enquiry.id, 'Số điện thoại riêng: 0900000000', actor)

      const detail = await repo.getEnquiryDetail(enquiry.id)
      expect(detail?.notes[0]?.body).toContain('0900000000')
      // The audit trail is read more widely and retained longer than the record
      // it describes, so personal data must not be copied into it.
      expect(JSON.stringify(detail?.history[0]?.detail)).not.toContain('0900000000')
    })

    it('leaves the audit row behind after the enquiry is deleted', async () => {
      const enquiry = await seed('An')
      await repo.addNote(enquiry.id, 'ghi chú', actor)
      await repo.deleteEnquiry(enquiry.id, actor)

      expect(await repo.getEnquiryDetail(enquiry.id)).toBeNull()

      const { listAuditEvents } = await import('@/lib/admin/audit')
      const events = await listAuditEvents({ subjectType: 'enquiry', subjectId: enquiry.id })
      expect(events.some((e) => e.action === 'enquiry.deleted')).toBe(true)
      // …and it still says who did it, by name, not by a dangling id.
      expect(events[0]?.actorEmail).toBe('owner@tag.test')
    })

    it('cascades notes away with the enquiry', async () => {
      const enquiry = await seed('An')
      await repo.addNote(enquiry.id, 'ghi chú', actor)
      await repo.deleteEnquiry(enquiry.id, actor)

      const { sql } = await import('drizzle-orm')
      const remaining = await db.getDb().execute(sql`select count(*)::int as n from enquiry_notes`)
      expect((remaining.rows[0] as { n: number }).n).toBe(0)
    })
  })

  describe('insertEnquiry', () => {
    it('builds the search haystack from every searchable field', async () => {
      const row = await seed('Nguyễn Văn An', {
        email: 'AN@Example.com',
        message: 'Học buổi tối',
      })
      expect(row.searchText).toContain('nguyen van an')
      expect(row.searchText).toContain('an example com')
      expect(row.searchText).toContain('hoc buoi toi')
    })

    it('defaults a new enquiry to the front of the funnel', async () => {
      const row = await seed('An')
      expect(row.status).toBe('new')
      expect(row.assignedToId).toBeNull()
    })
  })

  describe('countByStatus', () => {
    it('reports every status including the empty ones', async () => {
      await seed('A')
      const counts = await repo.countByStatus()
      expect(counts).toEqual({ new: 1, contacted: 0, consulting: 0, enrolled: 0, lost: 0 })
    })
  })
})
