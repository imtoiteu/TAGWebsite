import { and, asc, desc, eq, ilike, inArray, lte, or, sql, type SQL } from 'drizzle-orm'
import { getDb } from '@/db/client'
import {
  contentDocuments,
  contentTypes,
  type ContentDocumentRow,
  type ContentLifecycle,
  type ContentProvenance,
  type ContentType,
} from '@/db/schema'
import type { AdminIdentity } from '@/lib/admin/session'
import { recordAudit, type AuditAction } from '@/lib/admin/audit'
import { searchFold } from '@/lib/text'
import { definitionFor, projectionOf } from './registry'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THE CONTENT DOCUMENT STORE
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * The only module that issues SQL against `content_documents`. Pages, actions
 * and the public repository all call functions here; none of them builds a
 * query. That is the same boundary `lib/enquiries/repository.ts` keeps, for the
 * same reason — it is where authorization, validation and the audit trail can
 * be guaranteed rather than remembered.
 *
 * ── Validation runs on the way OUT as well as on the way in ─────────────────
 *
 * Every read re-parses the jsonb body through the entity's Zod schema. That
 * looks redundant — the row was validated when it was written — but it is the
 * thing that makes a jsonb body safe to build a website on. A row can be
 * changed by a migration, by a restore from an older backup, or by somebody
 * with a psql prompt, and none of those go through the write path. Parsing on
 * read means the failure surfaces as a caught, logged, skipped document instead
 * of as a page that renders `undefined` to a customer.
 *
 * A document that fails to parse is DROPPED from the public corpus and logged,
 * never rendered half-built. See `parseRows`.
 */

/** Everything an admin list needs about a document, without its body. */
export interface DocumentSummary {
  type: ContentType
  id: string
  lifecycle: ContentLifecycle
  provenance: ContentProvenance
  sortOrder: number
  slugVi: string | null
  slugEn: string | null
  publishedAt: Date | null
  scheduledFor: Date | null
  updatedAt: Date
  updatedByName: string | null
  data: Record<string, unknown>
}

function toSummary(row: ContentDocumentRow): DocumentSummary {
  return {
    type: row.type,
    id: row.id,
    lifecycle: row.lifecycle,
    provenance: row.provenance,
    sortOrder: row.sortOrder,
    slugVi: row.slugVi,
    slugEn: row.slugEn,
    publishedAt: row.publishedAt,
    scheduledFor: row.scheduledFor,
    updatedAt: row.updatedAt,
    updatedByName: row.updatedByName,
    data: row.data,
  }
}

/**
 * Whether a document is publicly visible right now.
 *
 * Expressed as SQL rather than as a filter in JavaScript so the database can
 * use the `(type, lifecycle)` index, and so "what the public sees" has exactly
 * one definition. `scheduled` becomes visible the moment its timestamp passes;
 * there is no job that has to run for that to happen.
 */
function publiclyVisible(): SQL {
  return or(
    eq(contentDocuments.lifecycle, 'published'),
    and(
      eq(contentDocuments.lifecycle, 'scheduled'),
      lte(contentDocuments.scheduledFor, sql`now()`),
    ),
  )!
}

/**
 * Parses rows of one type, dropping and logging anything malformed.
 *
 * Returning the good documents rather than throwing is deliberate: one bad row
 * should cost the site that one teacher card, not the entire Teachers page.
 */
