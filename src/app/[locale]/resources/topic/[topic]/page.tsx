import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { ArticleIndex } from '@/components/content/ArticleIndex'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { getContent, getStaticContent } from '@/lib/content/source'
import type { ArticleCategory } from '@/lib/content/schema'
import { isLocale, locales, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { buildMetadata, pageTitle } from '@/lib/seo'

/**
 * A topic-filtered article index, prerendered per category per locale.
 *
 * This exists as a route rather than as `?topic=` on `/resources` so the index
 * stays static: reading `searchParams` in a page turns it into a server-rendered
 * route, and every other content page on this site is a file.
 *
 * Only categories that actually have articles are generated — an empty topic
 * page is a thin page for a search engine and a dead end for a visitor.
 */
export async function generateStaticParams() {
  const content = await getStaticContent()
  return locales.flatMap((locale) =>
    content.getUsedArticleCategories().map((topic) => ({ locale, topic })),
  )
}

/** Resolves a URL segment to a category that actually has articles. */
async function resolve(topic: string): Promise<ArticleCategory | undefined> {
  const content = await getContent()
  return content.getUsedArticleCategories().find((category) => category === topic)
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; topic: string }>
}): Promise<Metadata> {
  const { locale, topic } = await params
  if (!isLocale(locale)) return {}
  const category = await resolve(topic)
  if (!category) return {}

  const dict = getDictionary(locale)
  const name = dict.resources.categories[category]

  return buildMetadata({
    locale,
    path: `/resources/topic/${category}`,
    title: await pageTitle(`${name} — ${dict.resources.title}`),
    description:
      locale === 'vi'
        ? `Bài viết của đội ngũ TAG về chủ đề ${name.toLowerCase()}.`
        : `Writing from the TAG team on ${name.toLowerCase()}.`,
  })
}

export default async function ResourceTopicPage({
  params,
}: {
  params: Promise<{ locale: string; topic: string }>
}) {
  const { locale: raw, topic } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const category = await resolve(topic)
  if (!category) notFound()

  const dict = getDictionary(locale)
  const name = dict.resources.categories[category]
  const content = await getContent()

  return (
    <>
      <Section spacing="tight">
        <Container>
          <Breadcrumbs
            locale={locale}
            className="mb-8"
            items={[
              { name: dict.common.home, path: '/' },
              { name: dict.resources.title, path: '/resources' },
              { name, path: `/resources/topic/${category}` },
            ]}
          />
          <div className="max-w-3xl">
            <p className="text-overline font-semibold uppercase text-lilac-700">
              {dict.resources.filterLabel}
            </p>
            <h1 className="mt-3 text-h1 font-medium text-ink-950">{name}</h1>
          </div>
        </Container>
      </Section>

      <ArticleIndex
        articles={content.getArticlesByCategory(category)}
        categories={content.getUsedArticleCategories()}
        selected={category}
        locale={locale}
      />
    </>
  )
}
