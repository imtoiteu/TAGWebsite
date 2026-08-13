import type { z } from 'zod'
import type { ContentType } from '@/db/schema'
import { areas as seedAreas } from '@/content/areas'
import { articles as seedArticles } from '@/content/articles'
import { courses as seedCourses } from '@/content/courses'
import { destinations as seedDestinations } from '@/content/destinations'
import { faqs as seedFaqs } from '@/content/faqs'
import { pathways as seedPathways } from '@/content/pathways'
import { programs as seedPrograms } from '@/content/programs'
import { teachers as seedTeachers } from '@/content/teachers'
import { testimonials as seedTestimonials } from '@/content/testimonials'
import {
  areaSchema,
  articleSchema,
  courseSchema,
  destinationSchema,
  faqSchema,
  pathwaySchema,
  programSchema,
  teacherSchema,
  testimonialSchema,
} from './schema'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THE CONTENT TYPE REGISTRY
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * One entry per managed entity, describing everything the rest of the system
 * needs to handle that entity WITHOUT knowing what it is:
 *
 *   • the store validates a document against `schema` on write and on read
 *   • the admin list screens build their columns from `listColumns`
 *   • the admin router resolves `/admin/content/<segment>` through `bySegment`
 *   • the seeder and the static fallback read `seed`
 *
 * ── Why a registry rather than nine hand-written screens ────────────────────
 *
 * Nine near-identical list/edit screens is nine places to forget a permission
 * check, nine places for the archive button to behave slightly differently, and
 * nine screens that drift apart as they are maintained. The parts that really
 * do differ between a teacher and a course are the FIELDS, and those are
 * already described precisely by the Zod schemas — so the editor is generated
 * from the schema and the shell is written once.
 *
 * Adding a tenth content type is an entry here, a `contentTypes` value in
 * `db/schema.ts`, and nothing else. That is the property the brief asked for:
 * a new course, a new language, a new service, without touching React.
 */

/** A column in the admin list view. `get` receives the validated document body. */
export interface ListColumn {
  key: string
  label: string
  get: (data: Record<string, unknown>) => string
  /** Renders narrow and right-aligned — for counts, orders and dates. */
  numeric?: boolean
}

export interface ContentTypeDefinition {
  type: ContentType
  /** URL segment under `/admin/content/`. */
  segment: string
  /** Vietnamese, singular — the admin UI is Vietnamese-only by decision. */
  label: string
  labelPlural: string
  /** One line under the page title explaining what this type is for. */
  description: string
  schema: z.ZodType<Record<string, unknown>, Record<string, unknown>> | z.ZodTypeAny
  /** Whether the entity is reachable at a public URL of its own. */
  hasSlug: boolean
  /** Whether the schema carries an `order` field the reorder controls should drive. */
  hasOrder: boolean
  /** Content written before this system existed, used to seed and as the fallback. */
  seed: readonly unknown[]
  listColumns: ListColumn[]
  /** Which other types this one points at, so the editor can offer real pickers. */
  references: readonly ContentType[]
}

// ── Small helpers for reading an unvalidated body in a list column ───────────

const localised = (value: unknown, locale: 'vi' | 'en' = 'vi'): string => {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object' && locale in (value as Record<string, unknown>)) {
    const inner = (value as Record<string, unknown>)[locale]
    return typeof inner === 'string' ? inner : ''
  }
  return ''
}

const field = (key: string, locale: 'vi' | 'en' = 'vi') => (data: Record<string, unknown>) =>
  localised(data[key], locale)

const plain = (key: string) => (data: Record<string, unknown>) => {
  const value = data[key]
  return value === undefined || value === null ? '' : String(value)
}

const count = (key: string) => (data: Record<string, unknown>) => {
  const value = data[key]
  return Array.isArray(value) ? String(value.length) : '0'
}

