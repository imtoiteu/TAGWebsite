import type { MetadataRoute } from 'next'
import { getStaticContent } from '@/lib/content/source'
import { defaultLocale, localePath, locales, localeTags, type Locale } from '@/lib/i18n/config'
import { staticPaths } from '@/lib/routes'
import { siteUrl } from '@/lib/site-config'

type Entry = MetadataRoute.Sitemap[number]
type ChangeFrequency = Entry['changeFrequency']

/**
 * Sitemap.
 *
 * Every URL is emitted once per locale, each carrying the full `alternates`
 * cluster. That tells search engines the pages are translations of one another
 * rather than duplicates competing for the same queries.
 */

/**
 * Emits one entry per locale for a single logical page.
 *
 * `pathFor` receives a locale and returns that locale's canonical path, which
 * is what makes per-locale content slugs work (`/courses/tieng-anh-giao-tiep`
 * in Vietnamese, `/courses/english-communication` in English).
 */
function localisedEntries(
  pathFor: (locale: Locale) => string,
  options: { priority: number; changeFrequency: ChangeFrequency; lastModified?: Date },
): Entry[] {
  const languages: Record<string, string> = {}
  for (const locale of locales) {
    languages[localeTags[locale]] = `${siteUrl}${localePath(locale, pathFor(locale))}`
  }
  languages['x-default'] = `${siteUrl}${localePath(defaultLocale, pathFor(defaultLocale))}`

  return locales.map((locale) => ({
    url: `${siteUrl}${localePath(locale, pathFor(locale))}`,
    lastModified: options.lastModified ?? new Date(),
    changeFrequency: options.changeFrequency,
    priority: options.priority,
    alternates: { languages },
  }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getStaticContent()
  const entries: Entry[] = []

  // Static pages. The homepage, programs index and consultation page carry the
  // highest priority: they are the entry point and the conversion path.
  for (const path of staticPaths) {
    const priority = path === '/' ? 1 : path === '/consultation' || path === '/areas' ? 0.9 : 0.6
    const changeFrequency: ChangeFrequency =
      path === '/' ? 'weekly' : path === '/privacy' || path === '/terms' ? 'yearly' : 'monthly'

    entries.push(...localisedEntries(() => path, { priority, changeFrequency }))
  }

  // Areas are the top of the information architecture and rank accordingly.
  for (const area of content.getAreas()) {
    entries.push(
      ...localisedEntries((locale) => `/areas/${area.slug[locale]}`, {
        priority: content.isAreaActive(area.id) ? 0.9 : 0.6,
        changeFrequency: 'monthly',
      }),
    )
  }

  for (const program of content.getPrograms()) {
    entries.push(
      ...localisedEntries((locale) => `/programs/${program.slug[locale]}`, {
        // A program still in development is genuinely lower-value to a searcher.
        priority: program.status === 'active' ? 0.9 : 0.4,
        changeFrequency: 'monthly',
      }),
    )
  }

  for (const course of content.getCourses()) {
    entries.push(
      ...localisedEntries((locale) => `/courses/${course.slug[locale]}`, {
        priority: 0.8,
        changeFrequency: 'monthly',
      }),
    )
  }

  // Topic indexes. Lower priority than the articles themselves — they are
  // navigation, not destinations — but they are real pages and worth crawling.
  for (const topic of content.getUsedArticleCategories()) {
    entries.push(
      ...localisedEntries(() => `/resources/topic/${topic}`, {
        priority: 0.4,
        changeFrequency: 'monthly',
      }),
    )
  }

  for (const article of content.getArticles()) {
    entries.push(
      ...localisedEntries((locale) => `/resources/${article.slug[locale]}`, {
        priority: 0.7,
        changeFrequency: 'yearly',
        lastModified: new Date(`${article.publishedAt}T00:00:00Z`),
      }),
    )
  }

  return entries
}
