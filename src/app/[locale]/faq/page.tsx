import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { Button } from '@/components/ui/Button'
import { Accordion, AccordionItem } from '@/components/ui/Accordion'
import { Container } from '@/components/ui/Container'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getContent } from '@/lib/content/source'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { buildMetadata, faqJsonLd } from '@/lib/seo'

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
    path: '/faq',
    title: dict.faqPage.title,
    description:
      locale === 'vi'
        ? 'Câu hỏi thường gặp về chương trình học tại TAG: xếp lớp, học thử, học phí, cam kết đầu ra, tư vấn du học và các lĩnh vực đang phát triển.'
        : 'Frequently asked questions about studying at TAG: placement, trial lessons, tuition, result guarantees, study-abroad advice and the fields still in development.',
  })
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const dict = getDictionary(locale)

  // Only topics that actually have entries, so the page never renders an empty
  // group heading.
  const content = await getContent()
  const topics = content.getUsedFaqTopics()
  const allFaqs = content.getFaqs()

  return (
    <>
      <Section spacing="tight">
        <Container>
          <Breadcrumbs
            locale={locale}
            className="mb-8"
            items={[
              { name: dict.common.home, path: '/' },
              { name: dict.faqPage.title, path: '/faq' },
            ]}
          />
          <div className="max-w-3xl">
            <h1 className="text-h1 font-medium text-ink-950">{dict.faqPage.title}</h1>
            <p className="mt-6 text-lead text-ink-600">{dict.faqPage.lede}</p>
          </div>

          {/* In-page jump links. A long FAQ is unusable without them, and they
              cost nothing — no JavaScript involved. */}
          {topics.length > 1 ? (
            <nav aria-label={dict.faqPage.title} className="mt-10">
              <ul className="flex flex-wrap gap-x-2 gap-y-2">
                {topics.map((topic) => (
                  <li key={topic}>
                    <a
                      href={`#faq-${topic}`}
                      className="inline-flex rounded-full bg-lilac-200 px-3.5 py-1.5 text-sm font-medium text-ink-700 transition-colors hover:bg-lilac-200 hover:text-magenta-800"
                    >
                      {dict.faqPage.topics[topic]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </Container>
      </Section>

      {topics.map((topic, index) => {
        const faqs = content.getFaqsByTopic(topic)
        if (faqs.length === 0) return null
        return (
          <Section
            key={topic}
            id={`faq-${topic}`}
            tone={index % 2 === 0 ? 'surface' : 'canvas'}
            spacing="tight"
            aria-labelledby={`faq-heading-${topic}`}
          >
            <Container width="narrow">
              <SectionHeading id={`faq-heading-${topic}`} title={dict.faqPage.topics[topic]} />
              <Accordion className="mt-8">
                {faqs.map((faq) => (
                  <AccordionItem key={faq.id} question={faq.question[locale]}>
                    {/* Answers may contain blank-line-separated paragraphs. */}
                    {faq.answer[locale].split('\n\n').map((paragraph) => (
                      <p key={paragraph} className="mt-4 first:mt-0">
                        {paragraph}
                      </p>
                    ))}
                  </AccordionItem>
                ))}
              </Accordion>
            </Container>
          </Section>
        )
      })}

      <Section spacing="tight">
        <Container width="narrow">
          <div className="border-t-2 border-magenta-600 bg-surface p-8 sm:p-10 shadow-raise">
            <h2 className="text-h2 font-medium">{dict.home.ctaTitle}</h2>
            <p className="mt-4 text-ink-600">{dict.home.ctaBody}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Button href={routes.consult(locale)} size="lg">
                {dict.cta.consult}
              </Button>
              <Button href={routes.contact(locale)} size="lg" variant="secondary">
                {dict.cta.contactUs}
              </Button>
            </div>
          </div>
        </Container>
      </Section>

      <JsonLd
        data={faqJsonLd(
          allFaqs.map((faq) => ({ question: faq.question[locale], answer: faq.answer[locale] })),
        )}
      />
    </>
  )
}
