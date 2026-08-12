import { areas as rawAreas } from '@/content/areas'
import { articles as rawArticles } from '@/content/articles'
import { courses as rawCourses } from '@/content/courses'
import { destinations as rawDestinations } from '@/content/destinations'
import { faqs as rawFaqs } from '@/content/faqs'
import { pathways as rawPathways } from '@/content/pathways'
import { programs as rawPrograms } from '@/content/programs'
import { teachers as rawTeachers } from '@/content/teachers'
import { testimonials as rawTestimonials } from '@/content/testimonials'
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
 * This module is the ONLY place that knows content currently comes from
 * TypeScript files. Everything above it — queries in `source.ts`, and page
 * components above those — depends on the `ContentRepository` shape, never on
 * the storage mechanism.
 *
 *   UI  →  queries (source.ts)  →  ContentRepository  →  data source
 *
 * ── Migrating to a database or CMS ────────────────────────────────────────
 *
 * Implement `ContentRepository` against the new source and swap which
 * implementation `getRepository()` returns:
 *
 *   class PostgresContentRepository implements ContentRepository { … }
 *
 * Two practical notes for whoever does that:
 *
 *   1. The interface is intentionally SYNCHRONOUS, because a file-backed
 *      source needs no I/O. A database does. When you migrate, change the
 *      interface to return promises and make the `source.ts` query functions
 *      `async`; page components are already `async` server components, so they
 *      only need `await` added at each call site. No component changes shape.
 *
 *   2. Keep the Zod schemas. They are the contract between the data source and
 *      the UI, and validating rows coming out of a database catches drift that
 *      a TypeScript type alone cannot.
 *
 * See docs/ARCHITECTURE.md § Content layer.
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
 * Runs at module load — which for statically rendered pages means build time —
 * so a malformed entry fails the build rather than shipping a broken page.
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

// ── The static (file-backed) implementation ──────────────────────────────────

const areas = parseAll(areaSchema, rawAreas, 'area').sort((a, b) => a.order - b.order)
const programs = parseAll(programSchema, rawPrograms, 'program').sort((a, b) => a.order - b.order)
const courses = parseAll(courseSchema, rawCourses, 'course').sort((a, b) => a.order - b.order)
const pathways = parseAll(pathwaySchema, rawPathways, 'pathway')
const destinations = parseAll(destinationSchema, rawDestinations, 'destination')
const teachers = parseAll(teacherSchema, rawTeachers, 'teacher')
const articles = parseAll(articleSchema, rawArticles, 'article').sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt),
)
const testimonials = parseAll(testimonialSchema, rawTestimonials, 'testimonial')
const faqs = parseAll(faqSchema, rawFaqs, 'faq')

/**
 * Cross-entity checks that a per-entity schema cannot express.
 *
 * A dangling id would otherwise render as a silently missing teacher or FAQ —
 * the kind of defect nobody notices until a customer does.
 */
