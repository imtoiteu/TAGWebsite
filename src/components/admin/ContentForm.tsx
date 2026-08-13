'use client'

import { useActionState, useId } from 'react'
import type { ContentLifecycle, ContentProvenance, ContentType } from '@/db/schema'
import { idleState } from '@/lib/admin/action-state'
import {
  changeLifecycleAction,
  deleteContentAction,
  moveContentAction,
  saveContentAction,
  setProvenanceAction,
} from '@/lib/content/actions'
import {
  encodeField,
  encodeLocalized,
  encodeSeo,
  type FieldModel,
} from '@/lib/content/form-model'
import { locales, localeNames } from '@/lib/i18n/config'
import { ActionMessage, adminControl, AdminLabel, SubmitButton } from './forms'

/**
 * The content editor.
 *
 * One `<form>` for the document body, and SEPARATE small forms for lifecycle,
 * provenance, ordering and deletion — the same split as the enquiry screens,
 * and for the same reason. Publishing is not a field of a document; it is a
 * decision about one, taken at a different moment, by somebody who may hold a
 * different permission. Folding it into the save button would mean every save
 * is also a publish, and would make "who put this live" unanswerable.
 *
 * Everything works without JavaScript. `useActionState` upgrades the result
 * into the page; without it the form posts and the page re-renders with the
 * same message.
 */

export interface ReferenceOption {
  id: string
  label: string
  lifecycle: ContentLifecycle
}

// ── The document body ───────────────────────────────────────────────────────

export function ContentBodyForm({
  type,
  id,
  mode,
  fields,
  values,
  references,
  canWrite,
}: {
  type: ContentType
  id: string
  mode: 'create' | 'edit'
  fields: FieldModel[]
  values: Record<string, unknown>
  /** Options for every `reference` / `referenceList` field, keyed by target type. */
  references: Partial<Record<ContentType, ReferenceOption[]>>
  canWrite: boolean
}) {
  const [state, action] = useActionState(saveContentAction, idleState)

  return (
    <form action={action} className="space-y-7">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="mode" value={mode} />
      {/* The visible id control is disabled when editing — a disabled input is
          not submitted, so the value has to travel in a hidden field too. */}
      {mode === 'edit' ? <input type="hidden" name="id" value={id} /> : null}

      {fields.map((field) => (
        <Field
          key={field.name}
          field={field}
          value={values[field.name]}
          mode={mode}
          disabled={!canWrite}
          options={field.referenceType ? (references[field.referenceType] ?? []) : []}
        />
      ))}

      <ActionMessage state={state} className="whitespace-pre-line" />

      {canWrite ? (
        <div className="sticky bottom-0 -mx-5 border-t border-border bg-surface/95 px-5 py-3 backdrop-blur">
          <SubmitButton>{mode === 'create' ? 'Tạo bản nháp' : 'Lưu thay đổi'}</SubmitButton>
          <p className="mt-2 text-xs text-ink-500">
            {mode === 'create'
              ? 'Nội dung mới luôn được tạo ở dạng bản nháp và chưa hiển thị trên website.'
              : 'Lưu không làm thay đổi trạng thái xuất bản.'}
          </p>
        </div>
      ) : null}
    </form>
  )
}

