/**
 * Vietnamese text folding.
 *
 * Vietnamese stacks diacritics that Unicode encodes as combining marks, so
 * decomposing to NFD and dropping the marks turns `Nguyễn` into `Nguyen`. The
 * one letter that does NOT decompose is `đ` — it is a distinct codepoint with no
 * combining form — so it is mapped explicitly. Without that line every folded
 * string containing it silently loses the letter, and `Đại` would fold to `ai`.
 *
 * This matters in two places that must agree: heading anchors (`lib/prose.ts`)
 * and enquiry search (`lib/enquiries/*`). A staff member searching `dai hoc`
 * has to find `Đại học`, and they only will if the text stored in the database
 * and the text typed into the search box went through exactly the same
 * transformation. Two similar-but-separate implementations is how that breaks,
 * so there is one.
 */

/** Strips Vietnamese diacritics, leaving the base ASCII letters. */
export function foldAscii(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
}

/**
 * The form used for free-text search, on both sides of the comparison.
 *
 * Lowercased, folded, and with every run of non-alphanumeric characters
 * collapsed to a single space — so `Nguyễn  Văn.A` and `nguyen van a` are the
 * same string, and punctuation in a message body cannot break a name match.
 */
export function searchFold(text: string): string {
  return foldAscii(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * Digits only, for phone matching.
 *
 * Phone numbers are stored with separators already stripped by the lead schema,
 * but people search the way they read a number back — `0912 345 678`. Reducing
 * both sides to digits makes those match without a special case in the query.
 */
export function digitsOnly(text: string): string {
  return text.replace(/\D+/g, '')
}
