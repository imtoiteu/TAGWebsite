import type { ContentType } from '@/db/schema'
import { locales, type Locale } from '@/lib/i18n/config'
import { definitionFor } from './registry'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  SCHEMA → FORM
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Derives an editing form from the Zod schema that already defines each entity,
 * so the admin editor and the validation that guards the database can never
 * describe different shapes.
 *
 * ── Why derive rather than hand-write nine forms ───────────────────────────
 *
 * A hand-written form is a second, informal copy of the schema. It drifts: a
 * field gets added to `courseSchema` for the public page and nobody can edit it
 * for three months because the form was not updated, and nothing fails to
 * signal that. Deriving means adding a field to a schema makes it editable in
 * the same commit.
 *
 * ── What is NOT derived, and why that is deliberate ────────────────────────
 *
 * Some fields are genuinely nested structures — a course's `curriculum` is an
 * array of `{title: {vi, en}, detail: {vi, en}}`, a service's `packages` is an
 * array of objects each containing localized arrays. Generating a nested
 * repeating editor for those is a large amount of interface for content that is
 * written once and edited rarely.
 *
 * Those fall through to `structured`: a text area holding the field's JSON,
 * validated against the same Zod schema on save, with errors reported against
 * the real field path. That is not a cop-out disguised as a feature — it is
 * worse than a bespoke repeater and it is documented as such in the editor
 * itself. Flat fields, which are the overwhelming majority and everything a
 * non-technical editor touches day to day, get real controls.
 */

export type FieldKind =
  /** One string. */
  | 'text'
  /** One long string — renders a textarea. */
  | 'textarea'
  | 'number'
  | 'boolean'
  | 'enum'
  /** `Enum[]` — a set of checkboxes. e.g. a course's delivery modes. */
  | 'enumList'
  /** `{ vi: {title, description}, en: {…} }` — the SEO block. */
  | 'seo'
  /** `{ vi: string, en: string }`. */
  | 'localizedText'
  /** `{ vi: string, en: string }`, long-form. */
  | 'localizedTextarea'
  /** `{ vi: string[], en: string[] }` — one item per line. */
  | 'localizedList'
  /** `string[]` — one item per line. */
  | 'list'
  /** `string[]` of ids of another content type — a multi-select. */
  | 'referenceList'
  /** A single id of another content type — a select. */
  | 'reference'
  /** Anything nested. Edited as JSON, validated by the schema. */
  | 'structured'

export interface FieldModel {
  name: string
  kind: FieldKind
  /** Vietnamese label — the admin is Vietnamese-only. */
  label: string
  help?: string
  required: boolean
  /** For `enum`. */
  options?: { value: string; label: string }[]
  /** For `reference` and `referenceList`. */
  referenceType?: ContentType
}

/**
 * Vietnamese labels for the field names that appear across the schemas.
 *
 * A map rather than a derivation from the key, because "tagline" and "seo" do
 * not become useful Vietnamese by any transformation of the English, and an
 * editor should never have to read a camelCase identifier to work out what a
 * box is for. Anything missing falls back to the key, which is visible and
 * therefore gets noticed and added.
 */
