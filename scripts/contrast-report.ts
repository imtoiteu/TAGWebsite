/**
 * Palette contrast report.
 *
 *   npm run contrast:report
 *
 * axe-core (in `npm test`) checks the contrast of text that is actually
 * rendered on the eighteen pages it visits. That leaves two gaps this script
 * closes:
 *
 *   1. Pairings that exist in the design system but happen not to appear on a
 *      tested page — a token combination is legal or it is not, regardless of
 *      whether some page currently uses it.
 *   2. Non-text boundaries that axe does not evaluate at all: input borders and
 *      the secondary button's ring. WCAG 1.4.11 requires 3:1 for both, and a
 *      button whose only boundary is a 2.4:1 hairline passes axe and fails a
 *      real user.
 *
 * Colours are read out of `src/app/globals.css` so there is exactly one place a
 * token is defined. Adding a token here without adding it there fails loudly.
 *
 * Exits non-zero on any failing pair.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const css = readFileSync(join(here, '..', 'src', 'app', 'globals.css'), 'utf8')

/** Every `--color-*: #rrggbb` in the @theme block, plus resolved var() aliases. */
function readTokens(): Record<string, string> {
  const direct: Record<string, string> = { white: '#ffffff', black: '#000000' }
  const aliases: Record<string, string> = {}

  for (const line of css.split('\n')) {
    const hex = /^\s*--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/.exec(line)
    if (hex?.[1] && hex[2]) {
      direct[hex[1]] = hex[2].toLowerCase()
      continue
    }
    const ref = /^\s*--color-([a-z0-9-]+):\s*var\(--color-([a-z0-9-]+)\)\s*;/.exec(line)
    if (ref?.[1] && ref[2]) aliases[ref[1]] = ref[2]
  }

  for (const [name, target] of Object.entries(aliases)) {
    const value = direct[target]
    if (!value) throw new Error(`--color-${name} aliases unknown --color-${target}`)
    direct[name] = value
  }
  return direct
}

const tokens = readTokens()

