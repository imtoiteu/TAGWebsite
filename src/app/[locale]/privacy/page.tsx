import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LegalPage } from '@/components/LegalPage'
import { lastUpdated, privacySections } from '@/content/legal'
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
    path: '/privacy',
    title: dict.legal.privacyTitle,
    description:
      locale === 'vi'
        ? 'Chính sách bảo mật của THÁI ANH GIANG TAG: thông tin chúng tôi thu thập, mục đích sử dụng, thời gian lưu trữ và quyền của bạn đối với dữ liệu cá nhân.'
        : 'The THAI ANH GIANG TAG privacy policy: what we collect, how we use it, how long we keep it, and your rights over your personal data.',
  })
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const dict = getDictionary(locale)

  return (
    <LegalPage
      locale={locale}
      title={dict.legal.privacyTitle}
      path="/privacy"
      sections={privacySections}
      lastUpdated={lastUpdated}
    />
  )
}
