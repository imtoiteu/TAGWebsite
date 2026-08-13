import { adminRoutes } from '@/lib/admin/routes'
import type { Permission } from '@/lib/admin/permissions'

/**
 * The portal's navigation.
 *
 * ── This is the extensibility seam ─────────────────────────────────────────
 *
 * Adding a management area later — programs, courses, teachers, articles — is
 * one entry here plus the route it points at. The permission it names is
 * already defined in `lib/admin/permissions.ts` and already assigned to roles,
 * so nothing about authorization has to be revisited:
 *
 *   { href: '/admin/programs', label: 'Chương trình', permission: 'content:write' }
 *
 * Items the current administrator cannot use are not rendered. That is
 * presentation, not protection — the page behind each one enforces the same
 * permission itself.
 */
export interface AdminNavItem {
  href: string
  label: string
  /** `null` means every administrator, whatever their role. */
  permission: Permission | null
  /** Matches child routes too, so `/admin/enquiries/abc` highlights "Liên hệ". */
  matchPrefix?: boolean
}

export const adminNav: readonly AdminNavItem[] = [
  { href: adminRoutes.dashboard, label: 'Tổng quan', permission: null },
  {
    href: adminRoutes.enquiries,
    label: 'Liên hệ',
    permission: 'enquiries:read',
    matchPrefix: true,
  },
  { href: adminRoutes.content, label: 'Nội dung', permission: 'content:read', matchPrefix: true },
  { href: adminRoutes.settings, label: 'Cấu hình', permission: 'content:read', matchPrefix: true },
  {
    href: adminRoutes.checklist,
    label: 'Trước khi ra mắt',
    permission: 'content:read',
    matchPrefix: true,
  },
  { href: adminRoutes.users, label: 'Tài khoản', permission: 'users:manage', matchPrefix: true },
  { href: adminRoutes.audit, label: 'Nhật ký', permission: 'audit:read' },
]

export function isNavItemActive(item: AdminNavItem, pathname: string): boolean {
  if (item.matchPrefix) return pathname === item.href || pathname.startsWith(`${item.href}/`)
  return pathname === item.href
}
