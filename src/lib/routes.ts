import { localePath, type Locale } from './i18n/config'

/**
 * Every internal URL in the site is built here.
 *
 * Centralising this means a route can be renamed in one place, and no component
 * ever has to remember that the default locale carries no prefix. Path segments
 * stay in English across both locales — the SEO value lives in the content slug
 * (`/courses/tieng-anh-giao-tiep`), not in the collection segment.
 */
export const routes = {
  home: (l: Locale) => localePath(l, '/'),
  about: (l: Locale) => localePath(l, '/about'),
  /** The catalogue index, organised by area. */
  areas: (l: Locale) => localePath(l, '/areas'),
  area: (l: Locale, slug: string) => localePath(l, `/areas/${slug}`),
  program: (l: Locale, slug: string) => localePath(l, `/programs/${slug}`),
  course: (l: Locale, slug: string) => localePath(l, `/courses/${slug}`),
  teachers: (l: Locale) => localePath(l, '/teachers'),
  resources: (l: Locale) => localePath(l, '/resources'),
  article: (l: Locale, slug: string) => localePath(l, `/resources/${slug}`),
  /**
   * A topic-filtered article index. The topic segment is the category id and is
   * not localised — the same rule the collection segments follow, and the id is
   * already a clean kebab-case slug.
   */
  resourceTopic: (l: Locale, topic: string) => localePath(l, `/resources/topic/${topic}`),
  contact: (l: Locale) => localePath(l, '/contact'),
  faq: (l: Locale) => localePath(l, '/faq'),
  consult: (l: Locale) => localePath(l, '/consultation'),
  privacy: (l: Locale) => localePath(l, '/privacy'),
  terms: (l: Locale) => localePath(l, '/terms'),
} as const

/** Canonical (locale-agnostic) paths, used by the sitemap. */
export const staticPaths = [
  '/',
  '/about',
  '/areas',
  '/teachers',
  '/resources',
  '/contact',
  '/faq',
  '/consultation',
  '/privacy',
  '/terms',
] as const
