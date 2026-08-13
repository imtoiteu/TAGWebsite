import type { ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes, InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/**
 * Form field primitives.
 *
 * Borders use `border-strong` rather than the decorative `border` token used
 * for rules and card edges: for an input the border IS the control boundary, so
 * WCAG 1.4.11 requires 3:1 against the background. `border` measures 1.3:1 and
 * fails; `border-strong` measures 3.95:1 on white and passes.
 *
 * Controls are always white, never lavender: `ink-400` on `canvas-deep` falls
 * below 3:1, so a field dropped onto a deep band would lose its boundary.
 *
 * Errors are wired with `aria-describedby` + `aria-invalid` so screen readers
 * announce the message with the field, and the message is never conveyed by
 * colour alone.
 */

const controlBase =
  'w-full rounded-lg border bg-surface px-3.5 py-2.5 text-base text-ink-900 ' +
  'placeholder:text-ink-400 transition-colors ' +
  'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-500'

const controlState = (hasError: boolean) =>
  hasError
    ? 'border-danger-500 focus:border-danger-700'
    : 'border-border-strong hover:border-ink-500 focus:border-magenta-600'

export function Field({
  id,
  label,
  error,
  hint,
  required = false,
  optionalLabel,
  children,
  className,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  required?: boolean
  optionalLabel?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="flex items-baseline gap-2 text-sm font-medium text-ink-800">
        {label}
        {!required && optionalLabel ? (
          <span className="text-xs font-normal text-ink-500">({optionalLabel})</span>
        ) : null}
        {required ? (
          <span aria-hidden="true" className="text-danger-500">
            *
          </span>
        ) : null}
      </label>

      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-ink-500">
          {hint}
        </p>
      ) : null}

      {children}

      {error ? (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-sm text-danger-700">
          {/* A glyph as well as colour, so the error is not colour-only. */}
          <span aria-hidden="true">✕</span>
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** Builds the `aria-describedby` value from whichever helpers are present. */
function describedBy(id: string, hasHint: boolean, hasError: boolean): string | undefined {
  const ids = [hasHint ? `${id}-hint` : null, hasError ? `${id}-error` : null].filter(Boolean)
  return ids.length > 0 ? ids.join(' ') : undefined
}

export function TextInput({
  id,
  error,
  hasHint = false,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { id: string; error?: string; hasHint?: boolean }) {
  return (
    <input
      id={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, hasHint, Boolean(error))}
      className={cn(controlBase, controlState(Boolean(error)), 'min-h-11', className)}
      {...props}
    />
  )
}

export function SelectInput({
  id,
  error,
  hasHint = false,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { id: string; error?: string; hasHint?: boolean }) {
  return (
    <select
      id={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, hasHint, Boolean(error))}
      className={cn(controlBase, controlState(Boolean(error)), 'min-h-11 pr-9', className)}
      {...props}
    >
      {children}
    </select>
  )
}

export function TextArea({
  id,
  error,
  hasHint = false,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string; error?: string; hasHint?: boolean }) {
  return (
    <textarea
      id={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, hasHint, Boolean(error))}
      className={cn(controlBase, controlState(Boolean(error)), 'min-h-32 resize-y', className)}
      {...props}
    />
  )
}
