import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { PathwayLadder } from '@/components/content/PathwayLadder'
import { CourseCard } from '@/components/content/CourseCard'
import { ProgramCard } from '@/components/content/ProgramCard'
import { TeacherCard } from '@/components/content/TeacherCard'
import { Prose } from '@/components/content/Prose'
import { ArrowRightIcon, CheckIcon, programIcons, type ProgramIconKey } from '@/components/icons'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getContent, getStaticContent } from '@/lib/content/source'
import { isLocale, locales, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { statusPresentation } from '@/lib/status'
import { breadcrumbJsonLd, buildMetadata, pageTitle } from '@/lib/seo'

/** Pre-renders every program in every locale. */
export async function generateStaticParams() {
  const content = await getStaticContent()
  return locales.flatMap((locale) =>
    content.getPrograms().map((program) => ({ locale, slug: program.slug[locale] })),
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
  const program = content.getProgramBySlug(locale, slug)
  if (!program) return {}

  return buildMetadata({
    locale,
    path: `/programs/${program.slug[locale]}`,
    title: await pageTitle(program.seo[locale].title),
    description: program.seo[locale].description,
  })
}

export default async function ProgramPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: raw, slug } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale

  const content = await getContent()
  const program = content.getProgramBySlug(locale, slug)
  if (!program) notFound()

  const dict = getDictionary(locale)
  const area = content.getAreaById(program.areaId)
  const courses = content.getCoursesByProgram(program.id)
  const presentation = statusPresentation(program.status, locale)
  const isActive = presentation.isOperating
  const pathway = content.getPathwayByProgram(program.id)
  const teachers = content.getTeachersByIds(program.teacherIds)
  const siblings = content.getSiblingPrograms(program.id)
  const Icon = programIcons[program.icon as ProgramIconKey] ?? programIcons.language

  // The breadcrumb carries the area, so every program page states which field
  // of the company it belongs to.
  const crumbs = [
    { name: dict.common.home, path: '/' },
    { name: dict.areas.title, path: '/areas' },
    ...(area ? [{ name: area.name[locale], path: `/areas/${area.slug[locale]}` }] : []),
    { name: program.name[locale], path: `/programs/${program.slug[locale]}` },
  ]

  return (
    <>
      <Section spacing="tight">
        <Container>
          <Breadcrumbs locale={locale} className="mb-8" items={crumbs} />

          <div className="max-w-3xl">
            <div className="flex items-center gap-4">
              <Icon className={isActive ? 'size-8 text-magenta-600' : 'size-8 text-ink-400'} />
              <StatusBadge status={program.status} locale={locale} />
              {area ? (
                <Link
                  href={routes.area(locale, area.slug[locale])}
                  className="rounded-lg text-sm text-ink-500 underline-offset-4 hover:text-magenta-700 hover:underline"
                >
                  {area.name[locale]}
                </Link>
              ) : null}
            </div>

            <h1 className="mt-6 text-h1 font-medium text-ink-950">{program.name[locale]}</h1>
            <p className="mt-4 text-lead text-magenta-700">{program.tagline[locale]}</p>
            <p className="mt-6 text-lead text-ink-600">{program.summary[locale]}</p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Button href={`${routes.consult(locale)}?interest=program:${program.id}`} size="lg">
                {presentation.cta}
              </Button>
              {isActive && courses.length > 0 ? (
                <Button href="#courses" size="lg" variant="secondary">
                  {dict.cta.viewCourses}
                </Button>
              ) : null}
            </div>
          </div>
        </Container>
      </Section>

      {program.description ? (
        <Section tone="sunk" spacing="tight">
          <Container>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-7">
                <Prose paragraphs={program.description[locale]} />
              </div>
              {/* Only CEFR-aligned language programs show the ladder. A future
                  Chinese program would use an HSK equivalent instead. */}
              {pathway ? (
                <div className="lg:col-span-5">
                  <PathwayLadder pathway={pathway} locale={locale} />
                </div>
              ) : null}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* ── Who it is for ─────────────────────────────────────────────────── */}
      {program.audiences && program.audiences.length > 0 ? (
        <Section aria-labelledby="program-audiences">
          <Container>
            <SectionHeading
              id="program-audiences"
              eyebrow={locale === 'vi' ? 'Đối tượng' : 'Who it is for'}
              title={dict.course.audience}
            />
            <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2">
              {program.audiences.map((audience) => (
                <li key={audience.title.en} className="border-t border-border pt-6">
                  <h3 className="text-h3 font-medium leading-snug">{audience.title[locale]}</h3>
                  <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-600">
                    {audience.detail[locale]}
                  </p>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {/* ── Service-kind programs: process + what's included ─────────────────
          A consultative service has no course list, so the page describes how
          it works instead. Same route, same component tree, different body. */}
      {program.kind === 'service' && program.service ? (
        <>
          <Section aria-labelledby="service-steps">
            <Container>
              <SectionHeading id="service-steps" title={dict.service.howItWorks} />
              <ol className="mt-12 flex flex-col">
                {program.service.steps.map((step, index) => (
                  <li
                    key={step.title.en}
                    className="grid gap-4 border-t border-border py-7 last:border-b sm:grid-cols-12 sm:gap-8"
                  >
                    <div className="flex items-baseline gap-4 sm:col-span-4">
                      <span
                        aria-hidden="true"
                        className="font-display text-xl font-extrabold text-lilac-700"
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-h3 font-medium leading-snug">{step.title[locale]}</h3>
                    </div>
                    <p className="leading-relaxed text-ink-600 sm:col-span-8">
                      {step.detail[locale]}
                    </p>
                  </li>
                ))}
              </ol>
            </Container>
          </Section>

          <Section tone="ink" aria-labelledby="service-includes">
            <Container>
              <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-5">
                  <SectionHeading
                    id="service-includes"
                    title={dict.service.includes}
                    tone="dark"
                  />
                </div>
                <ul className="flex flex-col gap-5 lg:col-span-7">
                  {program.service.includes[locale].map((item) => (
                    <li
                      key={item}
                      className="flex gap-3.5 border-t border-lilac-800 pt-5 first:border-t-0 first:pt-0"
                    >
                      <CheckIcon className="mt-1 size-4 shrink-0 text-lilac-400" />
                      <span className="leading-relaxed text-lilac-200">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Container>
          </Section>
          {program.service.packages.length > 0 ? (
            <Section aria-labelledby="service-packages">
              <Container>
                <SectionHeading
                  id="service-packages"
                  eyebrow={locale === 'vi' ? 'Phạm vi' : 'Scope'}
                  title={dict.packages.title}
                  lede={dict.packages.lede}
                />
                <div className="mt-12 grid gap-6 lg:grid-cols-3">
                  {program.service.packages.map((pkg) => (
                    <article
                      key={pkg.id}
                      className="flex flex-col border border-border bg-surface p-6 sm:p-7 shadow-raise"
                    >
                      <h3 className="text-h3 font-medium">{pkg.name[locale]}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-ink-600">
                        {pkg.summary[locale]}
                      </p>

                      <div className="mt-5 border-t border-ink-100 pt-4">
                        <h4 className="text-overline font-semibold uppercase text-ink-500">
                          {dict.packages.bestFor}
                        </h4>
                        <p className="mt-1.5 text-sm text-ink-700">{pkg.bestFor[locale]}</p>
                      </div>

                      <div className="mt-4 flex-1 border-t border-ink-100 pt-4">
                        <h4 className="text-overline font-semibold uppercase text-ink-500">
                          {dict.packages.includes}
                        </h4>
                        <ul className="mt-2.5 flex flex-col gap-2">
                          {pkg.includes[locale].map((item) => (
                            <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-600">
                              <CheckIcon className="mt-1 size-3.5 shrink-0 text-lilac-600" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {pkg.duration ? (
                        <p className="mt-5 border-t border-ink-100 pt-4 text-xs text-ink-500">
                          {dict.packages.duration}: {pkg.duration[locale]}
                        </p>
                      ) : null}
                    </article>
                  ))}
                </div>
              </Container>
            </Section>
          ) : null}

          {/* Explicit non-claims. Stating limits plainly is what makes the
              rest of the page credible. */}
          {program.service.excludes ? (
            <Section tone="surface" aria-labelledby="service-excludes">
              <Container width="narrow">
                <SectionHeading id="service-excludes" title={dict.excludes.title} lede={dict.excludes.lede} />
                <ul className="mt-10 flex flex-col gap-4">
                  {program.service.excludes[locale].map((item) => (
                    <li
                      key={item}
                      className="flex gap-3.5 border-t border-border pt-4 first:border-t-0 first:pt-0"
                    >
                      <span aria-hidden="true" className="mt-1.5 h-px w-4 shrink-0 bg-ink-400" />
                      <span className="leading-relaxed text-ink-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </Container>
            </Section>
          ) : null}
        </>
      ) : null}

      {/* ── Course-kind programs ─────────────────────────────────────────── */}
      {program.kind === 'courses' && courses.length > 0 ? (
        <Section id="courses" aria-labelledby="program-courses">
          <Container>
            <SectionHeading id="program-courses" title={dict.programs.coursesInProgram} />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} locale={locale} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* A planned offering states plainly that it is not bookable. This is
          what keeps the "in development" label honest rather than decorative. */}
      {!isActive ? (
        <Section tone={program.kind === 'service' ? 'sunk' : 'canvas'} aria-labelledby="program-status">
          <Container width="narrow">
            <div className="border-l-2 border-magenta-600 bg-surface p-8 shadow-raise">
              <h2 id="program-status" className="text-h3 font-medium">
                {program.kind === 'service' ? dict.service.notYetOpen : dict.programs.noCourses}
              </h2>
              <p className="mt-3 leading-relaxed text-ink-600">
                {program.kind === 'service'
                  ? dict.service.notYetOpenBody
                  : dict.programs.plannedNote}
              </p>
              <p className="mt-6">
                <Link
                  href={routes.contact(locale)}
                  className="inline-flex items-center gap-2 rounded-lg font-semibold text-magenta-700 underline-offset-4 hover:underline"
                >
                  {dict.programs.notifyMe}
                  <ArrowRightIcon className="size-4" />
                </Link>
              </p>
            </div>
          </Container>
        </Section>
      ) : null}

      {/* ── Outcomes ──────────────────────────────────────────────────────── */}
      {program.outcomes ? (
        <Section tone="ink" aria-labelledby="program-outcomes">
          <Container>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <SectionHeading id="program-outcomes" title={dict.course.outcomes} tone="dark" />
              </div>
              <ul className="flex flex-col gap-5 lg:col-span-7">
                {program.outcomes[locale].map((outcome) => (
                  <li
                    key={outcome}
                    className="flex gap-3.5 border-t border-lilac-800 pt-5 first:border-t-0 first:pt-0"
                  >
                    <CheckIcon className="mt-1 size-4 shrink-0 text-lilac-400" />
                    <span className="leading-relaxed text-lilac-200">{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </Section>
      ) : null}

      {/* ── Teaching team ─────────────────────────────────────────────────── */}
      {teachers.length > 0 ? (
        <Section aria-labelledby="program-teachers">
          <Container>
            <SectionHeading id="program-teachers" title={dict.course.teachers} />
            <div className="mt-12 grid gap-10 md:grid-cols-2">
              {teachers.map((teacher) => (
                <TeacherCard key={teacher.id} teacher={teacher} locale={locale} compact />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* ── Other programs in the same field ──────────────────────────────── */}
      {siblings.length > 0 ? (
        <Section tone="sunk" aria-labelledby="program-siblings">
          <Container>
            <SectionHeading
              id="program-siblings"
              title={area ? dict.areas.programsInArea : dict.programs.title}
            />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {siblings.map((sibling) => (
                <ProgramCard key={sibling.id} program={sibling} locale={locale} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      <JsonLd data={breadcrumbJsonLd(crumbs, locale)} />
    </>
  )
}
