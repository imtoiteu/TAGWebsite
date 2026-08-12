'use client'

import { useId, useRef, useState } from 'react'
import { AlertIcon, CheckIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Field, SelectInput, TextArea, TextInput } from '@/components/ui/Field'
import { leadSchema } from '@/lib/leads/schema'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { company, f } from '@/lib/site-config'

type Status = 'idle' | 'submitting' | 'success' | 'error'

export interface InterestOption {
  value: string
  label: string
  group?: string
}

/**
 * Consultation enquiry form.
 *
 * Validates with the same Zod schema the API uses, so client and server can
 * never disagree about what is acceptable. The server still re-validates —
 * this is a convenience layer, not a security boundary.
 *
 * Error codes come back from the API as stable identifiers (`phoneInvalid`)
 * and are mapped to localised strings here, which keeps the API free of
 * user-facing prose.
 */
export function LeadForm({
  locale,
  interests,
  defaultInterest,
}: {
  locale: Locale
  interests: InterestOption[]
  defaultInterest?: string
}) {
  const dict = getDictionary(locale)
  const formId = useId()
  const [status, setStatus] = useState<Status>('idle')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const statusRef = useRef<HTMLDivElement>(null)

  const messages = dict.form.validation
  const translate = (code: string | undefined): string | undefined => {
    if (!code) return undefined
    return code in messages ? messages[code as keyof typeof messages] : code
  }

  const grouped = interests.reduce<Record<string, InterestOption[]>>((acc, option) => {
    const key = option.group ?? ''
    ;(acc[key] ??= []).push(option)
    return acc
  }, {})

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)

    const formData = new FormData(event.currentTarget)
    const payload = {
      name: String(formData.get('name') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      email: String(formData.get('email') ?? ''),
      interest: String(formData.get('interest') ?? 'general'),
      learnerType: String(formData.get('learnerType') ?? 'self'),
      contactTime: String(formData.get('contactTime') ?? 'any'),
      message: String(formData.get('message') ?? ''),
      company: String(formData.get('company') ?? ''),
      locale,
    }

    const parsed = leadSchema.safeParse(payload)
    if (!parsed.success) {
      const errors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0]
        if (typeof field === 'string' && !errors[field]) errors[field] = issue.message
      }
      setFieldErrors(errors)
      setStatus('error')
      // Move focus to the summary so the failure is announced, not silent.
      requestAnimationFrame(() => statusRef.current?.focus())
      return
    }

    setFieldErrors({})
    setStatus('submitting')

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        setStatus('success')
        requestAnimationFrame(() => statusRef.current?.focus())
        return
      }

      const body = (await response.json().catch(() => null)) as {
        error?: string
        fieldErrors?: Record<string, string>
      } | null

      if (body?.fieldErrors) setFieldErrors(body.fieldErrors)
      if (body?.error === 'rateLimited') setSubmitError(messages.rateLimited)

      setStatus('error')
      requestAnimationFrame(() => statusRef.current?.focus())
    } catch {
      // Network failure, offline, or the request was blocked.
      setStatus('error')
      requestAnimationFrame(() => statusRef.current?.focus())
    }
  }

  if (status === 'success') {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="border-l-2 border-success-600 bg-success-50 p-7"
      >
        <h3 className="flex items-center gap-2.5 text-h3 font-medium text-ink-950">
          <CheckIcon className="size-5 text-success-600" />
          {dict.form.successTitle}
        </h3>
        <p className="mt-3 leading-relaxed text-ink-700">{dict.form.successBody}</p>
        <p className="mt-4">
          <a
            href={`tel:${f(company.phoneHref)}`}
            className="rounded-sm font-semibold text-magenta-700 underline-offset-4 hover:underline"
          >
            {f(company.phone)}
          </a>
        </p>
        <Button
          variant="secondary"
          className="mt-6"
          onClick={() => {
            setStatus('idle')
            setFieldErrors({})
          }}
        >
          {dict.form.successAgain}
        </Button>
      </div>
    )
  }

  const hasFieldErrors = Object.keys(fieldErrors).length > 0
  const isSubmitting = status === 'submitting'

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {/* Live region: announces validation failure and submission errors. */}
      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="focus:outline-none">
        {status === 'error' && (hasFieldErrors || submitError) ? (
          <div className="flex items-start gap-2.5 border-l-2 border-danger-500 bg-danger-50 p-4 text-sm text-danger-700">
            <AlertIcon className="mt-0.5 size-4 shrink-0" />
            <span>{submitError ?? dict.form.fixErrors}</span>
          </div>
        ) : null}
        {status === 'error' && !hasFieldErrors && !submitError ? (
          <div className="flex items-start gap-2.5 border-l-2 border-danger-500 bg-danger-50 p-4 text-sm text-danger-700">
            <AlertIcon className="mt-0.5 size-4 shrink-0" />
            <span>
              <strong className="font-semibold">{dict.form.errorTitle}.</strong>{' '}
              {dict.form.errorBody}
            </span>
          </div>
        ) : null}
      </div>

      {/* Honeypot. Hidden from sight and from assistive technology, and removed
          from the tab order — a human will never fill it in. Not `display:none`,
          which some bots specifically skip. */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${formId}-company`}>Company</label>
        <input
          id={`${formId}-company`}
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id={`${formId}-name`}
          label={dict.form.nameLabel}
          required
          error={translate(fieldErrors.name)}
        >
          <TextInput
            id={`${formId}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            placeholder={dict.form.namePlaceholder}
            error={translate(fieldErrors.name)}
            disabled={isSubmitting}
          />
        </Field>

        <Field
          id={`${formId}-phone`}
          label={dict.form.phoneLabel}
          required
          error={translate(fieldErrors.phone)}
        >
          <TextInput
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder={dict.form.phonePlaceholder}
            error={translate(fieldErrors.phone)}
            disabled={isSubmitting}
          />
        </Field>
      </div>

      <Field
        id={`${formId}-email`}
        label={dict.form.emailLabel}
        optionalLabel={dict.common.optional}
        error={translate(fieldErrors.email)}
      >
        <TextInput
          id={`${formId}-email`}
          name="email"
          type="email"
          autoComplete="email"
          maxLength={200}
          placeholder={dict.form.emailPlaceholder}
          error={translate(fieldErrors.email)}
          disabled={isSubmitting}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${formId}-learnerType`} label={dict.form.learnerLabel}>
          <SelectInput
            id={`${formId}-learnerType`}
            name="learnerType"
            defaultValue="self"
            disabled={isSubmitting}
          >
            <option value="self">{dict.form.learnerSelf}</option>
            <option value="child">{dict.form.learnerChild}</option>
            <option value="organisation">{dict.form.learnerOrganisation}</option>
          </SelectInput>
        </Field>

        <Field id={`${formId}-contactTime`} label={dict.form.contactTimeLabel}>
          <SelectInput
            id={`${formId}-contactTime`}
            name="contactTime"
            defaultValue="any"
            disabled={isSubmitting}
          >
            <option value="any">{dict.form.contactTimeAny}</option>
            <option value="morning">{dict.form.contactTimeMorning}</option>
            <option value="afternoon">{dict.form.contactTimeAfternoon}</option>
            <option value="evening">{dict.form.contactTimeEvening}</option>
          </SelectInput>
        </Field>
      </div>

      <Field id={`${formId}-interest`} label={dict.form.interestLabel}>
        <SelectInput
          id={`${formId}-interest`}
          name="interest"
          defaultValue={defaultInterest ?? 'general'}
          disabled={isSubmitting}
        >
          <option value="general">{dict.form.interestGeneral}</option>
          {Object.entries(grouped).map(([group, options]) =>
            group ? (
              <optgroup key={group} label={group}>
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ) : (
              options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))
            ),
          )}
        </SelectInput>
      </Field>

      <Field
        id={`${formId}-message`}
        label={dict.form.messageLabel}
        optionalLabel={dict.common.optional}
        error={translate(fieldErrors.message)}
      >
        <TextArea
          id={`${formId}-message`}
          name="message"
          maxLength={2000}
          placeholder={dict.form.messagePlaceholder}
          error={translate(fieldErrors.message)}
          disabled={isSubmitting}
        />
      </Field>

      <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? dict.form.submitting : dict.form.submit}
        </Button>
        <p className="text-xs leading-relaxed text-ink-500 sm:max-w-xs">
          {dict.consult.privacyNote}
        </p>
      </div>
    </form>
  )
}
