import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { closeDb, getDb } from '../src/db/client'

/**
 * Applies pending migrations.
 *
 * A script rather than `drizzle-kit migrate` so the same command works from a
 * developer's machine, from CI, and from a deploy step against Neon — it needs
 * only `DATABASE_URL`, not drizzle-kit's config resolution or its devDependency
 * tree. Drizzle records applied migrations in `drizzle.__drizzle_migrations`,
 * so re-running is a no-op.
 */
async function main() {
  if (!process.env.DATABASE_URL) {
    console.error(
      'DATABASE_URL is not set.\n' +
        'Run `vercel env pull .env.local` after provisioning Neon, or point it at a ' +
        'local Postgres. See docs/ADMIN.md § Local setup.',
    )
    process.exit(1)
  }

  const target = process.env.DATABASE_URL.replace(/:\/\/[^@]+@/, '://***@')
  console.log(`Applying migrations to ${target}`)

  await migrate(getDb(), { migrationsFolder: './src/db/migrations' })
  console.log('Migrations applied.')
  await closeDb()
}

main().catch(async (error) => {
  console.error('Migration failed:', error)
  await closeDb().catch(() => {})
  process.exit(1)
})
