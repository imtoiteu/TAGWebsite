import { clerkMiddleware } from '@clerk/nextjs/server'
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server'
import { defaultLocale, isLocale } from '@/lib/i18n/config'

/**
 * Two unrelated jobs share this file, because Next allows exactly one proxy.
 *
 *   `/admin/**`  → Clerk, so `auth()` and `currentUser()` have a session to read.
 *   everything else → locale routing for the public site.
 *
 * They are kept strictly apart. The admin branch returns before any locale logic
 * runs, so an admin URL is never rewritten into the `[locale]` segment; and
 * Clerk never runs for a public page, so a visitor reading an article is not
 * subject to an authentication round trip.
 */

/**
 * Clerk's middleware has to run for admin routes even though it is not what
 * enforces access: `auth()` and `currentUser()` read a context this establishes,
 * and without it they behave as though nobody is signed in.
 *
 * It deliberately does NOT call `auth.protect()`. Protection lives in
 * `lib/admin/guard.ts`, which can tell "not signed in" from "signed in but not
 * an administrator" from "access withdrawn" and sends each to a page that says
 * so. `auth.protect()` collapses all three into a redirect to sign-in, which
 * loops forever for the middle two.
 *
 * ── The Content-Security-Policy ─────────────────────────────────────────────
 *
 * Clerk generates its own CSP here, listing the origins its JavaScript needs.
 * That is better than hand-maintaining them in `next.config.ts`: Clerk knows
 * which hosts its current version talks to, and a hardcoded list silently
 * breaks sign-in the day it changes.
 *
 * For this to be safe there must be exactly ONE `Content-Security-Policy`
 * header on an admin response — a browser given two enforces the intersection
 * of both, which would block Clerk while looking like a Clerk bug. So the
 * strict public policy in `next.config.ts` explicitly excludes `/admin`, and
 * these directives re-add the hardening that policy applies globally.
 */
const adminProxy = clerkMiddleware({
  contentSecurityPolicy: {
    directives: {
      'frame-ancestors': ["'none'"],
      'object-src': ["'none'"],
      'base-uri': ["'self'"],
      /**
       * `data:` is required by Clerk's own interface.
       *
       * Clerk's generated policy is `img-src 'self' https://img.clerk.com`, and
       * its components render inline `data:image/svg+xml` textures — so its
       * default blocks its own assets and the browser console fills with CSP
       * violations on every admin page. Found by asserting on console errors
       * while rendering the portal; nothing in a type check or a build would
       * have surfaced it.
       *
       * Directives listed here are merged with Clerk's, so `img.clerk.com`
       * survives. `blob:` is deliberately NOT added — the public site allows it
       * for generated artwork, and the portal has no equivalent need.
       */
      'img-src': ["'self'", 'data:'],
    },
  },
})

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl

  // ── The portal ────────────────────────────────────────────────────────────
  if (isAdminPath(pathname)) {
    return adminProxy(request, event)
  }

  // ── The public site ───────────────────────────────────────────────────────
  //
  //   `/programs`     -> rewrite to `/vi/programs`   (URL stays clean)
  //   `/en/programs`  -> pass through
  //   `/vi/programs`  -> redirect to `/programs`     (one canonical URL per page)
  //
  // The redirect matters for SEO: without it the same page would be reachable at
  // two URLs, splitting ranking signals.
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
   * Skip Next internals, the public API surface, generated metadata routes, and
   * anything that looks like a file.
   *
   * `/admin` is deliberately NOT excluded — Clerk's middleware has to run there.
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
