'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { contentLifecycles, contentProvenances, contentTypes, type ContentType } from '@/db/schema'
import { actionError, actionSuccess, type ActionState } from '@/lib/admin/action-state'
import { requirePermission } from '@/lib/admin/guard'
import { adminRoutes } from '@/lib/admin/routes'
import { decodeForm } from './form-model'
import { definitionFor } from './registry'
import {
  ContentValidationError,
  deleteDocument,
  getDocument,
  idIsAvailable,
  moveDocument,
  saveDocument,
  setLifecycle,
  setProvenance,
} from './store'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  CONTENT MUTATIONS
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Every action begins with `requirePermission`. As in `lib/enquiries/actions.ts`
 * that is not defence in depth on top of a hidden button — it is the ONLY
 * control. A server action is a POST endpoint with a stable id, invocable
 * directly, and it does not run its route's layout first.
 *
 * ── The permission split ───────────────────────────────────────────────────
 *
 *   content:write     create, edit, reorder, unpublish, archive, restore
 *   content:publish   publish, schedule, mark provenance
 *   content:delete    destroy permanently
 *
 * Note that REMOVING something from the public site needs only `content:write`,
 * while PUTTING something there needs `content:publish`. That asymmetry is
 * deliberate: the urgent action is always taking down something wrong, and
 * making that wait for whoever holds the publish right is how incorrect
 * information stays up over a weekend.
 */

const typeSchema = z.enum(contentTypes)
const idSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Mã định danh chỉ gồm chữ thường, số và dấu gạch ngang.')

/**
 * Reads the content type from a form.
 *
 * A bad value cannot come from the UI, so it is a bug or a probe and gets the
 * error boundary rather than a friendly message — the same rule the enquiry
 * actions use for a malformed id.
 */
function requireType(form: FormData): ContentType {
  const parsed = typeSchema.safeParse(form.get('type'))
  if (!parsed.success) throw new Error('Invalid content type')
  return parsed.data
}

function requireId(form: FormData): string {
  const parsed = idSchema.safeParse(form.get('id'))
  if (!parsed.success) throw new Error('Invalid document id')
  return parsed.data
}

/**
 * Rebuilds the public site after a content change.
 *
 * The whole `[locale]` tree, not the one page that changed. A teacher appears
 * on their own card, on every program they teach, on every course they lead and
 * in the footer's course list; working out that blast radius per entity type
 * would be a table nobody maintains, and getting it wrong shows a visitor stale
 * information. The site is 86 static pages — regenerating them is cheap, and
 * being right is worth more than being incremental here.
 */
function revalidatePublicSite(): void {
  revalidatePath('/', 'layout')
}

function revalidateAdmin(type: ContentType, id?: string): void {
  const segment = definitionFor(type).segment
  revalidatePath(adminRoutes.contentList(segment))
  revalidatePath(adminRoutes.content)
  revalidatePath(adminRoutes.dashboard)
  if (id) revalidatePath(adminRoutes.contentEdit(segment, id))
}

// ── Create and edit ─────────────────────────────────────────────────────────

/**
 * Saves a document.
 *
 * Never changes lifecycle. An editor saving a draft cannot promote it to
 * published by adding a field to the form post, because this action does not
 * read one — publication goes through `changeLifecycleAction`, which checks a
 * different permission.
 */
export async function saveContentAction(
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('content:write')
  const type = requireType(form)
  const definition = definitionFor(type)

  const isNew = form.get('mode') === 'create'
  const idResult = idSchema.safeParse(form.get('id'))
  if (!idResult.success) {
    return actionError(idResult.error.issues[0]?.message ?? 'Mã định danh không hợp lệ.')
  }
  const id = idResult.data

  const existing = await getDocument(type, id)

  if (isNew) {
    if (!(await idIsAvailable(type, id))) {
      return actionError(`Đã có ${definition.label.toLowerCase()} với mã "${id}".`)
    }
  } else if (!existing) {
    return actionError('Không tìm thấy nội dung này.')
  }

  const body = decodeForm(type, form)
  // The id is part of the body in every schema, and the form field for it is
  // disabled when editing, so a post that omitted it would otherwise wipe it.
  body.id = id

  try {
    await saveDocument(
      {
        type,
        id,
        body,
        // Editing preserves whatever lifecycle the document already had; a new
        // document starts as a draft, never live.
        lifecycle: existing?.lifecycle ?? 'draft',
        provenance: existing?.provenance ?? 'draft',
        scheduledFor: existing?.scheduledFor ?? null,
      },
      admin,
    )
  } catch (error) {
    if (error instanceof ContentValidationError) {
      return actionError(`Nội dung chưa hợp lệ:\n${error.issues.join('\n')}`)
    }
    throw error
  }

  revalidateAdmin(type, id)
  // A published document that was just edited is live, so the public site has
  // to be rebuilt even though the lifecycle did not change.
  if (existing?.lifecycle === 'published' || existing?.lifecycle === 'scheduled') {
    revalidatePublicSite()
  }

  if (isNew) redirect(adminRoutes.contentEdit(definition.segment, id))
  return actionSuccess('Đã lưu.')
}

