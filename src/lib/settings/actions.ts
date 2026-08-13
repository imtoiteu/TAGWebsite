'use server'

import { revalidatePath } from 'next/cache'
import { actionError, actionSuccess, type ActionState } from '@/lib/admin/action-state'
import { requirePermission } from '@/lib/admin/guard'
import { adminRoutes } from '@/lib/admin/routes'
import { defaultSettings, settingsFields, type SettingsField } from './schema'
import { getSettingsForEditing, saveSettings, SettingsValidationError } from './store'

/**
 * Saving the company settings.
 *
 * Requires `content:publish` rather than `content:write`. These values are not
 * drafts — there is no unpublished state for a phone number, so pressing save
 * puts it in the footer of every page immediately. That makes it the same class
 * of decision as publishing, and it should need the same permission.
 */

/** Fields whose value is a number rather than a string. */
const numberFields = new Set<SettingsField>(['latitude', 'longitude'])

/** Fields whose value is a nested structure, edited as JSON. */
const structuredFields = new Set<SettingsField>(['openingHours', 'social'])

export async function saveSettingsAction(
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('content:publish')

  const current = await getSettingsForEditing()
  const next: Record<string, unknown> = {}

  for (const field of settingsFields) {
    const raw = form.get(field)
    const text = typeof raw === 'string' ? raw.trim() : ''

    // A checkbox absent from the post means unchecked, which is `placeholder` —
    // the direction that fails safe. Forgetting to tick the box marks data as
    // unverified; it never marks unverified data as confirmed.
    const status = form.get(`${field}.verified`) === 'on' ? 'verified' : 'placeholder'

    let value: unknown
    if (numberFields.has(field)) {
      value = text === '' ? Number.NaN : Number(text)
    } else if (structuredFields.has(field)) {
      if (text === '') {
        value = (current.settings[field] ?? defaultSettings[field]).value
      } else {
        try {
          value = JSON.parse(text)
        } catch {
          // Left as the raw string so Zod reports the failure against this
          // field's own path, which the form shows beside the box.
          value = text
        }
      }
    } else {
      value = text
    }

    next[field] = { value, status }
  }

  try {
    await saveSettings(next, admin)
  } catch (error) {
    if (error instanceof SettingsValidationError) {
      return actionError(`Chưa lưu được:\n${error.issues.join('\n')}`)
    }
    throw error
  }

  revalidatePath(adminRoutes.settings)
  revalidatePath(adminRoutes.checklist)
  revalidatePath(adminRoutes.dashboard)
  // Company facts appear in the header, footer, contact page, About page and
  // the structured data of every page, so the whole public tree is rebuilt.
  revalidatePath('/', 'layout')

  return actionSuccess('Đã lưu cấu hình. Website đã được cập nhật.')
}
