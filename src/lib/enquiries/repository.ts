import {
  and,
  asc,
  desc,
  eq,
  getTableColumns,
  gte,
  ilike,
  isNull,
  lt,
  or,
  sql,
  type SQL,
} from 'drizzle-orm'
import { getDb } from '@/db/client'
import {
  adminUsers,
  auditEvents,
  enquiries,
  enquiryNotes,
  type AuditEventRow,
  type EnquiryNoteRow,
  type EnquiryRow,
  type EnquiryStatus,
} from '@/db/schema'
import { recordAudit } from '@/lib/admin/audit'
import type { AdminIdentity } from '@/lib/admin/session'
import { digitsOnly, searchFold } from '@/lib/text'
import {
  endOfBusinessDay,
  startOfBusinessDay,
  PAGE_SIZE,
  UNASSIGNED,
  type EnquiryListQuery,
} from './query'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  ENQUIRY DATA ACCESS
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Every SQL statement that touches enquiries lives here. Pages and server
 * actions call these functions and never build a query themselves — the same
 * layering `lib/content/repository.ts` uses for the public site, and the reason
 * the storage engine can change without any screen changing shape.
 *
 * Mutations take the acting administrator and write their audit row inside the
 * SAME transaction as the change. If the audit insert fails, the change rolls
 * back. An audit trail that records only the writes that happened to succeed
 * afterwards is not an audit trail.
 */

// ── Reading ─────────────────────────────────────────────────────────────────

export interface EnquiryListItem extends EnquiryRow {
  assignedToName: string | null
}

export interface EnquiryListResult {
  items: EnquiryListItem[]
  total: number
  page: number
  pageCount: number
}

/**
 * Translates a parsed query into SQL conditions.
 *
 * Note there is no string interpolation anywhere below: Drizzle parameterises
 * every value, including the `ILIKE` patterns. The `%` wrapping is applied to a
 * value, not spliced into the statement.
 */
function buildFilters(query: EnquiryListQuery): SQL[] {
  const filters: SQL[] = []

  if (query.q) {
    /**
     * Two patterns, OR'd.
     *
     * `searchFold` reduces both the stored haystack and the typed needle to
     * folded lowercase alphanumerics, so `nguyen van` finds `Nguyễn Văn`. It
     * also strips `%` and `_`, which is why these patterns cannot be used to
     * inject LIKE wildcards.
     *
     * The digits-only pattern exists because people read phone numbers back in
     * groups — `0912 345 678` — while the column stores them unseparated.
     */
    const folded = searchFold(query.q)
    const digits = digitsOnly(query.q)

    const patterns: SQL[] = []
    if (folded) patterns.push(ilike(enquiries.searchText, `%${folded}%`))
    if (digits.length >= 3) patterns.push(ilike(enquiries.searchText, `%${digits}%`))

    if (patterns.length === 0) {
      /**
       * The term survived parsing but contains nothing searchable — `%`, `???`,
       * a lone `_`. Returning the unfiltered list here would be worse than
       * useless: the search box still shows what was typed, so a full list reads
       * as "everything matched". They searched for something and nothing
       * matched, so say that.
       */
      filters.push(sql`false`)
    } else {
      const combined = patterns.length > 1 ? or(...patterns) : patterns[0]
      if (combined) filters.push(combined)
    }
  }

  if (query.status) filters.push(eq(enquiries.status, query.status))

  if (query.assignedTo === UNASSIGNED) {
    filters.push(isNull(enquiries.assignedToId))
  } else if (query.assignedTo) {
    filters.push(eq(enquiries.assignedToId, query.assignedTo))
  }

  if (query.interest) filters.push(eq(enquiries.interest, query.interest))
  if (query.learnerType) filters.push(eq(enquiries.learnerType, query.learnerType))
  if (query.contactTime) filters.push(eq(enquiries.contactTime, query.contactTime))
  if (query.locale) filters.push(eq(enquiries.locale, query.locale))

  // Inclusive of both named days: `to` becomes an exclusive bound at the start
  // of the following day, so `from=to=today` returns today in full.
  if (query.from) filters.push(gte(enquiries.receivedAt, startOfBusinessDay(query.from)))
  if (query.to) filters.push(lt(enquiries.receivedAt, endOfBusinessDay(query.to)))

  return filters
}

