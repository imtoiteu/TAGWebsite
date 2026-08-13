import { contactTimes, enquiryLocales, learnerTypes, type EnquiryStatus } from '@/db/schema'
import { isEnquiryStatus } from './status'

/**
 * The enquiry list query.
 *
 * Parsed straight out of `searchParams`, which is the entire state of the list
 * screen — there is no client-side filter state anywhere. That makes every view
 * a real URL: shareable in a chat message, bookmarkable, correct under the back
 * button, and rendered on the server with no data fetching in the browser.
 *
 * Parsing is total: anything unrecognised is DROPPED rather than rejected. A
 * hand-edited or stale link should show a sensible list, not an error page — a
 * filter is not a form submission, and there is nothing a person could do about
 * `?status=banana` other than remove it, which is what this does for them.
 *
 * Kept free of database and React imports so it can be unit-tested directly.
 */

export const PAGE_SIZE = 25

/** Sentinel for `?assigned=` meaning "nobody has picked this up". */
export const UNASSIGNED = 'unassigned'

export interface EnquiryListQuery {
  /** Free text, matched against name, phone, email and message. */
  q: string
  status?: EnquiryStatus
  /** An `admin_users.id`, or `UNASSIGNED`. */
  assignedTo?: string
  /** A raw `interest` value (`course:…`, `program:…`, `general`). */
  interest?: string
  learnerType?: (typeof learnerTypes)[number]
  contactTime?: (typeof contactTimes)[number]
  locale?: (typeof enquiryLocales)[number]
  /** Inclusive `YYYY-MM-DD` bounds, interpreted in Vietnam time. */
  from?: string
  to?: string
  page: number
}

export type RawSearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value
  const trimmed = raw?.trim()
  return trimmed ? trimmed : undefined
}

function oneOf<T extends string>(
  value: string | string[] | undefined,
  allowed: readonly T[],
): T | undefined {
  const raw = first(value)
  return raw && (allowed as readonly string[]).includes(raw) ? (raw as T) : undefined
}

/**
 * `YYYY-MM-DD`, and a date that actually exists.
 *
 * The round-trip check is what rejects `2026-02-31`: the regex is satisfied by
 * any well-shaped string, but `Date` normalises the overflow to 2 March, so
 * re-serialising and comparing catches it. Without this, an impossible date
 * silently becomes a real one and quietly shifts the filter.
 */
function isoDate(value: string | string[] | undefined): string | undefined {
  const raw = first(value)
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return undefined
  const parsed = new Date(`${raw}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return undefined
  return parsed.toISOString().slice(0, 10) === raw ? raw : undefined
}

/** Bounded so an enormous `?q=` cannot be used to push expensive scans. */
const MAX_QUERY_LENGTH = 120

export function parseEnquiryQuery(params: RawSearchParams): EnquiryListQuery {
  const rawStatus = first(params.status)
  const pageRaw = Number.parseInt(first(params.page) ?? '1', 10)

  const from = isoDate(params.from)
  const to = isoDate(params.to)

  // A backwards range would silently return nothing and look like data loss.
  const swap = from && to && from > to
  const assigned = first(params.assigned)

  return {
    q: (first(params.q) ?? '').slice(0, MAX_QUERY_LENGTH),
    status: rawStatus && isEnquiryStatus(rawStatus) ? rawStatus : undefined,
    assignedTo: assigned,
    interest: first(params.interest),
    learnerType: oneOf(params.learner, learnerTypes),
    contactTime: oneOf(params.contactTime, contactTimes),
    locale: oneOf(params.locale, enquiryLocales),
    from: swap ? to : from,
    to: swap ? from : to,
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1,
  }
}

/** True when anything other than the page number is set. Drives the "clear" control. */
export function hasActiveFilters(query: EnquiryListQuery): boolean {
  return Boolean(
    query.q ||
      query.status ||
      query.assignedTo ||
      query.interest ||
      query.learnerType ||
      query.contactTime ||
      query.locale ||
      query.from ||
      query.to,
  )
}

/**
 * Vietnam is UTC+7 with no daylight saving, so a fixed offset is correct rather
 * than an approximation.
 *
 * This matters more than it looks. `received_at` is a `timestamptz`, and a
 * filter built from `new Date('2026-08-12')` would anchor to UTC midnight —
 * 07:00 in Hanoi — so "enquiries from today" would quietly omit every one
 * submitted between midnight and 7am, which for a form people fill in late at
 * night is a meaningful slice.
 */
export const BUSINESS_UTC_OFFSET = '+07:00'

/** Start of the given local day, as an absolute instant. */
export function startOfBusinessDay(date: string): Date {
  return new Date(`${date}T00:00:00.000${BUSINESS_UTC_OFFSET}`)
}

/** Start of the day AFTER the given one, for an exclusive upper bound. */
export function endOfBusinessDay(date: string): Date {
  const start = startOfBusinessDay(date)
  return new Date(start.getTime() + 24 * 60 * 60 * 1000)
}
