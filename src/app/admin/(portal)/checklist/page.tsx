import Link from 'next/link'
import type { Metadata } from 'next'
import { DatabaseUnavailable, EmptyState, PageHeader, Panel } from '@/components/admin/ui'
import { requirePermission } from '@/lib/admin/guard'
import { adminRoutes } from '@/lib/admin/routes'
import { tryQuery } from '@/lib/admin/safe'
import { definitionFor } from '@/lib/content/registry'
import { listDemoDocuments, listPublishedDemoDocuments } from '@/lib/content/store'
import { getSettingsForEditing, outstandingSettings } from '@/lib/settings/store'

export const metadata: Metadata = { title: 'Trước khi ra mắt' }

/**
 * The pre-launch checklist.
 *
 * This site was built and reviewed before the real company data existed, so it
 * is full of realistic stand-ins: seven teachers who do not exist, course
 * durations that were plausible guesses, an address nobody has surveyed. Every
 * one of them is marked, and this screen is where those marks are read.
 *
 * It replaces `docs/PLACEHOLDERS.md` as the operational authority, because a
 * markdown file in a repository is not something a non-technical administrator
 * will ever open — and they are the person who now has to answer these
 * questions.
 *
 * The ordering is by consequence, not by convenience: demo content that is
 * PUBLICLY VISIBLE right now comes first, because that is the only category
 * where the website is actively telling visitors something untrue.
 */
export default async function ChecklistPage() {
  await requirePermission('content:read')

  const result = await tryQuery(async () => {
    const [demo, publishedDemo, settings] = await Promise.all([
      listDemoDocuments(),
      listPublishedDemoDocuments(),
      getSettingsForEditing(),
    ])
    return { demo, publishedDemo, settings }
  })

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Trước khi ra mắt" />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const { demo, publishedDemo, settings } = result.data
  const unverifiedSettings = outstandingSettings(settings.settings)
  const publishedIds = new Set(publishedDemo.map((doc) => `${doc.type}:${doc.id}`))
  const hiddenDemo = demo.filter((doc) => !publishedIds.has(`${doc.type}:${doc.id}`))

  const clear =
    publishedDemo.length === 0 && hiddenDemo.length === 0 && unverifiedSettings.length === 0

  return (
    <>
      <PageHeader
        title="Trước khi ra mắt"
        description="Những nội dung chưa được xác minh và những dữ liệu mẫu cần thay trước khi công bố website."
      />

      {clear ? (
        <EmptyState
          title="Không còn mục nào cần xử lý"
          description="Mọi nội dung đều đã được xác minh và không còn dữ liệu mẫu nào."
        />
      ) : null}

      {/* ── The urgent category ──────────────────────────────────────────── */}
      {publishedDemo.length > 0 ? (
        <div className="mb-6 rounded-sm border-l-2 border-danger-700 bg-danger-50 px-5 py-4">
          <h2 className="text-sm font-semibold text-danger-700">
            {publishedDemo.length} nội dung mẫu ĐANG HIỂN THỊ công khai
          </h2>
          <p className="mt-1.5 text-sm text-danger-700">
            Đây là dữ liệu không có thật nhưng khách truy cập đang nhìn thấy. Hãy thay bằng thông
            tin thật, hoặc gỡ khỏi website.
          </p>
          <ul className="mt-3 flex flex-col gap-1.5">
            {publishedDemo.map((doc) => {
              const definition = definitionFor(doc.type)
              const label = definition.listColumns[0]?.get(doc.data) || doc.id
              return (
                <li key={`${doc.type}:${doc.id}`} className="text-sm">
                  <Link
                    href={adminRoutes.contentEdit(definition.segment, doc.id)}
                    className="font-medium text-danger-700 underline underline-offset-2"
                  >
                    {label}
                  </Link>
                  <span className="ml-2 text-xs text-danger-700">{definition.label}</span>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        {unverifiedSettings.length > 0 ? (
          <Panel
            title="Thông tin doanh nghiệp chưa xác minh"
            description="Những giá trị này đang hiển thị công khai nhưng chưa ai trong công ty xác nhận."
          >
            <ul className="flex flex-col gap-2">
              {unverifiedSettings.map((field) => (
                <li key={field} className="text-sm text-ink-800">
                  <span className="font-mono text-xs text-ink-600">{field}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              <Link
                href={adminRoutes.settings}
                className="font-medium text-primary-ink underline underline-offset-2"
              >
                Mở trang cấu hình
              </Link>
            </p>
          </Panel>
        ) : null}

        {hiddenDemo.length > 0 ? (
          <Panel
            title={`${hiddenDemo.length} nội dung mẫu chưa hiển thị`}
            description="Không hiển thị công khai, nên chưa gây hiểu nhầm — nhưng vẫn phải thay hoặc xoá trước khi ra mắt."
          >
            <ul className="flex flex-col gap-2">
              {hiddenDemo.map((doc) => {
                const definition = definitionFor(doc.type)
                const label = definition.listColumns[0]?.get(doc.data) || doc.id
                return (
                  <li key={`${doc.type}:${doc.id}`} className="text-sm">
                    <Link
                      href={adminRoutes.contentEdit(definition.segment, doc.id)}
                      className="text-primary-ink underline underline-offset-2"
                    >
                      {label}
                    </Link>
                    <span className="ml-2 text-xs text-ink-500">{definition.label}</span>
                  </li>
                )
              })}
            </ul>
          </Panel>
        ) : null}
      </div>

      <Panel
        title="Những việc còn lại cần người kiểm tra"
        description="Hệ thống không tự phát hiện được — cần người xác nhận."
        className="mt-6"
      >
        <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-ink-800">
          <li>
            Văn bản pháp lý (Chính sách bảo mật, Điều khoản sử dụng) chưa được luật sư rà soát và
            chưa đối chiếu với Nghị định 13/2023/NĐ-CP.
          </li>
          <li>
            Thời lượng, số giờ mỗi tuần và sĩ số tối đa của các khoá học là giá trị hợp lý về mặt
            cấu trúc, chưa phải chính sách đã chốt. Khách truy cập sẽ coi đây là cam kết.
          </li>
          <li>
            Câu trả lời FAQ về học bù và học thử cam kết những điều cụ thể — xác nhận công ty thực
            sự thực hiện được.
          </li>
          <li>
            Kiểm tra <code className="font-mono text-xs">NEXT_PUBLIC_ALLOW_INDEXING</code> chỉ bật
            trên môi trường chính thức, để bản thử nghiệm không bị lập chỉ mục.
          </li>
          <li>Gửi thử một yêu cầu tư vấn thật và xác nhận nó xuất hiện trong mục Liên hệ.</li>
        </ul>
      </Panel>
    </>
  )
}
