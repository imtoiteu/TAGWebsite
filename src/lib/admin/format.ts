/**
 * Date and time formatting for the portal.
 *
 * Everything is rendered in `Asia/Ho_Chi_Minh` and Vietnamese, explicitly, on
 * both sides. Leaving the time zone to the runtime means a server in `iad1`
 * renders "18:42 yesterday" for an enquiry a Hanoi colleague received this
 * morning — and if a client component ever re-renders the same value, the two
 * disagree and React reports a hydration mismatch. Pinning it removes both
 * problems and makes the displayed time mean one thing for everyone.
 */

const TIME_ZONE = 'Asia/Ho_Chi_Minh'
const LOCALE = 'vi-VN'

const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const timeFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export function formatDateTime(value: Date): string {
  return dateTimeFormat.format(value)
}

export function formatDate(value: Date): string {
  return dateFormat.format(value)
}

export function formatTime(value: Date): string {
  return timeFormat.format(value)
}

/** `YYYY-MM-DD` in Vietnam time — the form the date filters use. */
export function toBusinessDateInput(value: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(value)
  return parts
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60 * 1000],
  ['month', 30 * 24 * 60 * 60 * 1000],
  ['day', 24 * 60 * 60 * 1000],
  ['hour', 60 * 60 * 1000],
  ['minute', 60 * 1000],
]

const relativeFormat = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })

/**
 * "3 giờ trước".
 *
 * Server-rendered, so it is accurate as of the render rather than continuously
 * live. That is fine where it is used — a dashboard read at a glance — but it
 * is why every list shows the absolute time as well, and never relative alone.
 */
export function formatRelative(value: Date, now: Date = new Date()): string {
  const diff = value.getTime() - now.getTime()
  const magnitude = Math.abs(diff)

  for (const [unit, ms] of UNITS) {
    if (magnitude >= ms) return relativeFormat.format(Math.round(diff / ms), unit)
  }
  return 'vừa xong'
}
