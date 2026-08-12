/**
 * Locale configuration.
 *
 * Vietnamese is the default locale and is served WITHOUT a URL prefix
 * (`/programs`), because the primary audience searches in Vietnamese and clean
 * root URLs are worth more than routing symmetry. English is served under
 * `/en/programs`.
 *
 * Adding a locale means: add it here, add a dictionary, add content translations.
 * No routing changes are required.
 */
export const locales = ['vi', 'en'] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'vi'

/** BCP-47 tags used for `<html lang>`, hreflang and structured data. */
export const localeTags: Record<Locale, string> = {
  vi: 'vi-VN',
  en: 'en',
}

/** Human-readable names, shown in the language switcher (each in its own language). */
export const localeNames: Record<Locale, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
}

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

/**
 * Builds an href for a given locale.
 *
 * `path` is always the canonical, locale-agnostic path starting with `/`
 * (e.g. `/programs/english`). This is the ONLY place that knows the default
 * locale has no prefix, so callers never hardcode that rule.
 */
export function localePath(locale: Locale, path = '/'): string {
  const normalised = path === '/' ? '' : path.replace(/\/$/, '')
  if (locale === defaultLocale) return normalised === '' ? '/' : normalised
  return `/${locale}${normalised}`
}

/** Strips a locale prefix from a pathname, returning the canonical path. */
export function stripLocale(pathname: string): { locale: Locale; path: string } {
  const segments = pathname.split('/').filter(Boolean)
  const first = segments[0]
  if (first && isLocale(first)) {
    const rest = `/${segments.slice(1).join('/')}`
    return { locale: first, path: rest === '/' ? '/' : rest.replace(/\/$/, '') }
  }
  return { locale: defaultLocale, path: pathname === '/' ? '/' : pathname.replace(/\/$/, '') }
}
