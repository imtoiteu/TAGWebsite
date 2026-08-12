import { Breadcrumbs } from '@/components/Breadcrumbs'
import { AlertIcon } from '@/components/icons'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { formatDate } from '@/lib/format'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'

type Section = { heading: Record<Locale, string>; body: Record<Locale, string[]> }

/**
 * Shared layout for the privacy and terms pages.
 *
 * Renders a visible draft notice while any section still contains the string
 * "PLACEHOLDER". Unreviewed legal text presented as final is a genuine risk, so
 * the notice is shown to real visitors too — not hidden in development like the
 * company-data banner. It disappears automatically once the placeholders are
 * replaced.
 */
export function LegalPage({
  locale,
  title,
  path,
  sections,
  lastUpdated,
}: {
  locale: Locale
  title: string
  path: string
  sections: Section[]
  lastUpdated: string
}) {
  const dict = getDictionary(locale)
  const isDraft = sections.some((section) =>
    section.body[locale].some((paragraph) => paragraph.includes('PLACEHOLDER')),
  )

  return (
    <Section spacing="tight">
      <Container width="prose">
        <Breadcrumbs
          locale={locale}
          className="mb-8"
          items={[
            { name: dict.common.home, path: '/' },
            { name: title, path },
          ]}
        />

        <h1 className="text-h1 font-medium text-ink-950">{title}</h1>
        <p className="mt-4 text-sm text-ink-500">
          {dict.legal.lastUpdated}: {formatDate(lastUpdated, locale)}
        </p>

        {isDraft ? (
          <div className="mt-8 flex items-start gap-3 border-l-2 border-warning-500 bg-warning-50 p-5 text-sm leading-relaxed text-warning-900">
            <AlertIcon className="mt-0.5 size-4 shrink-0" />
            <p>
              {locale === 'vi'
                ? 'Đây là bản dự thảo chưa được rà soát bởi bộ phận pháp chế. Nội dung sẽ được cập nhật trước khi website chính thức hoạt động.'
                : 'This is a draft that has not yet been reviewed by legal counsel. It will be updated before the site goes live.'}
            </p>
          </div>
        ) : null}

        <div className="mt-12 flex flex-col gap-10">
          {sections.map((section) => (
            <section key={section.heading.en}>
              <h2 className="text-h3 font-medium text-ink-950">{section.heading[locale]}</h2>
              <div className="mt-4 flex flex-col gap-4">
                {section.body[locale].map((paragraph) => (
                  <p key={paragraph} className="leading-relaxed text-ink-700">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </Section>
  )
}
