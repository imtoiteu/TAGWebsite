import Link from 'next/link'
import { ArrowRightIcon, programIcons, type ProgramIconKey } from '@/components/icons'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { cn } from '@/lib/cn'
import type { Program } from '@/lib/content/schema'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { statusPresentation } from '@/lib/status'

/**
 * Program card.
 *
 * Planned programs are visually recessed and badged "in development" — they are
 * still linkable (each has a real page explaining direction) but must never
 * read as bookable. Honest signalling here is what lets the site show ambition
 * without overclaiming.
 */
export function ProgramCard({
  program,
  locale,
  courseCount,
  className,
}: {
  program: Program
  locale: Locale
  courseCount?: number
  className?: string
}) {
  const dict = getDictionary(locale)
  const presentation = statusPresentation(program.status, locale)
  const isActive = presentation.isOperating
  const Icon = programIcons[program.icon as ProgramIconKey] ?? programIcons.language

  return (
    <article
      className={cn(
        'group relative flex flex-col rounded-[var(--radius-panel)] border p-6 sm:p-7',
        'transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-out-soft)]',
        'hover:-translate-y-1.5',
        isActive
          ? 'border-border bg-surface shadow-raise hover:border-magenta-400 hover:shadow-lift'
          : 'border-dashed border-border bg-lilac-100/70 hover:border-lilac-500',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span
          className={cn(
            'flex size-12 shrink-0 items-center justify-center rounded-2xl',
            'transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-105',
            isActive ? 'bg-magenta-100' : 'bg-ink-100',
          )}
        >
          <Icon className={cn('size-6', isActive ? 'text-magenta-700' : 'text-ink-500')} />
        </span>
        <StatusBadge status={program.status} locale={locale} />
      </div>

      <h3 className={cn('mt-5 text-h3', !isActive && 'text-ink-700')}>
        <Link href={routes.program(locale, program.slug[locale])} className="rounded-lg">
          <span className="absolute inset-0" aria-hidden="true" />
          {program.name[locale]}
        </Link>
      </h3>

      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-600">
        {program.tagline[locale]}
      </p>

      <p
        className={cn(
          'mt-6 flex items-center gap-2 text-sm font-semibold',
          isActive ? 'text-magenta-700' : 'text-ink-500',
        )}
      >
        {isActive && courseCount !== undefined && courseCount > 0
          ? dict.cta.viewCourses
          : dict.cta.viewProgram}
        <ArrowRightIcon className="size-4 transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-1" />
      </p>
    </article>
  )
}
