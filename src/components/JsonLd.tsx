/**
 * Emits a JSON-LD block.
 *
 * `<` is escaped to `<` so a stray `</script>` inside content can never
 * break out of the script element — the standard XSS vector for inlined JSON.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
