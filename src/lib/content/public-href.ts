import { routes } from '@/lib/routes'
import type { DocumentSummary } from './store'
import type { ContentTypeDefinition } from './registry'

/**
 * The public URL a content document is reachable at, if it has one.
 *
 * Returns null for the types that have no page of their own — FAQs,
 * testimonials, pathways and destinations all render INSIDE another page rather
 * than at an address, so offering a "view on website" link for them would send
 * an editor to a 404 and teach them not to trust the button.
 *
 * Always the Vietnamese URL: `vi` is the default locale and renders unprefixed,
 * so it is the address staff recognise as "the page".
 */
export function publicHrefFor(
  definition: ContentTypeDefinition,
  document: DocumentSummary,
): string | null {
  if (!definition.hasSlug || !document.slugVi) return null

  switch (definition.type) {
    case 'area':
      return routes.area('vi', document.slugVi)
    case 'program':
      return routes.program('vi', document.slugVi)
    case 'course':
      return routes.course('vi', document.slugVi)
    case 'article':
      return routes.article('vi', document.slugVi)
    default:
      return null
  }
}
