import { sql } from 'drizzle-orm'
import {
  check,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THE ADMIN DATABASE
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Four tables, and a deliberate split in what each is allowed to change:
 *
 *   enquiries      What a visitor submitted. IMMUTABLE except for the fields
 *                  staff own — status, assignment. The submission itself is a
 *                  record of what was actually sent, so a typo is corrected in
 *                  a note, never by editing the row.
 *   admin_users    Who may use the portal, and as what. Identity comes from
 *                  Clerk; authority comes from here. See lib/admin/permissions.
 *   enquiry_notes  Append-only staff commentary.
 *   audit_events   Append-only record of who did what.
 *
 * ── Why columns are `text` with a CHECK, not a Postgres enum ────────────────
 *
 * Postgres enums are awkward to evolve: values cannot be removed or reordered
 * without rewriting the type, and every rename is a migration that locks the
 * table. Since this schema is explicitly meant to grow — programs, courses,
 * teachers and articles are all expected to land here later — the vocabularies
 * are `text` columns constrained by CHECK. Drizzle's `{ enum: [...] }` still
 * gives full TypeScript narrowing at every call site, so nothing is lost on the
 * type side, and widening a vocabulary becomes a one-line constraint change.
 *
 * ── Why identity is denormalised into notes and audit rows ──────────────────
 *
 * `author_id` and `actor_id` are `ON DELETE SET NULL`, because deleting an
 * admin must not cascade away the enquiry history they touched. But a null
 * actor makes an audit trail worthless — "someone exported the customer list"
 * is not an answer. So the actor's name and email are copied onto the row at
 * write time. The foreign key is for joining while the user exists; the copied
 * text is what survives them.
 */

// ── Vocabularies ────────────────────────────────────────────────────────────

/**
 * The enquiry funnel.
 *
 * Five states, mapping to how the team actually talks about a lead. There is
 * deliberately no `spam` state: the public endpoint's honeypot discards bot
 * submissions before they are ever stored, so a junk row that does reach a
 * human is a real person who is not a prospect — which is `lost`.
 */
export const enquiryStatuses = ['new', 'contacted', 'consulting', 'enrolled', 'lost'] as const
export type EnquiryStatus = (typeof enquiryStatuses)[number]

export const adminRoles = ['owner', 'manager', 'consultant', 'viewer'] as const
export type AdminRole = (typeof adminRoles)[number]

/** `suspended` revokes portal access without destroying audit history. */
export const adminStatuses = ['active', 'suspended'] as const
export type AdminStatus = (typeof adminStatuses)[number]

export const learnerTypes = ['self', 'child', 'organisation'] as const
export const contactTimes = ['any', 'morning', 'afternoon', 'evening'] as const
export const enquiryLocales = ['vi', 'en'] as const

/** Renders a SQL `in (…)` list for a CHECK constraint. */
function oneOf(column: string, values: readonly string[]) {
  return sql.raw(`"${column}" in (${values.map((v) => `'${v}'`).join(', ')})`)
}

// ── Tables ──────────────────────────────────────────────────────────────────

export const adminUsers = pgTable(
  'admin_users',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    /**
     * The Clerk subject, and the ONLY link between the identity provider and
     * this application's notion of authority — swapping providers means
     * repopulating this column and nothing else.
     *
     * NULL until claimed. An owner invites somebody by email before that person
     * has ever signed in, so the row exists first and is bound to a Clerk
     * account on their first successful sign-in with a matching VERIFIED email.
     * Inviting the other way round — asking someone to sign in, get refused,
     * and wait to be granted a role — works, but it asks a colleague to hit an
     * error page as a step in the process.
     */
    clerkUserId: text('clerk_user_id').unique(),

    email: text('email').notNull(),
    displayName: text('display_name').notNull(),

    /**
     * Defaults to the least privilege that is still useful. A new row created
     * by anything other than an explicit owner action should never land on a
     * writing role by accident.
     */
    role: text('role', { enum: adminRoles }).notNull().default('viewer'),
    status: text('status', { enum: adminStatuses }).notNull().default('active'),

    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }),
  },
  (table) => [
    check('admin_users_role_check', oneOf('role', adminRoles)),
    check('admin_users_status_check', oneOf('status', adminStatuses)),
    index('admin_users_role_idx').on(table.role),
    /**
     * Email identifies a pending invitation, so it has to be unique — and
     * case-insensitively, or `An@tag.vn` and `an@tag.vn` become two rows and the
     * claim on first sign-in picks whichever the query happens to return.
     */
    uniqueIndex('admin_users_email_lower_idx').on(sql`lower(${table.email})`),
  ],
)

