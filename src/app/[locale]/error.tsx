'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { defaultLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'

/**
 * Route-level error boundary.
 *
 * Shows a recovery action rather than a stack trace. The error object is logged
 * to the console for local debugging but never rendered — an error message can
 * contain internal paths or query details that should not reach a visitor.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const dict = getDictionary(defaultLocale)

  useEffect(() => {
    console.error('[route error]', error)
  }, [error])

  return (
    <Section spacing="loose">
      <Container width="narrow">
        <h1 className="text-h1 font-medium text-ink-950">{dict.error.title}</h1>
        <p className="mt-5 text-lead text-ink-600">{dict.error.body}</p>
        {error.digest ? (
          <p className="mt-4 font-mono text-xs text-ink-400">Ref: {error.digest}</p>
        ) : null}
        <Button onClick={reset} size="lg" className="mt-9">
          {dict.error.retry}
        </Button>
      </Container>
    </Section>
  )
}