function assertReferentialIntegrity(): void {
  const areaIds = new Set(areas.map((a) => a.id))
  const programIds = new Set(programs.map((p) => p.id))
  const courseIds = new Set(courses.map((c) => c.id))
  const teacherIds = new Set(teachers.map((t) => t.id))
  const faqIds = new Set(faqs.map((f) => f.id))
  const errors: string[] = []

  const checkFaqs = (ids: readonly string[], owner: string) => {
    for (const id of ids) {
      if (!faqIds.has(id)) errors.push(`${owner} references unknown FAQ "${id}"`)
    }
  }
  const checkTeachers = (ids: readonly string[], owner: string) => {
    for (const id of ids) {
      if (!teacherIds.has(id)) errors.push(`${owner} references unknown teacher "${id}"`)
    }
  }

  for (const area of areas) {
    checkFaqs(area.faqIds, `Area "${area.id}"`)
    if (!programs.some((p) => p.areaId === area.id)) {
      errors.push(`Area "${area.id}" has no programs — it would render as an empty pillar`)
    }
  }

  for (const program of programs) {
    if (!areaIds.has(program.areaId)) {
      errors.push(`Program "${program.id}" references unknown area "${program.areaId}"`)
    }
    checkFaqs(program.faqIds, `Program "${program.id}"`)
    checkTeachers(program.teacherIds, `Program "${program.id}"`)

    // An active course-kind program with no courses is a broken promise to a
    // visitor who is ready to buy.
    if (program.kind === 'courses' && program.status === 'active') {
      if (!courses.some((c) => c.programId === program.id)) {
        errors.push(`Program "${program.id}" is active with kind 'courses' but has no courses`)
      }
    }
  }

  for (const course of courses) {
    if (!programIds.has(course.programId)) {
      errors.push(`Course "${course.id}" references unknown program "${course.programId}"`)
    }
    checkTeachers(course.teacherIds, `Course "${course.id}"`)
    checkFaqs(course.faqIds, `Course "${course.id}"`)
  }

  for (const pathway of pathways) {
    if (!programIds.has(pathway.programId)) {
      errors.push(`Pathway "${pathway.id}" references unknown program "${pathway.programId}"`)
    }
    for (const stage of pathway.stages) {
      if (stage.courseId && !courseIds.has(stage.courseId)) {
        errors.push(`Pathway "${pathway.id}" stage ${stage.code} references unknown course "${stage.courseId}"`)
      }
      // A stage cannot claim to be taught while pointing at nothing bookable,
      // and cannot link a course while claiming not to be offered.
      if (!stage.offered && stage.courseId) {
        errors.push(`Pathway "${pathway.id}" stage ${stage.code} is not offered but links a course`)
      }
    }
  }

  for (const teacher of teachers) {
    for (const id of teacher.programIds) {
      if (!programIds.has(id)) {
        errors.push(`Teacher "${teacher.id}" references unknown program "${id}"`)
      }
    }
  }

  for (const article of articles) {
    if (article.authorId && !teacherIds.has(article.authorId)) {
      errors.push(`Article "${article.id}" references unknown author "${article.authorId}"`)
    }
    if (article.areaId && !areaIds.has(article.areaId)) {
      errors.push(`Article "${article.id}" references unknown area "${article.areaId}"`)
    }
  }

  for (const testimonial of testimonials) {
    if (testimonial.programId && !programIds.has(testimonial.programId)) {
      errors.push(`Testimonial "${testimonial.id}" references unknown program "${testimonial.programId}"`)
    }
  }

  // Slugs must be unique per locale, or two pages collide on one route.
  for (const locale of ['vi', 'en'] as const) {
    const collections: [string, { slug: Record<'vi' | 'en', string> }[]][] = [
      ['area', areas],
      ['program', programs],
      ['course', courses],
      ['article', articles],
    ]
    for (const [label, items] of collections) {
      const seen = new Set<string>()
      for (const item of items) {
        if (seen.has(item.slug[locale])) {
          errors.push(`Duplicate ${label} slug "${item.slug[locale]}" for locale "${locale}"`)
        }
        seen.add(item.slug[locale])
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Content referential integrity failed:\n${errors.map((e) => `  • ${e}`).join('\n')}`)
  }
}

assertReferentialIntegrity()

/**
 * Optional production gate.
 *
 * With `CONTENT_REQUIRE_VERIFIED=true`, the build fails while any content is
 * still marked `demo`. Turn this on in the production pipeline once real data
 * has landed, so sample content can never ship by accident.
 */
function assertNoDemoContentIfRequired(): void {
  if (process.env.CONTENT_REQUIRE_VERIFIED !== 'true') return

  const offenders: string[] = []
  const check = (label: string, items: { id: string; provenance: string }[]) => {
    for (const item of items) {
      if (item.provenance === 'demo') offenders.push(`${label}: ${item.id}`)
    }
  }
  check('area', areas)
  check('program', programs)
  check('course', courses)
  check('pathway', pathways)
  check('destination', destinations)
  check('teacher', teachers)
  check('article', articles)
  check('faq', faqs)
  check('testimonial', testimonials)

  if (offenders.length > 0) {
    throw new Error(
      `CONTENT_REQUIRE_VERIFIED is set, but ${offenders.length} entries are still marked 'demo':\n` +
        offenders.map((o) => `  • ${o}`).join('\n') +
        '\n\nSee docs/DEMO-DATA.md.',
    )
  }
}

assertNoDemoContentIfRequired()

const staticRepository: ContentRepository = {
  areas,
  programs,
  courses,
  pathways,
  destinations,
  teachers,
  articles,
  testimonials,
  faqs,
}

/** Returns the active repository. Swap the implementation here to migrate. */
export function getRepository(): ContentRepository {
  return staticRepository
}
