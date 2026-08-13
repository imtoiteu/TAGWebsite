import { cache } from 'react'
import { isDatabaseConfigured } from '@/db/client'
import { contentTypes, type ContentType } from '@/db/schema'
import { contentTypeDefinitions } from './registry'
import { loadCorpus, type Corpus } from './store'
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
  type Area,
  type Article,
  type Course,
  type Destination,
  type Faq,
  type Pathway,
  type Program,
  type Teacher,
  type Testimonial,
} from './schema'
import { z } from 'zod'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THE CONTENT REPOSITORY
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * This module is the ONLY place that knows where content comes from.
 * Everything above it — queries in `source.ts`, and page components above
 * those — depends on the `ContentRepository` shape, never on the storage
 * mechanism.
 *
 *   UI  →  queries (source.ts)  →  ContentRepository  →  content_documents
 *
 * ── The source of truth is the database ────────────────────────────────────
 *
 * `content_documents`, edited through `/admin/content`. The TypeScript files
 * under `src/content/` are no longer read by the running site: they are the
 * SEED, imported once by `scripts/seed-content.ts`, and kept in the repository
 * as the initial corpus and as documentation of the intended shape of each
 * entity. Editing one of them changes nothing that a visitor sees.
 *
 * ── The fallback, and why it is deliberately narrow ────────────────────────
 *
 * There is exactly ONE circumstance in which the seed files are served:
 * `DATABASE_URL` is not set at all. That keeps `npm run build`, a fresh clone
 * and CI working without provisioning Postgres first, which is worth
 * preserving.
 *
 * It does NOT fall back when the database is configured and erroring. That
 * would be the "silent hard-coded fallback overriding database content" this
 * architecture exists to eliminate: an editor unpublishes a teacher, the
 * database has a bad minute, and the teacher reappears — with no error anywhere
 * to explain it. A configured-but-unreachable database throws, and the error
 * boundary says so.
 *
 * A configured but UNSEEDED database is the third case. It also serves the
 * seed, because an empty site is not a useful thing to render, but it logs a
 * loud warning naming the script to run — see `getRepository`.
 */
export interface ContentRepository {
  readonly areas: Area[]
  readonly programs: Program[]
  readonly courses: Course[]
  readonly pathways: Pathway[]
  readonly destinations: Destination[]
  readonly teachers: Teacher[]
  readonly articles: Article[]
  readonly testimonials: Testimonial[]
  readonly faqs: Faq[]
}

/**
 * Validates a collection, throwing with a readable path on failure.
 *
 * Used only for the seed files, where a malformed entry is a developer error
 * that should fail the build. Documents coming out of the database go through
 * `store.ts#parseRows` instead, which drops and logs rather than throwing —
 * see the note there about why one bad row must not take down a page.
 */
function parseAll<T>(schema: z.ZodType<T>, items: unknown[], label: string): T[] {
  return items.map((item, index) => {
    const result = schema.safeParse(item)
    if (!result.success) {
      const issues = result.error.issues
        .map((i) => `    • ${i.path.join('.') || '(root)'}: ${i.message}`)
        .join('\n')
      throw new Error(`Invalid ${label} at index ${index}:\n${issues}`)
    }
    return result.data
  })
}

// ── The seed (file-backed) implementation ────────────────────────────────────

let seedCache: ContentRepository | null = null

/**
 * The seed corpus, parsed on first use.
 *
 * Lazy rather than at module load: the database path never needs it, and
 * parsing several hundred documents to throw them away on every cold start of
 * a normally-configured deployment is pure waste.
 */
export function getSeedRepository(): ContentRepository {
  if (seedCache) return seedCache

  const d = contentTypeDefinitions
  seedCache = {
    areas: parseAll(areaSchema, [...d.area.seed], 'area').sort((a, b) => a.order - b.order),
    programs: parseAll(programSchema, [...d.program.seed], 'program').sort(
      (a, b) => a.order - b.order,
    ),
    courses: parseAll(courseSchema, [...d.course.seed], 'course').sort(
      (a, b) => a.order - b.order,
    ),
    pathways: parseAll(pathwaySchema, [...d.pathway.seed], 'pathway'),
    destinations: parseAll(destinationSchema, [...d.destination.seed], 'destination'),
    teachers: parseAll(teacherSchema, [...d.teacher.seed], 'teacher'),
    articles: parseAll(articleSchema, [...d.article.seed], 'article').sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt),
    ),
    testimonials: parseAll(testimonialSchema, [...d.testimonial.seed], 'testimonial'),
    faqs: parseAll(faqSchema, [...d.faq.seed], 'faq'),
  }
  return seedCache
}

// ── The database implementation ──────────────────────────────────────────────

/**
 * Shapes a raw corpus into the repository, applying the orderings the UI
 * assumes.
 *
 * Sorting lives here rather than in SQL because two of the orderings are not
 * `sort_order`: articles go newest-first by their own `publishedAt` (an
 * editorial date the author sets, not the row's), and everything else goes by
 * the `order` field that the reorder controls maintain.
 */
function shape(corpus: Corpus): ContentRepository {
  const typed = <T>(type: ContentType) => corpus[type] as T[]

  return {
    areas: typed<Area>('area').sort((a, b) => a.order - b.order),
    programs: typed<Program>('program').sort((a, b) => a.order - b.order),
    courses: typed<Course>('course').sort((a, b) => a.order - b.order),
    pathways: typed<Pathway>('pathway'),
    destinations: typed<Destination>('destination'),
    teachers: typed<Teacher>('teacher'),
    articles: typed<Article>('article').sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    testimonials: typed<Testimonial>('testimonial'),
    faqs: typed<Faq>('faq'),
  }
}

function corpusIsEmpty(corpus: Corpus): boolean {
  return contentTypes.every((type) => corpus[type].length === 0)
}

let warnedUnseeded = false

/**
 * The active repository, resolved once per request.
 *
 * `cache()` is React's per-request memo: a page that renders a header, a
 * footer and three content blocks resolves the corpus once, not five times.
 * It does NOT persist between requests, which is what makes an admin edit
 * visible on the next render rather than after a redeploy.
 */
export const getRepository = cache(async (): Promise<ContentRepository> => {
  if (!isDatabaseConfigured()) return getSeedRepository()

  const corpus = await loadCorpus()

  if (corpusIsEmpty(corpus)) {
    if (!warnedUnseeded) {
      warnedUnseeded = true
      console.warn(
        '[content] content_documents is empty — serving the seed files from src/content/. ' +
          'Run `npm run content:seed` to import them, after which the admin portal becomes ' +
          'the source of truth. See docs/CONTENT.md.',
      )
    }
    return getSeedRepository()
  }

  return shape(corpus)
})

/**
 * The repository INCLUDING drafts, scheduled and archived documents.
 *
 * Used only by the admin preview route, which renders a real public page
 * against unpublished content. Never reachable from a public route — see
 * `app/admin/(portal)/content/[type]/[id]/preview`.
 */
export const getPreviewRepository = cache(async (): Promise<ContentRepository> => {
  if (!isDatabaseConfigured()) return getSeedRepository()
  return shape(await loadCorpus({ includeUnpublished: true }))
})
