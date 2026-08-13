'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useId } from 'react'
import { contactTimes, enquiryLocales, learnerTypes, type AdminUserRow } from '@/db/schema'
import { adminRoutes, enquiryListHref } from '@/lib/admin/routes'
import {
  hasActiveFilters,
  UNASSIGNED,
  type EnquiryListQuery,
} from '@/lib/enquiries/query'
import {
  contactTimeLabels,
  learnerTypeLabels,
  localeLabels,
  statusOrder,
  statusPresentation,
} from '@/lib/enquiries/status'
import { adminControl, AdminLabel, SubmitButton } from './forms'

/**
 * The enquiry list filters.
 *
 * A real `<form method="get">`, so with JavaScript disabled it still navigates
 * and filters correctly. The only thing the client adds is a tidier URL: a GET
 * form submits every named field, producing `?q=&status=&assigned=&…` even when
 * nothing is set, and these URLs get pasted into chat messages. On submit the
 * router is handed a URL built by `enquiryListHref`, which omits defaults.
 *
 * All state lives in the query string — there is no `useState` here, and
 * reloading, sharing or going back all land on exactly the same list.
 */
export function EnquiryFilters({
  query,
  admins,
  interests,
}: {
  query: EnquiryListQuery
  admins: AdminUserRow[]
  interests: { value: string; label: string }[]
}) {
  const router = useRouter()
  const ids = {
    q: useId(),
    status: useId(),
    assigned: useId(),
    interest: useId(),
    learner: useId(),
    contactTime: useId(),
    locale: useId(),
    from: useId(),
    to: useId(),
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (key: string) => {
      const raw = data.get(key)
      return typeof raw === 'string' && raw.trim() ? raw.trim() : undefined
    }

    router.push(
      enquiryListHref({
        q: value('q') ?? '',
        status: value('status') as EnquiryListQuery['status'],
        assignedTo: value('assigned'),
        interest: value('interest'),
        learnerType: value('learner') as EnquiryListQuery['learnerType'],
        contactTime: value('contactTime') as EnquiryListQuery['contactTime'],
        locale: value('locale') as EnquiryListQuery['locale'],
        from: value('from'),
        to: value('to'),
        // Any filter change invalidates the current page number.
        page: 1,
      }),
    )
  }

  return (
    <form
      method="get"
      action={adminRoutes.enquiries}
      onSubmit={handleSubmit}
      className="rounded-sm border border-border bg-surface p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <AdminLabel htmlFor={ids.q}>Tìm kiếm</AdminLabel>
          <input
            id={ids.q}
            name="q"
            type="search"
            defaultValue={query.q}
            placeholder="Tên, số điện thoại, email, nội dung…"
            className={`${adminControl} mt-1`}
          />
        </div>

        <div>
          <AdminLabel htmlFor={ids.status}>Trạng thái</AdminLabel>
          <select
            id={ids.status}
            name="status"
            defaultValue={query.status ?? ''}
            className={`${adminControl} mt-1`}
          >
            <option value="">Tất cả</option>
            {statusOrder.map((status) => (
              <option key={status} value={status}>
                {statusPresentation(status).label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <AdminLabel htmlFor={ids.assigned}>Phụ trách</AdminLabel>
          <select
            id={ids.assigned}
            name="assigned"
            defaultValue={query.assignedTo ?? ''}
            className={`${adminControl} mt-1`}
          >
            <option value="">Tất cả</option>
            <option value={UNASSIGNED}>Chưa phân công</option>
            {admins.map((admin) => (
              <option key={admin.id} value={admin.id}>
                {admin.displayName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <AdminLabel htmlFor={ids.interest}>Quan tâm</AdminLabel>
          <select
            id={ids.interest}
            name="interest"
            defaultValue={query.interest ?? ''}
            className={`${adminControl} mt-1`}
          >
            <option value="">Tất cả</option>
            {interests.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <AdminLabel htmlFor={ids.learner}>Đối tượng</AdminLabel>
          <select
            id={ids.learner}
            name="learner"
            defaultValue={query.learnerType ?? ''}
            className={`${adminControl} mt-1`}
          >
            <option value="">Tất cả</option>
            {learnerTypes.map((type) => (
              <option key={type} value={type}>
                {learnerTypeLabels[type]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <AdminLabel htmlFor={ids.contactTime}>Giờ liên hệ</AdminLabel>
          <select
            id={ids.contactTime}
            name="contactTime"
            defaultValue={query.contactTime ?? ''}
            className={`${adminControl} mt-1`}
          >
            <option value="">Tất cả</option>
            {contactTimes.map((time) => (
              <option key={time} value={time}>
                {contactTimeLabels[time]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <AdminLabel htmlFor={ids.locale}>Ngôn ngữ</AdminLabel>
          <select
            id={ids.locale}
            name="locale"
            defaultValue={query.locale ?? ''}
            className={`${adminControl} mt-1`}
          >
            <option value="">Tất cả</option>
            {enquiryLocales.map((locale) => (
              <option key={locale} value={locale}>
                {localeLabels[locale]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <AdminLabel htmlFor={ids.from}>Từ ngày</AdminLabel>
          <input
            id={ids.from}
            name="from"
            type="date"
            defaultValue={query.from ?? ''}
            className={`${adminControl} mt-1`}
          />
        </div>

        <div>
          <AdminLabel htmlFor={ids.to}>Đến ngày</AdminLabel>
          <input
            id={ids.to}
            name="to"
            type="date"
            defaultValue={query.to ?? ''}
            className={`${adminControl} mt-1`}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <SubmitButton>Lọc</SubmitButton>
        {hasActiveFilters(query) ? (
          <Link
            href={adminRoutes.enquiries}
            className="min-h-9 rounded-sm px-2 py-2 text-sm font-medium text-primary-ink hover:bg-magenta-50"
          >
            Xoá bộ lọc
          </Link>
        ) : null}
      </div>
    </form>
  )
}