export const contentTypeDefinitions: Record<ContentType, ContentTypeDefinition> = {
  area: {
    type: 'area',
    segment: 'areas',
    label: 'Lĩnh vực',
    labelPlural: 'Lĩnh vực hoạt động',
    description:
      'Cấp cao nhất của doanh nghiệp. Trạng thái của lĩnh vực được suy ra từ các chương trình bên trong, không đặt trực tiếp.',
    schema: areaSchema,
    hasSlug: true,
    hasOrder: true,
    seed: seedAreas,
    references: ['faq'],
    listColumns: [
      { key: 'name', label: 'Tên', get: field('name') },
      { key: 'tagline', label: 'Mô tả ngắn', get: field('tagline') },
      { key: 'order', label: 'Thứ tự', get: plain('order'), numeric: true },
    ],
  },

  program: {
    type: 'program',
    segment: 'programs',
    label: 'Chương trình',
    labelPlural: 'Chương trình',
    description:
      'Một mảng dịch vụ bên trong lĩnh vực. Loại "courses" hiển thị danh sách khoá học; loại "service" mô tả quy trình tư vấn.',
    schema: programSchema,
    hasSlug: true,
    hasOrder: true,
    seed: seedPrograms,
    references: ['area', 'faq', 'teacher'],
    listColumns: [
      { key: 'name', label: 'Tên', get: field('name') },
      { key: 'areaId', label: 'Lĩnh vực', get: plain('areaId') },
      { key: 'kind', label: 'Loại', get: plain('kind') },
      { key: 'status', label: 'Trạng thái kinh doanh', get: plain('status') },
      { key: 'order', label: 'Thứ tự', get: plain('order'), numeric: true },
    ],
  },

  course: {
    type: 'course',
    segment: 'courses',
    label: 'Khoá học',
    labelPlural: 'Khoá học',
    description:
      'Một khoá học cụ thể thuộc một chương trình. Thêm khoá mới ở đây, không cần sửa mã nguồn.',
    schema: courseSchema,
    hasSlug: true,
    hasOrder: true,
    seed: seedCourses,
    references: ['program', 'teacher', 'faq'],
    listColumns: [
      { key: 'title', label: 'Tên khoá', get: field('title') },
      { key: 'programId', label: 'Chương trình', get: plain('programId') },
      { key: 'level', label: 'Trình độ', get: field('level') },
      { key: 'status', label: 'Trạng thái kinh doanh', get: plain('status') },
      { key: 'order', label: 'Thứ tự', get: plain('order'), numeric: true },
    ],
  },

  pathway: {
    type: 'pathway',
    segment: 'pathways',
    label: 'Lộ trình',
    labelPlural: 'Lộ trình học',
    description:
      'Thang trình độ của một chương trình (CEFR, HSK…). Có thể mô tả bậc chưa mở lớp.',
    schema: pathwaySchema,
    hasSlug: false,
    hasOrder: false,
    seed: seedPathways,
    references: ['program', 'course'],
    listColumns: [
      { key: 'name', label: 'Tên', get: field('name') },
      { key: 'programId', label: 'Chương trình', get: plain('programId') },
      { key: 'framework', label: 'Khung', get: plain('framework') },
      { key: 'stages', label: 'Số bậc', get: count('stages'), numeric: true },
    ],
  },

  destination: {
    type: 'destination',
    segment: 'destinations',
    label: 'Điểm đến du học',
    labelPlural: 'Điểm đến du học',
    description:
      'Thông tin tham khảo về điểm đến. Chỉ mô tả yêu cầu và chi phí tham khảo — không nêu đối tác, tỷ lệ đỗ hay cam kết visa.',
    schema: destinationSchema,
    hasSlug: false,
    hasOrder: false,
    seed: seedDestinations,
    references: [],
    listColumns: [
      { key: 'name', label: 'Tên', get: field('name') },
      { key: 'countryCode', label: 'Mã quốc gia', get: plain('countryCode') },
      { key: 'languageRequirement', label: 'Yêu cầu ngôn ngữ', get: field('languageRequirement') },
    ],
  },

  teacher: {
    type: 'teacher',
    segment: 'teachers',
    label: 'Giảng viên',
    labelPlural: 'Giảng viên',
    description:
      'Hồ sơ giảng viên hiển thị trên trang Giảng viên và trong trang chương trình, khoá học.',
    schema: teacherSchema,
    hasSlug: false,
    hasOrder: true,
    seed: seedTeachers,
    references: ['program'],
    listColumns: [
      { key: 'name', label: 'Họ tên', get: plain('name') },
      { key: 'role', label: 'Chức danh', get: field('role') },
      { key: 'programIds', label: 'Chương trình', get: count('programIds'), numeric: true },
      { key: 'yearsTeaching', label: 'Năm kinh nghiệm', get: plain('yearsTeaching'), numeric: true },
    ],
  },

  article: {
    type: 'article',
    segment: 'articles',
    label: 'Bài viết',
    labelPlural: 'Bài viết & tài nguyên',
    description: 'Nội dung của mục Tài nguyên. Hỗ trợ bản nháp, hẹn giờ đăng và lưu trữ.',
    schema: articleSchema,
    hasSlug: true,
    hasOrder: false,
    seed: seedArticles,
    references: ['teacher', 'area'],
    listColumns: [
      { key: 'title', label: 'Tiêu đề', get: field('title') },
      { key: 'category', label: 'Chuyên mục', get: plain('category') },
      { key: 'publishedAt', label: 'Ngày đăng', get: plain('publishedAt') },
      { key: 'authorId', label: 'Tác giả', get: plain('authorId') },
    ],
  },

  testimonial: {
    type: 'testimonial',
    segment: 'testimonials',
    label: 'Cảm nhận học viên',
    labelPlural: 'Cảm nhận học viên',
    description:
      'CHỈ đăng cảm nhận có thật và được người viết đồng ý. Nội dung mẫu phải giữ nguồn gốc "demo" và không được xuất bản.',
    schema: testimonialSchema,
    hasSlug: false,
    hasOrder: true,
    seed: seedTestimonials,
    references: ['program'],
    listColumns: [
      { key: 'authorName', label: 'Người viết', get: plain('authorName') },
      { key: 'authorContext', label: 'Bối cảnh', get: field('authorContext') },
      { key: 'programId', label: 'Chương trình', get: plain('programId') },
    ],
  },

  faq: {
    type: 'faq',
    segment: 'faqs',
    label: 'Câu hỏi thường gặp',
    labelPlural: 'Câu hỏi thường gặp',
    description:
      'Dùng lại được ở nhiều trang: gán id của câu hỏi vào lĩnh vực, chương trình hoặc khoá học.',
    schema: faqSchema,
    hasSlug: false,
    hasOrder: true,
    seed: seedFaqs,
    references: [],
    listColumns: [
      { key: 'question', label: 'Câu hỏi', get: field('question') },
      { key: 'topic', label: 'Nhóm', get: plain('topic') },
    ],
  },
}

export const contentTypeList: readonly ContentTypeDefinition[] =
  Object.values(contentTypeDefinitions)

const bySegment = new Map(contentTypeList.map((definition) => [definition.segment, definition]))

export function definitionBySegment(segment: string): ContentTypeDefinition | undefined {
  return bySegment.get(segment)
}

export function definitionFor(type: ContentType): ContentTypeDefinition {
  return contentTypeDefinitions[type]
}

/**
 * Derives the columns lifted out of the document body.
 *
 * Kept in one place so the store, the seeder and the admin editor can never
 * disagree about which slug a document is filed under — a disagreement that
 * would show up as a page that 404s while the admin list insists it is
 * published.
 */
export function projectionOf(data: Record<string, unknown>): {
  slugVi: string | null
  slugEn: string | null
  sortOrder: number
} {
  const slug = data.slug as Record<string, string> | undefined
  const order = data.order
  return {
    slugVi: slug?.vi ?? null,
    slugEn: slug?.en ?? null,
    sortOrder: typeof order === 'number' ? order : 0,
  }
}