function Field({
  field,
  value,
  mode,
  disabled,
  options,
}: {
  field: FieldModel
  value: unknown
  mode: 'create' | 'edit'
  disabled: boolean
  options: ReferenceOption[]
}) {
  const baseId = useId()
  // The id is the primary key and every cross-reference in the corpus points at
  // it, so it is fixed once the document exists. Changing it would silently
  // orphan every `teacherIds: [...]` that names it.
  const locked = disabled || (field.name === 'id' && mode === 'edit')

  const label = (
    <span className="flex items-baseline gap-2">
      <span className="text-sm font-medium text-ink-900">{field.label}</span>
      <span className="font-mono text-[11px] text-ink-400">{field.name}</span>
      {field.required ? (
        <span className="text-[11px] font-semibold text-danger-700">bắt buộc</span>
      ) : (
        <span className="text-[11px] text-ink-400">không bắt buộc</span>
      )}
    </span>
  )

  return (
    <div className="border-b border-border pb-6 last:border-b-0">
      <div className="mb-2">{label}</div>
      {field.help ? <p className="mb-2 text-xs text-ink-500">{field.help}</p> : null}

      {/* ── Localized pairs ──────────────────────────────────────────────── */}
      {field.kind === 'localizedText' ||
      field.kind === 'localizedTextarea' ||
      field.kind === 'localizedList' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {locales.map((locale) => {
            const controlId = `${baseId}-${locale}`
            const content = encodeLocalized(field, value, locale)
            return (
              <div key={locale}>
                <AdminLabel htmlFor={controlId} className="mb-1">
                  {localeNames[locale]}
                  {field.kind === 'localizedList' ? ' — mỗi dòng một mục' : ''}
                </AdminLabel>
                {field.kind === 'localizedText' ? (
                  <input
                    id={controlId}
                    name={`${field.name}.${locale}`}
                    defaultValue={content}
                    disabled={locked}
                    className={adminControl}
                  />
                ) : (
                  <textarea
                    id={controlId}
                    name={`${field.name}.${locale}`}
                    defaultValue={content}
                    disabled={locked}
                    rows={field.kind === 'localizedList' ? 6 : 4}
                    className={`${adminControl} font-normal leading-relaxed`}
                  />
                )}
              </div>
            )
          })}
        </div>
      ) : null}

      {/* ── Scalars ──────────────────────────────────────────────────────── */}
      {field.kind === 'text' ? (
        <input
          id={baseId}
          name={field.name}
          defaultValue={encodeField(field, value)}
          disabled={locked}
          className={adminControl}
        />
      ) : null}

      {field.kind === 'textarea' ? (
        <textarea
          id={baseId}
          name={field.name}
          defaultValue={encodeField(field, value)}
          disabled={locked}
          rows={4}
          className={adminControl}
        />
      ) : null}

      {field.kind === 'number' ? (
        <input
          id={baseId}
          name={field.name}
          type="number"
          step="any"
          defaultValue={encodeField(field, value)}
          disabled={locked}
          className={`${adminControl} max-w-40`}
        />
      ) : null}

      {field.kind === 'boolean' ? (
        <label className="flex items-center gap-2.5 text-sm text-ink-800">
          <input
            id={baseId}
            name={field.name}
            type="checkbox"
            defaultChecked={value === true}
            disabled={locked}
            className="size-4 rounded-sm border-border-strong"
          />
          Bật
        </label>
      ) : null}

      {field.kind === 'enum' ? (
        <select
          id={baseId}
          name={field.name}
          defaultValue={typeof value === 'string' ? value : ''}
          disabled={locked}
          className={`${adminControl} max-w-80`}
        >
          {!field.required ? <option value="">— không chọn —</option> : null}
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : null}

      {field.kind === 'enumList' ? (
        <fieldset disabled={locked} className="flex flex-wrap gap-x-5 gap-y-2">
          <legend className="sr-only">{field.label}</legend>
          {field.options?.map((option) => (
            <label key={option.value} className="flex items-center gap-2 text-sm text-ink-800">
              <input
                type="checkbox"
                name={field.name}
                value={option.value}
                defaultChecked={Array.isArray(value) && value.includes(option.value)}
                className="size-4 rounded-sm border-border-strong"
              />
              {option.label}
            </label>
          ))}
        </fieldset>
      ) : null}

      {/* ── SEO ──────────────────────────────────────────────────────────── */}
      {field.kind === 'seo' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {locales.map((locale) => (
            <div key={locale} className="flex flex-col gap-2">
              <AdminLabel htmlFor={`${baseId}-${locale}-title`}>
                {localeNames[locale]} — tiêu đề
              </AdminLabel>
              <input
                id={`${baseId}-${locale}-title`}
                name={`${field.name}.${locale}.title`}
                defaultValue={encodeSeo(value, locale, 'title')}
                disabled={locked}
                className={adminControl}
              />
              <AdminLabel htmlFor={`${baseId}-${locale}-description`}>
                {localeNames[locale]} — mô tả
              </AdminLabel>
              <textarea
                id={`${baseId}-${locale}-description`}
                name={`${field.name}.${locale}.description`}
                defaultValue={encodeSeo(value, locale, 'description')}
                disabled={locked}
                rows={3}
                className={adminControl}
              />
            </div>
          ))}
        </div>
      ) : null}

      {/* ── Relations ────────────────────────────────────────────────────── */}
      {field.kind === 'reference' ? (
        <select
          id={baseId}
          name={field.name}
          defaultValue={typeof value === 'string' ? value : ''}
          disabled={locked}
          className={`${adminControl} max-w-96`}
        >
          <option value="">— không chọn —</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label} ({option.id})
              {option.lifecycle !== 'published' ? ' — chưa xuất bản' : ''}
            </option>
          ))}
        </select>
      ) : null}

      {field.kind === 'referenceList' ? (
        <fieldset disabled={locked} className="flex flex-col gap-1.5">
          <legend className="sr-only">{field.label}</legend>
          {options.length === 0 ? (
            <p className="text-sm text-ink-500">Chưa có mục nào để chọn.</p>
          ) : (
            options.map((option) => {
              const selected = Array.isArray(value) && value.includes(option.id)
              return (
                <label key={option.id} className="flex items-start gap-2.5 text-sm text-ink-800">
                  <input
                    type="checkbox"
                    name={field.name}
                    value={option.id}
                    defaultChecked={selected}
                    className="mt-0.5 size-4 rounded-sm border-border-strong"
                  />
                  <span>
                    {option.label}
                    <span className="ml-1.5 font-mono text-[11px] text-ink-400">{option.id}</span>
                    {option.lifecycle !== 'published' ? (
                      <span className="ml-1.5 text-[11px] text-warning-900">chưa xuất bản</span>
                    ) : null}
                  </span>
                </label>
              )
            })
          )}
        </fieldset>
      ) : null}

      {/* ── Nested structures ────────────────────────────────────────────── */}
      {field.kind === 'list' || field.kind === 'structured' ? (
        <textarea
          id={baseId}
          name={field.name}
          defaultValue={encodeField(field, value)}
          disabled={locked}
          rows={field.kind === 'structured' ? 10 : 5}
          spellCheck={field.kind !== 'structured'}
          className={`${adminControl} ${field.kind === 'structured' ? 'font-mono text-xs' : ''}`}
        />
      ) : null}

      {field.kind === 'list' ? (
        <p className="mt-1.5 text-xs text-ink-500">Mỗi dòng một mục.</p>
      ) : null}
    </div>
  )
}