function channel(value: number): number {
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function luminance(token: string): number {
  const hex = tokens[token]
  if (!hex) throw new Error(`Unknown colour token: ${token}`)
  const [r, g, b] = [1, 3, 5].map((i) => channel(Number.parseInt(hex.slice(i, i + 2), 16) / 255))
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0)
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

/**
 * `min` is 4.5 for text (WCAG 1.4.3 AA) and 3.0 for a boundary or icon that
 * carries meaning (1.4.11). Large display text would allow 3.0, but nothing
 * here relies on that exemption — headings use the darkest ink regardless.
 */
type Pair = { fg: string; bg: string; min: number; use: string }

const pairs: Pair[] = [
  // ── Typography, on each of the three light surfaces ────────────────────────
  { fg: 'ink-950', bg: 'canvas', min: 4.5, use: 'headings on the page' },
  { fg: 'ink-950', bg: 'surface', min: 4.5, use: 'headings on a card' },
  { fg: 'ink-950', bg: 'canvas-deep', min: 4.5, use: 'headings on a deep band' },
  { fg: 'ink-800', bg: 'canvas', min: 4.5, use: 'body text on the page' },
  { fg: 'ink-800', bg: 'surface', min: 4.5, use: 'body text on a card' },
  { fg: 'ink-700', bg: 'canvas', min: 4.5, use: 'prose on the page' },
  { fg: 'ink-700', bg: 'surface', min: 4.5, use: 'prose on a card' },
  { fg: 'ink-700', bg: 'lilac-200', min: 4.5, use: 'chip label' },
  { fg: 'ink-600', bg: 'canvas', min: 4.5, use: 'secondary text on the page' },
  { fg: 'ink-600', bg: 'surface', min: 4.5, use: 'secondary text on a card' },
  { fg: 'ink-600', bg: 'canvas-deep', min: 4.5, use: 'secondary text on a deep band' },
  { fg: 'ink-500', bg: 'canvas', min: 4.5, use: 'muted text on the page' },
  { fg: 'ink-500', bg: 'surface', min: 4.5, use: 'muted text on a card' },
  { fg: 'ink-500', bg: 'canvas-deep', min: 4.5, use: 'muted text on a deep band' },
  { fg: 'ink-500', bg: 'lilac-100', min: 4.5, use: 'muted text on a soft panel' },

  // ── The accent. 600 fills, 700 writes — never the other way round. ─────────
  { fg: 'white', bg: 'primary', min: 4.5, use: 'primary button label' },
  { fg: 'white', bg: 'primary-hover', min: 4.5, use: 'primary button, hover' },
  { fg: 'white', bg: 'primary-active', min: 4.5, use: 'primary button, active' },
  { fg: 'primary-ink', bg: 'surface', min: 4.5, use: 'link on a card' },
  { fg: 'primary-ink', bg: 'canvas', min: 4.5, use: 'link on the page' },
  { fg: 'primary-ink', bg: 'canvas-deep', min: 4.5, use: 'link on a deep band' },
  { fg: 'primary-ink', bg: 'primary-soft', min: 4.5, use: 'accent badge text' },
  { fg: 'primary-ink', bg: 'lilac-200', min: 4.5, use: 'teacher monogram initials' },
  { fg: 'magenta-800', bg: 'surface', min: 4.5, use: 'active navigation item' },
  { fg: 'magenta-800', bg: 'canvas', min: 4.5, use: 'active navigation, scrolled' },

  // ── Editorial meta labels: category, role, framework, section numerals ─────
  { fg: 'lilac-700', bg: 'surface', min: 4.5, use: 'meta label on a card' },
  { fg: 'lilac-700', bg: 'canvas', min: 4.5, use: 'meta label on the page' },
  { fg: 'lilac-700', bg: 'canvas-deep', min: 4.5, use: 'meta label on a deep band' },
  // lilac-700 is the only step legal as text on all three light surfaces.
  // lilac-600 clears 4.5 on white but measures 4.23 on the canvas, so it is a
  // non-text step only — rings, tick icons, rules. See the boundaries below.

  // ── Non-text boundaries. axe does not check these. ─────────────────────────
  { fg: 'border-strong', bg: 'surface', min: 3, use: 'INPUT BORDER (WCAG 1.4.11)' },
  { fg: 'border-strong', bg: 'canvas', min: 3, use: 'input border on the page' },
  { fg: 'lilac-600', bg: 'surface', min: 3, use: 'SECONDARY BUTTON RING' },
  { fg: 'lilac-600', bg: 'canvas', min: 3, use: 'secondary button ring on the page' },
  { fg: 'lilac-600', bg: 'canvas-deep', min: 3, use: 'tick icon on a deep band' },
  { fg: 'primary', bg: 'canvas', min: 3, use: 'FOCUS RING on the page' },
  { fg: 'primary', bg: 'surface', min: 3, use: 'focus ring on a card' },
  { fg: 'primary', bg: 'canvas-deep', min: 3, use: 'focus ring on a deep band' },
  { fg: 'magenta-300', bg: 'lilac-900', min: 3, use: 'focus ring on a dark section' },

  // ── Dark sections and footer ───────────────────────────────────────────────
  { fg: 'white', bg: 'lilac-900', min: 4.5, use: 'headings on a dark section' },
  { fg: 'lilac-200', bg: 'lilac-900', min: 4.5, use: 'body text on a dark section' },
  { fg: 'lilac-200', bg: 'lilac-950', min: 4.5, use: 'body text in the footer' },
  { fg: 'lilac-300', bg: 'lilac-950', min: 4.5, use: 'secondary text in the footer' },
  { fg: 'lilac-400', bg: 'lilac-950', min: 4.5, use: 'legal small print in the footer' },
  { fg: 'magenta-300', bg: 'lilac-900', min: 4.5, use: 'accent on a dark section' },
  { fg: 'magenta-300', bg: 'lilac-950', min: 4.5, use: 'footer column headings' },
  { fg: 'ink-950', bg: 'white', min: 4.5, use: 'onDark button label' },

  // ── Feedback. Deliberately independent of the brand accent. ────────────────
  { fg: 'success-700', bg: 'success-50', min: 4.5, use: 'ACTIVE status badge' },
  { fg: 'success-700', bg: 'surface', min: 4.5, use: 'active status text on a card' },
  { fg: 'success-700', bg: 'canvas', min: 4.5, use: 'active status text on the page' },
  { fg: 'success-600', bg: 'success-50', min: 3, use: 'active status dot' },
  { fg: 'warning-900', bg: 'warning-50', min: 4.5, use: 'OPENING-SOON badge, caveats' },
  { fg: 'warning-500', bg: 'warning-50', min: 3, use: 'caveat rule' },
  { fg: 'lilac-800', bg: 'lilac-100', min: 4.5, use: 'IN-DEVELOPMENT badge' },
  { fg: 'ink-700', bg: 'ink-100', min: 4.5, use: 'neutral badge' },
  { fg: 'danger-700', bg: 'surface', min: 4.5, use: 'field error message' },
  { fg: 'danger-700', bg: 'danger-50', min: 4.5, use: 'form error panel' },
  { fg: 'danger-500', bg: 'surface', min: 3, use: 'invalid field border' },

  /* ── Experiment: the second accent ───────────────────────────────────────
     Gold is a *field* colour, never small text. `ink-950 on action` is the
     action button and the numbered step tile; it is the pairing that decides
     whether gold can be used at all, because white on gold-400 measures 1.9:1
     and would have to be rejected. `gold-700 on canvas` is the only gold that
     is allowed to be text — the hero's tick icon and the "explore" affordance. */
  { fg: 'ink-950', bg: 'action', min: 4.5, use: 'ACTION BUTTON label on gold' },
  { fg: 'ink-950', bg: 'action-hover', min: 4.5, use: 'action button label, hover' },
  { fg: 'ink-950', bg: 'gold-200', min: 4.5, use: 'numbered step tile, highlighter mark' },
  { fg: 'gold-700', bg: 'canvas', min: 4.5, use: 'gold as text on the page' },
  { fg: 'gold-700', bg: 'surface', min: 4.5, use: 'gold as text on a card' },
  { fg: 'gold-800', bg: 'gold-100', min: 4.5, use: 'gold eyebrow pill' },
  { fg: 'gold-200', bg: 'lilac-950', min: 4.5, use: 'eyebrow pill on a dark section' },
  { fg: 'gold-400', bg: 'lilac-950', min: 3, use: 'accent rule on a dark section' },

  /* ── Experiment: per-area hues ───────────────────────────────────────────
     Each area's text step against every ground it can land on, and its pill.
     The 700 steps are used because 500/600 fail on cream — that constraint is
     why `area-theme.ts` only ever exposes 700 for text and 100 for fills. */
  { fg: 'teal-700', bg: 'surface', min: 4.5, use: 'Study Abroad link on a card' },
  { fg: 'teal-700', bg: 'canvas', min: 4.5, use: 'Study Abroad link on the page' },
  { fg: 'teal-800', bg: 'teal-100', min: 4.5, use: 'Study Abroad eyebrow pill' },
  { fg: 'teal-600', bg: 'surface', min: 3, use: 'Study Abroad card rail' },
  { fg: 'indigo-700', bg: 'surface', min: 4.5, use: 'Educational Development link on a card' },
  { fg: 'indigo-700', bg: 'canvas', min: 4.5, use: 'Educational Development link on the page' },
  { fg: 'indigo-800', bg: 'indigo-100', min: 4.5, use: 'Educational Development eyebrow pill' },
  { fg: 'indigo-600', bg: 'surface', min: 3, use: 'Educational Development card rail' },

  /* ── Experiment: the warmed grounds ──────────────────────────────────────
     Body copy against the new cream, and against the fourth `tint` band. */
  { fg: 'ink-800', bg: 'canvas', min: 4.5, use: 'body copy on the cream page' },
  { fg: 'ink-600', bg: 'canvas', min: 4.5, use: 'lede and card body on cream' },
  { fg: 'ink-600', bg: 'canvas-deep', min: 4.5, use: 'lede on a deep warm band' },
  { fg: 'ink-600', bg: 'canvas-tint', min: 4.5, use: 'lede on the cool tint band' },
  { fg: 'ink-500', bg: 'canvas', min: 4.5, use: 'smallest muted text on cream' },
  { fg: 'primary-ink', bg: 'canvas-tint', min: 4.5, use: 'link on the tint band' },
  { fg: 'magenta-800', bg: 'magenta-100', min: 4.5, use: 'ACTIVE NAV PILL' },
]

let failed = 0
const rows = pairs.map((pair) => {
  const ratio = contrast(pair.fg, pair.bg)
  const ok = ratio >= pair.min
  if (!ok) failed += 1
  return { ...pair, ratio, ok }
})

console.log(`\nTAG palette — contrast report (${rows.length} pairs)\n`)
for (const row of rows) {
  const mark = row.ok ? '  ok ' : 'FAIL '
  const ratio = `${row.ratio.toFixed(2)}:1`.padStart(8)
  console.log(`${mark}${ratio}  (min ${row.min.toFixed(1)})  ${row.fg} on ${row.bg} — ${row.use}`)
}

if (failed > 0) {
  console.error(`\n${failed} pair${failed === 1 ? '' : 's'} below the required ratio.`)
  console.error('Adjust the token in src/app/globals.css — do not lower the minimum.\n')
  process.exit(1)
}
console.log('\nAll pairs meet WCAG 2.1 AA.\n')
