import { cn } from '@/lib/cn'

/**
 * Generated cover artwork.
 *
 * The site needs imagery — a page of nothing but type and rules reads as
 * unfinished next to any competitor — but TAG has no photography, and the
 * obvious shortcut is dishonest: a stock photo of a classroom on a course page
 * asserts that this is TAG's classroom, and a stock portrait beside a teacher's
 * name asserts that this is that teacher. Those are claims, not decoration.
 *
 * So the imagery is generated instead: line drawings built from the same
 * vocabulary as the mark — a lavender field, geometry on its 64-unit grid, and
 * exactly one magenta element — seeded from the entity's id, so every course,
 * article and teacher gets a stable, distinctive cover that is unmistakably
 * TAG's and claims nothing.
 *
 * The shapes are deliberately **linework rather than filled bars**. An earlier
 * version drew stacked rectangles and every card looked like a loading skeleton
 * — which is the single worst thing generated artwork can read as, because it
 * tells the visitor the page has failed rather than that it is designed.
 *
 * Replace this wholesale the day real photography exists. Every call site takes
 * a `seed` and a `className` and nothing else, so that is a component swap.
 */

/**
 * FNV-1a. Any stable string→int hash would do; the requirement is only that a
 * given id always produces the same artwork, across locales and across builds,
 * so a cover does not change when unrelated content is edited.
 */
function hash(seed: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** A small deterministic sequence from one seed. */
function sequence(seed: string): () => number {
  let state = hash(seed) || 1
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    state >>>= 0
    return state / 0xffffffff
  }
}

const variants = ['arc', 'rings', 'weave', 'field'] as const
export type MotifVariant = (typeof variants)[number]

const G = 64

export function Motif({
  seed,
  variant,
  className,
  tone = 'light',
  showField = true,
}: {
  seed: string
  /** Chosen from the seed unless pinned — pin it when a set needs to differ. */
  variant?: MotifVariant
  className?: string
  tone?: 'light' | 'dark'
  /**
   * Drops the background rectangle, leaving only the linework. Used where the
   * motif is a backdrop bleeding off a section edge rather than a cover sitting
   * in a frame.
   */
  showField?: boolean
}) {
  const next = sequence(seed)
  const pick = variant ?? (variants[Math.floor(next() * variants.length)] as MotifVariant)

  const field = tone === 'dark' ? 'text-lilac-950' : 'text-lilac-100'
  const soft = tone === 'dark' ? 'text-lilac-800' : 'text-lilac-300'
  const mid = tone === 'dark' ? 'text-lilac-700' : 'text-lilac-400'
  const accent = 'text-magenta-600'

  // One magenta element per motif. The accent is a *line*, never a block: at
  // cover size a filled magenta rectangle is the largest accent field on the
  // page, which is exactly what the palette is built to avoid.
  const shapes: React.ReactNode[] = []

  if (pick === 'arc') {
    const count = 5
    const hit = 1 + Math.floor(next() * (count - 1))
    const ox = -6 + next() * 10
    for (let i = 0; i < count; i += 1) {
      const r = 16 + i * 10
      const on = i === hit
      shapes.push(
        <path
          key={i}
          d={`M ${ox} ${8 + r} A ${r} ${r} 0 0 1 ${ox + r} 8`}
          fill="none"
          strokeWidth={on ? 2 : 1.5}
          className={cn('stroke-current', on ? accent : i % 2 === 0 ? mid : soft)}
        />,
      )
    }
  } else if (pick === 'rings') {
    const cx = 22 + next() * 20
    const cy = 22 + next() * 20
    const count = 4
    const hit = Math.floor(next() * count)
    for (let i = 0; i < count; i += 1) {
      shapes.push(
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={7 + i * 8.5}
          fill="none"
          strokeWidth={i === hit ? 2 : 1.5}
          className={cn('stroke-current', i === hit ? accent : i % 2 === 0 ? mid : soft)}
        />,
      )
    }
    shapes.push(<circle key="dot" cx={cx} cy={cy} r={2.4} className={cn('fill-current', accent)} />)
  } else if (pick === 'weave') {
    const count = 14
    const hit = 2 + Math.floor(next() * (count - 4))
    const slope = next() > 0.5 ? 1 : -1
    for (let i = 0; i < count; i += 1) {
      const offset = -28 + i * 7
      const y1 = slope > 0 ? offset : G - offset
      const y2 = slope > 0 ? offset + G : -offset
      shapes.push(
        <line
          key={i}
          x1={-4}
          y1={y1}
          x2={G + 4}
          y2={y2}
          strokeWidth={i === hit ? 2 : 1.2}
          className={cn('stroke-current', i === hit ? accent : i % 3 === 0 ? mid : soft)}
        />,
      )
    }
  } else {
    // A scatter of small open squares on the mark's own grid, thinning out
    // across the diagonal. One is filled, in the accent.
    const step = 9
    const cells: { x: number; y: number }[] = []
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 6; col += 1) {
        const bias = 1 - (row + col) / 12
        if (next() < 0.25 + bias * 0.6) cells.push({ x: 6 + col * step, y: 6 + row * step })
      }
    }
    const hit = Math.floor(next() * Math.max(cells.length, 1))
    cells.forEach((cell, i) => {
      const on = i === hit
      shapes.push(
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width={6}
          height={6}
          fill={on ? 'currentColor' : 'none'}
          strokeWidth={1.5}
          className={cn(on ? 'fill-current stroke-current' : 'stroke-current', on ? accent : i % 2 === 0 ? mid : soft)}
        />,
      )
    })
  }

  return (
    <svg
      viewBox={`0 0 ${G} ${G}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn('block', className)}
    >
      {showField ? <rect width={G} height={G} className={cn('fill-current', field)} /> : null}
      {shapes}
    </svg>
  )
}
