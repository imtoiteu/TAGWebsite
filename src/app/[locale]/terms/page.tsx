import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LegalPage } from '@/components/LegalPage'
import { lastUpdated, termsSections } from '@/content/legal'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)

  return buildMetadata({
    locale,
    path: '/terms',
    title: dict.legal.termsTitle,
    description:
      locale === 'vi'
        ? 'Điều khoản sử dụng website của THÁI ANH GIANG TAG: phạm vi áp dụng, nội dung website, sử dụng biểu mẫu liên hệ và giới hạn trách nhiệm.'
        : 'Terms of use for the THAI ANH GIANG TAG website: scope, website content, use of the enquiry form, and limitation of liability.',
  })
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const dict = getDictionary(locale)

  return (
    <LegalPage
      locale={locale}
      title={dict.legal.termsTitle}
      path="/terms"
      sections={termsSections}
      lastUpdated={lastUpdated}
    />
  )
}
