import { defineConfig } from 'drizzle-kit'

/**
 * drizzle-kit reads this only for schema generation and migration, never at
 * runtime. It does NOT load `.env.local` on its own, so the npm scripts run it
 * through `dotenv-cli`:
 *
 *   npm run db:generate    author a migration from a schema change
 *   npm run db:migrate     apply pending migrations
 *
 * See docs/ADMIN.md § Migrations.
 */
export default defineConfig({
  schema: './src/db/schema.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
})
