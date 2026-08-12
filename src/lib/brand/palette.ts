/**
 * Reads the design-token palette out of `src/app/globals.css`.
 *
 * `globals.css` is the single definition of every colour in the product. This
 * parser exists so build-time consumers — the brand asset generator, the
 * contrast report — can use those same values without a second copy of the
 * palette existing anywhere.
 *
 * **Node only.** It touches the filesystem, so it must never be imported into a
 * component. Runtime consumers (the icon routes) import `palette.generated.ts`,
 * which this produces.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
export const globalsCssPath = join(here, '..', '..', 'app', 'globals.css')

export type Palette = Record<string, string>

/**
 * Every `--color-*: #rrggbb` in the `@theme` block, with `var()` aliases
 * (`--color-primary: var(--color-magenta-600)`) resolved to their target.
 */
export function readPalette(cssPath: string = globalsCssPath): Palette {
  const css = readFileSync(cssPath, 'utf8')
  const direct: Palette = { white: '#ffffff', black: '#000000' }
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

/** Throws rather than returning a fallback: a silently wrong brand colour is worse. */
export function resolveToken(palette: Palette, token: string): string {
  const value = palette[token]
  if (!value) {
    throw new Error(
      `Colour token "${token}" is not defined in globals.css. ` +
        'Add it to @theme, or correct the name in src/lib/brand/index.ts.',
    )
  }
  return value
}
