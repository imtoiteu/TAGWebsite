/**
 * The article body mini-format.
 *
 * Content is authored as an array of strings. A leading marker selects the block
 * kind; everything else is a paragraph:
 *
 *   '## Heading'    a section heading
 *   '> Quotation'   a pull quote
 *   '- Item'        a list item; consecutive items become one list
 *   'Text…'         a paragraph
 *
 * Parsing lives here rather than in the component so the table of contents and
 * the rendered body derive their headings from exactly the same pass — a TOC
 * built by a second, slightly different scan is a link that silently 404s
 * in-page.
 *
 * There is no image block. Adding syntax with no asset pipeline behind it and no
 * real images to test against would ship unverified code; when TAG has artwork,
 * add a `figure` block here and a case in `Prose`.
 */
export type ProseBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'quote'; text: string }
  | { kind: 'list'; items: string[] }

export function parseProse(paragraphs: readonly string[]): ProseBlock[] {
  const blocks: ProseBlock[] = []

  for (const raw of paragraphs) {
    if (raw.startsWith('## ')) {
      blocks.push({ kind: 'heading', text: raw.slice(3).trim() })
      continue
    }
    if (raw.startsWith('> ')) {
      blocks.push({ kind: 'quote', text: raw.slice(2).trim() })
      continue
    }
    if (raw.startsWith('- ')) {
      const item = raw.slice(2).trim()
      const last = blocks[blocks.length - 1]
      if (last?.kind === 'list') last.items.push(item)
      else blocks.push({ kind: 'list', items: [item] })
      continue
    }
    blocks.push({ kind: 'paragraph', text: raw })
  }

  return blocks
}

/** The headings of an article body, in order, for a table of contents. */
export function proseHeadings(paragraphs: readonly string[]): { id: string; text: string }[] {
  return parseProse(paragraphs)
    .filter((block): block is Extract<ProseBlock, { kind: 'heading' }> => block.kind === 'heading')
    .map((block) => ({ id: headingId(block.text), text: block.text }))
}

/**
 * A URL-safe id for a heading.
 *
 * Vietnamese is decomposed and stripped of combining marks so `Một lớp có bao
 * nhiêu học viên?` becomes `mot-lop-co-bao-nhieu-hoc-vien`. `đ` has no combining
 * form and is mapped explicitly — without that line, every id containing it
 * would silently lose the letter.
 */
export function headingId(text: string): string {
  const ascii = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')

  const slug = ascii
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  // A heading of nothing but punctuation would otherwise produce an empty id,
  // which is not a valid fragment target.
  return slug || 'section'
}
