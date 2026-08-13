import type { EyebrowTone } from '@/components/ui/Section'

/**
 * Per-area colour.
 *
 * ── Why this exists (experiment) ────────────────────────────────────────────
 *
 * The baseline paints all three business areas the same, distinguishing them
 * only by icon and copy. The reference project encodes meaning in colour — each
 * skill owns a hue — and that is the one idea here taken more or less whole,
 * because TAG has exactly the same problem: three peer offerings that a visitor
 * has to tell apart in about a second.
 *
 * Language Education keeps the brand magenta because it is the only field a
 * visitor can buy from today. The other two take cool hues so they read as
 * *different*, not as *lesser* — the company is defined by all three fields,
 * and a greyed-out card would say the opposite.
 *
 * Text steps are 700/800 because 500 and 600 fail AA on the cream ground; the
 * lighter steps are only ever used as fills with ink on top.
 */
export type AreaTheme = {
  /** Tile behind the area's icon. */
  tile: string
  /** The icon itself. */
  icon: string
  /** Body text in the area's hue — links, "explore" affordances. */
  text: string
  /** Card hover border. */
  hoverBorder: string
  /** The accent rail on a featured card. */
  rail: string
  /** Matching eyebrow pill tone. */
  eyebrow: EyebrowTone
}

const themes: Record<string, AreaTheme> = {
  'language-education': {
    tile: 'bg-magenta-100',
    icon: 'text-magenta-700',
    text: 'text-magenta-700',
    hoverBorder: 'hover:border-magenta-400',
    rail: 'bg-magenta-600',
    eyebrow: 'brand',
  },
  'study-abroad': {
    tile: 'bg-teal-100',
    icon: 'text-teal-700',
    text: 'text-teal-700',
    hoverBorder: 'hover:border-teal-400',
    rail: 'bg-teal-600',
    eyebrow: 'teal',
  },
  'educational-development': {
    tile: 'bg-indigo-100',
    icon: 'text-indigo-700',
    text: 'text-indigo-700',
    hoverBorder: 'hover:border-indigo-400',
    rail: 'bg-indigo-600',
    eyebrow: 'indigo',
  },
}

/** Falls back to the brand hue, so a new area added to the content layer still renders. */
export const fallbackAreaTheme: AreaTheme = themes['language-education']!

export function areaTheme(areaId: string): AreaTheme {
  return themes[areaId] ?? fallbackAreaTheme
}
