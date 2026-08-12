import { cn } from '@/lib/cn'
import { brand } from '@/lib/brand'

/**
 * The TAG wordmark and lockup.
 *
 * Set in live type rather than converted to outlines. That is a deliberate
 * choice while the identity is provisional: the descriptor carries Vietnamese
 * diacritics that should stay real text for screen readers and for selection,
 * and flattening someone else's typeface into paths is not ours to distribute.
 * When a commissioned logo arrives it replaces this component's internals —
 * `Header` and `Footer` call `<BrandLockup>` and know nothing else.
 *
 * The mark is deliberately **not** part of the lockup. Pairing a "T" tile with
 * the word "TAG" reads as "T TAG"; the mark's job is the small sizes the
 * wordmark cannot survive — favicon, app icon, share card.
 */
const sizes = {
  sm: { word: 'text-xl', rule: 'h-[2px] w-3 -bottom-1', descriptor: 'text-[0.625rem]' },
  md: { word: 'text-2xl', rule: 'h-[2px] w-3.5 -bottom-1', descriptor: 'text-[0.6875rem]' },
  lg: { word: 'text-4xl', rule: 'h-[3px] w-5 -bottom-1.5', descriptor: 'text-xs' },
} as const

export function BrandLockup({
  tone = 'light',
  size = 'md',
  showDescriptor = true,
  className,
}: {
  tone?: 'light' | 'dark'
  size?: keyof typeof sizes
  /** Hidden below `sm` regardless, where there is no room for it. */
  showDescriptor?: boolean
  className?: string
}) {
  const isDark = tone === 'dark'
  const s = sizes[size]

  return (
    <span className={cn('inline-flex items-baseline gap-2', className)}>
      <span
        className={cn(
          'relative font-serif font-semibold leading-none tracking-[-0.03em]',
          s.word,
          isDark ? 'text-white' : 'text-ink-950',
        )}
      >
        {brand.wordmark}
        {/* The accent at its smallest. This rule is the whole identity: the mark
            repeats it under a single letter, and the site repeats it under every
            section eyebrow. */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute right-0',
            s.rule,
            isDark ? 'bg-magenta-300' : 'bg-magenta-600',
          )}
        />
      </span>
      {showDescriptor ? (
        <span
          className={cn(
            'hidden font-medium uppercase leading-none tracking-[0.14em] sm:inline',
            s.descriptor,
            isDark ? 'text-lilac-300' : 'text-ink-500',
          )}
        >
          {brand.descriptor}
        </span>
      ) : null}
    </span>
  )
}
