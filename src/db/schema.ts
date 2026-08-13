import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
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
 * Seven tables, and a deliberate split in what each is allowed to change:
 *
 *   enquiries         What a visitor submitted. IMMUTABLE except for the fields
 *                     staff own — status, assignment. The submission itself is a
 *                     record of what was actually sent, so a typo is corrected in
 *                     a note, never by editing the row.
 *   admin_users       Who may use the portal, and as what. Identity comes from
 *                     Clerk; authority comes from here. See lib/admin/permissions.
 *   enquiry_notes     Append-only staff commentary.
 *   audit_events      Append-only record of who did what.
 *   content_documents Every editable public-facing entity — teachers, programs,
 *                     courses, articles, FAQs and the rest. See its own note.
 *   site_settings     Company facts and site-wide defaults. One row.
 *   media_assets      Uploaded imagery, so a photo is never a path in a .ts file.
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

// ── Managed content ─────────────────────────────────────────────────────────

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  CONTENT DOCUMENTS
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Every public-facing entity that staff need to edit lives in this one table,
 * keyed by `(type, id)`.
 *
 * ── Why one table and a jsonb body, not nine normalised tables ──────────────
 *
 * The entity shapes are already defined, validated and documented as Zod
 * schemas in `lib/content/schema.ts`, and `lib/content/repository.ts` states
 * outright that those schemas are "the contract between the data source and the
 * UI" and should survive a move to a database. Splitting each one into columns
 * would duplicate that contract in a second place and guarantee the two drift.
 *
 * It also would not buy the usual benefit. Relations here are already expressed
 * as arrays of string ids INSIDE the documents — `teacherIds`, `faqIds`,
 * `programIds` — because content is authored, not transacted. There are no
 * foreign keys to gain and no joins to speed up: the whole corpus is a few
 * hundred rows, read in bulk, and rendered as static pages.
 *
 * What genuinely needs to be queryable is lifted OUT of the body into real
 * columns — lifecycle, slug, ordering, provenance, schedule — because those are
 * what the public site filters on and what the admin list sorts and searches
 * by. The body holds the rest, validated by Zod on the way in AND on the way
 * out, so a hand-edited row cannot render a broken page.
 *
 * ── Lifecycle is not the same thing as status ──────────────────────────────
 *
 * `lifecycle` is EDITORIAL: has this been published to the public site.
 * `data.status` (on programs and courses) is COMMERCIAL: is this offering
 * enrolling, coming soon, in development, interest-only — see lib/status.ts.
 *
 * They are independent, and conflating them would be a real defect: an editor
 * has to be able to publish a page that says "in development", and to hold an
 * unfinished edit to a currently-enrolling course back as a draft.
 */

export const contentTypes = [
  'area',
  'program',
  'course',
  'pathway',
  'destination',
  'teacher',
  'article',
  'testimonial',
  'faq',
] as const
export type ContentType = (typeof contentTypes)[number]

/**
 * The editorial lifecycle.
 *
 * `scheduled` carries a `scheduled_for` timestamp and becomes publicly visible
 * once that moment passes — evaluated at read time rather than by a cron job,
 * so there is no background worker to keep alive and no window in which a
 * scheduled item is late because a job did not fire.
 */
export const contentLifecycles = ['draft', 'scheduled', 'published', 'archived'] as const
export type ContentLifecycle = (typeof contentLifecycles)[number]

/** Mirrors `lib/content/provenance.ts`. Kept as a column so it can be filtered. */
export const contentProvenances = ['demo', 'draft', 'verified'] as const
export type ContentProvenance = (typeof contentProvenances)[number]

