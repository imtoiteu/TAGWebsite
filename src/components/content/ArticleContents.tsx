import { cn } from '@/lib/cn'

/**
 * In-article table of contents.
 *
 * Rendered only when an article has enough sections to need one (see
 * `MIN_HEADINGS` at the call site) and only where there is a rail to put it in —
 * below `xl` it would push the first paragraph off the screen, which costs more
 * than it gives.
 *
 * Plain anchors, no scroll-spy. Highlighting the current section needs an
 * IntersectionObserver, client JavaScript on an otherwise static page, and a
 * decision about what "current" means when two headings share the viewport. The
 * links work, `:target` scroll-margin clears the sticky header, and the browser
 * handles the rest.
 */
export function ArticleContents({
  headings,
  label,
  className,
}: {
  headings: { id: string; text: string }[]
  label: string
  className?: string
}) {
  if (headings.length === 0) return null

  return (
    <nav aria-labelledby="article-contents" className={cn(className)}>
      <h2
        id="article-contents"
        className="font-sans text-overline font-semibold uppercase text-ink-500"
      >
        {label}
      </h2>
      <ol className="mt-4 flex flex-col border-l border-border">
        {headings.map((heading, index) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className="-ml-px flex gap-3 border-l border-transparent py-2 pl-4 text-sm leading-snug text-ink-600 transition-colors hover:border-magenta-600 hover:text-magenta-800"
            >
              <span aria-hidden="true" className="font-mono text-xs text-ink-500">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{heading.text}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