function parseRows(type: ContentType, rows: ContentDocumentRow[]): unknown[] {
  const definition = definitionFor(type)
  const parsed: unknown[] = []

  for (const row of rows) {
    const result = definition.schema.safeParse(row.data)
    if (!result.success) {
      console.error(
        `[content] dropping malformed ${type} "${row.id}":`,
        result.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`).join('; '),
      )
      continue
    }
    parsed.push(result.data)
  }

  return parsed
}

/** Every content type, each holding its validated documents. */
export type Corpus = Record<ContentType, unknown[]>

function emptyCorpus(): Corpus {
  return Object.fromEntries(contentTypes.map((type) => [type, [] as unknown[]])) as unknown as Corpus
}

/**
 * Loads the whole corpus in ONE query.
 *
 * The site is a few hundred documents and every page needs several types
 * (a course page needs its program, its teachers and its FAQs), so nine
 * per-type queries would be nine round trips to render one page. One query,
 * partitioned in memory, is both simpler and faster at this size. If the corpus
 * ever outgrows that, this is the single function to change.
 */
export async function loadCorpus(options: { includeUnpublished?: boolean } = {}): Promise<Corpus> {
  const rows = await getDb()
    .select()
    .from(contentDocuments)
    .where(options.includeUnpublished ? undefined : publiclyVisible())
    .orderBy(asc(contentDocuments.type), asc(contentDocuments.sortOrder), asc(contentDocuments.id))

  const byType = new Map<ContentType, ContentDocumentRow[]>()
  for (const row of rows) {
    const bucket = byType.get(row.type)
    if (bucket) bucket.push(row)
    else byType.set(row.type, [row])
  }

  const corpus = emptyCorpus()
  for (const type of contentTypes) {
    corpus[type] = parseRows(type, byType.get(type) ?? [])
  }
  return corpus
}

// ── Admin reads ─────────────────────────────────────────────────────────────

export interface DocumentListQuery {
  q?: string
  lifecycle?: ContentLifecycle
  provenance?: ContentProvenance
  page?: number
  perPage?: number
}

export interface DocumentListResult {
  items: DocumentSummary[]
  total: number
  page: number
  perPage: number
  pageCount: number
}

/**
 * The admin list. Includes drafts and archives — that is the whole point of it.
 *
 * Search runs against the diacritic-folded JSON body rather than against named
 * columns, because the field that identifies a document differs by type (a
 * teacher's `name`, a course's `title.vi`, an FAQ's `question.vi`) and an
 * editor searching "Minh Anh" does not care which. Folding through the same
 * `searchFold` the enquiry list uses means `dai` finds `Đại` here too, which
 * Postgres's own `unaccent` will not do for `đ`.
 */
export async function listDocuments(
  type: ContentType,
  query: DocumentListQuery = {},
): Promise<DocumentListResult> {
  const page = Math.max(1, query.page ?? 1)
  const perPage = Math.min(100, Math.max(1, query.perPage ?? 25))

  const filters: SQL[] = [eq(contentDocuments.type, type)]
  if (query.lifecycle) filters.push(eq(contentDocuments.lifecycle, query.lifecycle))
  if (query.provenance) filters.push(eq(contentDocuments.provenance, query.provenance))

  const term = query.q?.trim()
  if (term) {
    const folded = searchFold(term)
    if (folded) filters.push(ilike(contentDocuments.searchText, `%${folded}%`))
  }

  const where = and(...filters)
  const db = getDb()

  const [rows, [counted]] = await Promise.all([
    db
      .select()
      .from(contentDocuments)
      .where(where)
      .orderBy(asc(contentDocuments.sortOrder), asc(contentDocuments.id))
      .limit(perPage)
      .offset((page - 1) * perPage),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(contentDocuments)
      .where(where),
  ])

  const total = counted?.count ?? 0
  return {
    items: rows.map(toSummary),
    total,
    page,
    perPage,
    pageCount: Math.max(1, Math.ceil(total / perPage)),
  }
}

export async function getDocument(
  type: ContentType,
  id: string,
): Promise<DocumentSummary | null> {
  const [row] = await getDb()
    .select()
    .from(contentDocuments)
    .where(and(eq(contentDocuments.type, type), eq(contentDocuments.id, id)))
    .limit(1)

  return row ? toSummary(row) : null
}

/** Ids and display labels of one type, for the relation pickers in the editor. */
export async function listReferenceOptions(
  type: ContentType,
): Promise<{ id: string; label: string; lifecycle: ContentLifecycle }[]> {
  const definition = definitionFor(type)
  const rows = await getDb()
    .select()
    .from(contentDocuments)
    .where(eq(contentDocuments.type, type))
    .orderBy(asc(contentDocuments.sortOrder), asc(contentDocuments.id))

  const first = definition.listColumns[0]
  return rows.map((row) => ({
    id: row.id,
    label: first ? first.get(row.data) || row.id : row.id,
    lifecycle: row.lifecycle,
  }))
}

/** Counts per type and lifecycle, for the dashboard. */
export async function countDocuments(): Promise<
  Record<ContentType, Record<ContentLifecycle, number>>
> {
  const rows = await getDb()
    .select({
      type: contentDocuments.type,
      lifecycle: contentDocuments.lifecycle,
      count: sql<number>`count(*)::int`,
    })
    .from(contentDocuments)
    .groupBy(contentDocuments.type, contentDocuments.lifecycle)

  const result = Object.fromEntries(
    contentTypes.map((type) => [
      type,
      { draft: 0, scheduled: 0, published: 0, archived: 0 },
    ]),
  ) as Record<ContentType, Record<ContentLifecycle, number>>

  for (const row of rows) result[row.type][row.lifecycle] = row.count
  return result
}

/** Documents still marked `demo`, for the pre-launch checklist screen. */
export async function listDemoDocuments(): Promise<DocumentSummary[]> {
  const rows = await getDb()
    .select()
    .from(contentDocuments)
    .where(eq(contentDocuments.provenance, 'demo'))
    .orderBy(asc(contentDocuments.type), asc(contentDocuments.id))

  return rows.map(toSummary)
}

/**
 * Demo content that is nonetheless publicly visible.
 *
 * This is the query the brief's "never publish unverified demo content by
 * accident" requirement turns into. It is surfaced on the dashboard as a
 * warning rather than enforced as a block, because during development
 * publishing demo content is exactly what you want to do — the failure it
 * guards against is FORGETTING, not doing it deliberately.
 */
export async function listPublishedDemoDocuments(): Promise<DocumentSummary[]> {
  const rows = await getDb()
    .select()
    .from(contentDocuments)
    .where(and(eq(contentDocuments.provenance, 'demo'), publiclyVisible()))
    .orderBy(asc(contentDocuments.type), asc(contentDocuments.id))

  return rows.map(toSummary)
}

// ── Writes ──────────────────────────────────────────────────────────────────

export class ContentValidationError extends Error {
  constructor(readonly issues: string[]) {
    super(issues.join('\n'))
    this.name = 'ContentValidationError'
  }
}

/** Validates a body against its type's schema, returning the parsed form. */
export function validateBody(type: ContentType, body: unknown): Record<string, unknown> {
  const result = definitionFor(type).schema.safeParse(body)
  if (!result.success) {
    throw new ContentValidationError(
      result.error.issues.map(
        (issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`,
      ),
    )
  }
  return result.data as Record<string, unknown>
}

