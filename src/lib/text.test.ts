import { describe, expect, it } from 'vitest'
import { digitsOnly, foldAscii, searchFold } from './text'
import { headingId } from './prose'

/**
 * Vietnamese folding.
 *
 * The `đ` cases are the ones that matter. It is the only Vietnamese letter with
 * no combining decomposition, so an implementation that only strips NFD marks
 * drops it silently — `Đại học` folds to `ai hoc`, and a staff member searching
 * `dai hoc` finds nothing while the data sits right there. That bug is invisible
 * in code review and obvious in a test.
 */
describe('foldAscii', () => {
  it('strips tone marks', () => {
    expect(foldAscii('Nguyễn Thị Hà')).toBe('Nguyen Thi Ha')
    expect(foldAscii('Trần Đình Ước')).toBe('Tran Dinh Uoc')
  })

  it('maps đ and Đ, which have no combining form', () => {
    expect(foldAscii('đại học')).toBe('dai hoc')
    expect(foldAscii('Đà Nẵng')).toBe('Da Nang')
    expect(foldAscii('đường')).toBe('duong')
  })

  it('handles every Vietnamese vowel with stacked diacritics', () => {
    expect(foldAscii('ạảãáàăằắẳẵặâầấẩẫậ')).toBe('aaaaaaaaaaaaaaaaa')
    expect(foldAscii('ữứửừựươ')).toBe('uuuuuuo')
  })

  it('leaves plain ASCII untouched', () => {
    expect(foldAscii('IELTS 7.0 (Academic)')).toBe('IELTS 7.0 (Academic)')
  })
})

describe('searchFold', () => {
  it('makes a folded needle match a folded haystack', () => {
    const haystack = searchFold('Nguyễn Văn An 0912345678 an@example.com')
    expect(haystack).toContain(searchFold('nguyen van an'))
    expect(haystack).toContain(searchFold('An@Example.com'))
  })

  it('collapses punctuation so it cannot break a name match', () => {
    expect(searchFold('Nguyễn  Văn.An')).toBe('nguyen van an')
    expect(searchFold('Hà—Nội')).toBe('ha noi')
  })

  it('strips LIKE wildcards, which is what makes the ILIKE patterns safe', () => {
    // The repository wraps this output in `%…%`. If `%` or `_` survived folding,
    // a search box would be able to inject wildcards into the pattern.
    expect(searchFold('100% _ok_')).toBe('100 ok')
    expect(searchFold('%%%')).toBe('')
  })

  it('trims to a stable form', () => {
    expect(searchFold('   ')).toBe('')
    expect(searchFold('  An  ')).toBe('an')
  })
})

describe('digitsOnly', () => {
  it('normalises how people read a phone number back', () => {
    expect(digitsOnly('0912 345 678')).toBe('0912345678')
    expect(digitsOnly('+84 912.345.678')).toBe('84912345678')
    expect(digitsOnly('(028) 3822 1234')).toBe('02838221234')
  })

  it('returns empty for text with no digits', () => {
    expect(digitsOnly('Nguyễn')).toBe('')
  })
})

describe('headingId shares the folder', () => {
  // Both call sites must agree, which is the reason `foldAscii` was extracted.
  it('produces ASCII slugs for Vietnamese headings', () => {
    expect(headingId('Một lớp có bao nhiêu học viên?')).toBe('mot-lop-co-bao-nhieu-hoc-vien')
    expect(headingId('Đầu vào và đầu ra')).toBe('dau-vao-va-dau-ra')
  })

  it('falls back rather than emitting an invalid fragment', () => {
    expect(headingId('!!!')).toBe('section')
  })
})
