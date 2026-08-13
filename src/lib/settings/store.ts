import { eq } from 'drizzle-orm'
import { cache } from 'react'
import { getDb, isDatabaseConfigured } from '@/db/client'
import { siteSettings } from '@/db/schema'
import { recordAudit } from '@/lib/admin/audit'
import type { AdminIdentity } from '@/lib/admin/session'
import type { Fact } from '@/lib/site-config'
import {
  defaultSettings,
  settingsSchema,
  type SettingsField,
  type SiteSettings,
} from './schema'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  SITE SETTINGS STORE
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * One row, `site_settings.id = 'site'`, holding the company facts.
 *
 * ── The fallback here is wider than the content one, on purpose ────────────
 *
 * `lib/content/repository.ts` refuses to fall back when the database is
 * configured and failing, because silently serving stale content would undo the
 * whole point of the admin portal. Settings are different: they are the
 * company's name, phone number and address, and they appear in the header and
 * footer of every single page. A settings read that throws would take the whole
 * site down over a phone number.
 *
 * So a missing row, a malformed row and an unreachable database all fall back
 * to the defaults compiled into `site-config.ts` — which are correct values,
 * just possibly not the newest ones — and log loudly. That is a deliberate
 * trade: for content, wrong-but-live is worse than down; for the footer, it is
 * better.
 */

const SETTINGS_ID = 'site'

let warnedFallback = false

function fallback(reason: string): SiteSettings {
  if (!warnedFallback) {
    warnedFallback = true
    console.warn(`[settings] using compiled defaults from site-config.ts — ${reason}`)
  }
  return defaultSettings
}

/**
 * The active settings, resolved once per request.
 *
 * Merged field by field over the defaults rather than replacing them wholesale,
 * so adding a new setting to the schema does not require every existing
 * database row to be migrated before the site can render — the new field simply
 * uses its default until somebody edits it.
 */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  if (!isDatabaseConfigured()) return defaultSettings

  let row: { data: Record<string, unknown> } | undefined
  try {
    ;[row] = await getDb()
      .select({ data: siteSettings.data })
      .from(siteSettings)
      .where(eq(siteSettings.id, SETTINGS_ID))
      .limit(1)
  } catch (error) {
    console.error('[settings] read failed', error)
    return fallback('the database read failed')
  }

  if (!row) return defaultSettings

  const merged = { ...defaultSettings, ...(row.data as Partial<SiteSettings>) }
  const parsed = settingsSchema.safeParse(merged)

  if (!parsed.success) {
    console.error(
      '[settings] stored settings failed validation:',
      parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
    )
    return fallback('the stored row did not match the schema')
  }

  return parsed.data
})

/** Settings for the admin form — never falls back, so an editor sees the truth. */
export async function getSettingsForEditing(): Promise<{
  settings: SiteSettings
  stored: boolean
}> {
  const [row] = await getDb()
    .select({ data: siteSettings.data })
    .from(siteSettings)
    .where(eq(siteSettings.id, SETTINGS_ID))
    .limit(1)

  if (!row) return { settings: defaultSettings, stored: false }

  const merged = { ...defaultSettings, ...(row.data as Partial<SiteSettings>) }
  const parsed = settingsSchema.safeParse(merged)
  return { settings: parsed.success ? parsed.data : defaultSettings, stored: true }
}

export class SettingsValidationError extends Error {
  constructor(readonly issues: string[]) {
    super(issues.join('\n'))
    this.name = 'SettingsValidationError'
  }
}

/**
 * Writes the settings, recording which fields actually changed.
 *
 * The audit detail lists the changed FIELD NAMES, never their values. A phone
 * number and a registered address are ordinary business facts, but the audit
 * trail is read by more people than the settings screen and is the thing most
 * likely to be shipped to an external log sink — so it records that the address
 * changed and who changed it, and the settings screen holds what it changed to.
 */
export async function saveSettings(
  next: unknown,
  actor: AdminIdentity,
): Promise<SiteSettings> {
  const parsed = settingsSchema.safeParse(next)
  if (!parsed.success) {
    throw new SettingsValidationError(
      parsed.error.issues.map(
        (issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`,
      ),
    )
  }

  const current = await getSettingsForEditing()
  const changed = (Object.keys(parsed.data) as SettingsField[]).filter((field) => {
    const before = current.settings[field] as Fact<unknown>
    const after = parsed.data[field] as Fact<unknown>
    return JSON.stringify(before) !== JSON.stringify(after)
  })

  return getDb().transaction(async (tx) => {
    await tx
      .insert(siteSettings)
      .values({
        id: SETTINGS_ID,
        data: parsed.data as unknown as Record<string, unknown>,
        updatedAt: new Date(),
        updatedById: actor.id,
        updatedByName: actor.displayName,
      })
      .onConflictDoUpdate({
        target: siteSettings.id,
        set: {
          data: parsed.data as unknown as Record<string, unknown>,
          updatedAt: new Date(),
          updatedById: actor.id,
          updatedByName: actor.displayName,
        },
      })

    await recordAudit(tx, {
      actor,
      action: 'settings.updated',
      subjectType: 'settings',
      subjectId: SETTINGS_ID,
      detail: { fields: changed },
    })

    return parsed.data
  })
}

/** Field names still marked `placeholder` — the pre-launch checklist reads this. */
export function outstandingSettings(settings: SiteSettings): SettingsField[] {
  return (Object.keys(settings) as SettingsField[]).filter(
    (field) => (settings[field] as Fact<unknown>).status === 'placeholder',
  )
}
