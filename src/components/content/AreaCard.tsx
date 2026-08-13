import Link from 'next/link'
import { Motif } from '@/components/brand/Motif'
import { ArrowRightIcon, programIcons, type ProgramIconKey } from '@/components/icons'
import { Badge } from '@/components/ui/Badge'
import { areaTheme } from '@/lib/area-theme'
import { cn } from '@/lib/cn'
import type { Area, Program } from '@/lib/content/schema'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { statusPresentation } from '@/lib/status'

/**
 * An area of the business — the top level of the information architecture.
 *
 * These are equal peers by design. The company is defined by its three fields,
 * not by whichever one currently earns revenue, so an area that is still in
 * development gets the same size and prominence as the active one; only its
 * badge and the muted program list differ.
 *
 * `featured` gives Language Education a slightly heavier treatment on the
 * homepage, since it is the only field a visitor can actually buy from today.
 */
export function AreaCard({
  area,
  programs,
  isActive,
  locale,
  featured = false,
  className,
}: {
  area: Area
  programs: Program[]
  isActive: boolean
  locale: Locale
  featured?: boolean
  className?: string
}) {
  const dict = getDictionary(locale)
  const Icon = programIcons[area.icon as ProgramIconKey] ?? programIcons.language
  const activeCount = programs.filter((p) => p.status === 'active').length
  const theme = areaTheme(area.id)

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-[var(--radius-panel)] border bg-surface shadow-raise',
        'transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-out-soft)]',
        'hover:-translate-y-1.5 hover:shadow-lift',
        'border-border',
        theme.hoverBorder,
        className,
      )}
    >
      {/* The area's hue as a rail across the top of the card. Replaces the
          baseline's left border on the featured card: a full-width rail reads
          as "this card belongs to that field" rather than as emphasis, which
          is what we want when all three are peers. */}
      <div aria-hidden="true" className={cn('h-1.5 w-full', theme.rail, !featured && 'opacity-70')} />

      {/* A quiet band of generated artwork: enough to give each pillar a
          distinct silhouette in a row of three without asserting anything. */}
      <div className="relative h-24 overflow-hidden border-b border-border">
        <Motif
          seed={area.id}
          variant={featured ? 'rings' : undefined}
          className="size-full transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.06]"
        />
      </div>

      <div className="flex flex-1 flex-col p-7 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        {/* Icon in a tinted tile rather than bare. The tile is what makes a
            row of three cards scannable as three *different things* at a
            glance, which bare icons on white never quite manage. */}
        <span
          className={cn(
            'flex size-13 shrink-0 items-center justify-center rounded-2xl',
            isActive ? theme.tile : 'bg-ink-100',
            'transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-105',
          )}
        >
          <Icon className={cn('size-7', isActive ? theme.icon : 'text-ink-500')} />
        </span>
        <Badge tone={isActive ? 'active' : 'planned'} dot={isActive}>
          {isActive ? dict.areas.activeCount(activeCount) : dict.areas.allDeveloping}
        </Badge>
      </div>

      <h3 className="mt-6 text-h3">
        <Link href={routes.area(locale, area.slug[locale])} className="rounded-lg">
          <span className="absolute inset-0" aria-hidden="true" />
          {area.name[locale]}
        </Link>
      </h3>

      <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-600">
        {area.tagline[locale]}
      </p>

      {/* The programs inside the area, so a visitor sees the real scope rather
          than an abstract category name. */}
      {programs.length > 0 ? (
        <ul className="mt-6 flex flex-1 flex-col gap-2 border-t border-ink-100 pt-5">
          {programs.map((program) => (
            <li key={program.id} className="flex items-baseline gap-2.5 text-sm">
              <span
                aria-hidden="true"
                className={cn(
                  'size-1.5 shrink-0 translate-y-[-1px] rounded-full',
                  program.status === 'active' ? 'bg-success-600' : 'bg-ink-300',
                )}
              />
              <span className={program.status === 'active' ? 'text-ink-800' : 'text-ink-500'}>
                {program.name[locale]}
              </span>
              <span
                className={
                  program.status === 'active'
                    ? 'text-xs font-medium text-success-700'
                    : 'text-xs text-ink-500'
                }
              >
                {statusPresentation(program.status, locale).label}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <p
        className={cn(
          'mt-6 flex items-center gap-2 text-sm font-semibold',
          isActive ? theme.text : 'text-ink-600',
        )}
      >
        {dict.areas.exploreArea}
        <ArrowRightIcon className="size-4 transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-1" />
      </p>
      </div>
    </article>
  )
}
