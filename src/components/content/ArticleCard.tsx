import Link from 'next/link'
import { Motif } from '@/components/brand/Motif'
import { cn } from '@/lib/cn'
import type { Article } from '@/lib/content/schema'
import { readingTimeMinutes } from '@/lib/reading-time'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { formatDate } from '@/lib/format'
import { routes } from '@/lib/routes'

/**
 * Article card.
 *
 * `feature` is the lead treatment for the first article in a list: a wider
 * cover and a larger title, so an index page has a focal point instead of an
 * undifferentiated grid. Everything else is the compact form.
 *
 * `stacked` keeps the feature's scale but drops its side-by-side split. The
 * split needs real width — it gives the text barely half the container, and
 * `text-h2` in a column under ~420px breaks a headline into one or two words a
 * line. Use it wherever the feature sits in a narrowed column rather than
 * across the full content width; see the homepage Writing section.
 */
export function ArticleCard({
  article,
  locale,
  feature = false,
  stacked = false,
  className,
}: {
  article: Article
  locale: Locale
  feature?: boolean
  stacked?: boolean
  className?: string
}) {
  const dict = getDictionary(locale)
  const minutes = readingTimeMinutes(article.body[locale])

  return (
    <article
      className={cn(
        'group relative flex flex-col',
        feature && !stacked && 'sm:flex-row sm:items-start sm:gap-10',
        className,
      )}
    >
      <Link
        href={routes.article(locale, article.slug[locale])}
        tabIndex={-1}
        aria-hidden="true"
        className={cn(
          'block overflow-hidden rounded-[var(--radius-card)] border border-border shadow-raise transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lift',
          feature && !stacked && 'aspect-[16/10] sm:w-[46%] sm:shrink-0',
          /**
           * The stacked lead goes portrait once it has a column of its own.
           *
           * It is the only card in its column while the supporting column holds
           * two, so a landscape cover leaves the lead ~370px shorter than what
           * sits beside it — a hole in the middle of the section that reads as a
           * missing card rather than as deliberate white space. Portrait spends
           * that height on the image and brings the two columns level. Below
           * `lg` the grid is a single column, where a tall portrait cover would
           * just push the supporting articles off the screen, so it stays 16:9.
           */
          feature && stacked && 'aspect-[16/9] lg:aspect-[4/5]',
          !feature && 'aspect-[16/9]',
        )}
      >
        <Motif
          seed={article.id}
          className="size-full transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
        />
      </Link>

      <div className={cn('flex flex-col', feature ? (stacked ? 'mt-6' : 'mt-6 sm:mt-1') : 'mt-5')}>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
          <span className="font-semibold uppercase tracking-wider text-lilac-700">
            {dict.resources.categories[article.category]}
          </span>
          <span aria-hidden="true" className="text-ink-300">
            ·
          </span>
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
          <span aria-hidden="true" className="text-ink-300">
            ·
          </span>
          <span>{dict.resources.readingTime(minutes)}</span>
        </p>

        <h3
          className={cn(
            'mt-3 font-medium leading-snug',
            feature ? 'text-h2' : 'text-h3',
          )}
        >
          <Link
            href={routes.article(locale, article.slug[locale])}
            className="rounded-lg decoration-magenta-400 decoration-2 underline-offset-4 group-hover:underline"
          >
            <span className="absolute inset-0" aria-hidden="true" />
            {article.title[locale]}
          </Link>
        </h3>

        <p
          className={cn(
            'mt-3 leading-relaxed text-ink-600',
            feature ? 'max-w-prose text-base' : 'text-sm',
          )}
        >
          {article.excerpt[locale]}
        </p>
      </div>
    </article>
  )
}
