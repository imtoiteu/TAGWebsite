import { appendFile, mkdir } from 'node:fs/promises'
import { createHash, randomUUID } from 'node:crypto'
import { dirname, resolve } from 'node:path'
import type { Lead, StoredLead } from './schema'

/**
 * Lead storage.
 *
 * The real sink is `postgres`, which writes the enquiry into the table the
 * admin portal reads. It is selected automatically whenever `DATABASE_URL` is
 * set, so a correctly provisioned deployment cannot accidentally run on a
 * weaker one.
 *
 * The other two remain for development and for degraded operation:
 *   • `file`     — appends JSON Lines to LEAD_STORE_PATH. Default with no
 *                  database configured in development.
 *   • `console`  — structured log only. The last-resort default, so a
 *                  misconfigured deployment writes somewhere recoverable rather
 *                  than to a disk that disappears with the instance.
 *
 * ── Losing an enquiry is the worst outcome this system has ─────────────────
 *
 * Everything on the public site exists to produce these. So when the primary
 * sink fails, `saveLead` writes the full payload to the console under a
 * distinctive marker BEFORE rethrowing. The visitor still gets an honest
 * failure and can retry, and if they do not, the enquiry is still recoverable
 * from the runtime logs. Swallowing the error and returning 200 would be worse
 * in every direction: the person believes they have been heard, and nobody has
 * a record of them.
 *
 * To add email or a CRM, implement `LeadSink` and register it in `getSink()`.
 */

export interface LeadSink {
  name: string
  save(lead: StoredLead): Promise<void>
}

/**
 * Hashes the client IP with a server-side secret.
 *
 * Storing a raw IP alongside a name and phone number widens what a leak would
 * expose, for no operational gain — abuse investigation only needs to know that
 * two submissions came from the same origin, which a stable hash provides.
 */
function hashSource(ip: string): string {
  const secret = process.env.LEAD_HASH_SECRET ?? 'tag-dev-salt'
  return createHash('sha256').update(`${secret}:${ip}`).digest('hex').slice(0, 16)
}

const fileSink: LeadSink = {
  name: 'file',
  async save(lead) {
    const path = resolve(process.env.LEAD_STORE_PATH ?? '.data/leads.jsonl')
    await mkdir(dirname(path), { recursive: true })
    await appendFile(path, `${JSON.stringify(lead)}\n`, 'utf8')
  },
}

const consoleSink: LeadSink = {
  name: 'console',
  async save(lead) {
    // Structured so a log aggregator can pick it up. Kept on one line.
    console.info('[lead]', JSON.stringify(lead))
  },
}

/**
 * The database sink.
 *
 * Imported lazily so that a deployment with no `DATABASE_URL` — and the public
 * site's static build, which never calls this — does not pull the Postgres
 * driver into the module graph at all.
 */
const postgresSink: LeadSink = {
  name: 'postgres',
  async save(lead) {
    const { insertEnquiry } = await import('@/lib/enquiries/repository')
    await insertEnquiry({
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      interest: lead.interest,
      learnerType: lead.learnerType,
      contactTime: lead.contactTime,
      message: lead.message,
      locale: lead.locale,
      sourceHash: lead.sourceHash,
    })
  },
}

function getSink(): LeadSink {
  const configured = process.env.LEAD_SINK
  if (configured === 'postgres') return postgresSink
  if (configured === 'file') return fileSink
  if (configured === 'console') return consoleSink

  // A provisioned database is always the best available answer, and choosing it
  // automatically means nobody has to remember to set LEAD_SINK on deploy.
  if (process.env.DATABASE_URL) return postgresSink
  return process.env.NODE_ENV === 'production' ? consoleSink : fileSink
}

export async function saveLead(lead: Lead, sourceIp: string): Promise<StoredLead> {
  // `company` is the honeypot — it is never persisted.
  const { company: _honeypot, ...rest } = lead

  const stored: StoredLead = {
    ...rest,
    id: randomUUID(),
    receivedAt: new Date().toISOString(),
    sourceHash: hashSource(sourceIp),
  }

  const sink = getSink()
  try {
    await sink.save(stored)
  } catch (error) {
    /**
     * Last line of defence. Grep `[lead][unsaved]` to recover enquiries from a
     * window where the database was unreachable. Kept on one line so a log
     * aggregator captures the whole record as a single event.
     */
    console.error(
      `[lead][unsaved] sink=${sink.name}`,
      JSON.stringify(stored),
      error instanceof Error ? error.message : error,
    )
    throw error
  }

  return stored
}
