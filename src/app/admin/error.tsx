'use client'

import { useEffect } from 'react'

/**
 * The portal's error boundary.
 *
 * Covers unexpected failures only — a missing database and a missing permission
 * are both handled as states before they get here (see `lib/admin/safe.ts` and
 * `lib/admin/guard.ts`). So anything that reaches this component is a bug, and
 * the message says so rather than guessing at a cause.
 *
 * `digest` is shown because it is the one piece of information that connects
 * what a colleague saw to a specific entry in the server logs. `error.message`
 * is not shown: in production Next replaces it with a generic string anyway, and
 * printing raw internals to somebody who cannot act on them is noise.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[admin] unhandled error', error)
  }, [error])

  return (
    <div className="mx-auto max-w-lg py-16">
      <h1 className="text-xl font-semibold tracking-tight text-ink-950">Đã xảy ra lỗi</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-700">
        Không tải được nội dung này. Dữ liệu của bạn không bị ảnh hưởng — thao tác vừa rồi đã không
        được thực hiện.
      </p>

      {error.digest ? (
        <p className="mt-4 rounded-sm bg-surface-muted px-3 py-2 text-xs text-ink-600">
          Mã lỗi: <span className="font-mono">{error.digest}</span>
          <br />
          Hãy gửi mã này cho quản trị viên kỹ thuật để tra cứu trong log.
        </p>
      ) : null}

      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex min-h-9 items-center rounded-sm bg-primary px-3.5 text-sm font-semibold text-white hover:bg-primary-hover"
      >
        Thử lại
      </button>
    </div>
  )
}
