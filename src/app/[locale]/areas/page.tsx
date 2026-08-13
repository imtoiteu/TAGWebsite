import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { AreaCard } from '@/components/content/AreaCard'
import { CourseCard } from '@/components/content/CourseCard'
import { Container } from '@/components/ui/Container'
import { Section, SectionHeading } from '@/components/ui/Section'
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
    path: '/areas',
    title: dict.areas.title,
    description:
      locale === 'vi'
        ? 'Ba lĩnh vực hoạt động của THÁI ANH GIANG TAG: giáo dục ngôn ngữ, tư vấn du học và phát triển giáo dục. Chương trình tiếng Anh đang tuyển sinh.'
        : 'The three fields THAI ANH GIANG TAG works across: language education, study abroad advisory, and educational development. The English program is open for enrolment.',
  })
}

export default async function AreasPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const dict = getDictionary(locale)
  const content = await getContent()
  const areas = content.getAreas()

  return (
    <>
      <Section spacing="tight">
        <Container>
          <Breadcrumbs
            locale={locale}
            className="mb-8"
            items={[
              { name: dict.common.home, path: '/' },
              { name: dict.areas.title, path: '/areas' },
            ]}
          />
          <div className="max-w-3xl">
            <h1 className="text-h1 font-medium text-ink-950">{dict.areas.title}</h1>
            <p className="mt-6 text-lead text-ink-600">{dict.areas.lede}</p>
          </div>
        </Container>
      </Section>

      {/* The three fields as equal peers — this is the company's structure. */}
      <Section tone="sunk" spacing="tight" aria-labelledby="areas-grid">
        <Container>
          <h2 id="areas-grid" className="sr-only">
            {dict.areas.title}
          </h2>
          <div className="grid gap-6 lg:grid-cols-3">
            {areas.map((area) => (
              <AreaCard
                key={area.id}
                area={area}
                programs={content.getProgramsByArea(area.id)}
                isActive={content.isAreaActive(area.id)}
                locale={locale}
                featured={content.isAreaActive(area.id)}
              />
            ))}
          </div>
        </Container>
      </Section>

      {/* Courses available right now, so a ready-to-buy visitor is never more
          than one click from the thing they came for. */}
      {areas
        .filter((area) => content.isAreaActive(area.id))
        .map((area) => {
          const courses = content.getCoursesByArea(area.id)
          if (courses.length === 0) return null
          return (
            <Section key={area.id} aria-labelledby={`courses-${area.id}`}>
              <Container>
                <SectionHeading
                  id={`courses-${area.id}`}
                  eyebrow={area.name[locale]}
                  title={dict.areas.coursesInArea}
                />
                <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {courses.map((course) => (
                    <CourseCard key={course.id} course={course} locale={locale} />
                  ))}
                </div>
              </Container>
            </Section>
          )
        })}
    </>
  )
}
