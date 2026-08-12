import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * tailwind-merge must be told about our custom `--text-*` scale.
 *
 * Without this it cannot tell `text-h2` (a font size) from `text-ink-950` (a
 * colour) — both match the `text-` prefix — so it assumes the later class wins
 * and silently DROPS the font size. The visible symptom was every
 * `SectionHeading` rendering at the 16px browser default instead of its scale
 * value, but only where `cn()` was used; plain className strings bypass the
 * merge and were unaffected, which made it easy to miss.
 *
 * Any new key added to the `--text-*` block in globals.css must be listed here.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['display', 'h1', 'h2', 'h3', 'lead', 'body', 'overline'] }],
    },
  },
})

/** Composes class names, with later Tailwind utilities overriding earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
