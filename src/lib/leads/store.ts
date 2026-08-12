import { appendFile, mkdir } from 'node:fs/promises'
import { createHash, randomUUID } from 'node:crypto'
import { dirname, resolve } from 'node:path'
import type { Lead, StoredLead } from './schema'

/**
 * Lead storage.
 *
 * Deliberately an interface with a file-backed default rather than a database.
 * The first release has no other reason to run a database, and an unused
 * Postgres instance is pure operational cost plus an additional attack surface.
 *
 * Two sinks ship:
 *   • `file`    — appends JSON Lines to LEAD_STORE_PATH. Default in development.
 *   • `console` — structured log only. Default in production until configured,
 *                 so a misconfigured deployment loses nothing silently to disk
 *                 on an ephemeral filesystem.
 *
 * To add email or a CRM, implement `LeadSink` and register it in `getSink()`.
 * Nothing else in the codebase needs to change.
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

function getSink(): LeadSink {
  const configured = process.env.LEAD_SINK
  if (configured === 'file') return fileSink
  if (configured === 'console') return consoleSink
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

  await getSink().save(stored)
  return stored
}
