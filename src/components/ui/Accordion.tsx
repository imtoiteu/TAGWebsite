import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * FAQ disclosure built on native `<details>`/`<summary>`.
 *
 * This is deliberately not a JS accordion. The native element is already
 * keyboard operable, exposes the right role and expanded state to assistive
 * technology, is findable by in-page browser search when closed in supporting
 * browsers, and costs zero client JavaScript. A custom implementation would add
 * bundle weight and a class of a11y bugs in exchange for nothing that matters
 * here.
 */
export function Accordion({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('divide-y divide-border border-y border-border', className)}>{children}</div>
}

export function AccordionItem({
  question,
  children,
  defaultOpen = false,
}: {
  question: string
  children: ReactNode
  defaultOpen?: boolean
}) {
  return (
    <details className="group" open={defaultOpen}>
      <summary
        className={cn(
          'flex cursor-pointer list-none items-start justify-between gap-6 py-5',
          'text-left font-sans text-base font-semibold text-ink-900',
          'hover:text-magenta-700 [&::-webkit-details-marker]:hidden',
        )}
      >
        <span>{question}</span>
        <span
          aria-hidden="true"
          className={cn(
            'relative mt-1 size-5 shrink-0 rounded-full border border-ink-300',
            'transition-colors group-hover:border-magenta-500',
          )}
        >
          {/* A plus that loses its vertical stroke when open, becoming a minus. */}
          <span className="absolute left-1/2 top-1/2 h-px w-2.5 -translate-x-1/2 -translate-y-1/2 bg-current" />
          <span
            className={cn(
              'absolute left-1/2 top-1/2 h-2.5 w-px -translate-x-1/2 -translate-y-1/2 bg-current',
              'transition-transform duration-200 ease-[var(--ease-out-soft)]',
              'group-open:scale-y-0',
            )}
          />
        </span>
      </summary>
      <div className="pb-6 pr-10 text-ink-600 leading-relaxed">{children}</div>
    </details>
  )
}
