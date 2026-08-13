import type { AuditEventRow } from '@/db/schema'
import { roleLabels } from './permissions'
import { isAdminRole } from './permissions'
import { isEnquiryStatus, statusLabel } from '@/lib/enquiries/status'

/**
 * Turns an audit row into a Vietnamese sentence.
 *
 * Kept out of `audit.ts` so that module stays free of presentation and can be
 * imported by server actions without dragging label tables with it.
 *
 * Every branch falls through to the raw action name rather than throwing or
 * returning an empty string. An audit trail with a blank line in it is worse
 * than one with a developer-shaped string in it: the first looks like nothing
 * happened, the second tells you something happened and what to go and read.
 */

function detailString(detail: AuditEventRow['detail'], key: string): string | undefined {
  const value = detail?.[key]
  return typeof value === 'string' ? value : undefined
}

function detailNumber(detail: AuditEventRow['detail'], key: string): number | undefined {
  const value = detail?.[key]
  return typeof value === 'number' ? value : undefined
}

function roleName(value: string | undefined): string {
  return value && isAdminRole(value) ? roleLabels[value].name : (value ?? '—')
}

function statusName(value: string | undefined): string {
  return value && isEnquiryStatus(value) ? statusLabel(value) : (value ?? '—')
}

export function describeAuditEvent(event: AuditEventRow): string {
  const { detail } = event

  switch (event.action) {
    case 'enquiry.status_changed':
      return `Đổi trạng thái từ “${statusName(detailString(detail, 'from'))}” sang “${statusName(
        detailString(detail, 'to'),
      )}”.`

    case 'enquiry.assigned': {
      const name = detailString(detail, 'assigneeName')
      return name ? `Giao cho ${name} phụ trách.` : 'Bỏ phân công người phụ trách.'
    }

    case 'enquiry.note_added':
      return 'Thêm một ghi chú nội bộ.'

    case 'enquiry.deleted':
      return 'Xoá liên hệ này.'

    case 'enquiry.exported': {
      const rows = detailNumber(detail, 'rowCount')
      return rows === undefined
        ? 'Xuất danh sách liên hệ ra CSV.'
        : `Xuất ${rows} liên hệ ra CSV.`
    }

    case 'user.bootstrapped':
      return 'Tạo chủ tài khoản đầu tiên cho hệ thống.'

    case 'user.added':
      return `Mời ${detailString(detail, 'email') ?? 'một tài khoản'} với vai trò ${roleName(
        detailString(detail, 'role'),
      )}.`

    case 'user.role_changed':
      return `Đổi vai trò của ${detailString(detail, 'email') ?? 'một tài khoản'} từ ${roleName(
        detailString(detail, 'from'),
      )} sang ${roleName(detailString(detail, 'to'))}.`

    case 'user.status_changed':
      return detailString(detail, 'to') === 'suspended'
        ? `Khoá truy cập của ${detailString(detail, 'email') ?? 'một tài khoản'}.`
        : `Mở lại truy cập cho ${detailString(detail, 'email') ?? 'một tài khoản'}.`

    case 'user.removed':
      return `Xoá tài khoản ${detailString(detail, 'email') ?? ''}`.trim() + '.'

    // ── Content ─────────────────────────────────────────────────────────────
    // `subject_id` is `<type>:<id>`, which is already in the row and shown
    // beside the sentence, so these say what happened rather than repeating it.

    case 'content.created':
      return `Tạo ${contentTypeName(detailString(detail, 'type'))} mới.`

    case 'content.updated':
      return `Sửa nội dung ${contentTypeName(detailString(detail, 'type'))}.`

    case 'content.published':
      return 'Xuất bản — nội dung này bắt đầu hiển thị công khai.'

    case 'content.unpublished':
      return 'Gỡ khỏi website — nội dung này không còn hiển thị công khai.'

    case 'content.scheduled':
      return 'Hẹn giờ đăng.'

    case 'content.archived':
      return 'Lưu trữ — nội dung này không còn hiển thị công khai.'

    case 'content.deleted':
      return `Xoá vĩnh viễn ${contentTypeName(detailString(detail, 'type'))}.`

    case 'content.reordered':
      return 'Đổi thứ tự hiển thị.'

    case 'content.provenance_changed': {
      const provenance = detailString(detail, 'provenance')
      if (provenance === 'verified') return 'Đánh dấu là thông tin đã xác minh.'
      if (provenance === 'demo') return 'Đánh dấu là nội dung mẫu.'
      return 'Đánh dấu là bản thảo chưa kiểm chứng.'
    }

    case 'settings.updated': {
      const fields = detail?.fields
      return Array.isArray(fields) && fields.length > 0
        ? `Cập nhật cấu hình: ${fields.join(', ')}.`
        : 'Cập nhật cấu hình website.'
    }

    case 'media.uploaded':
      return `Tải lên tệp ${detailString(detail, 'url') ?? ''}`.trim() + '.'

    case 'media.deleted':
      return 'Xoá một tệp phương tiện.'

    default:
      return event.action
  }
}

/** Vietnamese name of a content type, for audit sentences. */
function contentTypeName(type: string | undefined): string {
  const names: Record<string, string> = {
    area: 'lĩnh vực',
    program: 'chương trình',
    course: 'khoá học',
    pathway: 'lộ trình',
    destination: 'điểm đến du học',
    teacher: 'giảng viên',
    article: 'bài viết',
    testimonial: 'cảm nhận học viên',
    faq: 'câu hỏi thường gặp',
  }
  return type ? (names[type] ?? type) : 'nội dung'
}
