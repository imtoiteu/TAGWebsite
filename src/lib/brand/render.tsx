import type { CSSProperties, ReactElement } from 'react'
import { mark, type MarkRect } from './index'
import { brandColors } from './palette.generated'

/**
 * Renders the mark for Satori (`next/og`), which backs the PNG icon routes and
 * the social card.
 *
 * Satori implements a subset of SVG and does not resolve CSS variables, so the
 * mark is rebuilt here as absolutely-positioned boxes using the *same* geometry
 * object and the *same* resolved palette as everywhere else. It is a second
 * renderer for one definition, not a second definition.
 *
 * `tile`  — ink square, letterform knocked out. The favicon.
 * `plain` — transparent, ink letterform. For light surfaces.
 */
export function MarkImage({
  size,
  variant = 'tile',
  radius,
}: {
  size: number
  variant?: 'tile' | 'plain'
  /**
   * Overrides the tile's corner radius. Pass `0` for the Apple touch icon: iOS
   * applies its own mask and treats transparency as black, so rounding it here
   * as well leaves the corners looking bitten.
   */
  radius?: number
}): ReactElement {
  const scale = size / mark.grid
  const isTile = variant === 'tile'

  const box = ({ x, y, w, h }: MarkRect, fill: string): CSSProperties => ({
    position: 'absolute',
    left: x * scale,
    top: y * scale,
    width: w * scale,
    height: h * scale,
    backgroundColor: fill,
  })

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: size,
        height: size,
        backgroundColor: isTile ? brandColors.ink : 'transparent',
        borderRadius: isTile ? (radius ?? mark.tileRadius * scale) : 0,
      }}
    >
      {mark.letter.map((r) => (
        <div
          key={`${r.x}-${r.y}-${r.w}-${r.h}`}
          style={box(r, isTile ? brandColors.onInk : brandColors.ink)}
        />
      ))}
      <div style={box(mark.rule, brandColors.accent)} />
    </div>
  )
}
