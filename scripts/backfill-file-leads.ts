/**
 * One-off: replays enquiries captured by the `file` sink into the enquiries
 * table the admin portal reads.
 *
 * Needed because an explicit `LEAD_SINK=file` overrides the automatic postgres
 * selection in `lib/leads/store.ts`, so submissions made while it was set never
 * reached the database. Matches on name+phone so re-running is a no-op.
 */
import { readFile } from 'node:fs/promises'
import { closeDb, getDb } from '../src/db/client'
import { enquiries } from '../src/db/schema'
import { insertEnquiry } from '../src/lib/enquiries/repository'

async function main() {
  const path = process.env.LEAD_STORE_PATH ?? '.data/leads.jsonl'
  const lines = (await readFile(path, 'utf8')).split('\n').filter(Boolean)

  const existing = new Set(
    (await getDb().select({ name: enquiries.name, phone: enquiries.phone }).from(enquiries)).map(
      (r) => `${r.name}|${r.phone}`,
    ),
  )

  let inserted = 0
  for (const line of lines) {
    const lead = JSON.parse(line)
    if (existing.has(`${lead.name}|${lead.phone}`)) {
      console.log('skip (already present):', lead.name)
      continue
    }
    const row = await insertEnquiry({
      name: lead.name,
      phone: lead.phone,
      email: lead.email ?? null,
      interest: lead.interest,
      learnerType: lead.learnerType,
      contactTime: lead.contactTime,
      message: lead.message ?? null,
      locale: lead.locale,
      sourceHash: lead.sourceHash,
    })
    console.log('inserted:', row.id, row.name)
    inserted++
  }

  console.log(`done. inserted ${inserted} of ${lines.length}`)
  await closeDb()
}

main().catch(async (error) => {
  console.error('Backfill failed:', error)
  await closeDb().catch(() => {})
  process.exit(1)
})
