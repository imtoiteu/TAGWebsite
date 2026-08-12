import { ImageResponse } from 'next/og'
import { brand } from '@/lib/brand'
import { brandColors } from '@/lib/brand/palette.generated'
import { MarkImage } from '@/lib/brand/render'

/**
 * Social share card.
 *
 * Text is deliberately ASCII-only. `ImageResponse` renders with the fonts it is
 * given, and its built-in fallback does not reliably carry Vietnamese stacked
 * diacritics — an unsupported glyph renders as a blank box, which would be worse
 * than using the company's registered English name. Loading a Vietnamese
 * webfont here would add a build-time network fetch for marginal gain.
 *
 * Branding comes from `lib/brand` and the generated palette, so the card, the
 * favicon and the site header cannot drift apart. The headline describes the
 * company rather than its English courses — an English-centric share card would
 * undo the positioning the rest of the site is built around.
 */
export const alt = 'Thai Anh Giang TAG — Educational Development and Services'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: brandColors.canvas,
          padding: '72px 80px',
          fontFamily: 'serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <MarkImage size={76} variant="tile" />
          <div
            style={{
              display: 'flex',
              fontSize: 58,
              fontWeight: 700,
              color: brandColors.ink,
              letterSpacing: -2,
            }}
          >
            {brand.wordmark}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              fontSize: 62,
              lineHeight: 1.15,
              color: brandColors.ink,
              maxWidth: 920,
              letterSpacing: -1.5,
            }}
          >
            An education company, opened one field at a time
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 28,
              fontSize: 27,
              color: brandColors.muted,
              maxWidth: 880,
              lineHeight: 1.4,
            }}
          >
            Language education, study-abroad advisory, and educational development.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: `1px solid ${brandColors.line}`,
            paddingTop: 26,
            fontSize: 21,
            color: brandColors.muted,
          }}
        >
          <div style={{ display: 'flex' }}>THAI ANH GIANG TAG CO., LTD</div>
          <div style={{ display: 'flex' }}>Educational Development and Services</div>
        </div>
      </div>
    ),
    size,
  )
}
