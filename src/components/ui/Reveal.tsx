'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * Reveals its children as they scroll into view.
 *
 * The motion is a **translate, never a fade** — see the note in `globals.css`.
 * The short version: a fading element passes through low-contrast states, and
 * axe-core flagged text at 2.67:1 partway through the transition. Content here
 * is never less than fully opaque and never hidden, so nothing is lost if this
 * component never runs — the animation is purely additive.
 *
 * The starting offset lives in CSS behind `@media (scripting: enabled)` rather
 * than in this component, so the server never renders a state it then has to
 * undo on hydration.
 *
 * The observer disconnects after the first intersection. Content that re-hides
 * when scrolled past is an effect, not an improvement.
 */
export function Reveal({
  children,
  className,
  /** Staggers a row of siblings. Keep under ~200ms; beyond that it reads as lag. */
  delay = 0,
  as: Tag = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: number
  as?: 'div' | 'li' | 'section'
}) {
  const ref = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    // Anything already on screen at load reveals immediately rather than
    // animating — the hero should not fade in under the reader's cursor.
    if (node.getBoundingClientRect().top < window.innerHeight) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      data-reveal=""
      data-visible={visible ? 'true' : 'false'}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(className)}
    >
      {children}
    </Tag>
  )
}
