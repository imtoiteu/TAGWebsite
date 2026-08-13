'use client'

import { useActionState } from 'react'
import { idleState } from '@/lib/admin/action-state'
import { saveSettingsAction } from '@/lib/settings/actions'
import type { SettingsField, SiteSettings } from '@/lib/settings/schema'
import { ActionMessage, adminControl, AdminLabel, SubmitButton } from './forms'

/**
 * The company settings form.
 *
 * Each field carries its VALUE and its PROVENANCE — a checkbox saying whether
 * anyone has actually confirmed it. That second control is the unusual part and
 * it is the important one: this site was built before the real company details
 * existed, so plausible stand-ins are sitting in fields that look filled in. The
 * checkbox is how a value stops being "what the developer guessed" and becomes
 * "what the company confirmed", and the pre-launch checklist trusts nothing
 * else.
 */

interface FieldSpec {
  name: SettingsField
  label: string
  help?: string
  kind?: 'text' | 'textarea' | 'number' | 'json'
  group: string
}

const specs: FieldSpec[] = [
  { name: 'legalNameVi', label: 'Tên tiếng Việt (đăng ký)', group: 'Danh xưng' },
  { name: 'legalNameEn', label: 'Tên tiếng Anh (đăng ký)', group: 'Danh xưng' },
  { name: 'shortName', label: 'Tên viết tắt', group: 'Danh xưng' },
  { name: 'brandName', label: 'Tên thương hiệu ngắn', help: 'Hiển thị ở đầu trang.', group: 'Danh xưng' },
  { name: 'brandNameFull', label: 'Tên thương hiệu đầy đủ', group: 'Danh xưng' },

  { name: 'phone', label: 'Điện thoại (hiển thị)', help: 'Ví dụ: 033 876 7667', group: 'Liên hệ' },
  {
    name: 'phoneHref',
    label: 'Điện thoại (dạng gọi)',
    help: 'Dạng E.164, dùng cho nút gọi. Ví dụ: +84338767667',
    group: 'Liên hệ',
  },
  { name: 'email', label: 'Email', group: 'Liên hệ' },
  { name: 'addressLine', label: 'Địa chỉ (số nhà, phường)', kind: 'textarea', group: 'Liên hệ' },
  { name: 'addressCity', label: 'Tỉnh / Thành phố', group: 'Liên hệ' },
  { name: 'addressCountry', label: 'Quốc gia', group: 'Liên hệ' },
  { name: 'addressCountryCode', label: 'Mã quốc gia', help: 'ISO 3166-1 alpha-2, ví dụ VN', group: 'Liên hệ' },

  {
    name: 'latitude',
    label: 'Vĩ độ',
    kind: 'number',
    help: 'Dùng cho dữ liệu có cấu trúc LocalBusiness và bản đồ.',
    group: 'Toạ độ',
  },
  { name: 'longitude', label: 'Kinh độ', kind: 'number', group: 'Toạ độ' },

  { name: 'businessRegistrationNumber', label: 'Mã số doanh nghiệp', group: 'Pháp lý' },
  {
    name: 'businessRegistrationAuthority',
    label: 'Cơ quan cấp',
    kind: 'textarea',
    help: 'Đọc chính xác trên giấy chứng nhận đăng ký doanh nghiệp. Hiển thị ở chân trang và trang Giới thiệu.',
    group: 'Pháp lý',
  },
  {
    name: 'businessRegistrationDate',
    label: 'Ngày đăng ký lần đầu',
    help: 'Dạng YYYY-MM-DD.',
    group: 'Pháp lý',
  },
  {
    name: 'taxCode',
    label: 'Mã số thuế',
    help: 'Theo luật Việt Nam, mã số doanh nghiệp đồng thời là mã số thuế.',
    group: 'Pháp lý',
  },
  { name: 'legalRepresentative', label: 'Người đại diện theo pháp luật', group: 'Pháp lý' },

  {
    name: 'openingHours',
    label: 'Giờ làm việc',
    kind: 'json',
    help: 'Danh sách JSON. Mỗi mục gồm days (mảng thứ trong tuần, tiếng Anh), opens và closes dạng HH:MM.',
    group: 'Vận hành',
  },
  {
    name: 'social',
    label: 'Mạng xã hội',
    kind: 'json',
    help: 'Để trống một địa chỉ sẽ ẩn liên kết đó ở chân trang.',
    group: 'Vận hành',
  },
]

const groups = [...new Set(specs.map((spec) => spec.group))]

export function SettingsForm({
  settings,
  canEdit,
}: {
  settings: SiteSettings
  canEdit: boolean
}) {
  const [state, action] = useActionState(saveSettingsAction, idleState)

  return (
    <form action={action} className="space-y-8">
      {groups.map((group) => (
        <fieldset key={group} disabled={!canEdit} className="space-y-6">
          <legend className="mb-3 text-sm font-semibold text-ink-950">{group}</legend>

          {specs
            .filter((spec) => spec.group === group)
            .map((spec) => {
              const fact = settings[spec.name] as { value: unknown; status: string }
              const encoded =
                spec.kind === 'json'
                  ? JSON.stringify(fact.value, null, 2)
                  : String(fact.value ?? '')

              return (
                <div key={spec.name} className="border-b border-border pb-5 last:border-b-0">
                  <AdminLabel htmlFor={`setting-${spec.name}`} className="mb-1.5">
                    {spec.label}
                  </AdminLabel>
                  {spec.help ? <p className="mb-1.5 text-xs text-ink-500">{spec.help}</p> : null}

                  {spec.kind === 'textarea' || spec.kind === 'json' ? (
                    <textarea
                      id={`setting-${spec.name}`}
                      name={spec.name}
                      defaultValue={encoded}
                      rows={spec.kind === 'json' ? 8 : 2}
                      className={`${adminControl} ${spec.kind === 'json' ? 'font-mono text-xs' : ''}`}
                    />
                  ) : (
                    <input
                      id={`setting-${spec.name}`}
                      name={spec.name}
                      type={spec.kind === 'number' ? 'number' : 'text'}
                      step={spec.kind === 'number' ? 'any' : undefined}
                      defaultValue={encoded}
                      className={adminControl}
                    />
                  )}

                  <label className="mt-2 flex items-start gap-2.5 text-xs text-ink-700">
                    <input
                      type="checkbox"
                      name={`${spec.name}.verified`}
                      defaultChecked={fact.status === 'verified'}
                      className="mt-0.5 size-4 rounded-sm border-border-strong"
                    />
                    <span>
                      Đã xác minh
                      {fact.status !== 'verified' ? (
                        <span className="ml-1.5 font-semibold text-warning-900">
                          — hiện đang là giá trị tạm, chưa ai xác nhận
                        </span>
                      ) : null}
                    </span>
                  </label>
                </div>
              )
            })}
        </fieldset>
      ))}

      <ActionMessage state={state} className="whitespace-pre-line" />

      {canEdit ? (
        <div className="sticky bottom-0 -mx-5 border-t border-border bg-surface/95 px-5 py-3 backdrop-blur">
          <SubmitButton>Lưu cấu hình</SubmitButton>
          <p className="mt-2 text-xs text-ink-500">
            Cấu hình không có bản nháp — lưu là áp dụng ngay trên toàn bộ website.
          </p>
        </div>
      ) : (
        <p className="text-sm text-ink-600">Bạn không có quyền sửa cấu hình website.</p>
      )}
    </form>
  )
}
