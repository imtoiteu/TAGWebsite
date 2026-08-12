import { ImageResponse } from 'next/og'
import { MarkImage } from '@/lib/brand/render'

/**
 * PNG favicon.
 *
 * The scalable `/brand/favicon/icon.svg` is what modern browsers use; this is
 * the fallback for the ones that do not accept an SVG favicon, and the size
 * search engines and link unfurlers tend to ask for.
 *
 * 48px rather than 32: browsers downscale cleanly, and the mark's 5-unit accent
 * rule is a hair under two device pixels at 32.
 *
 * Like `opengraph-image`, this lives outside `[locale]` and is **exempted from
 * the locale proxy** — a rewrite to `/vi/icon` would 404 — and is referenced
 * explicitly from `lib/seo.ts` rather than relying on file-convention
 * inheritance, which does not reach pages under the `[locale]` segment.
 */
export const size = { width: 48, height: 48 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(<MarkImage size={size.width} variant="tile" />, size)
}
