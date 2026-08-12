import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site-config'

/**
 * robots.txt
 *
 * A non-production deployment (a preview or staging host) must not be indexed,
 * or it competes with the real site for the same content. `NEXT_PUBLIC_SITE_URL`
 * being unset, or `NEXT_PUBLIC_ALLOW_INDEXING` not being `true`, disallows
 * everything.
 */
export default function robots(): MetadataRoute.Robots {
  const allowIndexing =
    process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true' && !siteUrl.includes('localhost')

  if (!allowIndexing) {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // The enquiry endpoint has nothing to index and should not be crawled.
        disallow: ['/api/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
