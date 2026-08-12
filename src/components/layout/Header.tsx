'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { BrandLockup } from '@/components/brand/BrandLockup'
import { CloseIcon, MenuIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { cn } from '@/lib/cn'
import { stripLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { AreasMenu, type AreaNavItem } from './AreasMenu'
import { LanguageSwitcher } from './LanguageSwitcher'

export type { AreaNavItem }

export function Header({ locale, areaNav }: { locale: Locale; areaNav: AreaNavItem[] }) {
  const dict = getDictionary(locale)
  const pathname = usePathname()
  const { path } = stripLocale(pathname)
  const [menuOpen, setMenuOpen] = useState(false)
  const [areasOpen, setAreasOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const areasPanelRef = useRef<HTMLDivElement>(null)
  const areasButtonRef = useRef<HTMLButtonElement>(null)

  const links = [
    { href: routes.teachers(locale), label: dict.nav.teachers, match: '/teachers' },
    { href: routes.resources(locale), label: dict.nav.resources, match: '/resources' },
    { href: routes.about(locale), label: dict.nav.about, match: '/about' },
    { href: routes.contact(locale), label: dict.nav.contact, match: '/contact' },
  ]

  const closeMenu = () => setMenuOpen(false)
  const closeAreas = () => setAreasOpen(false)

  // Mobile panel: Escape closes and returns focus; the page behind must not scroll.
  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggleRef.current?.focus()
      }
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    panelRef.current?.querySelector<HTMLElement>('a, button')?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  // Desktop mega menu: Escape closes, and a click or focus outside dismisses it.
  // The panel is a sibling of the button rather than a descendant — it spans the
  // header so it can align with page content — so "outside" has to consider both.
  useEffect(() => {
    if (!areasOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAreasOpen(false)
        areasButtonRef.current?.focus()
      }
    }
    const onOutside = (event: Event) => {
      const target = event.target as Node
      if (areasPanelRef.current?.contains(target)) return
      if (areasButtonRef.current?.contains(target)) return
      setAreasOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('focusin', onOutside)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('focusin', onOutside)
    }
  }, [areasOpen])

  const isActive = (match: string) => path === match || path.startsWith(`${match}/`)
  const areasActive = isActive('/areas') || path.startsWith('/programs') || path.startsWith('/courses')

  const navLink = (active: boolean) =>
    cn(
      'relative flex items-center gap-1.5 rounded-sm px-3 py-2 text-[0.9375rem] font-medium transition-colors',
      active ? 'text-magenta-800' : 'text-ink-600 hover:text-ink-950',
    )

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-surface/90 backdrop-blur-sm">
      <Container>
        <div className="flex h-16 items-center justify-between gap-6 lg:h-20">
          <Link href={routes.home(locale)} className="rounded-sm" aria-label={dict.common.home}>
            <BrandLockup />
          </Link>

          <nav aria-label={dict.nav.areas} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {/* A button + panel rather than a hover menu: hover menus are
                  unusable by keyboard and unreliable on touch. */}
              <li>
                <button
                  ref={areasButtonRef}
                  type="button"
                  onClick={() => setAreasOpen((open) => !open)}
                  aria-expanded={areasOpen}
                  aria-controls="areas-menu"
                  className={navLink(areasActive)}
                >
                  {dict.nav.areas}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-0.5 size-1.5 rotate-45 border-b border-r border-current transition-transform',
                      areasOpen && '-mt-0.5 -rotate-[135deg]',
                    )}
                  />
                  {areasActive ? (
                    <span aria-hidden="true" className="absolute inset-x-3 -bottom-px h-[2px] bg-magenta-600" />
                  ) : null}
                </button>
              </li>

              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.match) ? 'page' : undefined}
                    className={navLink(isActive(link.match))}
                  >
                    {link.label}
                    {isActive(link.match) ? (
                      <span aria-hidden="true" className="absolute inset-x-3 -bottom-px h-[2px] bg-magenta-600" />
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <LanguageSwitcher locale={locale} />
            <Button href={routes.consult(locale)} size="md">
              {dict.cta.consult}
            </Button>
          </div>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="-mr-2 inline-flex size-11 items-center justify-center rounded-sm text-ink-800 lg:hidden"
          >
            <span className="sr-only">{menuOpen ? dict.common.closeMenu : dict.common.openMenu}</span>
            {menuOpen ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
          </button>
        </div>
      </Container>

      {areasOpen ? (
        <AreasMenu
          areas={areaNav}
          locale={locale}
          onNavigate={closeAreas}
          panelRef={areasPanelRef}
        />
      ) : null}

      {/* Mobile panel. Rendered only when open so its links stay out of the tab
          order when hidden. Areas are expanded inline rather than nested behind
          another disclosure — one less tap on the primary journey — and use the
          same three-program cap as the desktop menu. */}
      {menuOpen ? (
        <div
          id="mobile-menu"
          ref={panelRef}
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-surface lg:hidden"
        >
          <Container>
            <nav aria-label={dict.nav.areas} className="py-4">
              {/* A link, not a heading: the areas index is a real page, and
                  without this the mobile panel offers no route to it. */}
              <Link
                href={routes.areas(locale)}
                onClick={closeMenu}
                className="flex min-h-11 items-center border-b border-border text-base font-semibold text-ink-900"
              >
                {dict.nav.areas}
              </Link>
              <ul className="flex flex-col">
                {areaNav.map((area) => (
                  <li key={area.href} className="border-b border-ink-100 py-3">
                    <Link
                      href={area.href}
                      onClick={closeMenu}
                      className="flex min-h-11 flex-col justify-center text-base font-medium text-ink-900"
                    >
                      {area.label}
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs font-normal text-ink-500">
                        <span
                          aria-hidden="true"
                          className={cn(
                            'size-1.5 rounded-full',
                            area.isActive ? 'bg-success-600' : 'bg-lilac-400',
                          )}
                        />
                        {area.status}
                      </span>
                    </Link>
                    {area.programs.length > 0 ? (
                      <ul className="mt-1 ml-3 flex flex-col border-l border-border pl-3">
                        {area.programs.map((program) => (
                          <li key={program.href}>
                            <Link
                              href={program.href}
                              onClick={closeMenu}
                              className="flex min-h-10 items-center text-sm text-ink-600"
                            >
                              {program.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>

              <ul className="mt-4 flex flex-col">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={closeMenu}
                      aria-current={isActive(link.match) ? 'page' : undefined}
                      className={cn(
                        'flex min-h-12 items-center border-b border-ink-100 text-base font-medium',
                        isActive(link.match) ? 'text-magenta-800' : 'text-ink-700',
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-4 py-5">
                <Button href={routes.consult(locale)} size="lg" className="w-full" onClick={closeMenu}>
                  {dict.cta.consult}
                </Button>
                <LanguageSwitcher locale={locale} onNavigate={closeMenu} />
              </div>
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  )
}