export async function listEnquiries(query: EnquiryListQuery): Promise<EnquiryListResult> {
  const db = getDb()
  const filters = buildFilters(query)
  const where = filters.length > 0 ? and(...filters) : undefined

  const [totals] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(enquiries)
    .where(where)

  const total = totals?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  // Clamp rather than 404: deleting rows can strand a bookmarked page number,
  // and an empty screen with working pagination beats an error.
  const page = Math.min(Math.max(query.page, 1), pageCount)

  const items = await db
    .select({
      ...getTableColumns(enquiries),
      assignedToName: adminUsers.displayName,
    })
    .from(enquiries)
    .leftJoin(adminUsers, eq(enquiries.assignedToId, adminUsers.id))
    .where(where)
    .orderBy(desc(enquiries.receivedAt))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE)

  return { items, total, page, pageCount }
}

export interface EnquiryDetail {
  enquiry: EnquiryListItem
  notes: (EnquiryNoteRow & { authorRole: string | null })[]
  history: AuditEventRow[]
}

export async function getEnquiryDetail(id: string): Promise<EnquiryDetail | null> {
  const db = getDb()

  const [enquiry] = await db
    .select({
      ...getTableColumns(enquiries),
      assignedToName: adminUsers.displayName,
    })
    .from(enquiries)
    .leftJoin(adminUsers, eq(enquiries.assignedToId, adminUsers.id))
    .where(eq(enquiries.id, id))
    .limit(1)

  if (!enquiry) return null

  const [notes, history] = await Promise.all([
    db
      .select({
        ...getTableColumns(enquiryNotes),
        authorRole: adminUsers.role,
      })
      .from(enquiryNotes)
      .leftJoin(adminUsers, eq(enquiryNotes.authorId, adminUsers.id))
      .where(eq(enquiryNotes.enquiryId, id))
      .orderBy(asc(enquiryNotes.createdAt)),

    db
      .select()
      .from(auditEvents)
      .where(and(eq(auditEvents.subjectType, 'enquiry'), eq(auditEvents.subjectId, id)))
      .orderBy(asc(auditEvents.createdAt)),
  ])

  return { enquiry, notes, history }
}

/** Every status with its count, including the ones at zero. */
export async function countByStatus(): Promise<Record<EnquiryStatus, number>> {
  const rows = await getDb()
    .select({ status: enquiries.status, total: sql<number>`count(*)::int` })
    .from(enquiries)
    .groupBy(enquiries.status)

  const counts = { new: 0, contacted: 0, consulting: 0, enrolled: 0, lost: 0 }
  for (const row of rows) counts[row.status] = row.total
  return counts
}

/** The newest enquiries, for the dashboard. */
export async function recentEnquiries(limit = 8): Promise<EnquiryListItem[]> {
  return getDb()
    .select({
      ...getTableColumns(enquiries),
      assignedToName: adminUsers.displayName,
    })
    .from(enquiries)
    .leftJoin(adminUsers, eq(enquiries.assignedToId, adminUsers.id))
    .orderBy(desc(enquiries.receivedAt))
    .limit(limit)
}

/**
 * Rows for a CSV export.
 *
 * Bounded, because an export is a full table read that also removes the data
 * from every access control this application has. If a legitimate export ever
 * hits the cap, that is a conversation worth having rather than a limit worth
 * silently raising.
 */
export const EXPORT_LIMIT = 5000

export async function listForExport(query: EnquiryListQuery): Promise<EnquiryListItem[]> {
  const filters = buildFilters(query)
  return getDb()
    .select({
      ...getTableColumns(enquiries),
      assignedToName: adminUsers.displayName,
    })
    .from(enquiries)
    .leftJoin(adminUsers, eq(enquiries.assignedToId, adminUsers.id))
    .where(filters.length > 0 ? and(...filters) : undefined)
    .orderBy(desc(enquiries.receivedAt))
    .limit(EXPORT_LIMIT)
}

// ── Writing ─────────────────────────────────────────────────────────────────

export interface NewEnquiryInput {
  name: string
  phone: string
  email?: string | undefined
  interest: string
  learnerType: 'self' | 'child' | 'organisation'
  contactTime: 'any' | 'morning' | 'afternoon' | 'evening'
  message?: string | undefined
  locale: 'vi' | 'en'
  sourceHash: string
}

/**
 * Stores a submission from the public form.
 *
 * `search_text` is built here, once, from the same folding the search box uses.
 * It is the only derived column, and it is derived at exactly one point in the
 * codebase — see the note in `lib/text.ts` for why that matters.
 */
