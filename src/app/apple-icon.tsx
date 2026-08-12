import { ImageResponse } from 'next/og'
import { MarkImage } from '@/lib/brand/render'

/**
 * Apple touch icon, 180×180.
 *
 * Full-bleed with `radius: 0`, because iOS applies its own squircle mask and
 * renders transparency as black — rounding the corners here as well would leave
 * them looking bitten once the mask is applied on top.
 */
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(<MarkImage size={size.width} variant="tile" radius={0} />, size)
}
