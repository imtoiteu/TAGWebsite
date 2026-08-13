import Link from 'next/link'
import type { Metadata } from 'next'
import { EmptyState, DatabaseUnavailable, PageHeader, Panel } from '@/components/admin/ui'
import { requirePermission } from '@/lib/admin/guard'
import { adminRoutes } from '@/lib/admin/routes'
import { tryQuery } from '@/lib/admin/safe'
import { contentTypeList } from '@/lib/content/registry'
import { countDocuments } from '@/lib/content/store'
import { can } from '@/lib/admin/permissions'

export const metadata: Metadata = { title: 'Nội dung' }

/**
 * The content hub.
 *
 * One card per managed type, each carrying the counts an editor actually needs
 * to decide where to go: how much is live, how much is waiting as a draft, and
 * whether anything is scheduled. A bare list of links would make somebody open
 * six screens to find the one with unfinished work in it.
 */
export default async function ContentHubPage() {
  const admin = await requirePermission('content:read')
  const canWrite = can(admin.role, 'content:write')

  const result = await tryQuery(() => countDocuments())

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Nội dung" />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const counts = result.data
  const totalDrafts = contentTypeList.reduce(
    (sum, definition) => sum + counts[definition.type].draft,
    0,
  )

  return (
    <>
      <PageHeader
        title="Nội dung website"
        description="Mọi nội dung hiển thị công khai đều được quản lý ở đây. Thay đổi được lưu vào cơ sở dữ liệu và áp dụng trên website sau khi xuất bản."
      />

      {totalDrafts > 0 ? (
        <p className="mb-6 rounded-sm border-l-2 border-lilac-600 bg-lilac-100 px-4 py-3 text-sm text-ink-800">
          Có <strong>{totalDrafts}</strong> mục đang ở dạng bản nháp và chưa hiển thị trên website.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {contentTypeList.map((definition) => {
          const count = counts[definition.type]
          const total = count.draft + count.scheduled + count.published + count.archived

          return (
            <Panel key={definition.type} className="flex flex-col">
              <div className="flex-1">
                <h2 className="text-sm font-semibold text-ink-950">
                  <Link
                    href={adminRoutes.contentList(definition.segment)}
                    className="underline decoration-magenta-300 underline-offset-2 hover:decoration-magenta-600"
                  >
                    {definition.labelPlural}
                  </Link>
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-600">
                  {definition.description}
                </p>
              </div>

              <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-border pt-3 text-xs">
                <Count label="Đang hiển thị" value={count.published} tone="strong" />
                {count.scheduled > 0 ? <Count label="Hẹn giờ" value={count.scheduled} /> : null}
                <Count label="Bản nháp" value={count.draft} />
                {count.archived > 0 ? <Count label="Lưu trữ" value={count.archived} /> : null}
              </dl>

              {total === 0 && canWrite ? (
                <p className="mt-3 text-xs text-ink-500">
                  <Link
                    href={adminRoutes.contentNew(definition.segment)}
                    className="font-medium text-primary-ink underline underline-offset-2"
                  >
                    Tạo mục đầu tiên
                  </Link>
                </p>
              ) : null}
            </Panel>
          )
        })}
      </div>

      {contentTypeList.length === 0 ? (
        <EmptyState title="Chưa có loại nội dung nào được cấu hình" />
      ) : null}
    </>
  )
}

function Count({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone?: 'strong'
}) {
  return (
    <div className="flex items-baseline gap-1.5">
      <dt className="text-ink-600">{label}</dt>
      <dd
        className={
          tone === 'strong' ? 'font-semibold tabular-nums text-ink-950' : 'tabular-nums text-ink-800'
        }
      >
        {value}
      </dd>
    </div>
  )
}