export const enquiries = pgTable(
  'enquiries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),

    // ── As submitted. Never edited. ──
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    email: text('email'),
    /** `course:<id>`, `program:<id>` or `general` — resolved to a label for display. */
    interest: text('interest').notNull().default('general'),
    learnerType: text('learner_type', { enum: learnerTypes }).notNull(),
    contactTime: text('contact_time', { enum: contactTimes }).notNull(),
    message: text('message'),
    /** Which language the visitor was reading when they submitted. */
    locale: text('locale', { enum: enquiryLocales }).notNull(),
    /** Salted hash of the submitter's IP. Abuse investigation only, never shown. */
    sourceHash: text('source_hash').notNull(),

    // ── Owned by staff. ──
    status: text('status', { enum: enquiryStatuses }).notNull().default('new'),
    statusChangedAt: timestamp('status_changed_at', { withTimezone: true }),
    assignedToId: uuid('assigned_to_id').references(() => adminUsers.id, {
      onDelete: 'set null',
    }),

    /**
     * Diacritic-folded, lowercased haystack built from name, phone, email and
     * message at insert time by `lib/text.ts#searchFold`. Computed in the
     * application rather than as a Postgres generated column because Postgres's
     * `unaccent` does not map `đ` to `d`, so `dai` would never find `Đại`.
     */
    searchText: text('search_text').notNull().default(''),
  },
  (table) => [
    check('enquiries_status_check', oneOf('status', enquiryStatuses)),
    check('enquiries_learner_type_check', oneOf('learner_type', learnerTypes)),
    check('enquiries_contact_time_check', oneOf('contact_time', contactTimes)),
    check('enquiries_locale_check', oneOf('locale', enquiryLocales)),

    // The list's default ordering is newest-first, unfiltered.
    index('enquiries_received_at_idx').on(table.receivedAt.desc()),
    index('enquiries_status_idx').on(table.status),
    index('enquiries_assigned_to_idx').on(table.assignedToId),
    /**
     * Trigram index. Turns the `ILIKE '%…%'` the search box needs from a
     * sequential scan into an index scan; a plain b-tree cannot serve a leading
     * wildcard at all.
     */
    index('enquiries_search_text_idx').using('gin', sql`${table.searchText} gin_trgm_ops`),
  ],
)

export const enquiryNotes = pgTable(
  'enquiry_notes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    enquiryId: uuid('enquiry_id')
      .notNull()
      .references(() => enquiries.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id').references(() => adminUsers.id, { onDelete: 'set null' }),
    /** Copied at write time so the note still says who wrote it after they leave. */
    authorName: text('author_name').notNull(),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('enquiry_notes_enquiry_id_idx').on(table.enquiryId, table.createdAt)],
)

export const auditEvents = pgTable(
  'audit_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    actorId: uuid('actor_id').references(() => adminUsers.id, { onDelete: 'set null' }),
    /** Copied at write time — see the note at the top of this file. */
    actorEmail: text('actor_email').notNull(),
    actorName: text('actor_name').notNull(),

    /** Dotted verb: `enquiry.status_changed`, `enquiry.exported`, `user.role_changed`. */
    action: text('action').notNull(),
    /** `enquiry` | `admin_user` | `system`. Kept open for future entities. */
    subjectType: text('subject_type').notNull(),
    subjectId: text('subject_id'),
    detail: jsonb('detail').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('audit_events_created_at_idx').on(table.createdAt.desc()),
    index('audit_events_subject_idx').on(table.subjectType, table.subjectId),
    index('audit_events_actor_idx').on(table.actorId),
  ],
)

// ── Inferred row types ──────────────────────────────────────────────────────

export type AdminUserRow = typeof adminUsers.$inferSelect
export type EnquiryRow = typeof enquiries.$inferSelect
export type NewEnquiryRow = typeof enquiries.$inferInsert
export type EnquiryNoteRow = typeof enquiryNotes.$inferSelect
export type AuditEventRow = typeof auditEvents.$inferSelect
