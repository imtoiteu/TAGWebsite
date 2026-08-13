import { getCourseById, getProgramById } from '@/lib/content/source'
import type { Locale } from '@/lib/i18n/config'

/**
 * Turns a stored `interest` value into something a person can read.
 *
 * The public form records `course:<id>`, `program:<id>` or `general`, and
 * deliberately stores the raw id rather than a label — a label captured at
 * submission time would freeze the wording of a course that later gets renamed,
 * and would be in whichever language the visitor happened to be reading.
 * Resolving at display time keeps the admin list consistent with the catalogue.
 *
 * An id that no longer resolves is still shown — a retired course tells you
 * what that person asked about, and silently blanking it would look like
 * missing data — but it is shown as a readable name, not as the raw stored
 * string. Printing `course:ielts-nen-tang` at a consultant leaks the storage
 * format into a screen they are reading between phone calls.
 */
function unresolved(id: string, locale: Locale): string {
  // `english-young-learners` → `english young learners`. Not a real title, but
  // legible, and the suffix says why it has no proper name.
  const readable = id.replace(/[-_]+/g, ' ').trim() || id
  return locale === 'vi'
    ? `${readable} (không còn trong danh mục)`
    : `${readable} (no longer listed)`
}

export function interestLabel(value: string, locale: Locale = 'vi'): string {
  if (!value || value === 'general') {
    return locale === 'vi' ? 'Tư vấn chung' : 'General enquiry'
  }

  if (value.startsWith('course:')) {
    const id = value.slice('course:'.length)
    const course = getCourseById(id)
    if (!course) return unresolved(id, locale)

    const program = getProgramById(course.programId)
    return program ? `${program.name[locale]} — ${course.title[locale]}` : course.title[locale]
  }

  if (value.startsWith('program:')) {
    const id = value.slice('program:'.length)
    const program = getProgramById(id)
    return program ? program.name[locale] : unresolved(id, locale)
  }

  // Not a shape this function knows. Shown verbatim rather than invented.
  return value
}

/**
 * The distinct interests present in the data, for the list filter.
 *
 * Built from the enquiries themselves rather than from the catalogue, so the
 * dropdown only ever offers filters that would return something — a filter list
 * of eighty courses, seventy-eight of which match nothing, is noise.
 */
export function interestFilterOptions(
  values: readonly string[],
  locale: Locale = 'vi',
): { value: string; label: string }[] {
  return [...new Set(values)]
    .map((value) => ({ value, label: interestLabel(value, locale) }))
    .sort((a, b) => a.label.localeCompare(b.label, locale === 'vi' ? 'vi' : 'en'))
}
