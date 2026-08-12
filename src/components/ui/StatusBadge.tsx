import { Badge } from '@/components/ui/Badge'
import type { Locale } from '@/lib/i18n/config'
import { statusPresentation, type OfferingStatus } from '@/lib/status'

/**
 * Renders an offering's status.
 *
 * Every status badge on the site goes through here, so the vocabulary a visitor
 * learns on the homepage means the same thing on a program page. Label and tone
 * both come from `lib/status.ts` — never hardcode either at a call site.
 */
export function StatusBadge({
  status,
  locale,
  className,
}: {
  status: OfferingStatus
  locale: Locale
  className?: string
}) {
  const presentation = statusPresentation(status, locale)
  return (
    <Badge tone={presentation.tone} dot={presentation.dot} className={className}>
      {presentation.label}
    </Badge>
  )
}
