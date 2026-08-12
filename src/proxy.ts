import { NextResponse, type NextRequest } from 'next/server'
import { defaultLocale, isLocale } from '@/lib/i18n/config'

/**
 * Locale routing.
 *
 * The app directory is organised as `app/[locale]/...`, but the default locale
 * (Vietnamese) is served from the URL root. This middleware bridges the two:
 *
 *   `/programs`     -> rewrite to `/vi/programs`   (URL stays clean)
 *   `/en/programs`  -> pass through
 *   `/vi/programs`  -> redirect to `/programs`     (one canonical URL per page)
 *
 * The redirect matters for SEO: without it the same page would be reachable at
 * two URLs, splitting ranking signals.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const segments = pathname.split('/').filter(Boolean)
  const first = segments[0]

  // `/vi/...` is never a canonical URL — redirect to the unprefixed form.
  if (first === defaultLocale) {
    const url = request.nextUrl.clone()
    const rest = segments.slice(1).join('/')
    url.pathname = rest ? `/${rest}` : '/'
    return NextResponse.redirect(url, 308)
  }

  // Non-default locales are already in their canonical shape.
  if (first && isLocale(first)) {
    return NextResponse.next()
  }

  // Everything else is Vietnamese: rewrite into the `[locale]` segment.
  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  /**
   * Skip Next internals, the API surface, generated metadata routes, and
   * anything that looks like a file.
   *
   * `opengraph-image`, `icon`, `apple-icon` and `manifest.webmanifest` must all
   * be exempt: they are single locale-independent assets living outside the
   * `[locale]` segment, and rewriting them into `/vi/...` would 404. Social
   * crawlers and browsers fetching an icon frequently do not follow redirects,
   * so these have to resolve on the first request. Each is also referenced
   * explicitly from `lib/seo.ts` — Next's file-convention inheritance does not
   * reach pages under `[locale]`, because the root layout lives inside it.
   *
   * Static brand assets under `/brand/**` need no entry: they carry an
   * extension and are caught by the `.*\..*` clause.
   */
  matcher: ['/((?!_next/|api/|opengraph-image|icon|apple-icon|manifest|.*\\..*).*)'],
}
