import { describe, expect, it } from 'vitest'
import { CSV_BOM, escapeCsvCell, toCsv, toCsvRow } from './csv'

describe('escapeCsvCell', () => {
  it('leaves ordinary values alone', () => {
    expect(escapeCsvCell('Nguyễn Văn An')).toBe('Nguyễn Văn An')
    expect(escapeCsvCell('0912345678')).toBe('0912345678')
  })

  it('quotes values containing a delimiter, quote or newline', () => {
    expect(escapeCsvCell('Hà Nội, Việt Nam')).toBe('"Hà Nội, Việt Nam"')
    expect(escapeCsvCell('line one\nline two')).toBe('"line one\nline two"')
    expect(escapeCsvCell('he said "hi"')).toBe('"he said ""hi"""')
  })

  /**
   * Every cell in this export is text a stranger typed into a public form. A
   * value starting `=`, `+`, `-` or `@` is executed as a formula by Excel and
   * Google Sheets when the file is opened — so a submitted name can exfiltrate a
   * colleague's spreadsheet or plant a link. OWASP calls this CSV injection.
   */
  describe('formula injection', () => {
    const dangerous = [
      '=1+1',
      '=HYPERLINK("https://evil.example","Click")',
      '+1234',
      '-1+1',
      '@SUM(A1:A9)',
      '\t=cmd',
      '\r=cmd',
    ]

    for (const value of dangerous) {
      it(`neutralises ${JSON.stringify(value)}`, () => {
        const escaped = escapeCsvCell(value)
        // Prefixed with an apostrophe, so a spreadsheet reads it as text. The
        // cell may then also be quoted, which is why this is not a `startsWith`.
        expect(escaped.replace(/^"/, '')).toMatch(/^'/)
      })
    }

    it('does not mangle a value that merely contains an equals sign', () => {
      expect(escapeCsvCell('a=b')).toBe('a=b')
    })

    it('still quotes a neutralised value that also contains a comma', () => {
      expect(escapeCsvCell('=a,b')).toBe('"\'=a,b"')
    })
  })
})

describe('toCsvRow', () => {
  it('renders null and undefined as empty cells', () => {
    expect(toCsvRow(['a', null, undefined, 'b'])).toBe('a,,,b')
  })
})

describe('toCsv', () => {
  /**
   * Excel does not sniff UTF-8; without the BOM it decodes as the system
   * codepage and every Vietnamese name in the file arrives corrupted.
   */
  it('starts with a UTF-8 BOM', () => {
    expect(toCsv([['a']]).startsWith(CSV_BOM)).toBe(true)
    expect(CSV_BOM).toBe('\uFEFF')
  })

  it('uses CRLF line endings, per RFC 4180', () => {
    expect(toCsv([['a'], ['b']])).toBe(`${CSV_BOM}a\r\nb\r\n`)
  })

  it('keeps a leading zero on a phone number recoverable', () => {
    // The cell is emitted verbatim; the BOM plus text import is what stops a
    // spreadsheet turning 0912345678 into 912345678.
    expect(toCsv([['0912345678']])).toContain('0912345678')
  })

  it('round-trips a realistic row', () => {
    const csv = toCsv([
      ['Thời điểm gửi', 'Họ tên', 'Nội dung'],
      ['12/08/2026 09:14', 'Nguyễn Thị Hà', 'Muốn học IELTS, mục tiêu 6.5.\nGọi buổi tối nhé.'],
    ])
    expect(csv).toContain('Nguyễn Thị Hà')
    expect(csv).toContain('"Muốn học IELTS, mục tiêu 6.5.\nGọi buổi tối nhé."')
  })
})
