import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { defaultLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'

/**
 * Not-found page for routes inside a locale segment.
 *
 * Next does not pass route params to `not-found.tsx`, so the locale cannot be
 * read here. It falls back to Vietnamese — the default locale and the language
 * of the large majority of visitors.
 */
export default function NotFound() {
  const locale = defaultLocale
  const dict = getDictionary(locale)

  return (
    <Section spacing="loose">
      <Container width="narrow">
        <p className="font-serif text-h1 font-medium text-magenta-700">404</p>
        <h1 className="mt-4 text-h1 font-medium text-ink-950">{dict.notFound.title}</h1>
        <p className="mt-5 text-lead text-ink-600">{dict.notFound.body}</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4">
          <Button href={routes.home(locale)} size="lg">
            {dict.notFound.backHome}
          </Button>
          <Button href={routes.areas(locale)} size="lg" variant="secondary">
            {dict.notFound.browsePrograms}
          </Button>
        </div>
      </Container>
    </Section>
  )
}
