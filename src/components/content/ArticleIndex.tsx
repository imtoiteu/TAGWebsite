import Link from 'next/link'
import { ArticleCard } from '@/components/content/ArticleCard'
import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { cn } from '@/lib/cn'
import type { Article } from '@/lib/content/schema'
import type { ArticleCategory } from '@/lib/content/schema'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'

/**
 * The article list and its topic filter, shared by `/resources` and
 * `/resources/topic/[topic]`.
 *
 * The filter is a set of **links to real routes**, not a client-side control.
 * Every filtered view is prerendered, linkable, indexable and works with no
 * client JavaScript — and, critically, the index stays static. An earlier
 * version read `searchParams`, which is simpler to write and quietly turned the
 * page into a server-rendered route, breaking the property that every content
 * page on this site is a static file.
 */
export function ArticleIndex({
  articles,
  categories,
  selected,
  locale,
}: {
  articles: Article[]
  categories: ArticleCategory[]
  selected?: ArticleCategory
  locale: Locale
}) {
  const dict = getDictionary(locale)
  const [lead, ...rest] = articles

  return (
    <Section spacing="tight">
      <Container>
        <nav aria-label={dict.resources.filterLabel} className="mb-14">
          <ul className="flex flex-wrap gap-2">
            {[undefined, ...categories].map((category) => {
              const isCurrent = category === selected
              return (
                <li key={category ?? 'all'}>
                  <Link
                    href={
                      category ? routes.resourceTopic(locale, category) : routes.resources(locale)
                    }
                    aria-current={isCurrent ? 'true' : undefined}
                    className={cn(
                      'inline-flex min-h-9 items-center rounded-full px-4 text-sm font-medium transition-colors',
                      isCurrent
                        ? 'bg-primary text-white'
                        : 'bg-lilac-200 text-ink-700 hover:bg-lilac-300 hover:text-ink-950',
                    )}
                  >
                    {category ? dict.resources.categories[category] : dict.resources.allCategories}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {lead ? (
          <>
            {/* One lead article, then a grid: an index of equal cards gives the
                eye nowhere to land, which is most of why the old list read as
                a database dump. */}
            <Reveal>
              <ArticleCard article={lead} locale={locale} feature />
            </Reveal>

            {rest.length > 0 ? (
              <div className="mt-16 grid gap-x-10 gap-y-14 border-t border-border pt-14 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((article, index) => (
                  <Reveal key={article.id} delay={(index % 3) * 80} className="flex">
                    <ArticleCard article={article} locale={locale} className="w-full" />
                  </Reveal>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <p className="border-l-2 border-ink-300 bg-surface p-8 text-lead text-ink-600 shadow-raise">
            {selected ? dict.resources.noneInCategory : dict.resources.empty}
          </p>
        )}
      </Container>
    </Section>
  )
}
