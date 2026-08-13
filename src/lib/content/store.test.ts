import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { AdminIdentity } from '@/lib/admin/session'

/**
 * Integration tests for the content store, against a real Postgres.
 *
 * These cover the claims the whole content migration rests on, and every one of
 * them is a thing a mock would happily lie about:
 *
 *   • an unpublished document is genuinely absent from what the public site
 *     reads — not merely hidden by a component
 *   • a scheduled document becomes visible when its time passes, with no job
 *     running anywhere
 *   • a slug collision is refused by the database, not by a hopeful check
 *   • every write commits its audit row in the same transaction, so there is no
 *     path that changes content without recording who did it
 *
 * ── Why TEST_DATABASE_URL and not DATABASE_URL ─────────────────────────────
 *
 * This suite truncates tables between tests, so pointing it at a real database
 * would destroy real content. Requiring a separate variable makes that
 * impossible by accident, and skipping rather than failing when it is absent
 * keeps the unit tests runnable anywhere. Same rule as the enquiry repository
 * suite; see the note at the top of `lib/enquiries/repository.test.ts`.
 */
const TEST_URL = process.env.TEST_DATABASE_URL
const describeDb = TEST_URL ? describe : describe.skip

describeDb('content store', () => {
  let db: typeof import('@/db/client')
  let schema: typeof import('@/db/schema')
  let store: typeof import('./store')
  let actor: AdminIdentity

  /** A minimal valid teacher. Tests override only the field under test. */
  const teacher = (id: string, name = 'Nguyễn Test') => ({
    id,
    name,
    role: { vi: 'Giảng viên', en: 'Instructor' },
    credentials: ['CELTA'],
    bio: { vi: 'Tiểu sử ngắn.', en: 'A short bio.' },
    specialties: { vi: ['Giao tiếp'], en: ['Communication'] },
    programIds: [],
    provenance: 'verified' as const,
  })

  /** A minimal valid FAQ — the simplest schema, used where the type is incidental. */
  const faq = (id: string) => ({
    id,
    topic: 'general' as const,
    question: { vi: 'Câu hỏi?', en: 'A question?' },
    answer: { vi: 'Trả lời.', en: 'An answer.' },
    provenance: 'verified' as const,
  })

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_URL
    db = await import('@/db/client')
    schema = await import('@/db/schema')
    store = await import('./store')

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
        sql`truncate table audit_events, content_documents, site_settings, admin_users restart identity cascade`,
      )

    const [row] = await db
      .getDb()
      .insert(schema.adminUsers)
      .values({
        email: 'owner@example.test',
        displayName: 'Chủ tài khoản',
        role: 'owner',
        clerkUserId: 'user_test_owner',
      })
      .returning()

    actor = {
      id: row!.id,
      clerkUserId: 'user_test_owner',
      email: row!.email,
      displayName: row!.displayName,
      role: 'owner',
      permissions: [],
    }
  })

  // ── The public/unpublished boundary ───────────────────────────────────────

  describe('publication', () => {
    it('keeps a draft out of the public corpus entirely', async () => {
      await store.saveDocument({ type: 'teacher', id: 'gv-draft', body: teacher('gv-draft') }, actor)

      const published = await store.loadCorpus()
      expect(published.teacher).toHaveLength(0)

      // …while the admin still sees it. A draft that is invisible to its own
      // author is a lost document, not a private one.
      const all = await store.loadCorpus({ includeUnpublished: true })
      expect(all.teacher).toHaveLength(1)
    })

    it('publishes and unpublishes', async () => {
      await store.saveDocument({ type: 'teacher', id: 'gv-a', body: teacher('gv-a') }, actor)

      await store.setLifecycle('teacher', 'gv-a', 'published', actor)
      expect((await store.loadCorpus()).teacher).toHaveLength(1)

      await store.setLifecycle('teacher', 'gv-a', 'draft', actor)
      expect((await store.loadCorpus()).teacher).toHaveLength(0)
    })

    it('keeps an archived document out of the public corpus', async () => {
      await store.saveDocument(
        { type: 'teacher', id: 'gv-b', body: teacher('gv-b'), lifecycle: 'published' },
        actor,
      )
      await store.setLifecycle('teacher', 'gv-b', 'archived', actor)

      expect((await store.loadCorpus()).teacher).toHaveLength(0)
    })

    it('stamps publishedAt once and never moves it', async () => {
      await store.saveDocument({ type: 'teacher', id: 'gv-c', body: teacher('gv-c') }, actor)
      const first = await store.setLifecycle('teacher', 'gv-c', 'published', actor)
      const stamped = first!.publishedAt

      expect(stamped).toBeInstanceOf(Date)

      // An edit, then an unpublish/republish cycle. `publishedAt` means "when
      // this went live", so a typo fix must not reset an article's date.
      await store.saveDocument(
        { type: 'teacher', id: 'gv-c', body: teacher('gv-c', 'Sửa tên'), lifecycle: 'published' },
        actor,
      )
      await store.setLifecycle('teacher', 'gv-c', 'draft', actor)
      const again = await store.setLifecycle('teacher', 'gv-c', 'published', actor)

      expect(again!.publishedAt?.getTime()).toBe(stamped!.getTime())
    })
  })

  describe('scheduling', () => {
    it('hides a document scheduled for the future', async () => {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
      await store.saveDocument({ type: 'faq', id: 'faq-future', body: faq('faq-future') }, actor)
      await store.setLifecycle('faq', 'faq-future', 'scheduled', actor, tomorrow)

      expect((await store.loadCorpus()).faq).toHaveLength(0)
    })

    /**
     * The one that proves there is no cron job to forget.
     *
     * Visibility is evaluated in SQL at read time, so a document whose moment
     * has passed is live on the next request whether or not any background
     * worker is running.
     */
    it('shows a document whose scheduled time has passed, with no job running', async () => {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
      await store.saveDocument({ type: 'faq', id: 'faq-past', body: faq('faq-past') }, actor)
      await store.setLifecycle('faq', 'faq-past', 'scheduled', actor, yesterday)

      expect((await store.loadCorpus()).faq).toHaveLength(1)
      expect(await store.listDueScheduled()).toHaveLength(1)
    })

    it('refuses a scheduled document with no date, at the database level', async () => {
      await store.saveDocument({ type: 'faq', id: 'faq-x', body: faq('faq-x') }, actor)

      // A scheduled row without a timestamp would be invisible forever and
      // never show as overdue, so the CHECK constraint rejects it.
      await expect(
        store.setLifecycle('faq', 'faq-x', 'scheduled', actor, null),
      ).rejects.toThrow()
    })
  })

  // ── Integrity ─────────────────────────────────────────────────────────────

  describe('integrity', () => {
    it('refuses a duplicate slug within a type', async () => {
      const area = (id: string) => ({
        id,
        slug: { vi: 'trung-lap', en: 'duplicate' },
        order: 1,
        icon: 'language',
        name: { vi: 'Tên', en: 'Name' },
        tagline: { vi: 'Một dòng', en: 'One line' },
        summary: { vi: 'Tóm tắt', en: 'Summary' },
        faqIds: [],
        seo: {
          vi: { title: 'Tiêu đề', description: 'x'.repeat(60) },
          en: { title: 'Title', description: 'y'.repeat(60) },
        },
        provenance: 'verified' as const,
      })

      await store.saveDocument({ type: 'area', id: 'area-one', body: area('area-one') }, actor)

      // Two pages on one URL is the failure this prevents, and it is caught by
      // a unique index rather than by an application check that a concurrent
      // write could slip past.
      await expect(
        store.saveDocument({ type: 'area', id: 'area-two', body: area('area-two') }, actor),
      ).rejects.toThrow()
    })

    it('rejects a document that does not match its schema', async () => {
      await expect(
        store.saveDocument(
          { type: 'teacher', id: 'gv-bad', body: { id: 'gv-bad', name: '' } },
          actor,
        ),
      ).rejects.toThrow(store.ContentValidationError)
    })

    it('drops a malformed row from the public corpus rather than failing the page', async () => {
      await store.saveDocument(
        { type: 'teacher', id: 'gv-ok', body: teacher('gv-ok'), lifecycle: 'published' },
        actor,
      )

      // Simulates a row that got in some other way — a restore from an older
      // backup, a hand-edit at a psql prompt. One bad row must cost one card,
      // not the whole Teachers page.
      const { sql } = await import('drizzle-orm')
      await db.getDb().execute(
        sql`insert into content_documents (type, id, data, lifecycle)
            values ('teacher', 'gv-corrupt', '{"id":"gv-corrupt"}'::jsonb, 'published')`,
      )

      const corpus = await store.loadCorpus()
      expect(corpus.teacher).toHaveLength(1)
      expect((corpus.teacher[0] as { id: string }).id).toBe('gv-ok')
    })
  })

  // ── Search and ordering ───────────────────────────────────────────────────

  describe('search', () => {
    it('finds a Vietnamese name typed without diacritics', async () => {
      await store.saveDocument(
        { type: 'teacher', id: 'gv-dai', body: teacher('gv-dai', 'Trần Đại Nghĩa') },
        actor,
      )

      // Postgres `unaccent` does not map đ to d, which is why the fold happens
      // in the application. This is the assertion that proves it.
      const found = await store.listDocuments('teacher', { q: 'dai nghia' })
      expect(found.items.map((item) => item.id)).toEqual(['gv-dai'])
    })

    it('finds a document by its id', async () => {
      await store.saveDocument({ type: 'teacher', id: 'gv-slug', body: teacher('gv-slug') }, actor)
      const found = await store.listDocuments('teacher', { q: 'gv-slug' })
      expect(found.items).toHaveLength(1)
    })

    it('filters by lifecycle', async () => {
      await store.saveDocument({ type: 'faq', id: 'faq-d', body: faq('faq-d') }, actor)
      await store.saveDocument(
        { type: 'faq', id: 'faq-p', body: faq('faq-p'), lifecycle: 'published' },
        actor,
      )

      const drafts = await store.listDocuments('faq', { lifecycle: 'draft' })
      expect(drafts.items.map((i) => i.id)).toEqual(['faq-d'])
    })
  })

  describe('ordering', () => {
    it('swaps a document with its neighbour', async () => {
      for (const [index, id] of ['faq-1', 'faq-2', 'faq-3'].entries()) {
        await store.saveDocument({ type: 'faq', id, body: faq(id) }, actor)
        const { sql } = await import('drizzle-orm')
        await db
          .getDb()
          .execute(sql`update content_documents set sort_order = ${index} where id = ${id}`)
      }

      await store.moveDocument('faq', 'faq-3', 'up', actor)

      const list = await store.listDocuments('faq')
      expect(list.items.map((i) => i.id)).toEqual(['faq-1', 'faq-3', 'faq-2'])
    })

    it('reports no movement at the end of the list rather than throwing', async () => {
      await store.saveDocument({ type: 'faq', id: 'faq-only', body: faq('faq-only') }, actor)
      expect(await store.moveDocument('faq', 'faq-only', 'up', actor)).toBe(false)
    })
  })

  // ── The audit trail ───────────────────────────────────────────────────────

  describe('audit', () => {
    it('records every content action with its actor', async () => {
      await store.saveDocument({ type: 'faq', id: 'faq-a', body: faq('faq-a') }, actor)
      await store.saveDocument(
        { type: 'faq', id: 'faq-a', body: faq('faq-a'), lifecycle: 'draft' },
        actor,
      )
      await store.setLifecycle('faq', 'faq-a', 'published', actor)
      await store.setProvenance('faq', 'faq-a', 'verified', actor)
      await store.setLifecycle('faq', 'faq-a', 'archived', actor)
      await store.deleteDocument('faq', 'faq-a', actor)

      const { listAuditEvents } = await import('@/lib/admin/audit')
      const events = await listAuditEvents({ subjectType: 'content', subjectId: 'faq:faq-a' })

      expect(events.map((e) => e.action)).toEqual([
        'content.deleted',
        'content.archived',
        'content.provenance_changed',
        'content.published',
        'content.updated',
        'content.created',
      ])

      for (const event of events) {
        expect(event.actorEmail).toBe('owner@example.test')
        expect(event.actorName).toBe('Chủ tài khoản')
      }
    })

    /**
     * The deletion audit row must outlive the thing it describes.
     *
     * `deleteDocument` writes the audit row BEFORE the delete, inside the same
     * transaction, so there is no ordering in which the document disappears
     * without a record of who removed it.
     */
    it('keeps the audit row after the document is destroyed', async () => {
      await store.saveDocument(
        { type: 'faq', id: 'faq-gone', body: faq('faq-gone'), lifecycle: 'archived' },
        actor,
      )
      await store.deleteDocument('faq', 'faq-gone', actor)

      expect(await store.getDocument('faq', 'faq-gone')).toBeNull()

      const { listAuditEvents } = await import('@/lib/admin/audit')
      const events = await listAuditEvents({ subjectType: 'content', subjectId: 'faq:faq-gone' })
      expect(events.some((e) => e.action === 'content.deleted')).toBe(true)
    })

    it('rolls the audit row back when the write fails', async () => {
      // A slug collision aborts the transaction; the audit row must go with it,
      // or the trail claims a change that never happened.
      const { listAuditEvents } = await import('@/lib/admin/audit')
      const before = await listAuditEvents({ subjectType: 'content', limit: 100 })

      await expect(
        store.saveDocument({ type: 'teacher', id: 'gv-bad', body: { id: 'gv-bad' } }, actor),
      ).rejects.toThrow()

      const after = await listAuditEvents({ subjectType: 'content', limit: 100 })
      expect(after).toHaveLength(before.length)
    })
  })

  // ── Reporting ─────────────────────────────────────────────────────────────

  describe('pre-launch reporting', () => {
    it('separates demo content that is publicly visible from demo content that is not', async () => {
      await store.saveDocument(
        {
          type: 'faq',
          id: 'faq-live-demo',
          body: faq('faq-live-demo'),
          lifecycle: 'published',
          provenance: 'demo',
        },
        actor,
      )
      await store.saveDocument(
        {
          type: 'faq',
          id: 'faq-hidden-demo',
          body: faq('faq-hidden-demo'),
          provenance: 'demo',
        },
        actor,
      )

      expect((await store.listDemoDocuments()).map((d) => d.id).sort()).toEqual([
        'faq-hidden-demo',
        'faq-live-demo',
      ])

      // The urgent list: fake information a visitor can read right now.
      expect((await store.listPublishedDemoDocuments()).map((d) => d.id)).toEqual([
        'faq-live-demo',
      ])
    })

    it('counts documents by type and lifecycle', async () => {
      await store.saveDocument({ type: 'faq', id: 'faq-1', body: faq('faq-1') }, actor)
      await store.saveDocument(
        { type: 'faq', id: 'faq-2', body: faq('faq-2'), lifecycle: 'published' },
        actor,
      )

      const counts = await store.countDocuments()
      expect(counts.faq.draft).toBe(1)
      expect(counts.faq.published).toBe(1)
      expect(counts.teacher.published).toBe(0)
    })
  })
})
