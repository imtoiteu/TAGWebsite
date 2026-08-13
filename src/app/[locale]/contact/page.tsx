import { getSettings } from '@/lib/settings/store'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { LeadForm } from '@/components/LeadForm'
import { ClockIcon, MailIcon, PhoneIcon, PinIcon } from '@/components/icons'
import { Accordion, AccordionItem } from '@/components/ui/Accordion'
import { Container } from '@/components/ui/Container'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getContent } from '@/lib/content/source'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { buildInterestOptions } from '@/lib/interest-options'
import { buildMetadata, faqJsonLd } from '@/lib/seo'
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
    path: '/contact',
    title: dict.contact.title,
    description:
      locale === 'vi'
        ? 'Thông tin liên hệ của THÁI ANH GIANG TAG: điện thoại, email, địa chỉ và giờ làm việc. Gửi câu hỏi hoặc đăng ký tư vấn trực tiếp qua biểu mẫu.'
        : 'Contact details for THAI ANH GIANG TAG: telephone, email, address and opening hours. Send a question or request a consultation using the form.',
  })
}

/** Maps the English day names in site-config to display names per locale. */
const dayNames: Record<Locale, Record<string, string>> = {
  vi: {
    Monday: 'Thứ Hai',
    Tuesday: 'Thứ Ba',
    Wednesday: 'Thứ Tư',
    Thursday: 'Thứ Năm',
    Friday: 'Thứ Sáu',
    Saturday: 'Thứ Bảy',
    Sunday: 'Chủ Nhật',
  },
  en: {
    Monday: 'Monday',
    Tuesday: 'Tuesday',
    Wednesday: 'Wednesday',
    Thursday: 'Thursday',
    Friday: 'Friday',
    Saturday: 'Saturday',
    Sunday: 'Sunday',
  },
}

function formatDayRange(days: readonly string[], locale: Locale): string {
  const names = dayNames[locale]
  if (days.length === 1) return names[days[0] as string] ?? (days[0] as string)
  const first = names[days[0] as string] ?? days[0]
  const last = names[days[days.length - 1] as string] ?? days[days.length - 1]
  return `${first} – ${last}`
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const dict = getDictionary(locale)
  const content = await getContent()
  const settings = await getSettings()
  const interests = buildInterestOptions(content, locale)
  const faqs = content.getFaqs().filter((faq) => faq.topic === 'general' || faq.topic === 'enrolment')

  const contactBlocks = [
    {
      icon: PhoneIcon,
      label: dict.contact.phoneLabel,
      content: (
        <a
          href={`tel:${f(settings.phoneHref)}`}
          className="rounded-lg text-magenta-700 underline-offset-4 hover:underline"
        >
          {f(settings.phone)}
        </a>
      ),
    },
    {
      icon: MailIcon,
      label: dict.contact.emailLabel,
      content: (
        <a
          href={`mailto:${f(settings.email)}`}
          className="rounded-lg break-all text-magenta-700 underline-offset-4 hover:underline"
        >
          {f(settings.email)}
        </a>
      ),
    },
    {
      icon: PinIcon,
      label: dict.contact.addressTitle,
      content: (
        <address className="not-italic leading-relaxed">
          {f(settings.addressLine)}
          <br />
          {f(settings.addressCity)}, {f(settings.addressCountry)}
        </address>
      ),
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
              { name: dict.contact.title, path: '/contact' },
            ]}
          />

          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h1 className="text-h1 font-medium text-ink-950">{dict.contact.title}</h1>
              <p className="mt-6 text-lead text-ink-600">{dict.contact.lede}</p>

              {/* Icons sit inside the <dt>. A <dl> may only directly contain
                  <dt>/<dd> pairs, optionally wrapped one level in a <div>;
                  placing the icon as a sibling required a second nesting level
                  and made the list structurally invalid. */}
              <dl className="mt-10 flex flex-col gap-6 border-t border-border pt-8">
                {contactBlocks.map((block) => (
                  <div key={block.label}>
                    <dt className="flex items-center gap-2.5 text-overline font-semibold uppercase text-ink-500">
                      <block.icon className="size-4 shrink-0 text-ink-400" />
                      {block.label}
                    </dt>
                    <dd className="mt-1.5 pl-[1.625rem] text-ink-800">{block.content}</dd>
                  </div>
                ))}

                <div>
                  <dt className="flex items-center gap-2.5 text-overline font-semibold uppercase text-ink-500">
                    <ClockIcon className="size-4 shrink-0 text-ink-400" />
                    {dict.contact.hoursTitle}
                  </dt>
                  <dd className="mt-1.5 flex flex-col gap-1 pl-[1.625rem] text-ink-800">
                    {f(settings.openingHours).map((slot) => (
                      <span key={slot.days.join()}>
                        {formatDayRange(slot.days, locale)}: {slot.opens} – {slot.closes}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <div className="border border-border bg-surface p-6 sm:p-9 shadow-raise">
                <h2 className="text-h3 font-medium">{dict.cta.consult}</h2>
                <p className="mt-2 text-sm text-ink-600">{dict.consult.lede}</p>
                <div className="mt-7">
                  <LeadForm locale={locale} interests={interests} />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {faqs.length > 0 ? (
        <Section tone="surface" aria-labelledby="contact-faq">
          <Container width="narrow">
            <SectionHeading id="contact-faq" title={dict.contact.faqTitle} />
            <Accordion className="mt-10">
              {faqs.map((faq) => (
                <AccordionItem key={faq.id} question={faq.question[locale]}>
                  {faq.answer[locale]}
                </AccordionItem>
              ))}
            </Accordion>
          </Container>
          <JsonLd
            data={faqJsonLd(
              faqs.map((faq) => ({
                question: faq.question[locale],
                answer: faq.answer[locale],
              })),
            )}
          />
        </Section>
      ) : null}
    </>
  )
}
