import { z } from 'zod'
import type { Locale } from './i18n/config'

/**
 * The offering status system.
 *
 * One vocabulary, used by Areas, Programs and Services, so a visitor learns the
 * badge language once and it means the same thing everywhere. Crucially, status
 * drives the CTA as well as the label: a service that is not operating must
 * never invite someone to "Đăng ký ngay", because that is a promise the company
 * cannot keep today.
 *
 * The four states are genuinely distinct:
 *
 *   active          Operating now. Enrol / book a consultation.
 *   coming_soon     Materially built, opening in the near term. Collect
 *                   contact details for launch.
 *   in_development  Being built. Direction is public; capability is not there
 *                   yet. Register interest, which informs build priority.
 *   interest_only   Explored, but only proceeding with sufficient demand.
 */
export const offeringStatusSchema = z.enum([
  'active',
  'coming_soon',
  'in_development',
  'interest_only',
])

export type OfferingStatus = z.infer<typeof offeringStatusSchema>

/** How a status is presented and what it invites the visitor to do. */
export interface StatusPresentation {
  /** Badge text. */
  label: string
  /** Badge colour token — see components/ui/Badge. */
  tone: 'active' | 'planned' | 'notice'
  /** Whether to show the small filled dot in the badge. */
  dot: boolean
  /** Primary call to action for this status. */
  cta: string
  /** Short explanation shown on detail pages beneath the heading. */
  note: string
  /** True only when the offering can actually be purchased/enrolled today. */
  isOperating: boolean
}

const presentation: Record<OfferingStatus, Record<Locale, StatusPresentation>> = {
  active: {
    vi: {
      label: 'Đang tuyển sinh',
      tone: 'active',
      dot: true,
      cta: 'Đăng ký tư vấn',
      note: 'Chương trình đang hoạt động và nhận học viên mới.',
      isOperating: true,
    },
    en: {
      label: 'Enrolling now',
      tone: 'active',
      dot: true,
      cta: 'Book a consultation',
      note: 'This program is running and accepting new learners.',
      isOperating: true,
    },
  },
  coming_soon: {
    vi: {
      label: 'Sắp ra mắt',
      tone: 'notice',
      dot: false,
      cta: 'Nhận thông tin khi triển khai',
      note: 'Chương trình đã được xây dựng phần lớn và dự kiến mở trong thời gian tới. Chúng tôi sẽ thông báo khi bắt đầu nhận đăng ký.',
      isOperating: false,
    },
    en: {
      label: 'Opening soon',
      tone: 'notice',
      dot: false,
      cta: 'Get notified at launch',
      note: 'This program is largely built and expected to open before long. We will let you know when enrolment starts.',
      isOperating: false,
    },
  },
  in_development: {
    vi: {
      label: 'Đang phát triển',
      tone: 'planned',
      dot: false,
      cta: 'Đăng ký quan tâm',
      note: 'Chúng tôi đang xây dựng năng lực cho lĩnh vực này và chưa nhận đăng ký. Nhu cầu bạn để lại ảnh hưởng trực tiếp đến thứ tự ưu tiên phát triển.',
      isOperating: false,
    },
    en: {
      label: 'In development',
      tone: 'planned',
      dot: false,
      cta: 'Register your interest',
      note: 'We are building capability in this field and are not yet taking enrolments. Interest you register directly informs what we build next.',
      isOperating: false,
    },
  },
  interest_only: {
    vi: {
      label: 'Đăng ký quan tâm',
      tone: 'planned',
      dot: false,
      cta: 'Đăng ký quan tâm',
      note: 'Chúng tôi triển khai dịch vụ này khi có đủ nhu cầu thực tế. Hãy để lại thông tin nếu bạn quan tâm.',
      isOperating: false,
    },
    en: {
      label: 'Register interest',
      tone: 'planned',
      dot: false,
      cta: 'Register your interest',
      note: 'We will run this when there is enough genuine demand. Leave your details if it would be useful to you.',
      isOperating: false,
    },
  },
}

export function statusPresentation(status: OfferingStatus, locale: Locale): StatusPresentation {
  return presentation[status][locale]
}

/** True when the offering can actually be enrolled in or purchased today. */
export function isOperating(status: OfferingStatus): boolean {
  return status === 'active'
}

/**
 * Sorts operating offerings first, then by how near they are to launching.
 * Used so a visitor sees what they can actually buy before what they cannot.
 */
export const statusRank: Record<OfferingStatus, number> = {
  active: 0,
  coming_soon: 1,
  in_development: 2,
  interest_only: 3,
}