export interface SaveDocumentInput {
  type: ContentType
  id: string
  body: unknown
  lifecycle?: ContentLifecycle
  provenance?: ContentProvenance
  scheduledFor?: Date | null
}

/**
 * Creates or updates a document, writing its audit row in the same transaction.
 *
 * `publishedAt` is stamped the first time a document becomes publicly visible
 * and never moved afterwards, so it means "when this went live" rather than
 * "when it was last touched" — the second is `updatedAt`, and an article's
 * public date must not jump every time somebody fixes a typo in it.
 */
export async function saveDocument(
  input: SaveDocumentInput,
  actor: AdminIdentity,
): Promise<DocumentSummary> {
  const data = validateBody(input.type, input.body)
  const projection = projectionOf(data)
  const lifecycle = input.lifecycle ?? 'draft'
  const goesPublic = lifecycle === 'published'

  return getDb().transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(contentDocuments)
      .where(and(eq(contentDocuments.type, input.type), eq(contentDocuments.id, input.id)))
      .limit(1)

    const values = {
      type: input.type,
      id: input.id,
      data,
      lifecycle,
      provenance: input.provenance ?? existing?.provenance ?? 'draft',
      sortOrder: projection.sortOrder,
      slugVi: projection.slugVi,
      slugEn: projection.slugEn,
      searchText: buildSearchText(input.id, data),
      scheduledFor: lifecycle === 'scheduled' ? (input.scheduledFor ?? null) : null,
      publishedAt: existing?.publishedAt ?? (goesPublic ? new Date() : null),
      updatedAt: new Date(),
      updatedById: actor.id,
      updatedByName: actor.displayName,
    }

    const [row] = await tx
      .insert(contentDocuments)
      .values(values)
      .onConflictDoUpdate({
        target: [contentDocuments.type, contentDocuments.id],
        set: {
          data: values.data,
          lifecycle: values.lifecycle,
          provenance: values.provenance,
          sortOrder: values.sortOrder,
          slugVi: values.slugVi,
          slugEn: values.slugEn,
          searchText: values.searchText,
          scheduledFor: values.scheduledFor,
          publishedAt: values.publishedAt,
          updatedAt: values.updatedAt,
          updatedById: values.updatedById,
          updatedByName: values.updatedByName,
        },
      })
      .returning()

    await recordAudit(tx, {
      actor,
      action: existing ? 'content.updated' : 'content.created',
      subjectType: 'content',
      subjectId: `${input.type}:${input.id}`,
      detail: { type: input.type, lifecycle, provenance: values.provenance },
    })

    return toSummary(row!)
  })
}

