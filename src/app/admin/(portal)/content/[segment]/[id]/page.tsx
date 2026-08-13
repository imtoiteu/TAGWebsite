import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import {
  ContentBodyForm,
  DeleteContentForm,
  LifecycleForm,
  ProvenanceForm,
  type ReferenceOption,
} from '@/components/admin/ContentForm'
import { DatabaseUnavailable, DetailRow, PageHeader, Panel } from '@/components/admin/ui'
import type { ContentType } from '@/db/schema'
import { requirePermission } from '@/lib/admin/guard'
import { can } from '@/lib/admin/permissions'
import { formatDate, formatTime } from '@/lib/admin/format'
import { adminRoutes } from '@/lib/admin/routes'
import { tryQuery } from '@/lib/admin/safe'
import { listAuditEvents } from '@/lib/admin/audit'
import { describeAuditEvent } from '@/lib/admin/audit-copy'
import { fieldsFor } from '@/lib/content/form-model'
import { definitionBySegment } from '@/lib/content/registry'
import { getDocument, listReferenceOptions } from '@/lib/content/store'
import { publicHrefFor } from '@/lib/content/public-href'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ segment: string; id: string }>
}): Promise<Metadata> {
  const { segment, id } = await params
  const definition = definitionBySegment(segment)
  return { title: definition ? `${definition.label}: ${id}` : 'Nội dung' }
}

/**
 * Editing a document.
 *
 * The body is one form; lifecycle, provenance and deletion are their own. That
 * separation is what lets each carry its own permission and its own audit verb,
 * and it means saving a typo fix can never be the thing that publishes a page.
 */
export default async function EditContentPage({
  params,
}: {
  params: Promise<{ segment: string; id: string }>
}) {
  const admin = await requirePermission('content:read')
  const { segment, id } = await params
  const definition = definitionBySegment(segment)
  if (!definition) notFound()

  const canWrite = can(admin.role, 'content:write')
  const canPublish = can(admin.role, 'content:publish')
  const canDelete = can(admin.role, 'content:delete')

  const result = await tryQuery(async () => {
    const [document, references, history] = await Promise.all([
      getDocument(definition.type, id),
      Promise.all(
        definition.references.map(
          async (type) => [type, await listReferenceOptions(type)] as const,
        ),
      ),
      listAuditEvents({
        subjectType: 'content',
        subjectId: `${definition.type}:${id}`,
        limit: 10,
      }),
    ])
    return {
      document,
      references: Object.fromEntries(references) as Partial<
        Record<ContentType, ReferenceOption[]>
      >,
      history,
    }
  })

  if (!result.ok) {
    return (
      <>
        <PageHeader title={definition.label} />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const { document, references, history } = result.data
  if (!document) notFound()

  const fields = fieldsFor(definition.type)
  const heading = definition.listColumns[0]?.get(document.data) || document.id
  const publicHref = publicHrefFor(definition, document)

  return (
    <>
      <nav aria-label="Đường dẫn" className="mb-4 text-sm text-ink-600">
        <Link href={adminRoutes.content} className="underline underline-offset-2">
          Nội dung
        </Link>
        <span aria-hidden="true" className="mx-2 text-ink-400">
          /
        </span>
        <Link href={adminRoutes.contentList(segment)} className="underline underline-offset-2">
          {definition.labelPlural}
        </Link>
        <span aria-hidden="true" className="mx-2 text-ink-400">
          /
        </span>
        <span className="text-ink-900">{heading}</span>
      </nav>

      <PageHeader
        title={heading}
        description={`${definition.label} · ${document.id}`}
        actions={
          publicHref ? (
            document.lifecycle === 'published' ? (
              <a
                href={publicHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center rounded-sm bg-surface px-3.5 text-sm font-semibold text-ink-900 ring-1 ring-inset ring-lilac-600 hover:bg-lilac-100"
              >
                Xem trên website ↗
              </a>
            ) : (
              // Unpublished: the same page, rendered through draft mode. See
              // the preview route for why this is a link and not a button.
              <a
                href={adminRoutes.contentPreview(segment, document.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center rounded-sm bg-surface px-3.5 text-sm font-semibold text-ink-900 ring-1 ring-inset ring-lilac-600 hover:bg-lilac-100"
              >
                Xem thử ↗
              </a>
            )
          ) : null
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <Panel title="Nội dung">
          <ContentBodyForm
            type={definition.type}
            id={document.id}
            mode="edit"
            fields={fields}
            values={document.data}
            references={references}
            canWrite={canWrite}
          />
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="Xuất bản">
            <LifecycleForm
              type={definition.type}
              id={document.id}
              current={document.lifecycle}
              scheduledFor={
                document.scheduledFor
                  ? `${formatDate(document.scheduledFor)} ${formatTime(document.scheduledFor)}`
                  : null
              }
              canPublish={canPublish}
              canWrite={canWrite}
            />
          </Panel>

          <Panel title="Nguồn gốc dữ liệu">
            <ProvenanceForm
              type={definition.type}
              id={document.id}
              current={document.provenance}
              canPublish={canPublish}
            />
          </Panel>

          <Panel title="Thông tin">
            <dl>
              <DetailRow label="Mã">
                <span className="font-mono text-xs">{document.id}</span>
              </DetailRow>
              {document.slugVi ? (
                <DetailRow label="Slug (VI)">
                  <span className="font-mono text-xs">{document.slugVi}</span>
                </DetailRow>
              ) : null}
              {document.slugEn ? (
                <DetailRow label="Slug (EN)">
                  <span className="font-mono text-xs">{document.slugEn}</span>
                </DetailRow>
              ) : null}
              <DetailRow label="Cập nhật">
                {formatDate(document.updatedAt)} {formatTime(document.updatedAt)}
                {document.updatedByName ? (
                  <span className="mt-0.5 block text-xs text-ink-500">
                    {document.updatedByName}
                  </span>
                ) : null}
              </DetailRow>
              {document.publishedAt ? (
                <DetailRow label="Đăng lần đầu">{formatDate(document.publishedAt)}</DetailRow>
              ) : null}
            </dl>
          </Panel>

          {history.length > 0 ? (
            <Panel title="Lịch sử">
              <ol className="flex flex-col gap-2.5">
                {history.map((event) => (
                  <li key={event.id} className="text-xs leading-relaxed text-ink-700">
                    <span className="text-ink-900">{describeAuditEvent(event)}</span>
                    <span className="mt-0.5 block text-ink-500">
                      {formatDate(event.createdAt)} {formatTime(event.createdAt)}
                    </span>
                  </li>
                ))}
              </ol>
            </Panel>
          ) : null}

          {canDelete ? (
            <Panel title="Xoá vĩnh viễn">
              <DeleteContentForm
                type={definition.type}
                id={document.id}
                archived={document.lifecycle === 'archived'}
              />
            </Panel>
          ) : null}
        </div>
      </div>
    </>
  )
}
