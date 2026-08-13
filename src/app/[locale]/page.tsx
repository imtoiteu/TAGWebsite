import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Motif } from '@/components/brand/Motif'
import { AreaCard } from '@/components/content/AreaCard'
import { ArticleCard } from '@/components/content/ArticleCard'
import { CourseCard } from '@/components/content/CourseCard'
import {
  ArrowRightIcon,
  CheckIcon,
  programIcons,
  type ProgramIconKey,
} from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/ui/Reveal'
import { Eyebrow, Marked, Section, SectionHeading } from '@/components/ui/Section'
import { directionPoints, enrolmentSteps, positioning, principles } from '@/content/home'
import { getContent } from '@/lib/content/source'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { areaTheme } from '@/lib/area-theme'
import { cn } from '@/lib/cn'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}

  const isVi = locale === 'vi'
  return buildMetadata({
    locale,
    path: '/',
    title: isVi
      ? 'Thái Anh Giang TAG — Giáo dục và Phát triển Đào tạo'
      : 'Thai Anh Giang TAG — Educational Development and Services',
    description: isVi
      ? 'Công ty dịch vụ và phát triển giáo dục. Chương trình tiếng Anh theo chuẩn CEFR, lớp tối đa 12–14 học viên, kiểm tra trình độ và tư vấn lộ trình miễn phí.'
      : 'An educational development and services company. CEFR-aligned English programs, classes capped at 12–14 learners, and a free placement assessment and pathway consultation.',
  })
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale

  const dict = getDictionary(locale)
  const content = await getContent()
  const areas = content.getAreas()
  const featuredCourses = content.getFeaturedCourses()
  const articles = content.getArticles().slice(0, 3)

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <Section spacing="loose" className="relative overflow-hidden">
        {/* Three layers of pure decoration, in back-to-front order: a warm
            gradient wash, a dot field faded out before it reaches the copy, and
            the generated linework the baseline already had.

            The wash is what makes the first screen feel like a designed surface
            rather than a white page with text on it, and it is the single most
            visible borrowing from the reference. All three are aria-hidden and
            none sits under body copy at full strength. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 mesh-warm" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 dot-field [mask-image:radial-gradient(ellipse_60%_50%_at_70%_10%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-64 -top-80 hidden size-[62rem] opacity-[0.30] lg:block xl:-right-52 xl:size-[70rem]"
        >
          <Motif seed="tag-hero" variant="arc" showField={false} className="size-full" />
        </div>
        <Container className="relative">
          <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Eyebrow tone="gold">{dict.home.heroEyebrow}</Eyebrow>

              {/* The headline's last phrase carries the highlighter mark. Which
                  phrase is chosen matters: it should be the part that says what
                  the company *is*, not an adjective. `heroTitleMark` is a
                  separate dictionary key so each language can mark its own
                  phrase — a translated headline rarely puts the load-bearing
                  words in the same position. */}
              <h1 className="mt-6 text-display text-ink-950">
                {dict.home.heroTitle}{' '}
                <Marked>{dict.home.heroTitleMark}</Marked>
              </h1>

              <p className="mt-7 max-w-xl text-lead text-ink-600">{dict.home.heroLede}</p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <Button href={routes.consult(locale)} size="lg">
                  {dict.cta.consult}
                </Button>
                {/* Gold, not magenta: exploring is the low-commitment step, and
                    giving it the warm accent lets both invitations sit side by
                    side without reading as two competing primaries. */}
                <Button href={routes.areas(locale)} size="lg" variant="action">
                  {dict.cta.exploreAreas}
                </Button>
              </div>

              <p className="mt-5 flex items-start gap-2 text-sm text-ink-500">
                <CheckIcon className="mt-0.5 size-4 shrink-0 text-gold-700" />
                {dict.home.heroNote}
              </p>
            </div>

            {/* The three fields, in the first screen.
                This slot previously held a CEFR ladder, which hard-coded
                "English centre" into the most prominent position on the site.
                The company's structure belongs here instead; the CEFR ladder
                now lives on the English program page, where it is relevant. */}
            <Reveal className="lg:col-span-5" delay={90}>
              <div className="rounded-[var(--radius-panel)] border border-border bg-surface p-6 shadow-lift sm:p-8">
                <h2 className="font-sans text-overline font-semibold uppercase text-ink-500">
                  {dict.areas.title}
                </h2>
                <ol className="mt-6 flex flex-col">
                  {areas.map((area) => {
                    const active = content.isAreaActive(area.id)
                    const Icon = programIcons[area.icon as ProgramIconKey] ?? programIcons.language
                    const theme = areaTheme(area.id)
                    return (
                      <li
                        key={area.id}
                        className="border-t border-border py-4 first:border-t-0 first:pt-0"
                      >
                        <Link
                          href={routes.area(locale, area.slug[locale])}
                          className="group flex items-start gap-3.5 rounded-lg"
                        >
                          {/* Each field wears its own hue here too, so the panel
                              and the cards further down the page agree. */}
                          <span
                            className={cn(
                              'flex size-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105',
                              active ? theme.tile : 'bg-ink-100',
                            )}
                          >
                            <Icon
                              className={cn('size-5', active ? theme.icon : 'text-ink-500')}
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                              <span className="text-sm font-semibold text-ink-900 underline-offset-4 group-hover:underline">
                                {area.name[locale]}
                              </span>
                              <span
                                className={
                                  active
                                    ? 'text-xs font-medium text-success-700'
                                    : 'text-xs text-ink-500'
                                }
                              >
                                {active ? dict.common.availableNow : dict.common.inDevelopment}
                              </span>
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-ink-600">
                              {area.tagline[locale]}
                            </span>
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ol>
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* ── Positioning ───────────────────────────────────────────────────
          The claim the whole information architecture exists to support. Given
          a quiet section of its own rather than crammed into the hero. */}
      <Section
        tone="ink"
        spacing="tight"
        aria-labelledby="positioning-heading"
        className="relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-56 -bottom-64 hidden size-[42rem] opacity-30 lg:block"
        >
          <Motif seed="tag-positioning" variant="weave" tone="dark" showField={false} className="size-full" />
        </div>
        <Container className="relative">
          <Reveal className="max-w-3xl">
            <h2 id="positioning-heading" className="sr-only">
              {dict.about.positioningTitle}
            </h2>
            {/* The statement keeps the serif. It is the one pull quote on the
                page and the contrast against the heavy sans everywhere else is
                what stops the design reading as a product landing page. */}
            <p className="font-serif text-h2 font-medium leading-snug text-white">
              {positioning[locale].statement}
            </p>
            <p className="mt-6 border-l-2 border-gold-400 pl-6 text-lead text-lilac-200">
              {positioning[locale].support}
            </p>
          </Reveal>
        </Container>
      </Section>

      {/* ── How we work ───────────────────────────────────────────────────── */}
      {/* Deliberately not another card grid: the heading holds its position on
          the left while the principles scroll past it, so the page changes
          rhythm here instead of repeating the section before it. */}
      <Section tone="surface" aria-labelledby="principles-heading">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHeading
                id="principles-heading"
                eyebrow={locale === 'vi' ? 'Nguyên tắc' : 'Principles'}
                title={dict.home.principlesTitle}
                lede={dict.home.principlesLede}
                className="lg:sticky lg:top-28"
              />
            </div>

            <ul className="flex flex-col lg:col-span-8">
              {principles.map((principle, index) => (
                <Reveal
                  as="li"
                  key={principle.title.en}
                  delay={index * 60}
                  className="group flex gap-6 border-t border-border py-8 first:border-t-0 first:pt-0 sm:gap-8"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1 font-display text-3xl font-extrabold leading-none text-lilac-700 transition-colors duration-300 group-hover:text-magenta-600"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-h3 font-medium leading-snug">{principle.title[locale]}</h3>
                    <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-600">
                      {principle.body[locale]}
                    </p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      {/* ── Featured courses ──────────────────────────────────────────────── */}
      <Section aria-labelledby="courses-heading">
        <Container>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              id="courses-heading"
              eyebrow={locale === 'vi' ? 'Tuyển sinh' : 'Enrolment'}
              title={dict.home.coursesTitle}
              lede={dict.home.coursesLede}
            />
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course, index) => (
              <Reveal key={course.id} delay={index * 80} className="flex">
                <CourseCard course={course} locale={locale} className="w-full" />
              </Reveal>
            ))}
          </div>

          <p className="mt-10">
            <Link
              href={routes.areas(locale)}
              className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-magenta-700 underline-offset-4 hover:underline"
            >
              {dict.common.viewAll}
              <ArrowRightIcon className="size-4" />
            </Link>
          </p>
        </Container>
      </Section>

      {/* ── The three fields ──────────────────────────────────────────────
          Placed above the featured courses: a visitor should understand the
          company before being sold a course. Each field is an equal peer. */}
      <Section tone="sunk" aria-labelledby="areas-heading">
        <Container>
          <SectionHeading
            id="areas-heading"
            eyebrow={locale === 'vi' ? 'Lĩnh vực' : 'What we do'}
            title={dict.home.areasTitle}
            lede={dict.home.areasLede}
          />

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {areas.map((area, index) => (
              <Reveal key={area.id} delay={index * 80} className="flex">
                <AreaCard
                  area={area}
                  programs={content.getProgramsByArea(area.id)}
                  isActive={content.isAreaActive(area.id)}
                  locale={locale}
                  featured={content.isAreaActive(area.id)}
                  className="w-full"
                />
              </Reveal>
            ))}
          </div>

          <p className="mt-10">
            <Link
              href={routes.areas(locale)}
              className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-magenta-700 underline-offset-4 hover:underline"
            >
              {dict.common.viewAll}
              <ArrowRightIcon className="size-4" />
            </Link>
          </p>
        </Container>
      </Section>

      {/* ── How to begin ──────────────────────────────────────────────────── */}
      <Section aria-labelledby="path-heading">
        <Container>
          <SectionHeading
            id="path-heading"
            eyebrow={locale === 'vi' ? 'Quy trình' : 'Process'}
            title={dict.home.pathTitle}
            lede={dict.home.pathLede}
          />

          {/* Each step becomes a card rather than bare text on the canvas. The
              baseline's version was four columns of prose with a small numbered
              dot; as cards the sequence reads as four discrete moves, which is
              what a process section is for. */}
          <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {enrolmentSteps.map((step, index) => (
              <Reveal
                as="li"
                key={step.title.en}
                delay={index * 70}
                className="relative flex flex-col rounded-[var(--radius-panel)] border border-border bg-surface p-6 shadow-raise
                           transition-[box-shadow,transform] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="flex items-center gap-3">
                  {/* Gold, and larger. The number is the only thing carrying the
                      sequence, so it earns the warm accent — and gold takes
                      ink-950 rather than white for the same 1.9:1 reason the
                      action button does. */}
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gold-200 font-sans text-lg font-extrabold text-ink-950">
                    {index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-h3 leading-snug">{step.title[locale]}</h3>
                <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-600">
                  {step.body[locale]}
                </p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </Section>

      {/* ── Direction (dark) ──────────────────────────────────────────────── */}
      <Section tone="ink" aria-labelledby="direction-heading">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHeading
                id="direction-heading"
                eyebrow={locale === 'vi' ? 'Định hướng' : 'Direction'}
                title={dict.home.directionTitle}
                lede={dict.home.directionLede}
                tone="dark"
              />
              <p className="mt-8">
                <Link
                  href={routes.about(locale)}
                  className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-magenta-300 underline-offset-4 hover:underline"
                >
                  {locale === 'vi' ? 'Tìm hiểu về TAG' : 'More about TAG'}
                  <ArrowRightIcon className="size-4" />
                </Link>
              </p>
            </div>

            <ul className="lg:col-span-7">
              {directionPoints.map((point, index) => (
                <Reveal
                  as="li"
                  key={point.title.en}
                  delay={index * 70}
                  className="border-t border-lilac-800 py-6 first:border-t-0 first:pt-0 last:pb-0"
                >
                  <h3 className="text-h3 text-white">
                    {point.title[locale]}
                  </h3>
                  <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-lilac-300">
                    {point.body[locale]}
                  </p>
                </Reveal>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      {/* ── Writing ───────────────────────────────────────────────────────── */}
      {articles.length > 0 ? (
        <Section aria-labelledby="writing-heading">
          <Container>
            <SectionHeading
              id="writing-heading"
              eyebrow={locale === 'vi' ? 'Tài nguyên' : 'Resources'}
              title={dict.home.resourcesTitle}
              lede={dict.home.resourcesLede}
            />

            {/* One lead article, two supporting: an index of three equal cards
                gives the eye nowhere to land.

                The lead is `stacked`, not split. Its column is 7 of 12 — around
                670px at desktop — and the split treatment would spend 46% of
                that on the cover, leaving the `text-h2` headline a column too
                narrow to set more than two words a line. Stacked, the headline
                gets the full column and the cover becomes the widest image in
                the section, which is what makes it read as the lead at all.

                `items-start` matters: the supporting column is the taller of the
                two, and stretching the lead to match it would strand the cover
                above a large gap. */}
            <div className="mt-12 grid items-start gap-x-12 gap-y-14 lg:grid-cols-12">
              <Reveal className="lg:col-span-7">
                {articles[0] ? (
                  <ArticleCard article={articles[0]} locale={locale} feature stacked />
                ) : null}
              </Reveal>
              <div className="flex flex-col gap-10 lg:col-span-5">
                {articles.slice(1).map((article, index) => (
                  <Reveal key={article.id} delay={(index + 1) * 80}>
                    <ArticleCard article={article} locale={locale} />
                  </Reveal>
                ))}
              </div>
            </div>

            <p className="mt-10">
              <Link
                href={routes.resources(locale)}
                className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-magenta-700 underline-offset-4 hover:underline"
              >
                {dict.common.viewAll}
                <ArrowRightIcon className="size-4" />
              </Link>
            </p>
          </Container>
        </Section>
      ) : null}

      {/* ── Closing CTA ───────────────────────────────────────────────────── */}
      <Section tone="sunk" spacing="tight" aria-labelledby="cta-heading">
        <Container width="narrow">
          {/* The final panel is the one place the two accents appear together
              as a field: a gradient rail across the top, magenta into gold.
              It is four pixels tall, which is the point — it closes the page
              with the brand rather than shouting. */}
          <div className="overflow-hidden rounded-[var(--radius-panel)] bg-surface shadow-lift">
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-magenta-600 via-magenta-500 to-gold-400"
            />
            <div className="p-8 sm:p-12">
            <h2 id="cta-heading" className="text-h2">
              {dict.home.ctaTitle}
            </h2>
            <p className="mt-4 text-lead text-ink-600">{dict.home.ctaBody}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Button href={routes.consult(locale)} size="lg">
                {dict.cta.consult}
              </Button>
              <Button href={routes.contact(locale)} size="lg" variant="secondary">
                {dict.cta.contactUs}
              </Button>
            </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  )
}