// ── Lifecycle ───────────────────────────────────────────────────────────────

const lifecycleLabels: Record<ContentLifecycle, string> = {
  draft: 'Bản nháp',
  scheduled: 'Đã hẹn giờ',
  published: 'Đang hiển thị',
  archived: 'Đã lưu trữ',
}

export function LifecycleForm({
  type,
  id,
  current,
  scheduledFor,
  canPublish,
  canWrite,
}: {
  type: ContentType
  id: string
  current: ContentLifecycle
  scheduledFor: string | null
  canPublish: boolean
  canWrite: boolean
}) {
  const [state, action] = useActionState(changeLifecycleAction, idleState)
  const scheduleId = useId()

  const button = (lifecycle: ContentLifecycle, label: string, variant: 'primary' | 'secondary') => (
    <form action={action}>
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="lifecycle" value={lifecycle} />
      <SubmitButton variant={variant}>{label}</SubmitButton>
    </form>
  )

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-800">
        Trạng thái hiện tại: <strong>{lifecycleLabels[current]}</strong>
        {current === 'scheduled' && scheduledFor ? (
          <span className="block text-xs text-ink-500">Sẽ hiển thị từ {scheduledFor}</span>
        ) : null}
      </p>

      <div className="flex flex-wrap gap-2">
        {canPublish && current !== 'published' ? button('published', 'Xuất bản', 'primary') : null}
        {canWrite && current === 'published' ? button('draft', 'Gỡ khỏi website', 'secondary') : null}
        {canWrite && current !== 'archived' ? button('archived', 'Lưu trữ', 'secondary') : null}
        {canWrite && current === 'archived' ? button('draft', 'Khôi phục', 'secondary') : null}
      </div>

      {canPublish ? (
        <form action={action} className="space-y-2 border-t border-border pt-3">
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="lifecycle" value="scheduled" />
          <AdminLabel htmlFor={scheduleId}>Hẹn giờ đăng</AdminLabel>
          <div className="flex flex-wrap gap-2">
            <input
              id={scheduleId}
              name="scheduledFor"
              type="datetime-local"
              className={`${adminControl} max-w-60`}
            />
            <SubmitButton variant="secondary">Hẹn giờ</SubmitButton>
          </div>
        </form>
      ) : null}

      {!canPublish && canWrite ? (
        <p className="text-xs text-ink-500">
          Bạn có thể soạn và gỡ nội dung, nhưng cần quyền xuất bản để đưa lên website.
        </p>
      ) : null}

      <ActionMessage state={state} />
    </div>
  )
}

