import { cache } from 'react'
import { draftMode } from 'next/headers'
import type { Locale } from '@/lib/i18n/config'
import { statusRank } from '@/lib/status'
import { getPreviewRepository, getRepository, type ContentRepository } from './repository'
import type {
  Area,
  Article,
  ArticleCategory,
  Course,
  Destination,
  Faq,
  FaqTopic,
  Pathway,
  Program,
  Teacher,
  Testimonial,
} from './schema'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  CONTENT QUERIES
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Page components import ONLY from here — never from `src/content/*` and never
 * from the repository directly.
 *
 * ── Why this is a resolved snapshot rather than async functions ─────────────
 *
 * Content moved from TypeScript files to Postgres, so loading it is now I/O.
 * The obvious translation is to make every query `async` and add `await` at
 * each call site. That does not work here, and the reason is worth recording
 * so nobody "simplifies" it back:
 *
 *   {teacher.programIds.map((id) => <Badge>{getProgramById(id)!.name[locale]}</Badge>)}
 *
 * `.map()` takes a synchronous callback. An async query inside one yields a
 * Promise, which React renders as nothing — silently. There are several of
 * these across the teacher, course and program pages, and each would have had
 * to be restructured into a pre-built lookup.
 *
 * So the ASYNC step is loading the corpus, and the QUERIES stay synchronous:
 *
 *   const content = await getContent()
 *   const teachers = content.getTeachers()          // and inside callbacks too
 *
 * One `await` per component. `cache()` makes that await free after the first
 * one in a request — the header, the footer and the page body all share a
 * single load. This is also why the whole corpus is fetched in one query
 * rather than per entity: at a few hundred documents, one round trip beats
 * nine, and the queries below are then just array operations.
 */

export interface ContentApi {
  // Areas
  getAreas(): Area[]
  getAreaById(id: string): Area | undefined
  getAreaBySlug(locale: Locale, slug: string): Area | undefined
  getProgramsByArea(areaId: string): Program[]
  isAreaActive(areaId: string): boolean
  getCoursesByArea(areaId: string): Course[]

  // Programs
  getPrograms(): Program[]
  getActivePrograms(): Program[]
  getProgramById(id: string): Program | undefined
  getProgramBySlug(locale: Locale, slug: string): Program | undefined
  getSiblingPrograms(programId: string): Program[]

  // Courses
  getCourses(): Course[]
  getFeaturedCourses(): Course[]
  getCoursesByProgram(programId: string): Course[]
  getCourseBySlug(locale: Locale, slug: string): Course | undefined
  getCourseById(id: string): Course | undefined

  // Pathways
  getPathwayByProgram(programId: string): Pathway | undefined
  getPathways(): Pathway[]

  // Destinations
  getDestinations(): Destination[]

  // Teachers
  getTeachers(): Teacher[]
  getTeachersByIds(ids: readonly string[]): Teacher[]
  getTeacherById(id: string): Teacher | undefined
  getTeachersByProgram(programId: string): Teacher[]

  // Articles
  getArticles(): Article[]
  getFeaturedArticles(limit?: number): Article[]
  getArticleBySlug(locale: Locale, slug: string): Article | undefined
  getArticlesByCategory(category: ArticleCategory): Article[]
  getArticlesByArea(areaId: string, limit?: number): Article[]
  getUsedArticleCategories(): ArticleCategory[]
  getRelatedArticles(excludeId: string, limit?: number): Article[]

  // Testimonials & FAQs
  getTestimonials(programId?: string): Testimonial[]
  getFaqs(): Faq[]
  getFaqsByIds(ids: readonly string[]): Faq[]
  getFaqsByTopic(topic: FaqTopic): Faq[]
  getUsedFaqTopics(): FaqTopic[]
}

/**
 * Binds the query surface to one loaded corpus.
 *
 * Every function here is exactly the query that used to be a module-level
 * export, unchanged in behaviour — the migration moved where the data comes
 * from, not what any page asks of it.
 */
