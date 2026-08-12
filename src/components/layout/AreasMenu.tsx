'use client'

import Link from 'next/link'
import { ArrowRightIcon } from '@/components/icons'
import { Container } from '@/components/ui/Container'
import { cn } from '@/lib/cn'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'

/** A navigable pillar of the business, resolved server-side in the root layout. */
export interface AreaNavItem {
  href: string
  label: string
  description: string
  status: string
  isActive: boolean
  /** Programs in the area, before the menu's display cap. */
  total: number
  programs: { href: string; label: string; status: string; isOperating: boolean }[]
}

/**
 * The areas mega menu.
 *
 * Three equal columns, one per pillar, because the three pillars *are* the
 * company — a menu that lets one column grow taller than the others (as an
 * uncapped program list does) reads as "this one matters more", which is the
 * opposite of the positioning the whole site is built on.
 *
 * Each column carries the pillar name, a one-line description, its status, and
 * at most three programs. Deliberately not every program: navigation should
 * explain the shape of the company, and the area page is one click away for the
 * full list. Per-program status labels are dropped here too — inline beside a
 * long Vietnamese program name they wrapped onto a second line and broke the
 * column rhythm. The pillar status stays, and the program page states its own.
 *
 * The panel spans the header rather than hanging off the button, so it aligns
 * with the page content beneath it at every viewport instead of overflowing the
 * right edge on a laptop.
 */
export function AreasMenu({
  areas,
  locale,
  onNavigate,
  panelRef,
}: {
  areas: AreaNavItem[]
  locale: Locale
  onNavigate: () => void
  panelRef: React.RefObject<HTMLDivElement | null>
}) {
  const dict = getDictionary(locale)

  return (
    <div
      id="areas-menu"
      ref={panelRef}
      className="absolute inset-x-0 top-full hidden border-b border-border bg-surface shadow-lift lg:block"
    >
      <Container>
        <div className="grid grid-cols-3 gap-x-10 gap-y-0 py-9 xl:gap-x-16">
          {areas.map((area) => (
            <div key={area.href} className="flex flex-col">
              <p className="flex items-center gap-2 text-overline font-semibold uppercase text-lilac-700">
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-1.5 rounded-full',
                    area.isActive ? 'bg-success-600' : 'bg-lilac-400',
                  )}
                />
                {area.status}
              </p>

              <h3 className="mt-3 font-serif text-h3 font-medium leading-tight">
                <Link
                  href={area.href}
                  onClick={onNavigate}
                  className="rounded-sm text-ink-950 transition-colors hover:text-magenta-800"
                >
                  {area.label}
                </Link>
              </h3>

              <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-ink-600">
                {area.description}
              </p>

              {area.programs.length > 0 ? (
                <ul className="mt-5 flex flex-col gap-px border-t border-border pt-4">
                  {area.programs.map((program) => (
                    <li key={program.href}>
                      <Link
                        href={program.href}
                        onClick={onNavigate}
                        className="-mx-2 flex min-h-9 items-center rounded-sm px-2 text-sm text-ink-700 transition-colors hover:bg-lilac-100 hover:text-magenta-800"
                      >
                        {program.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}

              <p className="mt-auto pt-5">
                <Link
                  href={area.href}
                  onClick={onNavigate}
                  className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-magenta-700 underline-offset-4 hover:underline"
                >
                  {dict.areas.exploreArea}
                  <ArrowRightIcon className="size-4" />
                </Link>
              </p>
            </div>
          ))}
        </div>

        {/* Attached to the columns by a rule rather than floating below them as
            a separate bar, which is what made the old CTA feel bolted on. */}
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-border py-5">
          <p className="text-sm text-ink-500">{dict.areas.menuHint}</p>
          <Link
            href={routes.areas(locale)}
            onClick={onNavigate}
            className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-ink-900 underline-offset-4 transition-colors hover:text-magenta-800 hover:underline"
          >
            {dict.areas.viewAll}
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      </Container>
    </div>
  )
}
