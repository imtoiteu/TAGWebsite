import { cn } from '@/lib/cn'
import { headingId, parseProse } from '@/lib/prose'

/**
 * Renders an article body.
 *
 * The body format is an array of blocks where a leading marker selects the kind:
 * `## ` a heading, `> ` a pull quote, `- ` a list item (consecutive items merge
 * into one list), and anything else a paragraph. This deliberately avoids an MDX
 * pipeline: the content is prose, and MDX would add a build dependency, a
 * sanitisation surface and the ability for content to inject arbitrary
 * components — none of which is needed here.
 *
 * Because nothing is parsed as HTML, article text cannot inject markup.
 *
 * Headings carry stable ids derived from their text so the table of contents can
 * link to them. Vietnamese diacritics are stripped for the id, not the label.
 */
export function Prose({
  paragraphs,
  className,
}: {
  paragraphs: readonly string[]
  className?: string
}) {
  const blocks = parseProse(paragraphs)

  return (
    <div className={cn('flex flex-col', className)}>
      {blocks.map((block, index) => {
        switch (block.kind) {
          case 'heading':
            return (
              <h2
                key={index}
                id={headingId(block.text)}
                className="mt-14 font-serif text-h3 font-medium leading-snug text-ink-950 first:mt-0"
              >
                {block.text}
              </h2>
            )

          case 'quote':
            return (
              <blockquote
                key={index}
                className="mt-8 border-l-2 border-magenta-500 pl-6 font-serif text-lead italic leading-relaxed text-ink-800 first:mt-0 sm:pl-8"
              >
                {block.text}
              </blockquote>
            )

          case 'list':
            return (
              <ul key={index} className="mt-6 flex flex-col gap-3 first:mt-0">
                {block.items.map((item) => (
                  <li key={item} className="flex gap-3.5 text-body text-ink-700">
                    <span
                      aria-hidden="true"
                      className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-lilac-500"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )

          default:
            return (
              <p key={index} className="mt-6 text-body text-ink-700 first:mt-0">
                {block.text}
              </p>
            )
        }
      })}
    </div>
  )
}
