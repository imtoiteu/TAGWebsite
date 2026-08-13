import { isDatabaseConfigured, MissingDatabaseUrlError } from '@/db/client'

/**
 * Runs a query, turning a database outage into a value instead of an exception.
 *
 * The portal is the one part of this application where a database problem is a
 * state worth rendering rather than an error to throw. Two reasons:
 *
 *   • "You have not provisioned a database yet" and "the database is down" need
 *     different words. The first is a setup step with a documented fix; showing
 *     a generic failure sends somebody debugging infrastructure that does not
 *     exist yet.
 *   • The rest of the page — navigation, who you are signed in as — is still
 *     useful and still correct. Replacing all of it with an error boundary
 *     throws away working interface.
 *
 * Anything unexpected is still allowed to propagate to the error boundary. This
 * only catches the connection-shaped failures.
 */
export type QueryResult<T> = { ok: true; data: T } | { ok: false; configured: boolean }

export async function tryQuery<T>(run: () => Promise<T>): Promise<QueryResult<T>> {
  try {
    return { ok: true, data: await run() }
  } catch (error) {
    if (error instanceof MissingDatabaseUrlError) {
      return { ok: false, configured: false }
    }

    /**
     * `pg` surfaces connection problems as errors carrying a libpq-style code
     * or one of Node's socket codes. Matching on those rather than on the
     * message keeps a genuine bug — a broken query, a constraint violation —
     * on its way to the error boundary where it belongs.
     */
    const code = (error as { code?: string }).code
    const connectionCodes = new Set([
      'ECONNREFUSED',
      'ENOTFOUND',
      'ETIMEDOUT',
      'ECONNRESET',
      'EAI_AGAIN',
      '08000', // connection_exception
      '08006', // connection_failure
      '08001', // sqlclient_unable_to_establish_sqlconnection
      '57P03', // cannot_connect_now — Neon waking from scale-to-zero
      '3D000', // invalid_catalog_name: the database in the URL does not exist
    ])

    if (code && connectionCodes.has(code)) {
      console.error('[admin] database unreachable', code)
      return { ok: false, configured: isDatabaseConfigured() }
    }

    throw error
  }
}
