import { getSettings } from '@/lib/settings/store'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Prose } from '@/components/content/Prose'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Section, SectionHeading } from '@/components/ui/Section'
import { aboutContent, directionPoints } from '@/content/home'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { buildMetadata } from '@/lib/seo'
import { f } from '@/lib/site-config'
import { formatDate } from '@/lib/format'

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
    path: '/about',
    title: dict.about.title,
    description:
      locale === 'vi'
        ? 'THÁI ANH GIANG TAG là công ty dịch vụ và phát triển giáo dục, bắt đầu từ đào tạo tiếng Anh. Tìm hiểu quan điểm giáo dục và định hướng phát triển của chúng tôi.'
        : 'THAI ANH GIANG TAG is an educational development and services company, starting with English language training. Read about our approach to teaching and where we are heading.',
  })
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const dict = getDictionary(locale)
  const settings = await getSettings()

  const legalRows = [
    {
      label: locale === 'vi' ? 'Tên đầy đủ' : 'Registered name',
      value: locale === 'vi' ? f(settings.legalNameVi) : f(settings.legalNameEn),
    },
    { label: locale === 'vi' ? 'Tên viết tắt' : 'Short name', value: f(settings.shortName) },
    {
      label: dict.footer.businessRegistration,
      value: f(settings.businessRegistrationNumber),
    },
    {
      label: locale === 'vi' ? 'Ngày đăng ký lần đầu' : 'First registered',
      value: formatDate(f(settings.businessRegistrationDate), locale),
    },
    {
      label: locale === 'vi' ? 'Nơi cấp' : 'Issuing authority',
      value: f(settings.businessRegistrationAuthority),
    },
    { label: dict.footer.taxCode, value: f(settings.taxCode) },
    {
      label: locale === 'vi' ? 'Người đại diện' : 'Legal representative',
      value: f(settings.legalRepresentative),
    },
    {
      label: dict.contact.addressTitle,
      value: `${f(settings.addressLine)}, ${f(settings.addressCity)}, ${f(settings.addressCountry)}`,
    },
  ]

  return (
    <>
      <Section spacing="tight">
        <Container>
          <Breadcrumbs
            locale={locale}
            className="mb-8"
            items={[
              { name: dict.common.home, path: '/' },
              { name: dict.about.title, path: '/about' },
            ]}
          />
          <div className="max-w-3xl">
            <h1 className="text-h1 font-medium text-ink-950">{dict.about.title}</h1>
            <p className="mt-6 text-lead text-ink-600">{dict.about.lede}</p>
          </div>
        </Container>
      </Section>

      <Section tone="surface" aria-labelledby="positioning-heading">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHeading
                id="positioning-heading"
                eyebrow={locale === 'vi' ? 'Giới thiệu' : 'Introduction'}
                title={dict.about.positioningTitle}
              />
            </div>
            <div className="lg:col-span-8">
              <Prose paragraphs={aboutContent.positioning[locale]} />
            </div>
          </div>
        </Container>
      </Section>

      <Section aria-labelledby="approach-heading">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHeading
                id="approach-heading"
                eyebrow={locale === 'vi' ? 'Quan điểm' : 'Approach'}
                title={dict.about.approachTitle}
              />
            </div>
            <div className="lg:col-span-8">
              <Prose paragraphs={aboutContent.approach[locale]} />
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="ink" aria-labelledby="about-direction">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHeading
                id="about-direction"
                eyebrow={locale === 'vi' ? 'Định hướng' : 'Direction'}
                title={dict.about.directionTitle}
                tone="dark"
              />
              <div className="mt-8 flex flex-col gap-5">
                {aboutContent.direction[locale].map((paragraph) => (
                  <p key={paragraph} className="leading-relaxed text-lilac-200">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
            <ul className="lg:col-span-7">
              {directionPoints.map((point) => (
                <li
                  key={point.title.en}
                  className="border-t border-lilac-800 py-6 first:border-t-0 first:pt-0 last:pb-0"
                >
                  <h3 className="text-h3 text-white">
                    {point.title[locale]}
                  </h3>
                  <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-lilac-300">
                    {point.body[locale]}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      {/* Company registration details. Publishing these is conventional in
          Vietnam and reads as a mark of legitimacy. */}
      <Section aria-labelledby="legal-heading">
        <Container width="narrow">
          <SectionHeading id="legal-heading" title={dict.about.legalTitle} />
          <dl className="mt-10 border-t border-border">
            {legalRows.map((row) => (
              <div
                key={row.label}
                className="grid gap-1 border-b border-border py-4 sm:grid-cols-3 sm:gap-6"
              >
                <dt className="text-sm font-medium text-ink-500">{row.label}</dt>
                <dd className="text-sm text-ink-900 sm:col-span-2">{row.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:gap-4">
            <Button href={routes.consult(locale)} size="lg">
              {dict.cta.consult}
            </Button>
            <Button href={routes.areas(locale)} size="lg" variant="secondary">
              {dict.cta.viewProgram}
            </Button>
          </div>
        </Container>
      </Section>
    </>
  )
}
