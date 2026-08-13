import { enquiryStatuses, type EnquiryStatus } from '@/db/schema'

/**
 * The enquiry funnel, as the team talks about it.
 *
 * Order matters: this is the sequence shown in the status selector and on the
 * dashboard, so it reads as a pipeline rather than an alphabetical list.
 *
 * Tones reuse the public `Badge` vocabulary, which is already contrast-verified
 * by `npm run contrast:report`. `new` takes the accent because in the portal —
 * unlike the marketing site — magenta means "this one is waiting for you", and
 * an unanswered enquiry is the single thing the whole application exists to
 * surface.
 */

export interface EnquiryStatusPresentation {
  label: string
  /** Shown in the status selector, to make the distinction between steps clear. */
  description: string
  tone: 'accent' | 'notice' | 'planned' | 'active' | 'neutral'
}

const presentation: Record<EnquiryStatus, EnquiryStatusPresentation> = {
  new: {
    label: 'Mới',
    description: 'Chưa có ai liên hệ.',
    tone: 'accent',
  },
  contacted: {
    label: 'Đã liên hệ',
    description: 'Đã gọi hoặc nhắn, chờ phản hồi.',
    tone: 'notice',
  },
  consulting: {
    label: 'Đang tư vấn',
    description: 'Đang trao đổi về chương trình phù hợp.',
    tone: 'planned',
  },
  enrolled: {
    label: 'Đã nhập học',
    description: 'Đã đăng ký và bắt đầu học.',
    tone: 'active',
  },
  lost: {
    label: 'Không thành',
    description: 'Không tiếp tục, hoặc không liên hệ được.',
    tone: 'neutral',
  },
}

export function statusPresentation(status: EnquiryStatus): EnquiryStatusPresentation {
  return presentation[status]
}

export function statusLabel(status: EnquiryStatus): string {
  return presentation[status].label
}

/** The pipeline order, used by the selector and the dashboard summary. */
export const statusOrder: readonly EnquiryStatus[] = enquiryStatuses

export function isEnquiryStatus(value: string): value is EnquiryStatus {
  return (enquiryStatuses as readonly string[]).includes(value)
}

/**
 * Statuses that still need someone to act.
 *
 * `enrolled` and `lost` are both terminal — the difference is the outcome, not
 * whether it is finished — so the dashboard's "waiting" count is everything
 * before them.
 */
export const openStatuses: readonly EnquiryStatus[] = ['new', 'contacted', 'consulting']

export function isOpen(status: EnquiryStatus): boolean {
  return openStatuses.includes(status)
}

// ── Other vocabularies, for display ─────────────────────────────────────────

export const learnerTypeLabels: Record<string, string> = {
  self: 'Học cho bản thân',
  child: 'Học cho con',
  organisation: 'Cho tổ chức / doanh nghiệp',
}

/**
 * Table-width variants.
 *
 * "Cho tổ chức / doanh nghiệp" is nearly thirty characters and was the second
 * widest column in the enquiry list. The full wording earns its place in the
 * detail view and in the filter dropdown, where there is room and the
 * distinction has to be unambiguous; in a row scanned at a glance next to the
 * person's name, it does not.
 */
export const learnerTypeShortLabels: Record<string, string> = {
  self: 'Bản thân',
  child: 'Cho con',
  organisation: 'Tổ chức',
}

export const contactTimeLabels: Record<string, string> = {
  any: 'Bất kỳ lúc nào',
  morning: 'Buổi sáng',
  afternoon: 'Buổi chiều',
  evening: 'Buổi tối',
}

export const localeLabels: Record<string, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
}
