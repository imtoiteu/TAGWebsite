import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Width = 'default' | 'narrow' | 'prose' | 'wide'

/**
 * `default` is the alignment grid for the whole site: the header, the mega menu
 * and every page body share it, so the nav and the content sit on the same left
 * edge at every viewport. Changing it moves all three together — which is the
 * point.
 *
 * 76rem (1216px) rather than Tailwind's 6xl (1152px): at 1600 and 1920 the
 * narrower cap left the page looking like a laptop layout centred in a large
 * window. It stops there rather than going wider because the cap and the
 * gutters trade off against each other — at 1280 a wider cap eats the margin
 * and the content ends up almost touching the window edge.
 */
const widths: Record<Width, string> = {
  default: 'max-w-[76rem]',
  /** Narrower, for focused content like forms. */
  narrow: 'max-w-3xl',
  /**
   * A single measured column, ~68 characters. Used where there is no room for a
   * second column — long-form articles use `default` and lay out their own grid,
   * because a 38rem column on a 1920 screen reads as a mobile layout enlarged.
   */
  prose: 'max-w-[38rem]',
  wide: 'max-w-7xl',
}

export function Container({
  children,
  width = 'default',
  className,
}: {
  children: ReactNode
  width?: Width
  className?: string
}) {
  return (
    <div className={cn('mx-auto w-full px-5 sm:px-8 lg:px-10', widths[width], className)}>
      {children}
    </div>
  )
}
