import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Tone = 'canvas' | 'surface' | 'sunk' | 'tint' | 'ink'

/**
 * Page rhythm runs across four light values plus one dark.
 *
 * `canvas` is the page itself — the warm cream the body is painted in.
 * `surface` is a white band, used for text-only sections so the page is not one
 * unbroken field of cream. `sunk` is a deeper, warmer band and `tint` a cool
 * lavender one; alternating warm and cool bands is what keeps a long page from
 * reading as a single scroll, and is the main rhythm device borrowed from the
 * reference.
 *
 * White cards read correctly on `canvas`, `sunk` and `tint` but would disappear
 * on `surface`, so a section holding cards must not use `surface`.
 */
const tones: Record<Tone, string> = {
  canvas: 'bg-canvas text-ink-800',
  surface: 'bg-surface text-ink-800',
  sunk: 'bg-canvas-deep text-ink-800',
  tint: 'bg-canvas-tint text-ink-800',
  /**
   * Dark sections carry `on-dark`, which switches the global focus ring to
   * magenta-300 — magenta-600 measures only 3.03:1 against ink-900.
   *
   * `mesh-ink` sets background-*image* only, so it composes with the flat
   * near-black rather than replacing it. Applied here rather than at each call
   * site so every dark band on the site gets it: a full-bleed flat black band
   * is the one place a warm page suddenly goes dead, and there are five of
   * them across the site.
   *
   * The class is `mesh-ink`, not `bg-mesh-ink`, and that matters: `cn()` runs
   * tailwind-merge, which would treat a `bg-`-prefixed custom class as a
   * conflict with `bg-lilac-950` and silently drop the colour. See globals.css.
   */
  ink: 'on-dark bg-lilac-950 mesh-ink text-lilac-200',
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
 * A small pill label. Replaces the baseline's rule-plus-caption eyebrow.
 *
 * The rule version was quiet and precise; this is louder and locates the
 * section faster when scrolling. `tone` lets a section adopt its area's colour
 * so the eyebrow also says *which part of the company* you are looking at.
 */
const eyebrowTones = {
  brand: 'bg-magenta-100 text-magenta-800',
  gold: 'bg-gold-100 text-gold-800',
  teal: 'bg-teal-100 text-teal-800',
  indigo: 'bg-indigo-100 text-indigo-800',
  lilac: 'bg-lilac-100 text-lilac-800',
  dark: 'bg-white/12 text-gold-200',
} as const

export type EyebrowTone = keyof typeof eyebrowTones

export function Eyebrow({
  children,
  tone = 'brand',
  className,
}: {
  children: ReactNode
  tone?: EyebrowTone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5',
        'text-overline font-bold uppercase',
        eyebrowTones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/**
 * A highlighter stroke behind a phrase, for the one or two words in a headline
 * that carry its meaning.
 *
 * Drawn as a separate absolutely-positioned span rather than a
 * `background-image` on the text, so it can animate its width without touching
 * the text's own rendering — and so it sits *behind* the glyphs, including
 * behind Vietnamese descenders, instead of clipping them.
 *
 * `aria-hidden` on the stroke: it is decoration, and the word is already read.
 */
export function Marked({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('relative inline-block', className)}>
      <span className="relative z-10">{children}</span>
      <span
        aria-hidden="true"
        className="absolute inset-x-[-0.14em] bottom-[0.04em] z-0 h-[0.34em] origin-left
                   animate-[var(--animate-draw-mark)] rounded-full bg-gold-300/75"
      />
    </span>
  )
}

/**
 * A section's heading block: an eyebrow pill, a heavy sans title and an
 * optional lede. Used consistently so every section announces itself the same
 * way.
 */
export function SectionHeading({
  eyebrow,
  eyebrowTone,
  title,
  lede,
  id,
  align = 'start',
  tone = 'light',
  className,
}: {
  eyebrow?: string
  eyebrowTone?: EyebrowTone
  title: ReactNode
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
        <Eyebrow tone={eyebrowTone ?? (isDark ? 'dark' : 'brand')}>{eyebrow}</Eyebrow>
      ) : null}
      <h2 id={id} className={cn('text-h2', isDark ? 'text-white' : 'text-ink-950')}>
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
