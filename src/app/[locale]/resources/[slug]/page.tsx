import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Motif } from '@/components/brand/Motif'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { ArticleCard } from '@/components/content/ArticleCard'
import { ArticleContents } from '@/components/content/ArticleContents'
import { Prose } from '@/components/content/Prose'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getContent, getStaticContent } from '@/lib/content/source'
import { formatDate } from '@/lib/format'
import { isLocale, locales, localePath, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { proseHeadings } from '@/lib/prose'
import { readingTimeMinutes } from '@/lib/reading-time'
import { routes } from '@/lib/routes'
import { articleJsonLd, breadcrumbJsonLd, buildMetadata, pageTitle } from '@/lib/seo'
import { siteUrl } from '@/lib/site-config'

/**
 * Below this, a contents list is longer than the thing it indexes. Two of the
 * eight articles fall under it and simply do not get one — a table of contents
 * that adds no navigation value is decoration.
 */
const MIN_HEADINGS_FOR_CONTENTS = 3

export async function generateStaticParams() {
  const content = await getStaticContent()
  return locales.flatMap((locale) =>
    content.getArticles().map((article) => ({ locale, slug: article.slug[locale] })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}

  const content = await getContent()
  const article = content.getArticleBySlug(locale, slug)
  if (!article) return {}

  return buildMetadata({
    locale,
    path: `/resources/${article.slug[locale]}`,
    title: await pageTitle(article.seo[locale].title),
    description: article.seo[locale].description,
    type: 'article',
    publishedTime: article.publishedAt,
  })
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: raw, slug } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale

  const content = await getContent()
  const article = content.getArticleBySlug(locale, slug)
  if (!article) notFound()

  const dict = getDictionary(locale)
  const author = article.authorId ? content.getTeacherById(article.authorId) : undefined
  const authorName = author?.name ?? dict.resources.byTag
  const minutes = readingTimeMinutes(article.body[locale])
  const related = content.getRelatedArticles(article.id, 3)
  const headings = proseHeadings(article.body[locale])

  const crumbs = [
    { name: dict.common.home, path: '/' },
    { name: dict.resources.title, path: '/resources' },
    { name: article.title[locale], path: `/resources/${article.slug[locale]}` },
  ]

  return (
    <>
      <Section spacing="tight">
        <Container>
          <Breadcrumbs locale={locale} className="mb-10" items={crumbs} />

          <article>
            {/*
              The header runs wider than the body column. A headline set at the
              body measure has to wrap four or five times on a large screen,
              which reads as a blog post; giving it its own, wider measure keeps
              long Vietnamese titles to two or three lines while the body stays
              at a comfortable ~75 characters.
            */}
            <header className="max-w-[54rem]">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-500">
                <span className="font-semibold uppercase tracking-wider text-lilac-700">
                  {dict.resources.categories[article.category]}
                </span>
                <span aria-hidden="true" className="text-ink-300">
                  ·
                </span>
                <time dateTime={article.publishedAt}>
                  {formatDate(article.publishedAt, locale)}
                </time>
                <span aria-hidden="true" className="text-ink-300">
                  ·
                </span>
                <span>{dict.resources.readingTime(minutes)}</span>
              </p>

              <h1 className="mt-5 text-h1 font-medium leading-[1.08] text-ink-950">
                {article.title[locale]}
              </h1>

              <p className="mt-6 max-w-[44rem] text-lead text-ink-600">
                {article.excerpt[locale]}
              </p>

              <div className="mt-8 flex items-center gap-4 border-t border-border pt-5">
                <span
                  aria-hidden="true"
                  className="hidden size-12 shrink-0 overflow-hidden border border-border sm:block"
                >
                  <Motif seed={article.id} className="size-full" />
                </span>
                <p className="text-sm text-ink-500">
                  {dict.resources.writtenBy}{' '}
                  <span className="font-medium text-ink-800">{authorName}</span>
                  {author ? <span className="text-ink-500"> — {author.role[locale]}</span> : null}
                </p>
              </div>
            </header>

            {/*
              Two columns from `xl` up: the body takes a fixed measure — 768px,
              about 75 characters at this size — and the contents rail takes
              whatever is left. Sizing the body directly rather than as a
              fraction of a 12-column grid keeps the measure identical at 1280
              and at 1920, where a proportional column would have drifted.

              Below `xl` there is not enough width for two columns without
              squeezing the measure, so the rail drops away entirely.
            */}
            <div className="mt-12 xl:grid xl:grid-cols-[minmax(0,48rem)_1fr] xl:gap-x-16">
              <div className="max-w-[46rem] xl:max-w-none">
                <Prose paragraphs={article.body[locale]} />

                <aside className="mt-16 border-t-2 border-magenta-600 bg-surface p-7 shadow-raise sm:p-8">
                  <h2 className="text-h3 font-medium">{dict.home.ctaTitle}</h2>
                  <p className="mt-3 leading-relaxed text-ink-600">{dict.home.ctaBody}</p>
                  <Button href={routes.consult(locale)} className="mt-6">
                    {dict.cta.consult}
                  </Button>
                </aside>
              </div>

              {headings.length >= MIN_HEADINGS_FOR_CONTENTS ? (
                <div className="hidden xl:block">
                  <ArticleContents
                    headings={headings}
                    label={dict.resources.contents}
                    className="sticky top-28"
                  />
                </div>
              ) : null}
            </div>
          </article>
        </Container>
      </Section>

      {related.length > 0 ? (
        <Section tone="sunk" spacing="tight" aria-labelledby="related-articles">
          <Container>
            <SectionHeading id="related-articles" title={dict.resources.relatedTitle} />
            <div className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-3">
              {related.map((item) => (
                <ArticleCard key={item.id} article={item} locale={locale} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      <JsonLd
        data={[
          articleJsonLd({
            headline: article.title[locale],
            description: article.seo[locale].description,
            url: `${siteUrl}${localePath(locale, `/resources/${article.slug[locale]}`)}`,
            datePublished: article.publishedAt,
            authorName,
            locale,
          }),
          breadcrumbJsonLd(crumbs, locale),
        ]}
      />
    </>
  )
}
