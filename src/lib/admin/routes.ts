import type { EnquiryListQuery } from '@/lib/enquiries/query'

/**
 * Every admin URL is built here, for the same reason as `lib/routes.ts`.
 *
 * Admin paths carry NO locale prefix. The portal is a single-language internal
 * tool, and `proxy.ts` skips `/admin` entirely so these never get rewritten into
 * the `[locale]` segment.
 */
export const adminRoutes = {
  dashboard: '/admin',
  enquiries: '/admin/enquiries',
  enquiry: (id: string) => `/admin/enquiries/${id}`,
  enquiriesExport: '/admin/enquiries/export',
  users: '/admin/users',
  audit: '/admin/audit',

  /** The content hub — one card per managed type. */
  content: '/admin/content',
  contentList: (segment: string) => `/admin/content/${segment}`,
  contentNew: (segment: string) => `/admin/content/${segment}/new`,
  contentEdit: (segment: string, id: string) =>
    `/admin/content/${segment}/${encodeURIComponent(id)}`,
  /** Renders the real public page against unpublished content. */
  contentPreview: (segment: string, id: string) =>
    `/admin/content/${segment}/${encodeURIComponent(id)}/preview`,

  settings: '/admin/settings',
  checklist: '/admin/checklist',

  signIn: '/admin/sign-in',
  noAccess: '/admin/no-access',
  suspended: '/admin/suspended',
  forbidden: (permission?: string) =>
    permission ? `/admin/forbidden?need=${encodeURIComponent(permission)}` : '/admin/forbidden',
} as const

/**
 * Builds an enquiry-list URL from a query.
 *
 * The list is entirely URL-driven — filters, search and page are all in the
 * query string — so that every view is linkable, survives a reload, works with
 * the back button, and needs no client-side state. Keys at their default value
 * are omitted so the common URL stays clean and two routes to the same view
 * produce the same string.
 */
export function enquiryListHref(query: Partial<EnquiryListQuery>): string {
  const params = new URLSearchParams()

  if (query.q) params.set('q', query.q)
  if (query.status) params.set('status', query.status)
  if (query.assignedTo) params.set('assigned', query.assignedTo)
  if (query.interest) params.set('interest', query.interest)
  if (query.learnerType) params.set('learner', query.learnerType)
  if (query.locale) params.set('locale', query.locale)
  if (query.from) params.set('from', query.from)
  if (query.to) params.set('to', query.to)
  if (query.page && query.page > 1) params.set('page', String(query.page))

  const search = params.toString()
  return search ? `${adminRoutes.enquiries}?${search}` : adminRoutes.enquiries
}
