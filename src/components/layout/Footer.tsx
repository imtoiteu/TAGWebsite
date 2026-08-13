import { getSettings } from '@/lib/settings/store'
import Link from 'next/link'
import { MailIcon, PhoneIcon, PinIcon } from '@/components/icons'
import { Container } from '@/components/ui/Container'
import { getContent } from '@/lib/content/source'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { f } from '@/lib/site-config'
import { BrandLockup } from '@/components/brand/BrandLockup'

/**
 * Site footer.
 *
 * The legal block (business registration number, issuing authority, tax code)
 * is a Vietnamese convention and a genuine trust signal for local visitors —
 * its absence is noticed. It renders from `site-config` so it updates in one
 * place once the real registration details are supplied.
 */
export async function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale)
  const year = new Date().getFullYear()
  const content = await getContent()
  const settings = await getSettings()
  const activePrograms = content.getActivePrograms()
  const courses = activePrograms
    .flatMap((program) => content.getCoursesByProgram(program.id))
    .slice(0, 5)

  const exploreLinks = [
    { href: routes.about(locale), label: dict.nav.about },
    { href: routes.areas(locale), label: dict.nav.areas },
    { href: routes.teachers(locale), label: dict.nav.teachers },
    { href: routes.resources(locale), label: dict.nav.resources },
    { href: routes.faq(locale), label: dict.nav.faq },
    { href: routes.contact(locale), label: dict.nav.contact },
  ]

  const social = f(settings.social)
  const socialLinks = (
    [
      ['Facebook', social.facebook],
      ['YouTube', social.youtube],
      ['LinkedIn', social.linkedin],
      ['Zalo', social.zalo],
    ] as const
  ).filter(([, url]) => Boolean(url))

  return (
    <footer className="on-dark border-t border-lilac-800 bg-lilac-950 text-lilac-200">
      <Container>
        <div className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <BrandLockup tone="dark" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-lilac-300">
              {dict.footer.tagline}
            </p>
            {socialLinks.length > 0 ? (
              <ul className="mt-6 flex flex-wrap gap-4">
                {socialLinks.map(([name, url]) => (
                  <li key={name}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg text-sm text-lilac-300 underline-offset-4 hover:text-white hover:underline"
                    >
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav className="lg:col-span-2" aria-labelledby="footer-explore">
            <h2 id="footer-explore" className="font-sans text-overline font-semibold uppercase text-magenta-300">
              {dict.footer.exploreTitle}
            </h2>
            <ul className="mt-5 flex flex-col gap-3">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-lg text-sm text-lilac-200 underline-offset-4 hover:text-white hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="lg:col-span-3" aria-labelledby="footer-programs">
            <h2 id="footer-programs" className="font-sans text-overline font-semibold uppercase text-magenta-300">
              {dict.footer.programsTitle}
            </h2>
            <ul className="mt-5 flex flex-col gap-3">
              {courses.map((course) => (
                <li key={course.id}>
                  <Link
                    href={routes.course(locale, course.slug[locale])}
                    className="rounded-lg text-sm text-lilac-200 underline-offset-4 hover:text-white hover:underline"
                  >
                    {course.title[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h2 className="font-sans text-overline font-semibold uppercase text-magenta-300">
              {dict.footer.contactTitle}
            </h2>
            <ul className="mt-5 flex flex-col gap-4 text-sm">
              <li className="flex gap-3">
                <PhoneIcon className="mt-0.5 size-4 shrink-0 text-lilac-400" />
                <a
                  href={`tel:${f(settings.phoneHref)}`}
                  className="rounded-lg underline-offset-4 hover:text-white hover:underline"
                >
                  {f(settings.phone)}
                </a>
              </li>
              <li className="flex gap-3">
                <MailIcon className="mt-0.5 size-4 shrink-0 text-lilac-400" />
                <a
                  href={`mailto:${f(settings.email)}`}
                  className="rounded-lg break-all underline-offset-4 hover:text-white hover:underline"
                >
                  {f(settings.email)}
                </a>
              </li>
              <li className="flex gap-3">
                <PinIcon className="mt-0.5 size-4 shrink-0 text-lilac-400" />
                <address className="not-italic leading-relaxed text-lilac-200">
                  {f(settings.addressLine)}
                  <br />
                  {f(settings.addressCity)}, {f(settings.addressCountry)}
                </address>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal block — a Vietnamese convention and a genuine trust signal. */}
        <div className="border-t border-lilac-800/70 py-8">
          <h2 className="sr-only">{dict.footer.legalTitle}</h2>
          <p className="text-sm font-medium text-lilac-200">
            {locale === 'vi' ? f(settings.legalNameVi) : f(settings.legalNameEn)}
          </p>
          <p className="mt-2 max-w-3xl text-xs leading-relaxed text-lilac-400">
            {dict.footer.businessRegistration} {f(settings.businessRegistrationNumber)}{' '}
            {dict.footer.issuedBy} {f(settings.businessRegistrationAuthority)}.{' '}
            {dict.footer.taxCode}: {f(settings.taxCode)}.
          </p>

          <div className="mt-6 flex flex-col gap-4 border-t border-lilac-800/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-lilac-400">
              {dict.footer.rights(year, f(settings.shortName))}
            </p>
            <ul className="flex gap-6">
              <li>
                <Link
                  href={routes.privacy(locale)}
                  className="rounded-lg text-xs text-lilac-300 underline-offset-4 hover:text-white hover:underline"
                >
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link
                  href={routes.terms(locale)}
                  className="rounded-lg text-xs text-lilac-300 underline-offset-4 hover:text-white hover:underline"
                >
                  {dict.footer.terms}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </footer>
  )
}
