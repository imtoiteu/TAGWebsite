import Link from 'next/link'
import { cn } from '@/lib/cn'
import type { Pathway } from '@/lib/content/schema'
import { getContent } from '@/lib/content/source'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'

/**
 * A learning pathway rendered as a ladder.
 *
 * Framework-agnostic: the same component renders CEFR for English and HSK for
 * Chinese, because the stage codes and names come from content. It replaces the
 * earlier CEFR-specific component, which could not have expressed a second
 * language without being copied.
 *
 * Stages not yet offered are shown, deliberately — hiding them would imply the
 * ladder ends where TAG's teaching currently ends, which is misleading about
 * both the framework and the company's ambition.
 */
export async function PathwayLadder({
  pathway,
  locale,
  className,
}: {
  pathway: Pathway
  locale: Locale
  className?: string
}) {
  const dict = getDictionary(locale)
  const content = await getContent()

  return (
    <div className={cn('border border-border bg-surface p-6 sm:p-8 shadow-raise', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-sans text-overline font-semibold uppercase text-ink-500">
          {pathway.name[locale]}
        </h2>
        <span className="text-overline font-semibold uppercase text-lilac-700">
          {pathway.framework}
        </span>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ink-600">{pathway.intro[locale]}</p>

      <ol className="mt-7 flex flex-col">
        {pathway.stages.map((stage) => {
          const course = stage.courseId ? content.getCourseById(stage.courseId) : undefined
          return (
            <li
              key={stage.code}
              className="flex gap-4 border-t border-border py-4 first:border-t-0 first:pt-0"
            >
              {/* Repeats the code shown in the label, so it is hidden from
                  assistive tech to avoid announcing it twice. */}
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-9 shrink-0 items-center justify-center rounded-full px-3 font-sans text-xs font-semibold',
                  stage.offered
                    ? 'bg-primary text-white'
                    : 'border border-dashed border-ink-400 text-ink-500',
                )}
              >
                {stage.code}
              </span>

              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span
                    className={cn(
                      'text-sm font-semibold',
                      stage.offered ? 'text-ink-900' : 'text-ink-500',
                    )}
                  >
                    {stage.code} — {stage.name[locale]}
                  </span>
                  {!stage.offered ? (
                    <span className="text-xs text-ink-500">{dict.common.inDevelopment}</span>
                  ) : null}
                  {stage.typicalDuration ? (
                    <span className="text-xs text-ink-500">
                      · {stage.typicalDuration[locale]}
                    </span>
                  ) : null}
                </p>

                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                  {stage.canDo[locale]}
                </p>

                {course ? (
                  <p className="mt-2">
                    <Link
                      href={routes.course(locale, course.slug[locale])}
                      className="rounded-lg text-xs font-semibold text-magenta-700 underline-offset-4 hover:underline"
                    >
                      {course.title[locale]} →
                    </Link>
                  </p>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
