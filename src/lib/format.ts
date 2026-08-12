import { localeTags, type Locale } from './i18n/config'

/**
 * Formats an ISO date (`YYYY-MM-DD`) for display.
 *
 * The date is parsed as UTC and formatted in UTC. Without pinning the time
 * zone, a date rendered on the server and re-rendered on a client in a
 * different zone can differ by a day, producing a hydration mismatch.
 */
export function formatDate(iso: string, locale: Locale): string {
  const date = new Date(`${iso}T00:00:00Z`)
  return new Intl.DateTimeFormat(localeTags[locale], {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

/** Formats a VND amount, e.g. 3200000 -> "3.200.000 ₫". */
export function formatVnd(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(localeTags[locale], {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount)
}
