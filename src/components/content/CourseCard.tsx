import Link from 'next/link'
import { Motif } from '@/components/brand/Motif'
import { ArrowRightIcon, ClockIcon, LevelIcon, UsersIcon } from '@/components/icons'
import { cn } from '@/lib/cn'
import type { Course } from '@/lib/content/schema'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'

/**
 * Course card.
 *
 * The whole card is a link target via a stretched overlay on the title anchor,
 * so the click area is generous — but the accessible name comes from the title
 * text alone, and there is exactly one link in the tab order. (A card wrapped
 * in an outer `<a>` would swallow the heading semantics; a card with three
 * separate links would triple the tab stops for no benefit.)
 *
 * The motif band gives the card a visual anchor and makes a grid of courses
 * scannable by shape as well as by title. It is generated from the course id —
 * see `components/brand/Motif` for why the imagery is generated rather than
 * photographed.
 */
export function CourseCard({
  course,
  locale,
  className,
}: {
  course: Course
  locale: Locale
  className?: string
}) {
  const dict = getDictionary(locale)

  // Each fact carries a real label for the <dt>. Previously the <dt> repeated
  // the value, which told a screen-reader user "12 weeks: 12 weeks" instead of
  // "Duration: 12 weeks".
  const facts = [
    { icon: LevelIcon, label: dict.course.level, value: course.level[locale] },
    { icon: ClockIcon, label: dict.course.duration, value: dict.course.weeks(course.durationWeeks) },
    {
      icon: UsersIcon,
      label: dict.course.classSize,
      value: dict.course.learners(course.maxClassSize),
    },
  ]

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-[var(--radius-panel)] border border-border bg-surface shadow-raise',
        'transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-out-soft)]',
        'hover:-translate-y-1.5 hover:border-magenta-400 hover:shadow-lift',
        'focus-within:border-magenta-500',
        className,
      )}
    >
      <div className="relative h-28 overflow-hidden">
        <Motif
          seed={course.id}
          variant="arc"
          className="size-full transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.06]"
        />
        {course.levelCode ? (
          <span className="absolute bottom-3 right-3 rounded-full bg-surface/90 px-2.5 py-1 font-mono text-[0.6875rem] font-semibold uppercase tracking-wide text-ink-800 backdrop-blur-sm">
            {course.levelCode}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="text-h3 font-medium">
          <Link href={routes.course(locale, course.slug[locale])} className="rounded-lg">
            {/* Stretches the hit area over the card without adding a tab stop. */}
            <span className="absolute inset-0" aria-hidden="true" />
            {course.title[locale]}
          </Link>
        </h3>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-600">
          {course.audience[locale]}
        </p>

        <dl className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 border-t border-ink-100 pt-5">
          {facts.map((fact) => (
            <div key={fact.label} className="flex items-center gap-1.5">
              {/* The icon lives inside the <dt> so the <dl> keeps a valid
                  dt/dd structure; the label itself is visually hidden because
                  the icon already conveys it sighted. */}
              <dt className="flex items-center">
                <fact.icon className="size-4 text-ink-400" />
                <span className="sr-only">{fact.label}</span>
              </dt>
              <dd className="text-xs font-medium text-ink-600">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-magenta-700">
          {dict.cta.viewCourse}
          <ArrowRightIcon className="size-4 transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-1" />
        </p>
      </div>
    </article>
  )
}
