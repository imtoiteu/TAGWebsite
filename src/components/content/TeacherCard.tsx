import Image from 'next/image'
import { cn } from '@/lib/cn'
import type { Teacher } from '@/lib/content/schema'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'

/** Initials for the monogram fallback, e.g. "Nguyễn Minh Anh" -> "NA". */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

export function TeacherCard({
  teacher,
  locale,
  compact = false,
  className,
}: {
  teacher: Teacher
  locale: Locale
  compact?: boolean
  className?: string
}) {
  const dict = getDictionary(locale)

  return (
    <article className={cn('flex flex-col', className)}>
      <div className="flex items-start gap-4">
        {/* Photography is often unavailable at launch. Rather than shipping a
            grey silhouette, an unphotographed teacher gets a typographic
            monogram that still looks deliberate. */}
        {teacher.photo ? (
          <Image
            src={teacher.photo}
            alt=""
            width={72}
            height={72}
            className="size-18 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-18 shrink-0 items-center justify-center rounded-full bg-lilac-200 font-display text-xl font-extrabold text-magenta-700"
          >
            {initials(teacher.name)}
          </span>
        )}

        <div className="min-w-0">
          <h3 className="text-h3 font-medium leading-tight">{teacher.name}</h3>
          <p className="mt-1 text-sm text-lilac-700">{teacher.role[locale]}</p>
        </div>
      </div>

      {!compact ? (
        <>
          <p className="mt-5 text-sm leading-relaxed text-ink-600">{teacher.bio[locale]}</p>

          <div className="mt-5 border-t border-ink-100 pt-4">
            <h4 className="text-overline font-semibold uppercase text-ink-500">
              {dict.teachers.specialties}
            </h4>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {teacher.specialties[locale].map((specialty) => (
                <li
                  key={specialty}
                  className="rounded-full bg-lilac-200 px-2.5 py-1 text-xs font-medium text-ink-700"
                >
                  {specialty}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4">
            <h4 className="text-overline font-semibold uppercase text-ink-500">
              {dict.teachers.credentials}
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-ink-500">
              {teacher.credentials.join(' · ')}
            </p>
          </div>
        </>
      ) : null}
    </article>
  )
}
