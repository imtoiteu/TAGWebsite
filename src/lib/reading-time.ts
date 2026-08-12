/**
 * Estimates reading time in minutes.
 *
 * Uses 200 words per minute, a conservative figure for considered prose. The
 * "## " heading markers are stripped so they do not inflate the count.
 * Vietnamese and English are counted the same way; the difference in word
 * density between them is well inside the rounding error of an estimate that
 * only ever gets displayed to the nearest minute.
 */
export function readingTimeMinutes(paragraphs: readonly string[]): number {
  const words = paragraphs
    .map((p) => p.replace(/^##\s+/, ''))
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length

  return Math.max(1, Math.round(words / 200))
}
