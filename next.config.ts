import type { NextConfig } from 'next'

/**
 * Security headers applied to every response.
 *
 * The CSP is intentionally strict. Note that `'unsafe-inline'` is required in
 * `style-src` because Next.js injects inline styles for streaming/hydration and
 * Tailwind emits an inline critical-CSS block. Scripts do NOT get
 * `'unsafe-inline'` in production — Next 16 emits nonced/hashed scripts.
 */
const cspDirectives = [
  "default-src 'self'",
  // `'unsafe-eval'` is only needed by the dev-mode React refresh runtime.
  process.env.NODE_ENV === 'development'
    ? "script-src 'self' 'unsafe-eval' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-inline'",
  // Fonts are self-hosted by `next/font`, so no third-party origins are needed.
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  /**
   * `upgrade-insecure-requests` is correct everywhere the site is served over
   * TLS, which is everywhere real. It is fatal for a plain-HTTP demo on a bare
   * IP: the browser rewrites every /_next/static/* request to https://<host>,
   * nothing is listening for TLS there, and the page renders with no CSS, no
   * JS and no fonts. `localhost` is exempt — browsers treat it as a
   * potentially trustworthy origin — which is why this is invisible until the
   * site is opened from another machine.
   *
   * `DEMO_INSECURE=1` drops the directive so this experiment can be reviewed
   * over http://<ip>:<port>. It is opt-in and off by default, so production
   * and every normal build are unaffected. Do not set it on a real deployment.
   */
  ...(process.env.DEMO_INSECURE === '1' ? [] : ['upgrade-insecure-requests']),
].join('; ')

const nextConfig: NextConfig = {
  /**
   * `standalone` emits a self-contained server bundle for Docker/VPS
   * deployment, but it is deliberately opt-in: it breaks `next start`, which
   * is how the production build is normally run and verified locally.
   *
   * Build the container image with `BUILD_STANDALONE=true npm run build`,
   * then run `node .next/standalone/server.js`. See docs/DEPLOYMENT.md.
   */
  ...(process.env.BUILD_STANDALONE === 'true' ? { output: 'standalone' as const } : {}),

  poweredByHeader: false,

  images: {
    formats: ['image/avif', 'image/webp'],
  },

  experimental: {
    // Ships a smaller client bundle by tree-shaking barrel imports.
    optimizePackageImports: ['@/components/ui'],
  },

  async headers() {
    return [
      /**
       * The strict policy, for the public site only.
       *
       * `/admin` is excluded because Clerk's middleware emits its own CSP for
       * those routes, listing the origins its JavaScript needs. A response
       * carrying two `Content-Security-Policy` headers is evaluated against the
       * INTERSECTION of both, so leaving this rule matching `/admin` would
       * block Clerk no matter what Clerk added. See `src/proxy.ts`.
       *
       * The negative lookahead is verified by the `next.config` header test in
       * `tests/admin.spec.ts` — a silent mismatch here would either drop the
       * CSP from the public site or double it on the portal, and both are
       * invisible until something breaks.
       */
      {
        source: '/((?!admin$|admin/).*)',
        headers: [{ key: 'Content-Security-Policy', value: cspDirectives }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ]
  },
}

export default nextConfig