const labels: Record<string, string> = {
  id: 'Mã định danh',
  slug: 'Đường dẫn (slug)',
  order: 'Thứ tự hiển thị',
  icon: 'Biểu tượng',
  name: 'Tên',
  title: 'Tiêu đề',
  tagline: 'Mô tả một dòng',
  summary: 'Tóm tắt',
  description: 'Mô tả chi tiết',
  principle: 'Nguyên tắc (trích dẫn)',
  approach: 'Cách tiếp cận',
  status: 'Trạng thái kinh doanh',
  kind: 'Loại chương trình',
  areaId: 'Lĩnh vực',
  programId: 'Chương trình',
  programIds: 'Chương trình phụ trách',
  courseId: 'Khoá học',
  teacherIds: 'Giảng viên',
  faqIds: 'Câu hỏi thường gặp',
  authorId: 'Tác giả',
  audiences: 'Đối tượng',
  audience: 'Đối tượng',
  outcomes: 'Kết quả đạt được',
  objectives: 'Mục tiêu học tập',
  curriculum: 'Nội dung chương trình',
  assessment: 'Đánh giá',
  prerequisites: 'Yêu cầu đầu vào',
  service: 'Khối dịch vụ',
  level: 'Trình độ',
  levelCode: 'Mã trình độ',
  durationWeeks: 'Số tuần',
  hoursPerWeek: 'Số giờ mỗi tuần',
  maxClassSize: 'Sĩ số tối đa',
  delivery: 'Hình thức học',
  schedule: 'Lịch học',
  tuition: 'Học phí',
  featured: 'Nổi bật',
  role: 'Chức danh',
  credentials: 'Bằng cấp, chứng chỉ',
  bio: 'Giới thiệu ngắn',
  bioLong: 'Giới thiệu đầy đủ',
  specialties: 'Chuyên môn',
  yearsTeaching: 'Số năm giảng dạy',
  photo: 'Ảnh đại diện',
  category: 'Chuyên mục',
  publishedAt: 'Ngày đăng',
  excerpt: 'Tóm tắt ngắn',
  body: 'Nội dung',
  quote: 'Nội dung cảm nhận',
  authorName: 'Tên người viết',
  authorContext: 'Bối cảnh người viết',
  topic: 'Nhóm câu hỏi',
  question: 'Câu hỏi',
  answer: 'Trả lời',
  framework: 'Khung tham chiếu',
  intro: 'Giới thiệu',
  stages: 'Các bậc',
  countryCode: 'Mã quốc gia',
  languageRequirement: 'Yêu cầu ngôn ngữ',
  indicativeCost: 'Chi phí tham khảo',
  intakes: 'Kỳ nhập học',
  suitsLearners: 'Phù hợp với',
  seo: 'SEO (tiêu đề & mô tả)',
  provenance: 'Nguồn gốc dữ liệu',
  provenanceNote: 'Ghi chú nguồn gốc',
}

/** Fields whose content is long enough that a single-line input is wrong. */
const longText = new Set([
  'summary',
  'bio',
  'excerpt',
  'quote',
  'answer',
  'intro',
  'tagline',
  'principle',
  'audience',
  'prerequisites',
  'indicativeCost',
])

/**
 * Which content type an id field points at.
 *
 * Named explicitly rather than inferred from the key, because `authorId` points
 * at a teacher and no naming convention would tell you that.
 */
const referenceTargets: Record<string, ContentType> = {
  areaId: 'area',
  programId: 'program',
  programIds: 'program',
  courseId: 'course',
  teacherIds: 'teacher',
  faqIds: 'faq',
  authorId: 'teacher',
}

/** Peels `.optional()`, `.default()` and `.nullable()` down to the real type. */
function unwrap(schema: unknown): { inner: unknown; optional: boolean } {
  let current = schema as { _zod?: { def?: { type?: string; innerType?: unknown } } }
  let optional = false

  for (let depth = 0; depth < 8; depth += 1) {
    const type = current?._zod?.def?.type
    if (type === 'optional' || type === 'default' || type === 'nullable' || type === 'prefault') {
      if (type !== 'default' && type !== 'prefault') optional = true
      else optional = true
      current = current._zod!.def!.innerType as typeof current
      continue
    }
    break
  }

  return { inner: current, optional }
}

function defType(schema: unknown): string | undefined {
  return (schema as { _zod?: { def?: { type?: string } } })?._zod?.def?.type
}

function shapeOf(schema: unknown): Record<string, unknown> | undefined {
  return (schema as { shape?: Record<string, unknown> })?.shape
}

function elementOf(schema: unknown): unknown {
  return (schema as { _zod?: { def?: { element?: unknown } } })?._zod?.def?.element
}

function enumEntries(schema: unknown): Record<string, string> | undefined {
  return (schema as { _zod?: { def?: { entries?: Record<string, string> } } })?._zod?.def?.entries
}

/** True when the object is exactly `{ vi: T, en: T }` — the `localized()` shape. */
function localizedInner(schema: unknown): unknown | null {
  if (defType(schema) !== 'object') return null
  const shape = shapeOf(schema)
  if (!shape) return null

  const keys = Object.keys(shape)
  if (keys.length !== locales.length) return null
  if (!locales.every((locale) => keys.includes(locale))) return null

  return shape[locales[0] as Locale]
}

