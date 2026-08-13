import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { ArticleCard } from '@/components/content/ArticleCard'
import { CourseCard } from '@/components/content/CourseCard'
import { DestinationTable } from '@/components/content/DestinationTable'
import { ProgramCard } from '@/components/content/ProgramCard'
import { Prose } from '@/components/content/Prose'
import { TeacherCard } from '@/components/content/TeacherCard'
import { ArrowRightIcon, programIcons, type ProgramIconKey } from '@/components/icons'
import { Accordion, AccordionItem } from '@/components/ui/Accordion'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getContent, getStaticContent } from '@/lib/content/source'
import { isLocale, locales, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { breadcrumbJsonLd, buildMetadata, faqJsonLd, pageTitle } from '@/lib/seo'

export async function generateStaticParams() {
  const content = await getStaticContent()
  return locales.flatMap((locale) => content.getAreas().map((area) => ({ locale, slug: area.slug[locale] })))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}

  const content = await getContent()
  const area = content.getAreaBySlug(locale, slug)
  if (!area) return {}

  return buildMetadata({
    locale,
    path: `/areas/${area.slug[locale]}`,
    title: await pageTitle(area.seo[locale].title),
    description: area.seo[locale].description,
  })
}

export default async function AreaPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: raw, slug } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale

  const content = await getContent()
  const area = content.getAreaBySlug(locale, slug)
  if (!area) notFound()

  const dict = getDictionary(locale)
  const programs = content.getProgramsByArea(area.id)
  const courses = content.getCoursesByArea(area.id)
  const faqs = content.getFaqsByIds(area.faqIds)
  const articles = content.getArticlesByArea(area.id, 3)
  const active = content.isAreaActive(area.id)
  const Icon = programIcons[area.icon as ProgramIconKey] ?? programIcons.language

  // Teachers working anywhere in this area, so each pillar shows real people
  // behind it rather than reading as an abstract category.
  const programIds = new Set(programs.map((p) => p.id))
  const areaTeachers = content.getTeachers().filter((t) => t.programIds.some((id) => programIds.has(id)))

  // Reference data specific to Study Abroad. Kept declarative rather than
  // hardcoded into the component so a future area can opt in the same way.
  const destinations = area.id === 'study-abroad' ? content.getDestinations() : []

  const crumbs = [
    { name: dict.common.home, path: '/' },
    { name: dict.areas.title, path: '/areas' },
    { name: area.name[locale], path: `/areas/${area.slug[locale]}` },
  ]

  return (
    <>
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <Section spacing="tight">
        <Container>
          <Breadcrumbs locale={locale} className="mb-8" items={crumbs} />

          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-4">
              <Icon className={active ? 'size-9 text-magenta-600' : 'size-9 text-ink-400'} />
              <Badge tone={active ? 'active' : 'planned'} dot={active}>
                {active ? dict.common.availableNow : dict.common.inDevelopment}
              </Badge>
            </div>

            <h1 className="mt-6 text-h1 font-medium text-ink-950">{area.name[locale]}</h1>
            <p className="mt-4 text-lead text-magenta-700">{area.tagline[locale]}</p>
            <p className="mt-6 text-lead text-ink-600">{area.summary[locale]}</p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Button href={`${routes.consult(locale)}?interest=area:${area.id}`} size="lg">
                {active ? dict.cta.consult : dict.service.registerInterest}
              </Button>
              {courses.length > 0 ? (
                <Button href="#courses" size="lg" variant="secondary">
                  {dict.cta.viewCourses}
                </Button>
              ) : null}
            </div>
          </div>
        </Container>
      </Section>

      {/* ── The idea the field is organised around ────────────────────────── */}
      {area.principle ? (
        <Section tone="ink" spacing="tight">
          <Container width="narrow">
            <blockquote className="border-l-2 border-magenta-500 pl-6 sm:pl-8">
              <p className="text-h2 leading-snug text-white">
                {area.principle[locale]}
              </p>
            </blockquote>
          </Container>
        </Section>
      ) : null}

      {area.description ? (
        <Section spacing="tight">
          <Container width="prose">
            <Prose paragraphs={area.description[locale]} />
          </Container>
        </Section>
      ) : null}

      {/* ── How we work in this field ─────────────────────────────────────── */}
      {area.approach && area.approach.length > 0 ? (
        <Section tone="surface" aria-labelledby="area-approach">
          <Container>
            <SectionHeading
              id="area-approach"
              eyebrow={locale === 'vi' ? 'Cách tiếp cận' : 'Our approach'}
              title={dict.areas.approachTitle}
            />
            <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2">
              {area.approach.map((item, index) => (
                <li key={item.title.en} className="flex gap-5">
                  <span
                    aria-hidden="true"
                    className="mt-1 font-display text-2xl font-extrabold leading-none text-lilac-700"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-h3 font-medium leading-snug">{item.title[locale]}</h3>
                    <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-600">
                      {item.detail[locale]}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {/* ── Programs in this field ────────────────────────────────────────── */}
      <Section aria-labelledby="area-programs">
        <Container>
          <SectionHeading
            id="area-programs"
            eyebrow={locale === 'vi' ? 'Chương trình' : 'Programs'}
            title={dict.areas.programsInArea}
          />
          {programs.length > 0 ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {programs.map((program) => (
                <ProgramCard
                  key={program.id}
                  program={program}
                  locale={locale}
                  courseCount={content.getCoursesByProgram(program.id).length}
                />
              ))}
            </div>
          ) : (
            <p className="mt-10 border-l-2 border-ink-300 bg-surface p-6 text-ink-600 shadow-raise">
              {dict.areas.noPrograms}
            </p>
          )}
        </Container>
      </Section>

      {/* ── Study-abroad reference data ───────────────────────────────────── */}
      {destinations.length > 0 ? (
        <Section tone="sunk" aria-labelledby="area-destinations">
          <Container>
            <SectionHeading
              id="area-destinations"
              eyebrow={locale === 'vi' ? 'Tham khảo' : 'Reference'}
              title={dict.studyAbroad.destinationsTitle}
              lede={dict.studyAbroad.destinationsLede}
            />
            <DestinationTable destinations={destinations} locale={locale} className="mt-12" />
          </Container>
        </Section>
      ) : null}

      {/* ── Courses available now ─────────────────────────────────────────── */}
      {courses.length > 0 ? (
        <Section id="courses" aria-labelledby="area-courses">
          <Container>
            <SectionHeading
              id="area-courses"
              eyebrow={locale === 'vi' ? 'Tuyển sinh' : 'Enrolment'}
              title={dict.areas.coursesInArea}
            />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} locale={locale} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* ── People ────────────────────────────────────────────────────────── */}
      {areaTeachers.length > 0 ? (
        <Section tone="sunk" aria-labelledby="area-teachers">
          <Container>
            <SectionHeading
              id="area-teachers"
              eyebrow={locale === 'vi' ? 'Đội ngũ' : 'Team'}
              title={dict.areas.teachersInArea}
            />
            <div className="mt-12 grid gap-10 md:grid-cols-2">
              {areaTeachers.slice(0, 4).map((teacher) => (
                <TeacherCard key={teacher.id} teacher={teacher} locale={locale} compact />
              ))}
            </div>
            <p className="mt-10">
              <Link
                href={routes.teachers(locale)}
                className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-magenta-700 underline-offset-4 hover:underline"
              >
                {dict.common.viewAll}
                <ArrowRightIcon className="size-4" />
              </Link>
            </p>
          </Container>
        </Section>
      ) : null}

      {/* ── FAQs ──────────────────────────────────────────────────────────── */}
      {faqs.length > 0 ? (
        <Section aria-labelledby="area-faq">
          <Container width="narrow">
            <SectionHeading id="area-faq" title={dict.course.faq} />
            <Accordion className="mt-10">
              {faqs.map((faq) => (
                <AccordionItem key={faq.id} question={faq.question[locale]}>
                  {faq.answer[locale]}
                </AccordionItem>
              ))}
            </Accordion>
          </Container>
        </Section>
      ) : null}

      {/* ── Related writing ───────────────────────────────────────────────── */}
      {articles.length > 0 ? (
        <Section tone="sunk" aria-labelledby="area-articles">
          <Container>
            <SectionHeading id="area-articles" title={dict.resources.relatedTitle} />
            <div className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-3">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} locale={locale} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs, locale),
          ...(faqs.length > 0
            ? [
                faqJsonLd(
                  faqs.map((faq) => ({
                    question: faq.question[locale],
                    answer: faq.answer[locale],
                  })),
                ),
              ]
            : []),
        ]}
      />
    </>
  )
}