export async function insertEnquiry(input: NewEnquiryInput): Promise<EnquiryRow> {
  const searchText = searchFold(
    [input.name, input.phone, input.email, input.message].filter(Boolean).join(' '),
  )

  const [row] = await getDb()
    .insert(enquiries)
    .values({ ...input, email: input.email ?? null, message: input.message ?? null, searchText })
    .returning()

  if (!row) throw new Error('Insert returned no row')
  return row
}

export async function changeStatus(
  id: string,
  status: EnquiryStatus,
  actor: AdminIdentity,
): Promise<EnquiryRow | null> {
  return getDb().transaction(async (tx) => {
    const [before] = await tx
      .select({ status: enquiries.status })
      .from(enquiries)
      .where(eq(enquiries.id, id))
      .limit(1)

    if (!before) return null
    // Not an error, just nothing to record — a double-submitted form or a stale
    // tab should not litter the audit trail with no-op transitions.
    if (before.status === status) return null

    const [updated] = await tx
      .update(enquiries)
      .set({ status, statusChangedAt: new Date() })
      .where(eq(enquiries.id, id))
      .returning()

    if (!updated) return null

    await recordAudit(tx, {
      actor,
      action: 'enquiry.status_changed',
      subjectType: 'enquiry',
      subjectId: id,
      detail: { from: before.status, to: status },
    })

    return updated
  })
}

export async function assignEnquiry(
  id: string,
  assigneeId: string | null,
  actor: AdminIdentity,
): Promise<EnquiryRow | null> {
  return getDb().transaction(async (tx) => {
    const [updated] = await tx
      .update(enquiries)
      .set({ assignedToId: assigneeId })
      .where(eq(enquiries.id, id))
      .returning()

    if (!updated) return null

    let assigneeName: string | null = null
    if (assigneeId) {
      const [assignee] = await tx
        .select({ displayName: adminUsers.displayName })
        .from(adminUsers)
        .where(eq(adminUsers.id, assigneeId))
        .limit(1)
      assigneeName = assignee?.displayName ?? null
    }

    await recordAudit(tx, {
      actor,
      action: 'enquiry.assigned',
      subjectType: 'enquiry',
      subjectId: id,
      detail: { assigneeId, assigneeName },
    })

    return updated
  })
}

export async function addNote(
  id: string,
  body: string,
  actor: AdminIdentity,
): Promise<EnquiryNoteRow | null> {
  return getDb().transaction(async (tx) => {
    const [exists] = await tx
      .select({ id: enquiries.id })
      .from(enquiries)
      .where(eq(enquiries.id, id))
      .limit(1)

    if (!exists) return null

    const [note] = await tx
      .insert(enquiryNotes)
      .values({
        enquiryId: id,
        authorId: actor.id,
        authorName: actor.displayName,
        body,
      })
      .returning()

    if (!note) return null

    await recordAudit(tx, {
      actor,
      action: 'enquiry.note_added',
      subjectType: 'enquiry',
      subjectId: id,
      // The note body is deliberately NOT copied here — see lib/admin/audit.ts.
      detail: { noteId: note.id, length: body.length },
    })

    return note
  })
}

export async function deleteEnquiry(id: string, actor: AdminIdentity): Promise<boolean> {
  return getDb().transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: enquiries.id, status: enquiries.status, receivedAt: enquiries.receivedAt })
      .from(enquiries)
      .where(eq(enquiries.id, id))
      .limit(1)

    if (!existing) return false

    /**
     * Audit first. `audit_events` has no foreign key to `enquiries` precisely so
     * that the record of a deletion outlives the thing deleted — the row is the
     * only remaining evidence the enquiry ever existed.
     */
    await recordAudit(tx, {
      actor,
      action: 'enquiry.deleted',
      subjectType: 'enquiry',
      subjectId: id,
      detail: { status: existing.status, receivedAt: existing.receivedAt.toISOString() },
    })

    await tx.delete(enquiries).where(eq(enquiries.id, id))
    return true
  })
}

/** Records that an export happened. There is no row to attach it to, so the
    filter that produced it is the subject. */
export async function recordExport(
  query: EnquiryListQuery,
  rowCount: number,
  actor: AdminIdentity,
): Promise<void> {
  await recordAudit(getDb(), {
    actor,
    action: 'enquiry.exported',
    subjectType: 'system',
    subjectId: null,
    detail: {
      rowCount,
      truncated: rowCount >= EXPORT_LIMIT,
      filters: {
        q: query.q || undefined,
        status: query.status,
        assignedTo: query.assignedTo,
        from: query.from,
        to: query.to,
      },
    },
  })
}
