import { AlertIcon } from '@/components/icons'
import { outstandingPlaceholders } from '@/lib/site-config'

/**
 * A development-only banner listing company fields that still hold placeholder
 * data.
 *
 * The point is that unreplaced placeholders are impossible to forget: they are
 * visible on every page during development, and the banner disappears by itself
 * once `site-config.ts` has no `placeholder` entries left. It renders nothing in
 * production, so it can never leak to visitors.
 */
export function PlaceholderNotice() {
  if (process.env.NODE_ENV === 'production') return null

  const outstanding = outstandingPlaceholders()
  if (outstanding.length === 0) return null

  return (
    <div className="border-b border-warning-300 bg-warning-50 px-5 py-2.5 text-warning-900">
      <p className="mx-auto flex max-w-6xl items-start gap-2.5 text-xs leading-relaxed">
        <AlertIcon className="mt-px size-4 shrink-0" />
        <span>
          <strong className="font-semibold">Development notice —</strong> {outstanding.length} company
          field{outstanding.length === 1 ? '' : 's'} still contain placeholder data:{' '}
          <code className="font-mono">{outstanding.join(', ')}</code>. Edit{' '}
          <code className="font-mono">src/lib/site-config.ts</code> and see{' '}
          <code className="font-mono">docs/PLACEHOLDERS.md</code>. This banner is hidden in production
          builds.
        </span>
      </p>
    </div>
  )
}
