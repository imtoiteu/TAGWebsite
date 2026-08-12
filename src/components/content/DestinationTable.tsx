import { AlertIcon } from '@/components/icons'
import { cn } from '@/lib/cn'
import type { Destination } from '@/lib/content/schema'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'

/**
 * Study-abroad reference information.
 *
 * Rendered as cards rather than a table: on a phone a five-column table either
 * scrolls horizontally (bad) or crushes to unreadable (worse), and this data is
 * read one destination at a time anyway.
 *
 * The caveat above the list is not decoration. These are broad public ranges
 * that shift yearly, and a family could make a real financial decision on them.
 */
export function DestinationTable({
  destinations,
  locale,
  className,
}: {
  destinations: Destination[]
  locale: Locale
  className?: string
}) {
  const dict = getDictionary(locale)

  if (destinations.length === 0) {
    return (
      <p className={cn('border-l-2 border-ink-300 bg-surface p-6 text-ink-600 shadow-raise', className)}>
        {dict.studyAbroad.noDestinations}
      </p>
    )
  }

  return (
    <div className={className}>
      <p className="flex items-start gap-2.5 border-l-2 border-warning-500 bg-warning-50 p-4 text-sm leading-relaxed text-warning-900">
        <AlertIcon className="mt-0.5 size-4 shrink-0" />
        <span>{dict.studyAbroad.destinationsCaveat}</span>
      </p>

      <ul className="mt-8 grid gap-6 md:grid-cols-2">
        {destinations.map((destination) => (
          <li key={destination.id} className="flex flex-col border border-border bg-surface p-6 sm:p-7 shadow-raise">
            <h3 className="text-h3 font-medium">{destination.name[locale]}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-600">
              {destination.summary[locale]}
            </p>

            <dl className="mt-6 flex flex-col border-t border-ink-100 pt-5">
              {[
                { label: dict.studyAbroad.languageRequirement, value: destination.languageRequirement[locale] },
                { label: dict.studyAbroad.indicativeCost, value: destination.indicativeCost[locale] },
                { label: dict.studyAbroad.intakes, value: destination.intakes[locale].join(' · ') },
              ].map((row) => (
                <div key={row.label} className="border-t border-ink-100 py-2.5 first:border-t-0 first:pt-0">
                  <dt className="text-xs font-medium text-ink-500">{row.label}</dt>
                  <dd className="mt-0.5 text-sm text-ink-900">{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 border-t border-ink-100 pt-4">
              <h4 className="text-overline font-semibold uppercase text-ink-500">
                {dict.studyAbroad.suitsLearners}
              </h4>
              <ul className="mt-2.5 flex flex-col gap-2">
                {destination.suitsLearners[locale].map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-600">
                    <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-ink-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
