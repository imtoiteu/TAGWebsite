import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ContentBodyForm, type ReferenceOption } from '@/components/admin/ContentForm'
import { DatabaseUnavailable, PageHeader, Panel } from '@/components/admin/ui'
import type { ContentType } from '@/db/schema'
import { requirePermission } from '@/lib/admin/guard'
import { adminRoutes } from '@/lib/admin/routes'
import { tryQuery } from '@/lib/admin/safe'
import { fieldsFor } from '@/lib/content/form-model'
import { definitionBySegment } from '@/lib/content/registry'
import { listReferenceOptions } from '@/lib/content/store'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ segment: string }>
}): Promise<Metadata> {
  const { segment } = await params
  const definition = definitionBySegment(segment)
  return { title: definition ? `Thêm ${definition.label.toLowerCase()}` : 'Nội dung' }
}

/**
 * Creating a document.
 *
 * Always lands as a draft — see `saveContentAction`, which does not read a
 * lifecycle from the form at all. Publishing is a separate decision taken on
 * the edit screen afterwards, so nobody puts a half-written course on the
 * public site by pressing the only button in front of them.
 */
export default async function NewContentPage({
  params,
}: {
  params: Promise<{ segment: string }>
}) {
  await requirePermission('content:write')
  const { segment } = await params
  const definition = definitionBySegment(segment)
  if (!definition) notFound()

  const fields = fieldsFor(definition.type)

  const result = await tryQuery(async () => {
    const entries = await Promise.all(
      definition.references.map(
        async (type) => [type, await listReferenceOptions(type)] as const,
      ),
    )
    return Object.fromEntries(entries) as Partial<Record<ContentType, ReferenceOption[]>>
  })

  if (!result.ok) {
    return (
      <>
        <PageHeader title={`Thêm ${definition.label.toLowerCase()}`} />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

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
        <span className="text-ink-900">Thêm mới</span>
      </nav>

      <PageHeader
        title={`Thêm ${definition.label.toLowerCase()}`}
        description={definition.description}
      />

      <Panel>
        <ContentBodyForm
          type={definition.type}
          id=""
          mode="create"
          fields={fields}
          values={{}}
          references={result.data}
          canWrite
        />
      </Panel>
    </>
  )
}
