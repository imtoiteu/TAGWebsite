import { draftMode } from 'next/headers'

/**
 * A banner shown to anyone viewing the public site in preview.
 *
 * Preview renders unpublished content through the real public pages, which is
 * exactly what makes it useful — and exactly what makes it dangerous without
 * this. An editor who forgets they enabled it will otherwise read a draft
 * teacher profile as live, tell a colleague the page is done, and be wrong.
 *
 * So it is loud, it is on every page, and it carries the way out.
 */
export async function DraftNotice() {
  const { isEnabled } = await draftMode()
  if (!isEnabled) return null

  return (
    <div className="border-b border-magenta-500 bg-magenta-600 px-5 py-2.5 text-white">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <strong className="font-semibold">Chế độ xem thử</strong>
        <span className="text-magenta-50">
          Trang này đang hiển thị cả nội dung chưa xuất bản. Khách truy cập không thấy như thế này.
        </span>
        {/*
          A plain <a>, not next/link, and deliberately so.

          The target is a ROUTE HANDLER that clears the draft cookie, not a
          page. `next/link` prefetches and then client-side navigates, which
          for a route handler means the cookie may be cleared by a prefetch the
          visitor never asked for, and the resulting redirect lands outside the
          router's expectations. A full navigation is the correct primitive
          here, and it is also the only one that guarantees the whole page
          re-renders without the draft corpus.
        */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/admin/content/exit-preview"
          className="rounded-sm bg-white/15 px-2.5 py-1 font-semibold underline-offset-4 hover:bg-white/25"
        >
          Thoát xem thử
        </a>
      </p>
    </div>
  )
}
