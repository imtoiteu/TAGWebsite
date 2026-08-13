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
 * ── The safe band ──────────────────────────────────────────────────────────
 *
 * The artwork is composed on a 64×64 square but is almost always shown in a
 * wide frame, and `preserveAspectRatio="slice"` crops to fill: a 16:9 cover
 * keeps only y ≈ 12–52 of the viewBox, discarding the top and bottom fifth.
 *
 * So every variant must put its subject inside roughly **y 14–50** and let the
 * linework run off the LEFT and RIGHT edges instead. Bleeding sideways reads as
 * a fragment of something larger; losing the top and bottom of a composition
 * that was centred on the square reads as a broken image. Check any new variant
 * at 16:9 and not just as a square.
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
    /**
     * A fan of concentric arcs swung from one corner.
     *
     * The radii deliberately run past the frame so that every arc crosses the
     * SAFE BAND described above. An earlier version anchored the whole family
     * at `y = 8` with radii topping out at 56, which put the anchor inside the
     * strip that a 16:9 cover crops away — the visible result was three short
     * strokes in one corner and an otherwise bare plate, indistinguishable from
     * an image that had failed to load. Radii stop short of 82: the far corner
     * of the cropped band sits ~82 units from the near corner, so anything
     * larger is drawn entirely outside the visible area.
     */
    const corners: [number, number][] = [
      [0, 0],
      [G, 0],
      [0, G],
      [G, G],
    ]
    const [cx, cy] = corners[Math.floor(next() * corners.length)]!
    const count = 5
    // Never the innermost or outermost — those hug a corner or graze the edge,
    // so the single magenta element would read as a stray mark.
    const hit = 1 + Math.floor(next() * (count - 2))
    const base = 14 + next() * 6
    for (let i = 0; i < count; i += 1) {
      const on = i === hit
      shapes.push(
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={base + i * 14}
          fill="none"
          strokeWidth={on ? 2.2 : 1.5}
          className={cn('stroke-current', on ? accent : i % 2 === 0 ? mid : soft)}
        />,
      )
    }
  } else if (pick === 'rings') {
    // Kept near the middle so the centre survives the crop, with the outermost
    // rings running off the edges — a ring family entirely inside the frame
    // reads as a diagram, not as artwork.
    const cx = 20 + next() * 24
    const cy = 26 + next() * 12
    const count = 5
    const hit = 1 + Math.floor(next() * (count - 1))
    for (let i = 0; i < count; i += 1) {
      shapes.push(
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={8 + i * 10}
          fill="none"
          strokeWidth={i === hit ? 2.2 : 1.5}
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
    //
    // Seven columns run the full width while the five rows stay inside the safe
    // band, so the scatter bleeds off the left and right edges — which reads as
    // a fragment of a larger field — but never loses its top or bottom row to
    // the crop. The floor on the probability keeps the sparse corner populated:
    // with the old 0.25 floor a low seed could empty most of the plate.
    const step = 9
    const cells: { x: number; y: number }[] = []
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 7; col += 1) {
        const bias = 1 - (row + col) / 11
        if (next() < 0.42 + bias * 0.5) cells.push({ x: -2 + col * step, y: 14 + row * step })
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