function classify(name: string, schema: unknown): FieldKind {
  const { inner } = unwrap(schema)
  const type = defType(inner)

  // A reference wins over its underlying shape: `programIds` is an array of
  // strings, but offering a free-text box for it invites typos that become
  // dangling links on the public site.
  if (referenceTargets[name]) {
    return type === 'array' ? 'referenceList' : 'reference'
  }

  if (type === 'string') return longText.has(name) ? 'textarea' : 'text'
  if (type === 'number') return 'number'
  if (type === 'boolean') return 'boolean'
  if (type === 'enum') return 'enum'

  if (type === 'array') {
    const { inner: element } = unwrap(elementOf(inner))
    const elementType = defType(element)
    if (elementType === 'string') return 'list'
    // A closed set of options — delivery modes, for instance — is a row of
    // checkboxes, not a JSON box. This is precisely the kind of field staff
    // change and a developer should not have to.
    if (elementType === 'enum') return 'enumList'
    return 'structured'
  }

  if (type === 'object') {
    // SEO is a known fixed shape (`title` and `description` per locale) and it
    // is explicitly part of what editors must control, so it gets real inputs
    // rather than falling through to the JSON escape hatch.
    if (name === 'seo') return 'seo'

    const localized = localizedInner(inner)
    if (localized) {
      const { inner: value } = unwrap(localized)
      const valueType = defType(value)

      if (valueType === 'string') {
        return longText.has(name) ? 'localizedTextarea' : 'localizedText'
      }
      if (valueType === 'array') {
        const { inner: element } = unwrap(elementOf(value))
        // `body` and `description` are localized arrays of paragraphs — a list
        // control is exactly right for them: one paragraph per line.
        if (defType(element) === 'string') return 'localizedList'
      }
    }
    return 'structured'
  }

  return 'structured'
}

/**
 * The editable fields of a content type, in schema order.
 *
 * `provenance` and `provenanceNote` are dropped: provenance is changed through
 * its own audited action, not by editing a text box, so that "this content was
 * marked verified" is always attributable to a person and a moment.
 */
export function fieldsFor(type: ContentType): FieldModel[] {
  const shape = shapeOf(definitionFor(type).schema)
  if (!shape) return []

  const fields: FieldModel[] = []

  for (const [name, fieldSchema] of Object.entries(shape)) {
    if (name === 'provenance' || name === 'provenanceNote') continue

    const kind = classify(name, fieldSchema)
    const { optional } = unwrap(fieldSchema)
    const { inner } = unwrap(fieldSchema)

    const field: FieldModel = {
      name,
      kind,
      label: labels[name] ?? name,
      required: !optional,
    }

    if (kind === 'enum') {
      const entries = enumEntries(inner)
      if (entries) {
        field.options = Object.values(entries).map((value) => ({ value, label: value }))
      }
    }

    if (kind === 'enumList') {
      const { inner: element } = unwrap(elementOf(inner))
      const entries = enumEntries(element)
      if (entries) {
        field.options = Object.values(entries).map((value) => ({ value, label: value }))
      }
    }

    if (kind === 'seo') {
      field.help =
        'Bỏ trống sẽ dùng tiêu đề và mô tả mặc định của trang. Mô tả nên dài 50–300 ký tự.'
    }

    if (kind === 'reference' || kind === 'referenceList') {
      field.referenceType = referenceTargets[name]
    }

    if (kind === 'structured') {
      field.help =
        'Trường có cấu trúc lồng nhau — nhập ở dạng JSON. Nội dung sẽ được kiểm tra khi lưu.'
    }

    if (name === 'id') {
      field.help = 'Chữ thường, không dấu, nối bằng dấu gạch ngang. Không đổi được sau khi tạo.'
    }

    if (name === 'slug') {
      field.help = 'Phần cuối của địa chỉ trang. Đổi slug sẽ làm hỏng liên kết cũ.'
    }

    fields.push(field)
  }

  return fields
}

// ── Form encoding ───────────────────────────────────────────────────────────

