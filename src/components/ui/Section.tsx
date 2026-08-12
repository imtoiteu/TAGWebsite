import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Tone = 'canvas' | 'surface' | 'sunk' | 'ink'

/**
 * Page rhythm runs across three light values plus one dark.
 *
 * `canvas` is the page itself — the light lavender the body is painted in.
 * `surface` is a white band, used for text-only sections so the page is not one
 * unbroken field of lavender. `sunk` is a deeper lavender band. White cards read
 * correctly on `canvas` and `sunk` but would disappear on `surface`, so a
 * section holding cards must not use `surface`.
 */
const tones: Record<Tone, string> = {
  canvas: 'bg-canvas text-ink-800',
  surface: 'bg-surface text-ink-800',
  sunk: 'bg-canvas-deep text-ink-800',
  /**
   * Dark sections carry `on-dark`, which switches the global focus ring to
   * magenta-300 — magenta-600 measures only 3.03:1 against ink-900.
   */
  ink: 'on-dark bg-lilac-900 text-lilac-200',
}

const spacings = {
  default: 'py-16 sm:py-24',
  tight: 'py-12 sm:py-16',
  loose: 'py-20 sm:py-32',
} as const

export function Section({
  children,
  tone = 'canvas',
  spacing = 'default',
  className,
  id,
  as: Tag = 'section',
  'aria-labelledby': ariaLabelledBy,
}: {
  children: ReactNode
  tone?: Tone
  spacing?: keyof typeof spacings
  className?: string
  id?: string
  as?: 'section' | 'div' | 'article'
  'aria-labelledby'?: string
}) {
  return (
    <Tag
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn(tones[tone], spacings[spacing], className)}
    >
      {children}
    </Tag>
  )
}

/**
 * A section's heading block: a short magenta rule, a small accent eyebrow, a
 * serif title and an optional lede. Used consistently so every section on the
 * site announces itself the same way.
 *
 * The eyebrow rule is one of the few places the accent appears outside an
 * interactive element — it is 8px wide, which is the point.
 */
export function SectionHeading({
  eyebrow,
  title,
  lede,
  id,
  align = 'start',
  tone = 'light',
  className,
}: {
  eyebrow?: string
  title: string
  lede?: string
  id?: string
  align?: 'start' | 'center'
  tone?: 'light' | 'dark'
  className?: string
}) {
  const isDark = tone === 'dark'
  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        align === 'center' && 'items-center text-center',
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            'flex items-center gap-3 text-overline font-semibold uppercase',
            isDark ? 'text-magenta-300' : 'text-magenta-700',
          )}
        >
          <span aria-hidden="true" className="h-px w-8 bg-current opacity-60" />
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className={cn('text-h2 font-medium', isDark ? 'text-white' : 'text-ink-950')}
      >
        {title}
      </h2>
      {lede ? (
        <p
          className={cn(
            'text-lead max-w-2xl',
            align === 'center' && 'mx-auto',
            isDark ? 'text-lilac-200' : 'text-ink-600',
          )}
        >
          {lede}
        </p>
      ) : null}
    </div>
  )
}