const lifecycleAudit: Record<ContentLifecycle, AuditAction> = {
  published: 'content.published',
  draft: 'content.unpublished',
  scheduled: 'content.scheduled',
  archived: 'content.archived',
}

/**
 * Moves a document through the editorial lifecycle.
 *
 * Separate from `saveDocument` because publishing is a distinct PERMISSION —
 * `content:publish`, held by owners only — from editing. An editor who may
 * write must not be able to push their draft live by including a lifecycle
 * field in a form post, so the two never share an entry point.
 */
export async function setLifecycle(
  type: ContentType,
  id: string,
  lifecycle: ContentLifecycle,
  actor: AdminIdentity,
  scheduledFor?: Date | null,
): Promise<DocumentSummary | null> {
  return getDb().transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(contentDocuments)
      .where(and(eq(contentDocuments.type, type), eq(contentDocuments.id, id)))
      .limit(1)

    if (!existing) return null
    if (existing.lifecycle === lifecycle && lifecycle !== 'scheduled') return toSummary(existing)

    const becomesPublic = lifecycle === 'published'

    const [row] = await tx
      .update(contentDocuments)
      .set({
        lifecycle,
        scheduledFor: lifecycle === 'scheduled' ? (scheduledFor ?? null) : null,
        publishedAt: existing.publishedAt ?? (becomesPublic ? new Date() : null),
        updatedAt: new Date(),
        updatedById: actor.id,
        updatedByName: actor.displayName,
      })
      .where(and(eq(contentDocuments.type, type), eq(contentDocuments.id, id)))
      .returning()

    await recordAudit(tx, {
      actor,
      action: lifecycleAudit[lifecycle],
      subjectType: 'content',
      subjectId: `${type}:${id}`,
      detail: { type, from: existing.lifecycle, to: lifecycle },
    })

    return toSummary(row!)
  })
}

/** Marks provenance. Separate action so "we checked this is true" is auditable. */
export async function setProvenance(
  type: ContentType,
  id: string,
  provenance: ContentProvenance,
  actor: AdminIdentity,
): Promise<DocumentSummary | null> {
  return getDb().transaction(async (tx) => {
    const [row] = await tx
      .update(contentDocuments)
      .set({ provenance, updatedAt: new Date(), updatedById: actor.id, updatedByName: actor.displayName })
      .where(and(eq(contentDocuments.type, type), eq(contentDocuments.id, id)))
      .returning()

    if (!row) return null

    await recordAudit(tx, {
      actor,
      action: 'content.provenance_changed',
      subjectType: 'content',
      subjectId: `${type}:${id}`,
      detail: { type, provenance },
    })

    return toSummary(row)
  })
}

/**
 * Moves a document one place up or down within its type.
 *
 * Swaps `sort_order` with its neighbour rather than rewriting the whole
 * sequence, and does it inside a transaction so two editors reordering at once
 * cannot interleave into a list where two documents share a position. The
 * document body's own `order` field is updated to match, because that is what
 * the public site sorts on once the corpus is in memory.
 */
export async function moveDocument(
  type: ContentType,
  id: string,
  direction: 'up' | 'down',
  actor: AdminIdentity,
): Promise<boolean> {
  return getDb().transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(contentDocuments)
      .where(eq(contentDocuments.type, type))
      .orderBy(asc(contentDocuments.sortOrder), asc(contentDocuments.id))
      .for('update')

    const index = rows.findIndex((row) => row.id === id)
    if (index === -1) return false

    const swapWith = direction === 'up' ? index - 1 : index + 1
    if (swapWith < 0 || swapWith >= rows.length) return false

    const a = rows[index]!
    const b = rows[swapWith]!

    // Positions rather than the stored values: seeded content can share an
    // order (two documents both at 0), and swapping equal numbers is a no-op
    // that looks to the editor like a broken button.
    const write = async (row: ContentDocumentRow, order: number) => {
      await tx
        .update(contentDocuments)
        .set({
          sortOrder: order,
          data: { ...row.data, ...('order' in row.data ? { order } : {}) },
          updatedAt: new Date(),
          updatedById: actor.id,
          updatedByName: actor.displayName,
        })
        .where(and(eq(contentDocuments.type, type), eq(contentDocuments.id, row.id)))
    }

    await write(a, swapWith)
    await write(b, index)

    await recordAudit(tx, {
      actor,
      action: 'content.reordered',
      subjectType: 'content',
      subjectId: `${type}:${id}`,
      detail: { type, direction, from: index, to: swapWith },
    })

    return true
  })
}

