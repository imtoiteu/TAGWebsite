import Link from 'next/link'
import { enquiryListHref } from '@/lib/admin/routes'
import { PAGE_SIZE, type EnquiryListQuery } from '@/lib/enquiries/query'

/**
 * Pagination for the enquiry list.
 *
 * Plain links carrying the current filters, so a page is a real URL and the
 * browser's own back button and "open in new tab" both behave. Previous/next
 * only — a numbered pager over a filtered CRM list adds width without adding a
 * way to find anything, because the useful jump is always "search harder", not
 * "page 7".
 */
export function Pagination({
  query,
  page,
  pageCount,
  total,
}: {
  query: EnquiryListQuery
  page: number
  pageCount: number
  total: number
}) {
  const firstOnPage = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const lastOnPage = Math.min(page * PAGE_SIZE, total)

  const linkClass =
    'inline-flex min-h-9 items-center rounded-sm px-3 text-sm font-medium ring-1 ring-inset ring-lilac-600 text-ink-900 hover:bg-lilac-100'

  return (
    <nav
      aria-label="Phân trang danh sách liên hệ"
      className="mt-4 flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-ink-600" aria-live="polite">
        {total === 0
          ? 'Không có liên hệ nào'
          : `Hiển thị ${firstOnPage}–${lastOnPage} trong ${total} liên hệ`}
      </p>

      {pageCount > 1 ? (
        <div className="flex items-center gap-2">
          {page > 1 ? (
            <Link href={enquiryListHref({ ...query, page: page - 1 })} className={linkClass} rel="prev">
              Trước
            </Link>
          ) : (
            // Rendered as text rather than a disabled link: there is no target,
            // and a link to nowhere is a keyboard trap for no reason.
            <span className="min-h-9 px-3 py-2 text-sm text-ink-400">Trước</span>
          )}

          <span className="px-1 text-sm text-ink-600">
            Trang {page} / {pageCount}
          </span>

          {page < pageCount ? (
            <Link href={enquiryListHref({ ...query, page: page + 1 })} className={linkClass} rel="next">
              Sau
            </Link>
          ) : (
            <span className="min-h-9 px-3 py-2 text-sm text-ink-400">Sau</span>
          )}
        </div>
      ) : null}
    </nav>
  )
}
