import { cn } from '@/lib/cn'
import { brand, mark } from '@/lib/brand'

/**
 * The TAG mark — a serif T with the accent rule beneath it.
 *
 * Geometry comes from `lib/brand`, never from here, so the browser version, the
 * SVG on disk and the generated PNG icons are the same shape by construction.
 * Colour comes from Tailwind classes rather than resolved hex values, so the
 * mark follows the palette automatically.
 *
 * `tile` is the filled variant the favicon is cut from: a solid rounded square
 * survives being scaled to 16px and holds against both light and dark browser
 * chrome, where a floating letterform would disappear.
 *
 * Decorative by default — the lockup next to it carries the accessible name. Pass
 * a `title` only when the mark stands alone.
 */
export function BrandMark({
  variant = 'plain',
  className,
  title,
}: {
  variant?: 'plain' | 'tile'
  className?: string
  title?: string
}) {
  const isTile = variant === 'tile'
  const letter = isTile ? 'fill-surface' : 'fill-ink-950'

  return (
    <svg
      viewBox={`0 0 ${mark.grid} ${mark.grid}`}
      className={cn('shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : 'true'}
      aria-label={title}
    >
      {isTile ? (
        <rect
          width={mark.grid}
          height={mark.grid}
          rx={mark.tileRadius}
          className="fill-ink-950"
        />
      ) : null}
      {mark.letter.map((r) => (
        <rect
          key={`${r.x}-${r.y}-${r.w}-${r.h}`}
          x={r.x}
          y={r.y}
          width={r.w}
          height={r.h}
          className={letter}
        />
      ))}
      <rect
        x={mark.rule.x}
        y={mark.rule.y}
        width={mark.rule.w}
        height={mark.rule.h}
        className="fill-magenta-600"
      />
      {title ? <title>{brand.wordmark}</title> : null}
    </svg>
  )
}
