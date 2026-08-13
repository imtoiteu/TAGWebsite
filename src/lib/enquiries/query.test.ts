import { describe, expect, it } from 'vitest'
import { enquiryListHref } from '@/lib/admin/routes'
import {
  endOfBusinessDay,
  hasActiveFilters,
  parseEnquiryQuery,
  startOfBusinessDay,
  UNASSIGNED,
} from './query'

describe('parseEnquiryQuery', () => {
  it('defaults to an unfiltered first page', () => {
    const query = parseEnquiryQuery({})
    expect(query).toMatchObject({ q: '', page: 1 })
    expect(query.status).toBeUndefined()
    expect(hasActiveFilters(query)).toBe(false)
  })

  it('reads every filter', () => {
    const query = parseEnquiryQuery({
      q: ' ielts ',
      status: 'contacted',
      assigned: UNASSIGNED,
      interest: 'course:ielts-foundation',
      learner: 'child',
      contactTime: 'evening',
      locale: 'en',
      from: '2026-01-01',
      to: '2026-01-31',
      page: '3',
    })

    expect(query).toEqual({
      q: 'ielts',
      status: 'contacted',
      assignedTo: UNASSIGNED,
      interest: 'course:ielts-foundation',
      learnerType: 'child',
      contactTime: 'evening',
      locale: 'en',
      from: '2026-01-01',
      to: '2026-01-31',
      page: 3,
    })
    expect(hasActiveFilters(query)).toBe(true)
  })

  /**
   * Parsing is total: a bad value is dropped, never rejected. A filter arrives
   * from a hand-edited or stale URL, and there is nothing the reader could do
   * about an error page except delete the parameter — so it is deleted for them.
   */
  it('drops unrecognised values instead of failing', () => {
    const query = parseEnquiryQuery({
      status: 'banana',
      learner: 'alien',
      contactTime: 'midnight',
      locale: 'fr',
      page: 'not-a-number',
    })
    expect(query.status).toBeUndefined()
    expect(query.learnerType).toBeUndefined()
    expect(query.contactTime).toBeUndefined()
    expect(query.locale).toBeUndefined()
    expect(query.page).toBe(1)
  })

  it('drops the removed spam status, which is no longer part of the funnel', () => {
    expect(parseEnquiryQuery({ status: 'spam' }).status).toBeUndefined()
  })

  it('clamps a nonsensical page number', () => {
    expect(parseEnquiryQuery({ page: '0' }).page).toBe(1)
    expect(parseEnquiryQuery({ page: '-4' }).page).toBe(1)
  })

  it('takes the first value when a parameter is repeated', () => {
    expect(parseEnquiryQuery({ status: ['enrolled', 'lost'] }).status).toBe('enrolled')
  })

  it('rejects dates that do not exist', () => {
    // The regex alone accepts this; `Date` would silently roll it to 2 March.
    expect(parseEnquiryQuery({ from: '2026-02-31' }).from).toBeUndefined()
    expect(parseEnquiryQuery({ from: '2026-13-01' }).from).toBeUndefined()
    expect(parseEnquiryQuery({ from: '26-01-01' }).from).toBeUndefined()
    expect(parseEnquiryQuery({ from: '2026-02-28' }).from).toBe('2026-02-28')
  })

  it('swaps a backwards date range rather than returning nothing', () => {
    const query = parseEnquiryQuery({ from: '2026-03-01', to: '2026-01-01' })
    expect(query.from).toBe('2026-01-01')
    expect(query.to).toBe('2026-03-01')
  })

  it('bounds the search term', () => {
    expect(parseEnquiryQuery({ q: 'x'.repeat(500) }).q).toHaveLength(120)
  })
})

/**
 * Vietnam is UTC+7. An enquiry submitted at 00:30 Hanoi time is 17:30 the
 * previous day in UTC, so a filter anchored to UTC midnight would place it in
 * the wrong day — and late-evening submissions are exactly when a contact form
 * gets used.
 */
describe('business day boundaries', () => {
  it('starts a day at midnight in Vietnam, not UTC', () => {
    expect(startOfBusinessDay('2026-08-12').toISOString()).toBe('2026-08-11T17:00:00.000Z')
  })

  it('ends a day at the start of the next one, so the range is inclusive', () => {
    expect(endOfBusinessDay('2026-08-12').toISOString()).toBe('2026-08-12T17:00:00.000Z')
  })

  it('places a just-after-midnight Hanoi submission inside its own day', () => {
    const submitted = new Date('2026-08-12T00:30:00+07:00')
    expect(submitted >= startOfBusinessDay('2026-08-12')).toBe(true)
    expect(submitted < endOfBusinessDay('2026-08-12')).toBe(true)
    // …and NOT in the previous day, which is what a UTC-anchored filter would do.
    expect(submitted < endOfBusinessDay('2026-08-11')).toBe(false)
  })
})

describe('enquiryListHref', () => {
  it('omits defaults so a plain list has a clean URL', () => {
    expect(enquiryListHref({ q: '', page: 1 })).toBe('/admin/enquiries')
  })

  it('round-trips through the parser', () => {
    const original = parseEnquiryQuery({
      q: 'nguyen',
      status: 'consulting',
      assigned: UNASSIGNED,
      learner: 'self',
      from: '2026-02-01',
      page: '2',
    })
    const href = enquiryListHref(original)
    const parsedBack = parseEnquiryQuery(
      Object.fromEntries(new URL(href, 'https://x.test').searchParams.entries()),
    )
    expect(parsedBack).toEqual(original)
  })

  it('keeps the page only when it is not the first', () => {
    expect(enquiryListHref({ page: 1, status: 'new' })).toBe('/admin/enquiries?status=new')
    expect(enquiryListHref({ page: 2, status: 'new' })).toBe('/admin/enquiries?status=new&page=2')
  })

  it('encodes values that would otherwise break the query string', () => {
    const href = enquiryListHref({ q: 'a&b=c', page: 1 })
    expect(href).toContain('q=a%26b%3Dc')
    expect(
      parseEnquiryQuery(Object.fromEntries(new URL(href, 'https://x.test').searchParams.entries()))
        .q,
    ).toBe('a&b=c')
  })
})
