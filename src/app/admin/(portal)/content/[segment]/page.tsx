import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { MoveForm } from '@/components/admin/ContentForm'
import {
  DatabaseUnavailable,
  EmptyState,
  PageHeader,
  TableScroll,
  Td,
  Th,
} from '@/components/admin/ui'
import { Badge } from '@/components/ui/Badge'
import { contentLifecycles, type ContentLifecycle } from '@/db/schema'
import { requirePermission } from '@/lib/admin/guard'
import { can } from '@/lib/admin/permissions'
import { adminRoutes } from '@/lib/admin/routes'
import { tryQuery } from '@/lib/admin/safe'
import { definitionBySegment } from '@/lib/content/registry'
import { listDocuments } from '@/lib/content/store'
import { formatDate } from '@/lib/admin/format'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ segment: string }>
}): Promise<Metadata> {
  const { segment } = await params
  const definition = definitionBySegment(segment)
  return { title: definition?.labelPlural ?? 'Nội dung' }
}

const lifecycleBadge: Record<ContentLifecycle, { label: string; tone: 'active' | 'planned' | 'notice' }> =
  {
    published: { label: 'Đang hiển thị', tone: 'active' },
    scheduled: { label: 'Hẹn giờ', tone: 'notice' },
    draft: { label: 'Bản nháp', tone: 'planned' },
    archived: { label: 'Lưu trữ', tone: 'planned' },
  }

/**
 * The list for one content type.
 *
 * Entirely URL-driven — search, lifecycle filter and page all live in the query
 * string — for the same reasons as the enquiry list: every view is linkable,
 * survives a reload, and works with the back button without any client state.
 */
