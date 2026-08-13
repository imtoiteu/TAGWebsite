import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { ArticleIndex } from '@/components/content/ArticleIndex'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { getContent } from '@/lib/content/source'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)

  return buildMetadata({
    locale,
    path: '/resources',
    title: dict.resources.title,
    description:
      locale === 'vi'
        ? 'Bài viết chuyên môn từ đội ngũ TAG về phương pháp học tiếng Anh, luyện thi và những khó khăn cụ thể mà người học Việt Nam thường gặp.'
        : 'Writing from the TAG teaching team on English learning methods, exam preparation and the specific difficulties Vietnamese learners encounter.',
  })
}

export default async function ResourcesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const dict = getDictionary(locale)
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
            ]}
          />
          <div className="max-w-3xl">
            <h1 className="text-h1 font-medium text-ink-950">{dict.resources.title}</h1>
            <p className="mt-6 text-lead text-ink-600">{dict.resources.lede}</p>
          </div>
        </Container>
      </Section>

      <ArticleIndex
        articles={content.getArticles()}
        categories={content.getUsedArticleCategories()}
        locale={locale}
      />
    </>
  )
}