export const contentDocuments = pgTable(
  'content_documents',
  {
    type: text('type', { enum: contentTypes }).notNull(),
    /**
     * The entity's own slug-shaped id (`gv-nguyen-minh-anh`, `english`), NOT a
     * uuid. It is what every cross-reference in the corpus already points at —
     * `teacherIds: ['gv-david-carter']` — so making it the key means the
     * existing content imports without rewriting a single relation.
     */
    id: text('id').notNull(),

    /** The entity, validated against its Zod schema in `lib/content/schema.ts`. */
    data: jsonb('data').$type<Record<string, unknown>>().notNull(),

    lifecycle: text('lifecycle', { enum: contentLifecycles }).notNull().default('draft'),
    provenance: text('provenance', { enum: contentProvenances }).notNull().default('demo'),

    /** Display order within the type. Mirrors `data.order` where the schema has one. */
    sortOrder: integer('sort_order').notNull().default(0),

    /**
     * Lifted out of the body so a slug collision is a database error rather
     * than something the public site discovers by serving two pages on one URL.
     * Null for types that have no route of their own (FAQs, testimonials).
     */
    slugVi: text('slug_vi'),
    slugEn: text('slug_en'),

    /**
     * Diacritic-folded haystack built from the document's own text at write
     * time by `lib/content/store.ts`. Same reasoning as `enquiries.search_text`:
     * Postgres's `unaccent` does not map `đ` to `d`, so folding in the
     * application is what makes searching "dai" find "Đại".
     */
    searchText: text('search_text').notNull().default(''),

    /** When it first went public. Null while it never has. */
    publishedAt: timestamp('published_at', { withTimezone: true }),
    /** Set with `lifecycle = 'scheduled'`. */
    scheduledFor: timestamp('scheduled_for', { withTimezone: true }),

    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),

    updatedById: uuid('updated_by_id').references(() => adminUsers.id, { onDelete: 'set null' }),
    /** Copied at write time — same reasoning as the audit trail. */
    updatedByName: text('updated_by_name'),
  },
  (table) => [
    primaryKey({ columns: [table.type, table.id] }),
    check('content_documents_lifecycle_check', oneOf('lifecycle', contentLifecycles)),
    check('content_documents_provenance_check', oneOf('provenance', contentProvenances)),
    check('content_documents_type_check', oneOf('type', contentTypes)),
    /**
     * A scheduled document without a date would never publish and never show as
     * overdue — it would simply be invisible, which is the worst failure mode a
     * publishing system has.
     */
    check(
      'content_documents_scheduled_needs_date',
      sql`("lifecycle" <> 'scheduled') or ("scheduled_for" is not null)`,
    ),

    index('content_documents_type_lifecycle_idx').on(table.type, table.lifecycle),
    index('content_documents_type_order_idx').on(table.type, table.sortOrder),
    index('content_documents_search_text_idx').using(
      'gin',
      sql`${table.searchText} gin_trgm_ops`,
    ),
    /**
     * Unique per type, not globally: a program and an article may both be
     * reachable at `/tieng-anh` only if they are on different route segments,
     * and they are. Nulls do not collide in Postgres, so the types without
     * routes are unaffected.
     */
    uniqueIndex('content_documents_slug_vi_idx').on(table.type, table.slugVi),
    uniqueIndex('content_documents_slug_en_idx').on(table.type, table.slugEn),
  ],
)

/**
 * Site-wide settings — company facts, SEO defaults, footer copy.
 *
 * One row, `id = 'site'`. Modelled as a singleton document rather than a
 * key/value table because these values are read together on every single page
 * render: a key/value shape turns one round trip into one per field, or into a
 * pivot that has to be reassembled and revalidated anyway.
 */
export const siteSettings = pgTable('site_settings', {
  id: text('id').primaryKey().default('site'),
  data: jsonb('data').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  updatedById: uuid('updated_by_id').references(() => adminUsers.id, { onDelete: 'set null' }),
  updatedByName: text('updated_by_name'),
})

/**
 * Uploaded imagery.
 *
 * Deliberately a registry, not a digital asset manager. Its whole job is that a
 * teacher's photo is a row an editor can replace rather than a string in a
 * TypeScript file that only a developer can change. Bytes live wherever `url`
 * points; this table records what exists, what it depicts and who put it there.
 */
export const mediaAssets = pgTable(
  'media_assets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    url: text('url').notNull(),
    /** Localized alternative text. Required — an image with no alt text fails WCAG 1.1.1. */
    alt: jsonb('alt').$type<Record<string, string>>().notNull(),
    /** Free-form grouping for the picker: 'teacher', 'article', 'brand'. */
    kind: text('kind').notNull().default('general'),
    width: integer('width'),
    height: integer('height'),
    byteSize: integer('byte_size'),
    mimeType: text('mime_type'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    uploadedById: uuid('uploaded_by_id').references(() => adminUsers.id, { onDelete: 'set null' }),
    uploadedByName: text('uploaded_by_name'),
  },
  (table) => [index('media_assets_kind_idx').on(table.kind, table.createdAt.desc())],
)

// ── Inferred row types ──────────────────────────────────────────────────────

export type AdminUserRow = typeof adminUsers.$inferSelect
export type ContentDocumentRow = typeof contentDocuments.$inferSelect
export type NewContentDocumentRow = typeof contentDocuments.$inferInsert
export type SiteSettingsRow = typeof siteSettings.$inferSelect
export type MediaAssetRow = typeof mediaAssets.$inferSelect
export type EnquiryRow = typeof enquiries.$inferSelect
export type NewEnquiryRow = typeof enquiries.$inferInsert
export type EnquiryNoteRow = typeof enquiryNotes.$inferSelect
export type AuditEventRow = typeof auditEvents.$inferSelect
