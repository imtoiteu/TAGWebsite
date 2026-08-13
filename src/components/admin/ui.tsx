import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'
import type { EnquiryStatus } from '@/db/schema'
import { statusPresentation } from '@/lib/enquiries/status'
import { formatDate, formatTime } from '@/lib/admin/format'

/**
 * Shared portal primitives.
 *
 * Small and unopinionated on purpose. These exist so that the enquiry screens
 * and whichever management screens come next look like one application without
 * anybody having to reproduce a table's border treatment from memory — not to
 * become a component framework. Anything that would need more than a couple of
 * props belongs in its own file.
 *
 * The portal reuses the site's design tokens (`globals.css`) but not its
 * components: `Section` and `Container` encode editorial rhythm and generous
 * whitespace, which is right for a marketing page and wrong for a work tool
 * where density is the point.
 */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-ink-950">{title}</h1>
        {description ? <p className="mt-1.5 text-sm text-ink-600">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  )
}

export function Panel({
  title,
  description,
  children,
  className,
}: {
  title?: string
  description?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('rounded-sm border border-border bg-surface', className)}>
      {title ? (
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="text-sm font-semibold text-ink-950">{title}</h2>
          {description ? <p className="mt-1 text-xs text-ink-600">{description}</p> : null}
        </div>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  )
}

/**
 * A table that scrolls horizontally inside its own box.
 *
 * Wrapping is not an option for tabular data — an eight-column enquiry row
 * reflowed onto a phone stops being a table — so the wrapper scrolls and the
 * page body never does. `tabindex` makes the scroll region reachable from the
 * keyboard, which is required whenever a scrollable area holds content.
 */
export function TableScroll({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div
      className="overflow-x-auto rounded-sm border border-border bg-surface"
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      {children}
    </div>
  )
}

export function Th({
  children,
  className,
  scope = 'col',
}: {
  children: ReactNode
  className?: string
  scope?: 'col' | 'row'
}) {
  return (
    <th
      scope={scope}
      className={cn(
        'whitespace-nowrap border-b border-border px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-ink-600',
        className,
      )}
    >
      {children}
    </th>
  )
}

export function Td({
  children,
  className,
  /** Hover text. Used where a cell truncates, so the full value stays reachable. */
  title,
}: {
  children: ReactNode
  className?: string
  title?: string
}) {
  return (
    <td
      title={title}
      className={cn('border-b border-border px-4 py-3 text-sm text-ink-800', className)}
    >
      {children}
    </td>
  )
}

/**
 * `whitespace-nowrap` because in a dense table the browser will otherwise break
 * a two-word status across lines — "Đã nhập / học" — which doubles the row
 * height and reads as two separate labels. The badge is short enough that
 * keeping it on one line costs nothing.
 */
export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  const presentation = statusPresentation(status)
  return (
    <Badge tone={presentation.tone} className="whitespace-nowrap">
      {presentation.label}
    </Badge>
  )
}

/**
 * A timestamp in a table cell.
 *
 * Date over time rather than side by side. `00:32 11/08/2026` on one line is the
 * widest cell in the enquiry list, and with seven columns it was pushing the
 * "Phụ trách" header out of view at 1440px — a table that scrolls on a large
 * desktop looks broken even when the scrolling works.
 */
export function TimeCell({ value }: { value: Date }) {
  return (
    <span className="block whitespace-nowrap tabular-nums leading-tight">
      {formatDate(value)}
      <span className="mt-0.5 block text-xs text-ink-500">{formatTime(value)}</span>
    </span>
  )
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-sm border border-dashed border-border-strong bg-surface-muted px-6 py-12 text-center">
      <p className="text-sm font-medium text-ink-900">{title}</p>
      {description ? <p className="mt-1.5 text-sm text-ink-600">{description}</p> : null}
    </div>
  )
}

/** A label/value pair, used down the side of an enquiry. */
export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[9rem_minmax(0,1fr)] gap-3 border-b border-border py-2.5 last:border-b-0">
      <dt className="text-xs font-semibold uppercase tracking-wider text-ink-600">{label}</dt>
      <dd className="min-w-0 text-sm text-ink-900">{children}</dd>
    </div>
  )
}

/**
 * Shown when a page needs the database and it is not reachable.
 *
 * Distinguishing "not configured yet" from "broken right now" matters: the
 * first is a setup step with a documented fix, and telling somebody their
 * database is down when they simply have not provisioned one sends them
 * debugging the wrong thing.
 */
export function DatabaseUnavailable({ configured }: { configured: boolean }) {
  return (
    <div className="rounded-sm border-l-2 border-warning-500 bg-warning-50 px-5 py-4">
      <p className="text-sm font-semibold text-warning-900">
        {configured ? 'Không kết nối được cơ sở dữ liệu' : 'Chưa cấu hình cơ sở dữ liệu'}
      </p>
      <p className="mt-1.5 text-sm text-warning-900">
        {configured
          ? 'Cơ sở dữ liệu đang không phản hồi. Liên hệ quản trị viên kỹ thuật; dữ liệu không bị mất.'
          : 'Biến môi trường DATABASE_URL chưa được đặt. Xem docs/ADMIN.md § Local setup.'}
      </p>
    </div>
  )
}
