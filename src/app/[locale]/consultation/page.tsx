import { getSettings } from '@/lib/settings/store'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { LeadForm } from '@/components/LeadForm'
import { PhoneIcon } from '@/components/icons'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { getContent } from '@/lib/content/source'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { buildInterestOptions, resolveInterest } from '@/lib/interest-options'
import { buildMetadata } from '@/lib/seo'
import { f } from '@/lib/site-config'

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
    path: '/consultation',
    title: dict.consult.title,
    description:
      locale === 'vi'
        ? 'Đăng ký buổi kiểm tra trình độ và tư vấn lộ trình học miễn phí tại TAG. Buổi kiểm tra mất khoảng 30–45 phút và không kèm ràng buộc nào.'
        : 'Book a free placement assessment and pathway consultation at TAG. The assessment takes 30–45 minutes and carries no obligation.',
  })
}

export default async function ConsultationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ interest?: string }>
}) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const dict = getDictionary(locale)
  const content = await getContent()
  const settings = await getSettings()
  const interests = buildInterestOptions(content, locale)

  // CTAs across the site carry `?interest=`, so arriving from a program page
  // preselects that program instead of making the visitor find it again.
  const { interest } = await searchParams
  const defaultInterest = resolveInterest(content, locale, interest)

  return (
    <Section spacing="tight">
      <Container>
        <Breadcrumbs
          locale={locale}
          className="mb-8"
          items={[
            { name: dict.common.home, path: '/' },
            { name: dict.consult.title, path: '/consultation' },
          ]}
        />

        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h1 className="text-h1 font-medium text-ink-950">{dict.consult.title}</h1>
            <p className="mt-6 text-lead text-ink-600">{dict.consult.lede}</p>

            <div className="mt-10 border-t border-border pt-8">
              <h2 className="text-overline font-semibold uppercase text-ink-500">
                {dict.consult.whatHappensTitle}
              </h2>
              <ol className="mt-5 flex flex-col gap-4">
                {dict.consult.steps.map((step, index) => (
                  <li key={step} className="flex gap-3.5">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-lilac-200 text-xs font-semibold text-magenta-800">
                      {index + 1}
                    </span>
                    <span className="text-[0.9375rem] leading-relaxed text-ink-600">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 border-t border-border pt-8">
              <p className="text-sm text-ink-600">
                {locale === 'vi'
                  ? 'Bạn cũng có thể gọi trực tiếp:'
                  : 'You can also call us directly:'}
              </p>
              <a
                href={`tel:${f(settings.phoneHref)}`}
                className="mt-2 inline-flex items-center gap-2.5 rounded-lg text-h3 text-magenta-700 underline-offset-4 hover:underline"
              >
                <PhoneIcon className="size-5" />
                {f(settings.phone)}
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-border bg-surface p-6 sm:p-9 shadow-raise">
              <LeadForm locale={locale} interests={interests} defaultInterest={defaultInterest} />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  )
}
