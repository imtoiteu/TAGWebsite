import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { CourseCard } from '@/components/content/CourseCard'
import { TeacherCard } from '@/components/content/TeacherCard'
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  LevelIcon,
  ScreenIcon,
  UsersIcon,
  WalletIcon,
} from '@/components/icons'
import { Accordion, AccordionItem } from '@/components/ui/Accordion'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getContent, getStaticContent } from '@/lib/content/source'
import { formatVnd } from '@/lib/format'
import { isLocale, locales, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { breadcrumbJsonLd, buildMetadata, courseJsonLd, faqJsonLd, pageTitle } from '@/lib/seo'
import { siteUrl } from '@/lib/site-config'
import { localePath } from '@/lib/i18n/config'

export async function generateStaticParams() {
  const content = await getStaticContent()
  return locales.flatMap((locale) =>
    content.getCourses().map((course) => ({ locale, slug: course.slug[locale] })),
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
  const course = content.getCourseBySlug(locale, slug)
  if (!course) return {}

  return buildMetadata({
    locale,
    path: `/courses/${course.slug[locale]}`,
    title: await pageTitle(course.seo[locale].title),
    description: course.seo[locale].description,
  })
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: raw, slug } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale

  const content = await getContent()
  const course = content.getCourseBySlug(locale, slug)
  if (!course) notFound()

  const dict = getDictionary(locale)
  const program = content.getProgramById(course.programId)
  const teachers = content.getTeachersByIds(course.teacherIds)
  const faqs = content.getFaqsByIds(course.faqIds)
  const related = content.getCoursesByProgram(course.programId).filter((c) => c.id !== course.id).slice(0, 3)

  const deliveryLabels: Record<string, string> = {
    'in-person': dict.course.delivery_inPerson,
    online: dict.course.delivery_online,
    hybrid: dict.course.delivery_hybrid,
  }

  const facts = [
    { icon: LevelIcon, label: dict.course.level, value: course.level[locale] },
    { icon: ClockIcon, label: dict.course.duration, value: dict.course.weeks(course.durationWeeks) },
    {
      icon: ClockIcon,
      label: dict.course.schedule,
      value: dict.course.hoursPerWeek(course.hoursPerWeek),
    },
    {
      icon: UsersIcon,
      label: dict.course.classSize,
      value: dict.course.learners(course.maxClassSize),
    },
    {
      icon: ScreenIcon,
      label: dict.course.delivery,
      value: course.delivery.map((d) => deliveryLabels[d] ?? d).join(' · '),
    },
    ...(course.schedule
      ? [{ icon: CalendarIcon, label: dict.course.scheduleLabel, value: course.schedule[locale] }]
      : []),
    {
      icon: WalletIcon,
      label: dict.course.tuition,
      value:
        course.tuition.mode === 'consult'
          ? dict.course.tuitionConsult
          : `${formatVnd(course.tuition.min, locale)} – ${formatVnd(course.tuition.max, locale)}`,
    },
  ]

  // Home → What we do → Area → Program → Course. The full chain means every
  // course page states which field of the company it belongs to, rather than
  // implying the company is only this.
  const area = program ? content.getAreaById(program.areaId) : undefined
  const crumbs = [
    { name: dict.common.home, path: '/' },
    { name: dict.areas.title, path: '/areas' },
    ...(area ? [{ name: area.name[locale], path: `/areas/${area.slug[locale]}` }] : []),
    ...(program ? [{ name: program.name[locale], path: `/programs/${program.slug[locale]}` }] : []),
    { name: course.title[locale], path: `/courses/${course.slug[locale]}` },
  ]

  return (
    <>
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <Section spacing="tight">
        <Container>
          <Breadcrumbs locale={locale} className="mb-8" items={crumbs} />

          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <h1 className="text-h1 font-medium text-ink-950">{course.title[locale]}</h1>

              <div className="mt-6 border-l-2 border-magenta-500 pl-5">
                <h2 className="text-overline font-semibold uppercase text-ink-500">
                  {dict.course.audience}
                </h2>
                <p className="mt-2 text-lead text-ink-700">{course.audience[locale]}</p>
              </div>

              <p className="mt-7 leading-relaxed text-ink-600">{course.summary[locale]}</p>

              {course.prerequisites ? (
                <div className="mt-7 border-t border-border pt-6">
                  <h2 className="text-overline font-semibold uppercase text-ink-500">
                    {dict.course.prerequisites}
                  </h2>
                  <p className="mt-2 leading-relaxed text-ink-700">
                    {course.prerequisites[locale]}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Key facts panel. Placed high because these are the questions a
                prospective learner actually decides on. */}
            <div className="lg:col-span-5">
              <div className="border border-border bg-surface p-6 shadow-raise sm:p-7">
                {/* A <dl> may only directly contain <dt>/<dd>, optionally
                    wrapped one level deep in a <div>. The icon therefore lives
                    inside the <dt> rather than as a sibling, which would add a
                    second nesting level and make the list invalid. */}
                <dl className="flex flex-col">
                  {facts.map((fact) => (
                    <div
                      key={fact.label}
                      className="border-t border-border py-3.5 first:border-t-0 first:pt-0"
                    >
                      <dt className="flex items-center gap-2 text-xs font-medium text-ink-500">
                        <fact.icon className="size-4 shrink-0 text-ink-400" />
                        {fact.label}
                      </dt>
                      <dd className="mt-1 pl-6 text-sm font-medium text-ink-900">{fact.value}</dd>
                    </div>
                  ))}
                </dl>

                {course.tuition.mode === 'consult' ? (
                  <p className="mt-5 border-t border-border pt-5 text-xs leading-relaxed text-ink-500">
                    {dict.course.tuitionConsultNote}
                  </p>
                ) : null}

                <Button href={routes.consult(locale)} size="lg" className="mt-6 w-full">
                  {dict.cta.consult}
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* ── Objectives ────────────────────────────────────────────────────── */}
      <Section tone="surface" aria-labelledby="objectives-heading">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHeading id="objectives-heading" title={dict.course.objectives} />
            </div>
            <ul className="flex flex-col gap-4 lg:col-span-7">
              {course.objectives[locale].map((objective) => (
                <li key={objective} className="flex gap-3.5">
                  <CheckIcon className="mt-1 size-4 shrink-0 text-lilac-600" />
                  <span className="leading-relaxed text-ink-700">{objective}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      {/* ── Curriculum ────────────────────────────────────────────────────── */}
      {course.curriculum.length > 0 ? (
        <Section aria-labelledby="curriculum-heading">
          <Container>
            <SectionHeading id="curriculum-heading" title={dict.course.curriculum} />
            <ol className="mt-12 flex flex-col">
              {course.curriculum.map((module, index) => (
                <li
                  key={module.title.en}
                  className="grid gap-4 border-t border-border py-7 last:border-b sm:grid-cols-12 sm:gap-8"
                >
                  <div className="flex items-baseline gap-4 sm:col-span-4">
                    <span
                      aria-hidden="true"
                      className="font-display text-xl font-extrabold text-lilac-700"
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-h3 font-medium leading-snug">{module.title[locale]}</h3>
                  </div>
                  <p className="leading-relaxed text-ink-600 sm:col-span-8">
                    {module.detail[locale]}
                  </p>
                </li>
              ))}
            </ol>
          </Container>
        </Section>
      ) : null}

      {/* ── Outcomes ──────────────────────────────────────────────────────── */}
      <Section tone="ink" aria-labelledby="outcomes-heading">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHeading id="outcomes-heading" title={dict.course.outcomes} tone="dark" />
            </div>
            <ul className="flex flex-col gap-5 lg:col-span-7">
              {course.outcomes[locale].map((outcome) => (
                <li key={outcome} className="flex gap-3.5 border-t border-lilac-800 pt-5 first:border-t-0 first:pt-0">
                  <CheckIcon className="mt-1 size-4 shrink-0 text-lilac-400" />
                  <span className="leading-relaxed text-lilac-200">{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      {/* ── Assessment ────────────────────────────────────────────────────── */}
      {course.assessment ? (
        <Section tone="sunk" aria-labelledby="course-assessment">
          <Container>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <SectionHeading id="course-assessment" title={dict.course.assessmentTitle} />
              </div>
              <ul className="flex flex-col gap-4 lg:col-span-7">
                {course.assessment[locale].map((item) => (
                  <li key={item} className="flex gap-3.5">
                    <CheckIcon className="mt-1 size-4 shrink-0 text-lilac-600" />
                    <span className="leading-relaxed text-ink-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </Section>
      ) : null}

      {/* ── Teachers ──────────────────────────────────────────────────────── */}
      {teachers.length > 0 ? (
        <Section aria-labelledby="course-teachers">
          <Container>
            <SectionHeading id="course-teachers" title={dict.course.teachers} />
            <div className="mt-12 grid gap-10 md:grid-cols-2">
              {teachers.map((teacher) => (
                <TeacherCard key={teacher.id} teacher={teacher} locale={locale} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* ── FAQ ───────────────────────────────────────────────────────────── */}
      {faqs.length > 0 ? (
        <Section tone="sunk" aria-labelledby="course-faq">
          <Container width="narrow">
            <SectionHeading id="course-faq" title={dict.course.faq} />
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

      {/* ── Related ───────────────────────────────────────────────────────── */}
      {related.length > 0 ? (
        <Section aria-labelledby="related-courses">
          <Container>
            <SectionHeading id="related-courses" title={dict.course.relatedCourses} />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <CourseCard key={item.id} course={item} locale={locale} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* ── Closing CTA ───────────────────────────────────────────────────── */}
      <Section tone="sunk" spacing="tight">
        <Container width="narrow">
          <div className="border-t-2 border-magenta-600 bg-surface p-8 sm:p-10 shadow-raise">
            <h2 className="text-h2 font-medium">{dict.home.ctaTitle}</h2>
            <p className="mt-4 text-ink-600">{dict.home.ctaBody}</p>
            <Button href={routes.consult(locale)} size="lg" className="mt-7">
              {dict.cta.consult}
            </Button>
          </div>
        </Container>
      </Section>

      <JsonLd
        data={[
          courseJsonLd({
            locale,
            name: course.title[locale],
            description: course.seo[locale].description,
            url: `${siteUrl}${localePath(locale, `/courses/${course.slug[locale]}`)}`,
            durationWeeks: course.durationWeeks,
            hoursPerWeek: course.hoursPerWeek,
            delivery: course.delivery,
          }),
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
