import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminRoutes } from '@/lib/admin/routes'

/**
 * Leaves preview.
 *
 * Deliberately NOT permission-gated. Turning draft mode off only ever reduces
 * what the requester can see, so refusing the request would strand somebody in
 * a preview session they are trying to end — the failure mode of a guard here
 * is worse than anything it could prevent.
 */
export async function GET() {
  const draft = await draftMode()
  draft.disable()
  redirect(adminRoutes.content)
}
