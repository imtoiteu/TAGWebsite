'use client'

import { useFormStatus } from 'react-dom'
import { cn } from '@/lib/cn'
import type { ActionState } from '@/lib/admin/action-state'

/**
 * Form building blocks shared by every admin mutation.
 *
 * All of these work without JavaScript. `useActionState` and `useFormStatus`
 * are progressive enhancements: with JS the result appears in place, and
 * without it the form posts, the action runs, and the page re-renders carrying
 * the same message. Nothing in the portal requires a working client bundle to
 * complete a task — which also makes every one of these flows testable without
 * driving a browser.
 */

export function SubmitButton({
  children,
  variant = 'primary',
  className,
  ...props
}: {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'danger'
  className?: string
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus()

  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-hover',
    secondary: 'bg-surface text-ink-900 ring-1 ring-inset ring-lilac-600 hover:bg-lilac-100',
    danger: 'bg-danger-700 text-white hover:bg-danger-500',
  }

  return (
    <button
      type="submit"
      // `aria-disabled` rather than `disabled`: a disabled button is removed
      // from the tab order mid-interaction, which drops keyboard focus to the
      // top of the document. The submit is blocked below instead.
      aria-disabled={pending || undefined}
      onClick={(event) => {
        if (pending) event.preventDefault()
      }}
      className={cn(
        'inline-flex min-h-9 items-center justify-center gap-2 whitespace-nowrap rounded-sm px-3.5 text-sm font-semibold transition-colors',
        variants[variant],
        pending && 'opacity-60',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

/**
 * The result of an action.
 *
 * `role="status"` so a screen reader announces it without the user having to go
 * looking, and a glyph as well as colour so the success/failure distinction is
 * never carried by colour alone.
 */
export function ActionMessage({ state, className }: { state: ActionState; className?: string }) {
  if (state.status === 'idle') return null

  const isError = state.status === 'error'

  return (
    <p
      role="status"
      className={cn(
        'flex items-start gap-2 rounded-sm px-3 py-2 text-sm',
        isError ? 'bg-danger-50 text-danger-700' : 'bg-success-50 text-success-700',
        className,
      )}
    >
      <span aria-hidden="true">{isError ? '✕' : '✓'}</span>
      {state.message}
    </p>
  )
}

export function AdminLabel({
  htmlFor,
  children,
  className,
}: {
  htmlFor: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <label htmlFor={htmlFor} className={cn('block text-xs font-medium text-ink-700', className)}>
      {children}
    </label>
  )
}

/**
 * Controls use `border-strong`, not the decorative `border` token: for an input
 * the border IS the control boundary, and WCAG 1.4.11 wants 3:1 for that.
 * `border` measures 1.3:1 on white. Same rule as `components/ui/Field.tsx`.
 */
export const adminControl =
  'w-full min-h-9 rounded-sm border border-border-strong bg-surface px-2.5 py-1.5 text-sm ' +
  'text-ink-900 placeholder:text-ink-400 transition-colors hover:border-ink-500 focus:border-magenta-600'
