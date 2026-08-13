import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

/**
 * The database handle.
 *
 * ── Why `pg` rather than Neon's HTTP driver ────────────────────────────────
 *
 * Neon ships an HTTP driver aimed at classic one-request-per-instance
 * serverless, where holding a TCP connection is wasteful. This app is not that:
 * Vercel's Fluid Compute reuses instances across concurrent requests, so a
 * small pool is held efficiently and amortised across many requests.
 *
 * Two things decided it. First, the HTTP driver cannot do interactive
 * transactions, and changing an enquiry's status plus writing its audit row has
 * to be atomic — an unlogged privileged action is exactly the failure an audit
 * trail exists to prevent. Second, `pg` speaks plain Postgres, so the same code
 * path runs against Neon in production and a local Postgres container in
 * development and CI. A driver that only works against the managed host makes
 * the data layer untestable offline.
 *
 * Connect through Neon's POOLED (`-pooler`) connection string. The direct
 * endpoint caps out at a handful of connections and will refuse traffic under
 * even light concurrency.
 *
 * ── Why lazy ───────────────────────────────────────────────────────────────
 *
 * Next evaluates module top-level code during `next build`. Constructing the
 * pool eagerly would make a build fail wherever `DATABASE_URL` is absent —
 * which is every first deployment, before the integration has provisioned.
 * Nothing here touches the network until the first query.
 *
 * Note this is a plain function, NOT a `Proxy` wrapper. Proxying a database
 * handle breaks libraries that introspect it (checking for method existence,
 * enumerating properties) and the failure mode is a silent hang rather than an
 * error.
 */

let pool: Pool | null = null
let database: NodePgDatabase<typeof schema> | null = null

export class MissingDatabaseUrlError extends Error {
  constructor() {
    super(
      'DATABASE_URL is not set. Enquiries cannot be stored and the admin portal ' +
        'cannot start. Run `vercel env pull .env.local` after provisioning Neon, ' +
        'or see docs/ADMIN.md § Local setup.',
    )
    this.name = 'MissingDatabaseUrlError'
  }
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL)
}

export function getDb(): NodePgDatabase<typeof schema> {
  if (database) return database

  const url = process.env.DATABASE_URL
  if (!url) throw new MissingDatabaseUrlError()

  pool = new Pool({
    connectionString: url,
    /**
     * Deliberately small. Every warm instance holds its own pool, so this is a
     * per-instance figure multiplied by the instance count — and the admin
     * portal serves a handful of staff, not public traffic.
     */
    max: 5,
    idleTimeoutMillis: 30_000,
    /**
     * Fail fast rather than letting a page hang on an unreachable database.
     * The admin pages surface this as an error state.
     */
    connectionTimeoutMillis: 10_000,
  })

  /**
   * An idle client erroring (a dropped connection, a Neon scale-to-zero) emits
   * on the pool. Without a listener, Node treats it as an unhandled 'error'
   * event and takes the process down.
   */
  pool.on('error', (error) => {
    console.error('[db] idle client error', error)
  })

  database = drizzle(pool, { schema })
  return database
}

/** Closes the pool. For test teardown and scripts — never call this in a request. */
export async function closeDb(): Promise<void> {
  if (pool) await pool.end()
  pool = null
  database = null
}

export { schema }
