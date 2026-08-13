import type { InterestOption } from '@/components/LeadForm'
import type { ContentApi } from '@/lib/content/source'
import type { Locale } from '@/lib/i18n/config'
import { isOperating, statusPresentation } from '@/lib/status'

/**
 * Builds the "I am interested in" options for the enquiry form.
 *
 * Grouped by area so the select mirrors the site's information architecture:
 * a visitor who came from the Study Abroad page finds that option under a
 * heading they recognise.
 *
 * Non-operating offerings are included and labelled with their status. Interest
 * in something TAG has not launched is genuinely useful signal — it is what
 * decides build priority — so hiding those options would discard the data the
 * "in development" pages exist to collect.
 */
export function buildInterestOptions(content: ContentApi, locale: Locale): InterestOption[] {
  const options: InterestOption[] = []
  const courses = content.getCourses()

  for (const area of content.getAreas()) {
    const group = area.name[locale]

    for (const program of content.getProgramsByArea(area.id)) {
      const status = statusPresentation(program.status, locale).label

      // A course-based program that is operating lists its courses directly,
      // since that is the level at which someone actually enrols.
      const programCourses = courses.filter((c) => c.programId === program.id)
      if (program.kind === 'courses' && isOperating(program.status) && programCourses.length > 0) {
        for (const course of programCourses) {
          options.push({
            value: `course:${course.id}`,
            label: `${program.name[locale]} — ${course.title[locale]}`,
            group,
          })
        }
        continue
      }

      options.push({
        value: `program:${program.id}`,
        label: `${program.name[locale]} (${status})`,
        group,
      })
    }
  }

  return options
}

/**
 * Resolves an `?interest=` query value to a known option.
 *
 * Returns undefined for anything unrecognised, so a stale or hand-edited link
 * falls back to the neutral default rather than selecting nothing at all.
 */
export function resolveInterest(
  content: ContentApi,
  locale: Locale,
  raw: string | undefined,
): string | undefined {
  if (!raw) return undefined
  const options = buildInterestOptions(content, locale)
  if (options.some((option) => option.value === raw)) return raw

  // Area-level links (`area:study-abroad`) map to that area's first program,
  // which is the closest meaningful selection.
  if (raw.startsWith('area:')) {
    const areaId = raw.slice('area:'.length)
    const first = content.getProgramsByArea(areaId)[0]
    if (first) {
      const candidate = `program:${first.id}`
      if (options.some((option) => option.value === candidate)) return candidate
    }
  }
  return undefined
}
