import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'action' | 'secondary' | 'ghost' | 'onDark'
type Size = 'md' | 'lg'

/**
 * Fully rounded, and the transition covers transform and shadow rather than
 * colour alone — the press is what makes a button feel like an object instead
 * of a coloured rectangle.
 *
 * `whitespace-nowrap` with a fixed min-height: a label that wraps should spill
 * rather than deform the control. Vietnamese exposes this constantly, running
 * roughly 20-40% longer than the English equivalent.
 */
const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap ' +
  'transition-all duration-150 ease-[var(--ease-out-soft)] ' +
  'disabled:cursor-not-allowed disabled:opacity-55'

/**
 * Two accents, two jobs.
 *
 * `primary` is magenta and remains the site's main call to action — one per
 * screen, as before. `action` is the new gold, and exists for the *inviting*
 * step rather than the committing one: "explore the areas", "take the free
 * placement test". Gold carries ink-950 rather than white, because white on
 * gold-400 measures 1.9:1 and is unreadable; that constraint is also what
 * stops gold being mistaken for a second primary.
 *
 * Secondary is a white surface with a lavender rule — deliberately not a
 * magenta outline — so the two never compete for the same glance. The ring is
 * `lilac-600` rather than a prettier lighter step because for a button the ring
 * IS the control boundary, and WCAG 1.4.11 needs 3:1: `lilac-400` measures
 * 2.4:1 on white. axe-core does not check button borders, so this one is on us.
 */
const variants: Record<Variant, string> = {
  primary:
    'bg-primary text-white shadow-raise hover:bg-primary-hover hover:shadow-lift ' +
    'active:translate-y-px active:shadow-[var(--shadow-press)]',
  action:
    'bg-action text-ink-950 shadow-raise hover:bg-action-hover hover:shadow-lift ' +
    'active:translate-y-px active:shadow-[var(--shadow-press)]',
  secondary:
    'bg-surface text-ink-900 ring-1 ring-inset ring-lilac-600 ' +
    'hover:bg-magenta-50 hover:text-magenta-800 hover:ring-magenta-400 active:translate-y-px',
  ghost: 'bg-transparent text-ink-700 hover:bg-lilac-100 hover:text-magenta-800',
  /** For use inside `Section tone="ink"`, where magenta-600 drops to 3.03:1. */
  onDark:
    'bg-white text-ink-950 shadow-raise hover:bg-gold-200 hover:shadow-lift active:translate-y-px',
}

const sizes: Record<Size, string> = {
  md: 'px-5 py-2.5 text-[0.9375rem] min-h-11',
  lg: 'px-7 py-3.5 text-base min-h-13',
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