/**
 * Turns submitted form values back into a document body.
 *
 * Everything arrives as a string, because that is what an HTML form posts.
 * This is where it becomes the shape Zod expects — and NOT where it is
 * validated: parsing and validating are kept apart so that a malformed number
 * fails with "must be a number" from the schema rather than silently becoming
 * `NaN` here.
 */
export function decodeForm(
  type: ContentType,
  form: FormData,
): Record<string, unknown> {
  const body: Record<string, unknown> = {}

  for (const field of fieldsFor(type)) {
    const read = (key: string) => {
      const value = form.get(key)
      return typeof value === 'string' ? value : ''
    }

    // One item per line, blank lines dropped — the natural way to type a list
    // into a textarea, and it means a trailing newline is not a phantom entry.
    const lines = (value: string) =>
      value
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)

    switch (field.kind) {
      case 'text':
      case 'textarea': {
        const value = read(field.name).trim()
        if (value || field.required) body[field.name] = value
        break
      }

      case 'number': {
        const value = read(field.name).trim()
        if (value) body[field.name] = Number(value)
        else if (field.required) body[field.name] = value
        break
      }

      case 'boolean':
        body[field.name] = form.get(field.name) === 'on'
        break

      case 'enum':
      case 'reference': {
        const value = read(field.name).trim()
        if (value) body[field.name] = value
        else if (field.name === 'authorId') body[field.name] = null
        break
      }

      case 'list':
        body[field.name] = lines(read(field.name))
        break

      case 'referenceList':
      case 'enumList':
        body[field.name] = form.getAll(field.name).filter((v): v is string => typeof v === 'string')
        break

      case 'seo': {
        const seo = Object.fromEntries(
          locales.map((locale) => [
            locale,
            {
              title: read(`${field.name}.${locale}.title`).trim(),
              description: read(`${field.name}.${locale}.description`).trim(),
            },
          ]),
        )
        body[field.name] = seo
        break
      }

      case 'localizedText':
      case 'localizedTextarea': {
        const value = Object.fromEntries(
          locales.map((locale) => [locale, read(`${field.name}.${locale}`).trim()]),
        )
        if (field.required || Object.values(value).some(Boolean)) body[field.name] = value
        break
      }

      case 'localizedList': {
        const value = Object.fromEntries(
          locales.map((locale) => [locale, lines(read(`${field.name}.${locale}`))]),
        )
        if (field.required || Object.values(value).some((list) => list.length > 0)) {
          body[field.name] = value
        }
        break
      }

      case 'structured': {
        const raw = read(field.name).trim()
        if (!raw) break
        try {
          body[field.name] = JSON.parse(raw)
        } catch {
          /**
           * Left as the raw string on purpose. Zod then reports "expected
           * object, received string" against this exact field path, which the
           * editor shows beside the box the person is looking at. Throwing here
           * would instead lose every other edit on the page.
           */
          body[field.name] = raw
        }
        break
      }
    }
  }

  return body
}

/** Renders a stored value into what its control should display. */
export function encodeField(field: FieldModel, value: unknown): string {
  if (value === undefined || value === null) return ''

  switch (field.kind) {
    case 'list':
      return Array.isArray(value) ? value.join('\n') : ''
    case 'structured':
      return JSON.stringify(value, null, 2)
    case 'number':
      return String(value)
    default:
      return typeof value === 'string' ? value : String(value)
  }
}

/** Reads one half of the SEO block for one locale. */
export function encodeSeo(
  value: unknown,
  locale: Locale,
  key: 'title' | 'description',
): string {
  const record = value as Record<string, Record<string, unknown>> | undefined
  const inner = record?.[locale]?.[key]
  return typeof inner === 'string' ? inner : ''
}

/** Renders one locale of a localized value. */
export function encodeLocalized(field: FieldModel, value: unknown, locale: Locale): string {
  const record = value as Record<string, unknown> | undefined
  const inner = record?.[locale]
  if (inner === undefined || inner === null) return ''
  if (field.kind === 'localizedList') return Array.isArray(inner) ? inner.join('\n') : ''
  return typeof inner === 'string' ? inner : String(inner)
}
