import { AlertIcon } from '@/components/icons'
import { getSettings } from '@/lib/settings/store'
import { outstandingSettings } from '@/lib/settings/store'

/**
 * A development-only banner listing company fields nobody has confirmed yet.
 *
 * The point is that unverified data is impossible to forget: it is visible on
 * every page during development, and the banner disappears by itself once every
 * field is marked verified. It renders nothing in production, so it can never
 * leak to visitors.
 *
 * It now reads the DATABASE settings rather than `site-config.ts`, so ticking
 * "Đã xác minh" in the admin portal is what makes it go away. The pointer in
 * the copy changed with it — sending somebody to edit a TypeScript file for
 * something they can now fix in a form would be worse than saying nothing.
 */
export async function PlaceholderNotice() {
  if (process.env.NODE_ENV === 'production') return null

  const settings = await getSettings()
  const outstanding = outstandingSettings(settings)
  if (outstanding.length === 0) return null

  return (
    <div className="border-b border-warning-300 bg-warning-50 px-5 py-2.5 text-warning-900">
      <p className="mx-auto flex max-w-6xl items-start gap-2.5 text-xs leading-relaxed">
        <AlertIcon className="mt-px size-4 shrink-0" />
        <span>
          <strong className="font-semibold">Development notice —</strong> {outstanding.length} company
          field{outstanding.length === 1 ? '' : 's'} have not been verified:{' '}
          <code className="font-mono">{outstanding.join(', ')}</code>. Confirm them at{' '}
          <code className="font-mono">/admin/settings</code>. This banner is hidden in production
          builds.
        </span>
      </p>
    </div>
  )
}
