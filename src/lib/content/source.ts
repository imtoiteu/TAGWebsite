import type { Locale } from '@/lib/i18n/config'
import { statusRank } from '@/lib/status'
import { getRepository } from './repository'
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
 * Content queries.
 *
 * Page components import ONLY from here — never from `src/content/*` and never
 * from the repository directly. That boundary is what makes the eventual move
 * to a CMS or database a change to `repository.ts` plus adding `await` at call
 * sites, rather than a rewrite.
 *
 * See docs/ARCHITECTURE.md § Content layer.
 */
const repo = getRepository()

// ── Areas ────────────────────────────────────────────────────────────────────

export function getAreas(): Area[] {
  return repo.areas
}

export function getAreaById(id: string): Area | undefined {
  return repo.areas.find((a) => a.id === id)
}

export function getAreaBySlug(locale: Locale, slug: string): Area | undefined {
  return repo.areas.find((a) => a.slug[locale] === slug)
}

/** Programs in an area, operating ones first. */
export function getProgramsByArea(areaId: string): Program[] {
  return repo.programs
    .filter((p) => p.areaId === areaId)
    .sort((a, b) => statusRank[a.status] - statusRank[b.status] || a.order - b.order)
}

/**
 * An area is active exactly when one of its programs is.
 *
 * Derived rather than stored, so an area can never claim to be operating while
 * everything inside it is still in development.
 */
export function isAreaActive(areaId: string): boolean {
  return repo.programs.some((p) => p.areaId === areaId && p.status === 'active')
}

/** Courses across every program in an area. */
export function getCoursesByArea(areaId: string): Course[] {
  const ids = new Set(getProgramsByArea(areaId).map((p) => p.id))
  return repo.courses.filter((c) => ids.has(c.programId))
}

// ── Programs ─────────────────────────────────────────────────────────────────

export function getPrograms(): Program[] {
  return repo.programs
}

export function getActivePrograms(): Program[] {
  return repo.programs.filter((p) => p.status === 'active')
}

export function getProgramById(id: string): Program | undefined {
  return repo.programs.find((p) => p.id === id)
}

export function getProgramBySlug(locale: Locale, slug: string): Program | undefined {
  return repo.programs.find((p) => p.slug[locale] === slug)
}

/** Sibling programs in the same area, excluding the given one. */
export function getSiblingPrograms(programId: string): Program[] {
  const program = getProgramById(programId)
  if (!program) return []
  return getProgramsByArea(program.areaId).filter((p) => p.id !== programId)
}

// ── Courses ──────────────────────────────────────────────────────────────────

export function getCourses(): Course[] {
  return repo.courses
}

export function getFeaturedCourses(): Course[] {
  return repo.courses.filter((c) => c.featured)
}

export function getCoursesByProgram(programId: string): Course[] {
  return repo.courses.filter((c) => c.programId === programId)
}

export function getCourseBySlug(locale: Locale, slug: string): Course | undefined {
  return repo.courses.find((c) => c.slug[locale] === slug)
}

export function getCourseById(id: string): Course | undefined {
  return repo.courses.find((c) => c.id === id)
}

// ── Pathways ─────────────────────────────────────────────────────────────────

export function getPathwayByProgram(programId: string): Pathway | undefined {
  return repo.pathways.find((p) => p.programId === programId)
}

export function getPathways(): Pathway[] {
  return repo.pathways
}

// ── Study-abroad destinations ────────────────────────────────────────────────

export function getDestinations(): Destination[] {
  return repo.destinations
}

// ── Teachers ─────────────────────────────────────────────────────────────────

export function getTeachers(): Teacher[] {
  return repo.teachers
}

export function getTeachersByIds(ids: readonly string[]): Teacher[] {
  return ids
    .map((id) => repo.teachers.find((t) => t.id === id))
    .filter((t): t is Teacher => Boolean(t))
}

export function getTeacherById(id: string): Teacher | undefined {
  return repo.teachers.find((t) => t.id === id)
}

export function getTeachersByProgram(programId: string): Teacher[] {
  return repo.teachers.filter((t) => t.programIds.includes(programId))
}

// ── Articles ─────────────────────────────────────────────────────────────────

export function getArticles(): Article[] {
  return repo.articles
}

export function getFeaturedArticles(limit = 3): Article[] {
  const featured = repo.articles.filter((a) => a.featured)
  // Top up with the newest non-featured articles so the block is never sparse.
  if (featured.length >= limit) return featured.slice(0, limit)
  const rest = repo.articles.filter((a) => !a.featured)
  return [...featured, ...rest].slice(0, limit)
}

export function getArticleBySlug(locale: Locale, slug: string): Article | undefined {
  return repo.articles.find((a) => a.slug[locale] === slug)
}

export function getArticlesByCategory(category: ArticleCategory): Article[] {
  return repo.articles.filter((a) => a.category === category)
}

export function getArticlesByArea(areaId: string, limit?: number): Article[] {
  const matched = repo.articles.filter((a) => a.areaId === areaId)
  return limit ? matched.slice(0, limit) : matched
}

/** Categories that actually have articles, for the resources filter. */
export function getUsedArticleCategories(): ArticleCategory[] {
  const seen = new Set<ArticleCategory>()
  for (const article of repo.articles) seen.add(article.category)
  return [...seen]
}

/**
 * Articles to read next.
 *
 * Prefers the same category, then falls back to newest overall, so the block is
 * never empty and never shows the article you are already reading.
 */
export function getRelatedArticles(excludeId: string, limit = 3): Article[] {
  const current = repo.articles.find((a) => a.id === excludeId)
  const others = repo.articles.filter((a) => a.id !== excludeId)
  if (!current) return others.slice(0, limit)

  const sameCategory = others.filter((a) => a.category === current.category)
  const rest = others.filter((a) => a.category !== current.category)
  return [...sameCategory, ...rest].slice(0, limit)
}

// ── Testimonials ─────────────────────────────────────────────────────────────

export function getTestimonials(programId?: string): Testimonial[] {
  if (!programId) return repo.testimonials
  return repo.testimonials.filter((t) => t.programId === programId)
}

// ── FAQs ─────────────────────────────────────────────────────────────────────

export function getFaqs(): Faq[] {
  return repo.faqs
}

export function getFaqsByIds(ids: readonly string[]): Faq[] {
  return ids.map((id) => repo.faqs.find((f) => f.id === id)).filter((f): f is Faq => Boolean(f))
}

export function getFaqsByTopic(topic: FaqTopic): Faq[] {
  return repo.faqs.filter((f) => f.topic === topic)
}

/** Topics that actually have FAQs, so the FAQ page never renders an empty group. */
export function getUsedFaqTopics(): FaqTopic[] {
  const seen = new Set<FaqTopic>()
  for (const faq of repo.faqs) seen.add(faq.topic)
  return [...seen]
}
