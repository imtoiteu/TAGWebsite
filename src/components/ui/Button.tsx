import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'onDark'
type Size = 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-sm font-semibold ' +
  'transition-colors duration-150 ease-[var(--ease-out-soft)] ' +
  'disabled:cursor-not-allowed disabled:opacity-55'

/**
 * The primary button is the site's largest magenta field, and very nearly its
 * only one. Reserving solid magenta for this single element is what makes the
 * accent read as "act here" rather than as decoration.
 *
 * Secondary is a white surface with a lavender rule — deliberately not a
 * magenta outline — so the two never compete for the same glance. The ring is
 * `lilac-600` rather than a prettier lighter step because for a button the ring
 * IS the control boundary, and WCAG 1.4.11 needs 3:1: `lilac-400` measures
 * 2.4:1 on white. axe-core does not check button borders, so this one is on us.
 */
const variants: Record<Variant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover active:bg-primary-active',
  secondary:
    'bg-surface text-ink-900 ring-1 ring-inset ring-lilac-600 hover:bg-magenta-50 hover:text-magenta-800 hover:ring-magenta-400',
  ghost: 'bg-transparent text-ink-700 hover:bg-lilac-100 hover:text-magenta-800',
  /** For use inside `Section tone="ink"`, where magenta-600 drops to 3.03:1. */
  onDark: 'bg-white text-ink-950 hover:bg-magenta-200 active:bg-magenta-300',
}

const sizes: Record<Size, string> = {
  md: 'px-5 py-2.5 text-[0.9375rem] min-h-11',
  lg: 'px-7 py-3.5 text-base min-h-12',
}

type CommonProps = {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

type ButtonProps = CommonProps &
  Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'> & { href?: never }

type LinkProps = CommonProps &
  Omit<ComponentPropsWithoutRef<'a'>, 'className' | 'children' | 'href'> & { href: string }

/**
 * Renders a `<button>` or a Next `<Link>` depending on whether `href` is given.
 * Both share one visual definition, so a link-styled-as-a-button never drifts
 * from a real button — and semantics stay correct for keyboard and screen
 * reader users (links navigate, buttons act).
 */
export function Button(props: ButtonProps | LinkProps) {
  const { variant = 'primary', size = 'md', className, children } = props
  const classes = cn(base, variants[variant], sizes[size], className)

  if ('href' in props && props.href !== undefined) {
    const { href, variant: _v, size: _s, className: _c, children: _ch, ...rest } = props
    const isExternal = /^(https?:|mailto:|tel:)/.test(href)

    if (isExternal) {
      return (
        <a href={href} className={classes} {...rest}>
          {children}
        </a>
      )
    }
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    )
  }

  const { variant: _v, size: _s, className: _c, children: _ch, type, ...rest } = props as ButtonProps
  return (
    <button type={type ?? 'button'} className={classes} {...rest}>
      {children}
    </button>
  )
}
