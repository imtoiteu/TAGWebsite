import { and, eq, sql } from 'drizzle-orm'
import { closeDb, getDb } from '../src/db/client'
import {
  auditEvents,
  contentDocuments,
  contentTypes,
  siteSettings,
  type ContentType,
} from '../src/db/schema'
import { contentTypeDefinitions, projectionOf } from '../src/lib/content/registry'
import { buildSearchText } from '../src/lib/content/store'
import { defaultSettings } from '../src/lib/settings/schema'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  IMPORT THE SEED CONTENT INTO THE DATABASE
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *   npm run content:seed              import anything missing, touch nothing else
 *   npm run content:seed -- --force   overwrite existing documents too
 *   npm run content:seed -- --dry-run report what would change and exit
 *
 * This is the one-way door in the content migration. Before it runs, the public
 * site renders from `src/content/*.ts`; after it runs, it renders from
 * `content_documents` and the admin portal is the source of truth. The
 * TypeScript files stay in the repository as the initial corpus and as
 * documentation of each entity's shape, but nothing reads them at runtime
 * except the no-database fallback — see `lib/content/repository.ts`.
 *
 * ── Idempotent by default ──────────────────────────────────────────────────
 *
 * Re-running it never overwrites a document that already exists, because by the
 * second run those documents are somebody's edits. `--force` exists for
 * rebuilding a scratch database and says so loudly; it would discard real work
 * on a live one.
 *
 * ── Everything lands `published` ───────────────────────────────────────────
 *
 * The seed corpus is what the public site is serving right now. Importing it as
 * drafts would take the entire website down at the moment of migration, so the
 * import preserves current behaviour exactly and the draft/publish lifecycle
 * starts applying to edits made from here on.
 *
 * Provenance is copied from each entity's own `provenance` field, so the demo
 * teachers arrive marked `demo` and show up in the pre-launch checklist.
 */

const args = new Set(process.argv.slice(2))
const force = args.has('--force')
const dryRun = args.has('--dry-run')

interface Outcome {
  type: ContentType
  inserted: number
  updated: number
  skipped: number
  invalid: { id: string; issues: string[] }[]
}

async function seedType(type: ContentType): Promise<Outcome> {
  const definition = contentTypeDefinitions[type]
  const db = getDb()
  const outcome: Outcome = { type, inserted: 0, updated: 0, skipped: 0, invalid: [] }

  for (const raw of definition.seed) {
    const parsed = definition.schema.safeParse(raw)
    if (!parsed.success) {
      const id = (raw as { id?: string }).id ?? '(no id)'
      outcome.invalid.push({
        id,
        issues: parsed.error.issues.map(
          (issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`,
        ),
      })
      continue
    }

    const data = parsed.data as Record<string, unknown>
    const id = data.id as string
    const projection = projectionOf(data)

    const [existing] = await db
      .select({ id: contentDocuments.id })
      .from(contentDocuments)
      .where(and(eq(contentDocuments.type, type), eq(contentDocuments.id, id)))
      .limit(1)

    if (existing && !force) {
      outcome.skipped += 1
      continue
    }

    if (dryRun) {
      if (existing) outcome.updated += 1
      else outcome.inserted += 1
      continue
    }

    const values = {
      type,
      id,
      data,
      lifecycle: 'published' as const,
      provenance: (data.provenance as 'demo' | 'draft' | 'verified' | undefined) ?? 'demo',
      sortOrder: projection.sortOrder,
      slugVi: projection.slugVi,
      slugEn: projection.slugEn,
      searchText: buildSearchText(id, data),
      publishedAt: new Date(),
      updatedAt: new Date(),
      updatedByName: 'Nhập nội dung ban đầu',
    }

    await db
      .insert(contentDocuments)
      .values(values)
      .onConflictDoUpdate({
        target: [contentDocuments.type, contentDocuments.id],
        set: {
          data: values.data,
          provenance: values.provenance,
          sortOrder: values.sortOrder,
          slugVi: values.slugVi,
          slugEn: values.slugEn,
          searchText: values.searchText,
          updatedAt: values.updatedAt,
          updatedByName: values.updatedByName,
        },
      })

    if (existing) outcome.updated += 1
    else outcome.inserted += 1
  }

  return outcome
}

async function main(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set. Nothing to seed into.')
    process.exit(1)
  }

  // Printed rather than inferred, because "which database did I just write to"
  // is the question you want answered BEFORE the write, not after.
  const target = process.env.DATABASE_URL.replace(/\/\/[^@]*@/, '//***@')
  console.log(`Seeding content into ${target}`)
  if (dryRun) console.log('DRY RUN — no writes will be made.\n')
  else if (force) console.log('FORCE — existing documents WILL be overwritten.\n')
  else console.log('Existing documents will be left untouched. Use --force to overwrite.\n')

  const outcomes: Outcome[] = []
  for (const type of contentTypes) outcomes.push(await seedType(type))

  /**
   * The settings row.
   *
   * `onConflictDoNothing` unconditionally, even under `--force`: these are the
   * company's real phone number and address by the time anybody re-runs this,
   * and the compiled defaults are older than whatever is in the database.
   * Overwriting them would replace confirmed facts with stale ones — the one
   * case where --force would do real damage rather than just repeating work.
   */
  if (!dryRun) {
    const inserted = await getDb()
      .insert(siteSettings)
      .values({
        id: 'site',
        data: defaultSettings as unknown as Record<string, unknown>,
        updatedByName: 'Nhập nội dung ban đầu',
      })
      .onConflictDoNothing()
      .returning({ id: siteSettings.id })

    console.log(
      `  ${'settings'.padEnd(12)} ${inserted.length > 0 ? '1 mới' : 'đã có, giữ nguyên'}`,
    )
  }

  let totalInserted = 0
  let totalUpdated = 0
  let totalInvalid = 0

  for (const outcome of outcomes) {
    totalInserted += outcome.inserted
    totalUpdated += outcome.updated
    totalInvalid += outcome.invalid.length

    const parts = [
      `${outcome.inserted} mới`,
      `${outcome.updated} cập nhật`,
      `${outcome.skipped} bỏ qua`,
    ]
    console.log(`  ${outcome.type.padEnd(12)} ${parts.join(', ')}`)

    for (const invalid of outcome.invalid) {
      console.error(`    ✕ ${invalid.id}`)
      for (const issue of invalid.issues) console.error(`        ${issue}`)
    }
  }

  if (!dryRun && totalInserted + totalUpdated > 0) {
    /**
     * One audit row for the whole run.
     *
     * `actor_id` is null because no administrator did this — a script did — and
     * inventing an actor would put a person's name against a change they did
     * not make. The copied actor name says what it actually was.
     */
    await getDb().insert(auditEvents).values({
      actorId: null,
      actorEmail: 'system@seed',
      actorName: 'Nhập nội dung ban đầu',
      action: 'content.created',
      subjectType: 'content',
      subjectId: null,
      detail: { inserted: totalInserted, updated: totalUpdated, force },
    })
  }

  const [total] = await getDb()
    .select({ count: sql<number>`count(*)::int` })
    .from(contentDocuments)

  console.log(
    `\n${totalInserted} thêm mới, ${totalUpdated} cập nhật. ` +
      `Tổng số tài liệu trong cơ sở dữ liệu: ${total?.count ?? 0}.`,
  )

  if (totalInvalid > 0) {
    console.error(`\n${totalInvalid} entries failed validation and were NOT imported.`)
    process.exitCode = 1
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => closeDb())