/**
 * Permanently removes a document.
 *
 * Reachable only by an owner and only from an already-archived document, so the
 * normal way to remove something is `archived` — reversible, and it keeps every
 * cross-reference to the id resolvable. Hard deletion exists for one real case:
 * a person exercising their right to have their profile erased.
 */
export async function deleteDocument(
  type: ContentType,
  id: string,
  actor: AdminIdentity,
): Promise<boolean> {
  return getDb().transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(contentDocuments)
      .where(and(eq(contentDocuments.type, type), eq(contentDocuments.id, id)))
      .limit(1)

    if (!existing) return false

    // Audit first: the row is about to stop existing, and an audit trail that
    // loses the record of a deletion is worse than useless.
    await recordAudit(tx, {
      actor,
      action: 'content.deleted',
      subjectType: 'content',
      subjectId: `${type}:${id}`,
      detail: { type, lifecycle: existing.lifecycle, provenance: existing.provenance },
    })

    await tx
      .delete(contentDocuments)
      .where(and(eq(contentDocuments.type, type), eq(contentDocuments.id, id)))

    return true
  })
}

/** True when the id is free for a new document of this type. */
export async function idIsAvailable(type: ContentType, id: string): Promise<boolean> {
  const [row] = await getDb()
    .select({ id: contentDocuments.id })
    .from(contentDocuments)
    .where(and(eq(contentDocuments.type, type), eq(contentDocuments.id, id)))
    .limit(1)
  return !row
}

/** Documents whose scheduled time has passed but which are still `scheduled`. */
export async function listDueScheduled(): Promise<DocumentSummary[]> {
  const rows = await getDb()
    .select()
    .from(contentDocuments)
    .where(
      and(
        eq(contentDocuments.lifecycle, 'scheduled'),
        lte(contentDocuments.scheduledFor, sql`now()`),
      ),
    )
    .orderBy(desc(contentDocuments.scheduledFor))

  return rows.map(toSummary)
}

/** Ids that exist for a type, used by the referential-integrity check. */
export async function existingIds(types: readonly ContentType[]): Promise<Set<string>> {
  if (types.length === 0) return new Set()
  const rows = await getDb()
    .select({ type: contentDocuments.type, id: contentDocuments.id })
    .from(contentDocuments)
    .where(inArray(contentDocuments.type, [...types]))

  return new Set(rows.map((row) => `${row.type}:${row.id}`))
}

/** True when the content tables hold nothing — used to detect an unseeded database. */
export async function corpusIsEmpty(): Promise<boolean> {
  const [row] = await getDb()
    .select({ count: sql<number>`count(*)::int` })
    .from(contentDocuments)
    .limit(1)
  return (row?.count ?? 0) === 0
}

/**
 * Flattens every string in a document into one diacritic-folded haystack.
 *
 * Walks the whole body rather than a named list of fields because the fields
 * worth finding differ by type and an editor typing into one search box does
 * not know or care which. Ids and slugs come along for free, which is what
 * makes pasting `gv-david-carter` into the box work.
 */
export function buildSearchText(id: string, data: Record<string, unknown>): string {
  const parts: string[] = [id]

  const walk = (value: unknown): void => {
    if (typeof value === 'string') parts.push(value)
    else if (typeof value === 'number' || typeof value === 'boolean') parts.push(String(value))
    else if (Array.isArray(value)) value.forEach(walk)
    else if (value && typeof value === 'object') Object.values(value).forEach(walk)
  }
  walk(data)

  // Bounded so a very long article body cannot make the row disproportionate.
  // 8k folded characters is far more than any title, name or excerpt a person
  // would search for, and the body text is searchable up to that point too.
  return searchFold(parts.join(' ')).slice(0, 8000)
}