export default async function ContentListPage({
  params,
  searchParams,
}: {
  params: Promise<{ segment: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const admin = await requirePermission('content:read')
  const { segment } = await params
  const definition = definitionBySegment(segment)
  if (!definition) notFound()

  const canWrite = can(admin.role, 'content:write')
  const query = await searchParams

  const one = (key: string) => {
    const value = query[key]
    return typeof value === 'string' && value ? value : undefined
  }

  const lifecycle = contentLifecycles.find((value) => value === one('lifecycle'))
  const page = Math.max(1, Number(one('page') ?? '1') || 1)
  const q = one('q')

  const result = await tryQuery(() =>
    listDocuments(definition.type, { q, lifecycle, page, perPage: 25 }),
  )

  if (!result.ok) {
    return (
      <>
        <PageHeader title={definition.labelPlural} />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const list = result.data

  const href = (next: Record<string, string | undefined>) => {
    const search = new URLSearchParams()
    const merged = { q, lifecycle, page: page > 1 ? String(page) : undefined, ...next }
    for (const [key, value] of Object.entries(merged)) {
      if (value) search.set(key, value)
    }
    const string = search.toString()
    return string
      ? `${adminRoutes.contentList(segment)}?${string}`
      : adminRoutes.contentList(segment)
  }

  return (
    <>
      <PageHeader
        title={definition.labelPlural}
        description={definition.description}
        actions={
          canWrite ? (
            <Link
              href={adminRoutes.contentNew(segment)}
              className="inline-flex min-h-9 items-center rounded-sm bg-primary px-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Thêm {definition.label.toLowerCase()}
            </Link>
          ) : null
        }
      />

      {/* Search and filter. A plain GET form, so it works without JavaScript
          and produces the same shareable URL the links above do. */}
      <form method="get" className="mb-5 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="content-search" className="block text-xs font-medium text-ink-700">
            Tìm kiếm
          </label>
          <input
            id="content-search"
            name="q"
            defaultValue={q ?? ''}
            placeholder="Tên, tiêu đề, mã…"
            className="mt-1 min-h-9 w-64 rounded-sm border border-border-strong bg-surface px-2.5 py-1.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="content-lifecycle" className="block text-xs font-medium text-ink-700">
            Trạng thái
          </label>
          <select
            id="content-lifecycle"
            name="lifecycle"
            defaultValue={lifecycle ?? ''}
            className="mt-1 min-h-9 rounded-sm border border-border-strong bg-surface px-2.5 py-1.5 text-sm"
          >
            <option value="">Tất cả</option>
            {contentLifecycles.map((value) => (
              <option key={value} value={value}>
                {lifecycleBadge[value].label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="min-h-9 rounded-sm bg-surface px-3.5 text-sm font-semibold text-ink-900 ring-1 ring-inset ring-lilac-600 hover:bg-lilac-100"
        >
          Lọc
        </button>
        {q || lifecycle ? (
          <Link
            href={adminRoutes.contentList(segment)}
            className="min-h-9 self-center text-sm text-ink-600 underline underline-offset-2"
          >
            Bỏ lọc
          </Link>
        ) : null}
      </form>

      {list.items.length === 0 ? (
        <EmptyState
          title={q || lifecycle ? 'Không có mục nào khớp bộ lọc' : `Chưa có ${definition.label.toLowerCase()} nào`}
          description={
            canWrite && !q && !lifecycle
              ? `Nhấn "Thêm ${definition.label.toLowerCase()}" để tạo mục đầu tiên.`
              : undefined
          }
        />
      ) : (
        <TableScroll label={definition.labelPlural}>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {definition.listColumns.map((column) => (
                  <Th key={column.key} className={column.numeric ? 'text-right' : undefined}>
                    {column.label}
                  </Th>
                ))}
                <Th>Trạng thái</Th>
                <Th>Nguồn gốc</Th>
                <Th>Cập nhật</Th>
                {canWrite && definition.hasOrder ? <Th>Thứ tự</Th> : null}
              </tr>
            </thead>
            <tbody>
              {list.items.map((item) => {
                const badge = lifecycleBadge[item.lifecycle]
                return (
                  <tr key={item.id} className="last:[&>td]:border-b-0">
                    {definition.listColumns.map((column, index) => {
                      const value = column.get(item.data)
                      return (
                        <Td
                          key={column.key}
                          title={value}
                          className={
                            column.numeric ? 'text-right tabular-nums' : 'max-w-[22rem] truncate'
                          }
                        >
                          {index === 0 ? (
                            <Link
                              href={adminRoutes.contentEdit(segment, item.id)}
                              className="font-medium text-primary-ink underline decoration-magenta-300 underline-offset-2 hover:decoration-magenta-600"
                            >
                              {value || item.id}
                            </Link>
                          ) : (
                            value
                          )}
                        </Td>
                      )
                    })}

                    <Td>
                      <Badge tone={badge.tone} className="whitespace-nowrap">
                        {badge.label}
                      </Badge>
                    </Td>

                    <Td>
                      {item.provenance === 'demo' ? (
                        <span className="whitespace-nowrap text-xs font-semibold text-warning-900">
                          Nội dung mẫu
                        </span>
                      ) : item.provenance === 'verified' ? (
                        <span className="whitespace-nowrap text-xs text-success-700">Đã xác minh</span>
                      ) : (
                        <span className="whitespace-nowrap text-xs text-ink-500">Bản thảo</span>
                      )}
                    </Td>

                    <Td className="whitespace-nowrap text-xs text-ink-600">
                      {formatDate(item.updatedAt)}
                      {item.updatedByName ? (
                        <span className="mt-0.5 block text-ink-500">{item.updatedByName}</span>
                      ) : null}
                    </Td>

                    {canWrite && definition.hasOrder ? (
                      <Td>
                        <span className="flex gap-1">
                          <MoveForm
                            type={definition.type}
                            id={item.id}
                            direction="up"
                            label="Lên một bậc"
                          />
                          <MoveForm
                            type={definition.type}
                            id={item.id}
                            direction="down"
                            label="Xuống một bậc"
                          />
                        </span>
                      </Td>
                    ) : null}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableScroll>
      )}

      <nav
        aria-label={`Phân trang ${definition.labelPlural}`}
        className="mt-4 flex flex-wrap items-center justify-between gap-3"
      >
        <p className="text-sm text-ink-600" aria-live="polite">
          {list.total === 0
            ? 'Không có mục nào'
            : `Hiển thị ${(list.page - 1) * list.perPage + 1}–${Math.min(list.page * list.perPage, list.total)} trong ${list.total}`}
        </p>
        <span className="flex gap-2">
          {list.page > 1 ? (
            <Link
              href={href({ page: list.page === 2 ? undefined : String(list.page - 1) })}
              className="inline-flex min-h-9 items-center rounded-sm px-3 text-sm font-medium text-ink-900 ring-1 ring-inset ring-lilac-600 hover:bg-lilac-100"
            >
              Trang trước
            </Link>
          ) : null}
          {list.page < list.pageCount ? (
            <Link
              href={href({ page: String(list.page + 1) })}
              className="inline-flex min-h-9 items-center rounded-sm px-3 text-sm font-medium text-ink-900 ring-1 ring-inset ring-lilac-600 hover:bg-lilac-100"
            >
              Trang sau
            </Link>
          ) : null}
        </span>
      </nav>
    </>
  )
}
