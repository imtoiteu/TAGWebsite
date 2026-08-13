import { desc, eq, and, type SQL } from 'drizzle-orm'
import { getDb } from '@/db/client'
import { auditEvents, type AuditEventRow } from '@/db/schema'
import type { AdminIdentity } from './session'

/**
 * The audit trail.
 *
 * Every privileged action writes one row, and — where the action changes data —
 * it writes it in the SAME transaction as the change. That coupling is the
 * whole point: an audit log that can be skipped when a write succeeds records
 * only the actions nobody needed to look up later.
 *
 * Actor name and email are copied onto the row rather than joined, so the trail
 * still reads correctly after the person leaves and their `admin_users` row is
 * deleted. See the note at the top of `db/schema.ts`.
 */

/** Dotted verbs. Listed so a typo is a compile error, not a row nobody queries. */
export const auditActions = [
  'enquiry.status_changed',
  'enquiry.assigned',
  'enquiry.note_added',
  'enquiry.deleted',
  'enquiry.exported',

  'user.bootstrapped',
  'user.added',
  'user.role_changed',
  'user.status_changed',
  'user.removed',

  /**
   * Content verbs. Publishing is recorded separately from editing because they
   * are separate permissions and separate questions: "who changed this text"
   * and "who decided the public should see it" have different answers and
   * different consequences.
   */
  'content.created',
  'content.updated',
  'content.published',
  'content.unpublished',
  'content.scheduled',
  'content.archived',
  'content.deleted',
  'content.reordered',
  'content.provenance_changed',

  'settings.updated',
  'media.uploaded',
  'media.deleted',
] as const

export type AuditAction = (typeof auditActions)[number]

export interface AuditInput {
  actor: Pick<AdminIdentity, 'id' | 'email' | 'displayName'>
  action: AuditAction
  subjectType: 'enquiry' | 'admin_user' | 'content' | 'settings' | 'media' | 'system'
  subjectId?: string | null
  /** Small, structured, and free of anything sensitive — see below. */
  detail?: Record<string, unknown>
}

/**
 * A minimal structural type for "something that can run an insert".
 *
 * Written this way so callers can pass either the database handle or a
 * transaction from `db.transaction(...)` without this module needing to import
 * Drizzle's transaction generics, which are awkward to name.
 */
type Inserter = Pick<ReturnType<typeof getDb>, 'insert'>

export async function recordAudit(db: Inserter, input: AuditInput): Promise<void> {
  await db.insert(auditEvents).values({
    actorId: input.actor.id,
    actorEmail: input.actor.email,
    actorName: input.actor.displayName,
    action: input.action,
    subjectType: input.subjectType,
    subjectId: input.subjectId ?? null,
    detail: input.detail ?? null,
  })
}

/**
 * Reads the trail, newest first.
 *
 * `detail` deliberately never carries an enquiry's name, phone or message. An
 * audit log is read by more people than the records it describes, is retained
 * longer, and is the thing most likely to be shipped to an external log sink —
 * so copying personal data into it widens exposure for no investigative gain.
 * The subject id is enough to find the record itself.
 */
export async function listAuditEvents(options: {
  subjectType?: AuditInput['subjectType']
  subjectId?: string
  limit?: number
}): Promise<AuditEventRow[]> {
  const filters: SQL[] = []
  if (options.subjectType) filters.push(eq(auditEvents.subjectType, options.subjectType))
  if (options.subjectId) filters.push(eq(auditEvents.subjectId, options.subjectId))

  return getDb()
    .select()
    .from(auditEvents)
    .where(filters.length > 0 ? and(...filters) : undefined)
    .orderBy(desc(auditEvents.createdAt))
    .limit(options.limit ?? 50)
}
