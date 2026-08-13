import type { Metadata } from 'next'
import { SettingsForm } from '@/components/admin/SettingsForm'
import { DatabaseUnavailable, PageHeader, Panel } from '@/components/admin/ui'
import { requirePermission } from '@/lib/admin/guard'
import { can } from '@/lib/admin/permissions'
import { tryQuery } from '@/lib/admin/safe'
import { getSettingsForEditing, outstandingSettings } from '@/lib/settings/store'

export const metadata: Metadata = { title: 'Cấu hình website' }

/**
 * Company settings.
 *
 * One screen, because these values are read together and changed together —
 * splitting them across tabs would mean somebody updates the address and
 * forgets the map coordinates that sit two clicks away.
 */
export default async function SettingsPage() {
  const admin = await requirePermission('content:read')
  const canEdit = can(admin.role, 'content:publish')

  const result = await tryQuery(() => getSettingsForEditing())

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Cấu hình website" />
        <DatabaseUnavailable configured={result.configured} />
      </>
    )
  }

  const { settings, stored } = result.data
  const outstanding = outstandingSettings(settings)

  return (
    <>
      <PageHeader
        title="Cấu hình website"
        description="Thông tin doanh nghiệp hiển thị ở chân trang, trang Giới thiệu, trang Liên hệ và trong dữ liệu có cấu trúc gửi cho công cụ tìm kiếm."
      />

      {!stored ? (
        <p className="mb-6 rounded-sm border-l-2 border-lilac-600 bg-lilac-100 px-4 py-3 text-sm text-ink-800">
          Chưa có cấu hình nào được lưu. Đang hiển thị giá trị mặc định trong mã nguồn — nhấn{' '}
          <strong>Lưu cấu hình</strong> để đưa chúng vào cơ sở dữ liệu và bắt đầu quản lý từ đây.
        </p>
      ) : null}

      {outstanding.length > 0 ? (
        <div className="mb-6 rounded-sm border-l-2 border-warning-500 bg-warning-50 px-4 py-3">
          <p className="text-sm font-semibold text-warning-900">
            {outstanding.length} trường chưa được xác minh
          </p>
          <p className="mt-1 text-sm text-warning-900">
            Những giá trị này là dữ liệu tạm do người xây dựng website điền vào, chưa ai trong công
            ty xác nhận. Chúng vẫn đang hiển thị công khai. Kiểm tra và tích “Đã xác minh” cho từng
            trường: {outstanding.join(', ')}.
          </p>
        </div>
      ) : null}

      <Panel>
        <SettingsForm settings={settings} canEdit={canEdit} />
      </Panel>
    </>
  )
}
