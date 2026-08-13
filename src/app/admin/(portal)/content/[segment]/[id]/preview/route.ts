import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { requirePermission } from '@/lib/admin/guard'
import { adminRoutes } from '@/lib/admin/routes'
import { definitionBySegment } from '@/lib/content/registry'
import { publicHrefFor } from '@/lib/content/public-href'
import { getDocument } from '@/lib/content/store'

/**
 * Enters preview.
 *
 * Turns on Next's draft mode and sends the editor to the document's real public
 * URL. `lib/content/source.ts#getContent` sees the draft cookie and serves the
 * corpus including unpublished documents, so the page renders through exactly
 * the same components a visitor would get — which is the only kind of preview
 * worth having. A bespoke preview renderer diverges from the real page and
 * then lies to you about the thing you built it to check.
 *
 * ── Why this is a route handler and not a page ─────────────────────────────
 *
 * `draftMode().enable()` writes a cookie, and cookies can only be written from
 * a route handler or a server action, never while rendering a page.
 *
 * The permission check is the gate. Draft mode reveals unpublished content, so
 * it must never be reachable by an unauthenticated request — `requirePermission`
 * runs before `enable()`, and redirects a signed-out visitor to sign-in without
 * ever setting the cookie.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ segment: string; id: string }> },
) {
  await requirePermission('content:read')

  const { segment, id } = await params
  const definition = definitionBySegment(segment)
  if (!definition) redirect(adminRoutes.content)

  const document = await getDocument(definition.type, id)
  if (!document) redirect(adminRoutes.contentList(segment))

  const href = publicHrefFor(definition, document)
  // Types with no page of their own — FAQs, testimonials — render inside other
  // pages, so there is nothing to preview in isolation. Sending the editor back
  // to the editor is honest; sending them to a 404 is not.
  if (!href) redirect(adminRoutes.contentEdit(segment, id))

  const draft = await draftMode()
  draft.enable()

  redirect(href)
}