function bind(repo: ContentRepository): ContentApi {
  return {
    // ── Areas ───────────────────────────────────────────────────────────────
    getAreas: () => repo.areas,
    getAreaById: (id) => repo.areas.find((a) => a.id === id),
    getAreaBySlug: (locale, slug) => repo.areas.find((a) => a.slug[locale] === slug),

    /** Programs in an area, operating ones first. */
    getProgramsByArea: (areaId) =>
      repo.programs
        .filter((p) => p.areaId === areaId)
        .sort((a, b) => statusRank[a.status] - statusRank[b.status] || a.order - b.order),

    /**
     * An area is active exactly when one of its programs is.
     *
     * Derived rather than stored, so an area can never claim to be operating
     * while everything inside it is still in development.
     */
    isAreaActive: (areaId) =>
      repo.programs.some((p) => p.areaId === areaId && p.status === 'active'),

    getCoursesByArea(areaId) {
      const ids = new Set(this.getProgramsByArea(areaId).map((p) => p.id))
      return repo.courses.filter((c) => ids.has(c.programId))
    },

    // ── Programs ────────────────────────────────────────────────────────────
    getPrograms: () => repo.programs,
    getActivePrograms: () => repo.programs.filter((p) => p.status === 'active'),
    getProgramById: (id) => repo.programs.find((p) => p.id === id),
    getProgramBySlug: (locale, slug) => repo.programs.find((p) => p.slug[locale] === slug),

    getSiblingPrograms(programId) {
      const program = this.getProgramById(programId)
      if (!program) return []
      return this.getProgramsByArea(program.areaId).filter((p) => p.id !== programId)
    },

    // ── Courses ─────────────────────────────────────────────────────────────
    getCourses: () => repo.courses,
    getFeaturedCourses: () => repo.courses.filter((c) => c.featured),
    getCoursesByProgram: (programId) => repo.courses.filter((c) => c.programId === programId),
    getCourseBySlug: (locale, slug) => repo.courses.find((c) => c.slug[locale] === slug),
    getCourseById: (id) => repo.courses.find((c) => c.id === id),

    // ── Pathways ────────────────────────────────────────────────────────────
    getPathwayByProgram: (programId) => repo.pathways.find((p) => p.programId === programId),
    getPathways: () => repo.pathways,

    // ── Study-abroad destinations ───────────────────────────────────────────
    getDestinations: () => repo.destinations,

    // ── Teachers ────────────────────────────────────────────────────────────
    getTeachers: () => repo.teachers,
    getTeachersByIds: (ids) =>
      ids
        .map((id) => repo.teachers.find((t) => t.id === id))
        .filter((t): t is Teacher => Boolean(t)),
    getTeacherById: (id) => repo.teachers.find((t) => t.id === id),
    getTeachersByProgram: (programId) =>
      repo.teachers.filter((t) => t.programIds.includes(programId)),

    // ── Articles ────────────────────────────────────────────────────────────
    getArticles: () => repo.articles,

    getFeaturedArticles: (limit = 3) => {
      const featured = repo.articles.filter((a) => a.featured)
      // Top up with the newest non-featured articles so the block is never sparse.
      if (featured.length >= limit) return featured.slice(0, limit)
      const rest = repo.articles.filter((a) => !a.featured)
      return [...featured, ...rest].slice(0, limit)
    },

    getArticleBySlug: (locale, slug) => repo.articles.find((a) => a.slug[locale] === slug),
    getArticlesByCategory: (category) => repo.articles.filter((a) => a.category === category),

    getArticlesByArea: (areaId, limit) => {
      const matched = repo.articles.filter((a) => a.areaId === areaId)
      return limit ? matched.slice(0, limit) : matched
    },

    /** Categories that actually have articles, for the resources filter. */
    getUsedArticleCategories: () => {
      const seen = new Set<ArticleCategory>()
      for (const article of repo.articles) seen.add(article.category)
      return [...seen]
    },

    /**
     * Articles to read next.
     *
     * Prefers the same category, then falls back to newest overall, so the
     * block is never empty and never shows the article you are already reading.
     */
    getRelatedArticles: (excludeId, limit = 3) => {
      const current = repo.articles.find((a) => a.id === excludeId)
      const others = repo.articles.filter((a) => a.id !== excludeId)
      if (!current) return others.slice(0, limit)

      const sameCategory = others.filter((a) => a.category === current.category)
      const rest = others.filter((a) => a.category !== current.category)
      return [...sameCategory, ...rest].slice(0, limit)
    },

    // ── Testimonials ────────────────────────────────────────────────────────
    getTestimonials: (programId) =>
      programId ? repo.testimonials.filter((t) => t.programId === programId) : repo.testimonials,

    // ── FAQs ────────────────────────────────────────────────────────────────
    getFaqs: () => repo.faqs,
    getFaqsByIds: (ids) =>
      ids.map((id) => repo.faqs.find((f) => f.id === id)).filter((f): f is Faq => Boolean(f)),
    getFaqsByTopic: (topic) => repo.faqs.filter((f) => f.topic === topic),

    /** Topics that actually have FAQs, so the FAQ page never renders an empty group. */
    getUsedFaqTopics: () => {
      const seen = new Set<FaqTopic>()
      for (const faq of repo.faqs) seen.add(faq.topic)
      return [...seen]
    },
  }
}

/**
 * Published content — what the public site sees.
 *
 * ── Draft mode ─────────────────────────────────────────────────────────────
 *
 * When Next's draft mode is on, this returns the corpus INCLUDING drafts,
 * scheduled and archived documents, so an editor can open the real public page
 * and see exactly what their unpublished edit will look like — same components,
 * same layout, same styles, rather than a separate preview renderer that is
 * always subtly wrong.
 *
 * Draft mode is a signed, httpOnly cookie that Next itself issues, and the only
 * thing that sets it is `/admin/content/[segment]/[id]/preview`, which is
 * behind `requirePermission('content:read')`. A visitor cannot turn it on.
 *
 * Reading `isEnabled` during static generation is explicitly supported and
 * returns false without opting the page out of prerendering, so the 86 static
 * pages stay static; only a request that actually carries the cookie renders
 * dynamically.
 */
export const getContent = cache(async (): Promise<ContentApi> => {
  const { isEnabled } = await draftMode()
  if (isEnabled) return bind(await getPreviewRepository())
  return bind(await getRepository())
})

/**
 * Published content, WITHOUT consulting draft mode.
 *
 * For `generateStaticParams` and the sitemap — the two places that run at build
 * time, outside any HTTP request. `draftMode()` throws there by design, because
 * there is no request to read a cookie from, so those callers must not go
 * through `getContent`.
 *
 * The distinction is also correct on its own terms, not just a workaround: the
 * set of pages that get built and the set of URLs offered to a search engine
 * are properties of what is PUBLISHED. A draft must never acquire a
 * prerendered route or a sitemap entry just because somebody left preview on.
 */
export const getStaticContent = cache(
  async (): Promise<ContentApi> => bind(await getRepository()),
)

/**
 * Content including drafts, scheduled and archived documents.
 *
 * ONLY for the admin preview route, which must render an unpublished document
 * to show an editor what it will look like. Every public page uses
 * `getContent`, so an unpublished document has no public URL at all — preview
 * is not a leak of a hidden page, it is a separate render of the same
 * components against a different corpus.
 */
export const getPreviewContent = cache(
  async (): Promise<ContentApi> => bind(await getPreviewRepository()),
)