// ── Lifecycle ───────────────────────────────────────────────────────────────

const lifecycleSchema = z.enum(contentLifecycles)

export async function changeLifecycleAction(
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  const type = requireType(form)
  const id = requireId(form)

  const parsed = lifecycleSchema.safeParse(form.get('lifecycle'))
  if (!parsed.success) return actionError('Trạng thái không hợp lệ.')
  const lifecycle = parsed.data

  // See the note at the top of this file on why these two differ.
  const goesLive = lifecycle === 'published' || lifecycle === 'scheduled'
  const admin = await requirePermission(goesLive ? 'content:publish' : 'content:write')

  let scheduledFor: Date | null = null
  if (lifecycle === 'scheduled') {
    const raw = form.get('scheduledFor')
    const value = typeof raw === 'string' ? raw.trim() : ''
    if (!value) return actionError('Hãy chọn thời điểm đăng.')

    scheduledFor = new Date(value)
    if (Number.isNaN(scheduledFor.getTime())) return actionError('Thời điểm đăng không hợp lệ.')
    if (scheduledFor.getTime() <= Date.now()) {
      // Silently publishing instead would be a surprise: the editor asked for
      // later and got now.
      return actionError('Thời điểm đăng phải ở tương lai. Chọn "Xuất bản" để đăng ngay.')
    }
  }

  const updated = await setLifecycle(type, id, lifecycle, admin, scheduledFor)
  if (!updated) return actionError('Không tìm thấy nội dung này.')

  revalidateAdmin(type, id)
  revalidatePublicSite()

  const messages: Record<typeof lifecycle, string> = {
    published: 'Đã xuất bản. Nội dung hiện hiển thị trên website.',
    draft: 'Đã chuyển về bản nháp. Nội dung không còn hiển thị công khai.',
    scheduled: 'Đã hẹn giờ đăng.',
    archived: 'Đã lưu trữ. Nội dung không còn hiển thị công khai.',
  }
  return actionSuccess(messages[lifecycle])
}

// ── Provenance ──────────────────────────────────────────────────────────────

/**
 * Marks where a document's information came from.
 *
 * Requires `content:publish` rather than `content:write` because marking
 * something `verified` is an assertion that the company stands behind it — the
 * same weight as putting it on the site — and it is what the pre-launch
 * checklist trusts.
 */
export async function setProvenanceAction(
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('content:publish')
  const type = requireType(form)
  const id = requireId(form)

  const parsed = z.enum(contentProvenances).safeParse(form.get('provenance'))
  if (!parsed.success) return actionError('Giá trị không hợp lệ.')

  const updated = await setProvenance(type, id, parsed.data, admin)
  if (!updated) return actionError('Không tìm thấy nội dung này.')

  revalidateAdmin(type, id)

  const messages: Record<typeof parsed.data, string> = {
    demo: 'Đã đánh dấu là nội dung mẫu.',
    draft: 'Đã đánh dấu là bản thảo chưa kiểm chứng.',
    verified: 'Đã đánh dấu là thông tin đã xác minh.',
  }
  return actionSuccess(messages[parsed.data])
}

// ── Ordering ────────────────────────────────────────────────────────────────

export async function moveContentAction(
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('content:write')
  const type = requireType(form)
  const id = requireId(form)

  const direction = form.get('direction')
  if (direction !== 'up' && direction !== 'down') return actionError('Hướng không hợp lệ.')

  const moved = await moveDocument(type, id, direction, admin)
  if (!moved) return actionSuccess('Đã ở vị trí đầu hoặc cuối danh sách.')

  revalidateAdmin(type, id)
  revalidatePublicSite()
  return actionSuccess('Đã đổi thứ tự.')
}

// ── Deletion ────────────────────────────────────────────────────────────────

/**
 * Destroys a document permanently.
 *
 * Two gates beyond the permission: the document must already be archived, and
 * the person has to type the id. The first means nobody deletes something that
 * is currently on the website in one click; the second means nobody deletes the
 * wrong row because they clicked the button on the line above.
 */
export async function deleteContentAction(
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requirePermission('content:delete')
  const type = requireType(form)
  const id = requireId(form)

  const existing = await getDocument(type, id)
  if (!existing) return actionError('Không tìm thấy nội dung này.')

  if (existing.lifecycle !== 'archived') {
    return actionError('Chỉ xoá vĩnh viễn được nội dung đã lưu trữ. Hãy lưu trữ trước.')
  }

  if (form.get('confirm') !== id) {
    return actionError(`Nhập chính xác "${id}" để xác nhận xoá vĩnh viễn.`)
  }

  const deleted = await deleteDocument(type, id, admin)
  if (!deleted) return actionError('Không tìm thấy nội dung này.')

  revalidateAdmin(type)
  revalidatePublicSite()
  redirect(adminRoutes.contentList(definitionFor(type).segment))
}