// ── Provenance ──────────────────────────────────────────────────────────────

const provenanceLabels: Record<ContentProvenance, string> = {
  demo: 'Nội dung mẫu — KHÔNG có thật',
  draft: 'Bản thảo — chưa được công ty xác nhận',
  verified: 'Đã xác minh — công ty chịu trách nhiệm về nội dung này',
}

export function ProvenanceForm({
  type,
  id,
  current,
  canPublish,
}: {
  type: ContentType
  id: string
  current: ContentProvenance
  canPublish: boolean
}) {
  const [state, action] = useActionState(setProvenanceAction, idleState)
  const selectId = useId()

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="id" value={id} />
      <AdminLabel htmlFor={selectId}>Nguồn gốc dữ liệu</AdminLabel>
      <div className="flex gap-2">
        <select
          id={selectId}
          name="provenance"
          defaultValue={current}
          disabled={!canPublish}
          className={adminControl}
        >
          {(Object.keys(provenanceLabels) as ContentProvenance[]).map((value) => (
            <option key={value} value={value}>
              {provenanceLabels[value]}
            </option>
          ))}
        </select>
        {canPublish ? <SubmitButton variant="secondary">Lưu</SubmitButton> : null}
      </div>
      {current === 'demo' ? (
        <p className="rounded-sm bg-warning-50 px-3 py-2 text-xs text-warning-900">
          Đây là nội dung mẫu. Không xuất bản trước khi thay bằng thông tin có thật.
        </p>
      ) : null}
      <ActionMessage state={state} />
    </form>
  )
}

// ── Ordering ────────────────────────────────────────────────────────────────

export function MoveForm({
  type,
  id,
  direction,
  label,
}: {
  type: ContentType
  id: string
  direction: 'up' | 'down'
  label: string
}) {
  const [, action] = useActionState(moveContentAction, idleState)

  return (
    <form action={action} className="inline">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="direction" value={direction} />
      <button
        type="submit"
        aria-label={label}
        title={label}
        className="inline-flex size-7 items-center justify-center rounded-sm border border-border text-ink-600 transition-colors hover:bg-lilac-100 hover:text-ink-900"
      >
        <span aria-hidden="true">{direction === 'up' ? '↑' : '↓'}</span>
      </button>
    </form>
  )
}

// ── Deletion ────────────────────────────────────────────────────────────────

export function DeleteContentForm({
  type,
  id,
  archived,
}: {
  type: ContentType
  id: string
  archived: boolean
}) {
  const [state, action] = useActionState(deleteContentAction, idleState)
  const confirmId = useId()

  if (!archived) {
    return (
      <p className="text-xs text-ink-500">
        Chỉ xoá vĩnh viễn được nội dung đã lưu trữ. Lưu trữ là cách gỡ nội dung thông thường và có
        thể khôi phục.
      </p>
    )
  }

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="id" value={id} />
      <AdminLabel htmlFor={confirmId}>
        Nhập <span className="font-mono">{id}</span> để xác nhận xoá vĩnh viễn
      </AdminLabel>
      <div className="flex gap-2">
        <input id={confirmId} name="confirm" autoComplete="off" className={adminControl} />
        <SubmitButton variant="danger">Xoá vĩnh viễn</SubmitButton>
      </div>
      <p className="text-xs text-ink-500">Không khôi phục được. Hành động này được ghi vào nhật ký.</p>
      <ActionMessage state={state} />
    </form>
  )
}
