import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Tone = 'active' | 'planned' | 'notice' | 'neutral' | 'accent'

/**
 * Badge tones are deliberately NOT the brand accent.
 *
 * Magenta means "you can act on this" everywhere else on the site, so a magenta
 * status badge would read as a button. Status therefore uses the feedback ramps
 * — green for operating, amber for opening soon, lavender for in development —
 * which keeps the accent scarce and keeps the two meanings from colliding.
 *
 * `accent` exists for genuine brand emphasis (not status) and is used sparingly.
 */
const tones: Record<Tone, string> = {
  active: 'bg-success-50 text-success-700',
  notice: 'bg-warning-50 text-warning-900',
  planned: 'bg-lilac-100 text-lilac-800',
  neutral: 'bg-ink-100 text-ink-700',
  accent: 'bg-magenta-50 text-magenta-700',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
  /** Renders a small dot before the label — used for enrolment status. */
  dot = false,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
  dot?: boolean
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        tones[tone],
        className,
      )}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn(
            'size-1.5 rounded-full',
            tone === 'active' ? 'bg-success-600' : 'bg-current opacity-50',
          )}
        />
      ) : null}
      {children}
    </span>
  )
}
