import { z } from 'zod'
import { locales } from '@/lib/i18n/config'

/**
 * Lead (consultation enquiry) schema.
 *
 * This is the single validation definition, used by BOTH the client form and
 * the API route. Client-side validation is a convenience for the user; the
 * server re-validates the same shape because a client can be bypassed entirely.
 */

/**
 * Vietnamese mobile and landline numbers.
 *
 * Accepts `0xxxxxxxxx` (10 digits), `+84xxxxxxxxx` and `84xxxxxxxxx`, with
 * optional spaces, dots or hyphens as separators. Deliberately permissive about
 * formatting and strict about length — rejecting a real customer's number
 * because they typed a space is a far worse outcome than accepting a slightly
 * odd one.
 */
const vietnamesePhone = /^(?:\+?84|0)(?:[35789]\d{8}|2\d{9})$/

export const phoneField = z
  // The `error` option covers the wrong-type case (missing field, null, number).
  // Without it, omitting `phone` entirely surfaces Zod's raw English message
  // instead of a stable code the client can localise.
  .string({ error: 'phoneRequired' })
  .trim()
  .transform((value) => value.replace(/[\s.\-()]/g, ''))
  .refine((value) => value.length > 0, { message: 'phoneRequired' })
  .refine((value) => vietnamesePhone.test(value), { message: 'phoneInvalid' })

export const leadSchema = z.object({
  name: z
    .string({ error: 'nameRequired' })
    .trim()
    .min(1, { message: 'nameRequired' })
    .max(120, { message: 'nameTooLong' }),

  phone: phoneField,

  // Optional, but must be well-formed when supplied.
  email: z
    .union([z.literal(''), z.string().trim().email({ message: 'emailInvalid' }).max(200)], {
      error: 'emailInvalid',
    })
    .optional()
    .transform((value) => (value === '' ? undefined : value)),

  /** A course id, a program id, or 'general'. Free-form to avoid coupling the
      form to the catalogue; the server records whatever was chosen. */
  interest: z.string().trim().max(100).default('general'),

  learnerType: z.enum(['self', 'child', 'organisation']).default('self'),

  contactTime: z.enum(['any', 'morning', 'afternoon', 'evening']).default('any'),

  message: z.string().trim().max(2000, { message: 'messageTooLong' }).optional(),

  locale: z.enum(locales).default('vi'),

  /**
   * Honeypot. A real user never sees this field, so any value at all means a
   * bot filled the form in. Named `company` because that is a field name
   * scrapers reliably target.
   *
   * Note this ACCEPTS a non-empty value rather than rejecting it. Failing
   * validation here would return 400, telling the bot precisely which field
   * gave it away. Instead the route lets a filled honeypot pass validation and
   * then silently discards the submission with a 200, so an automated client
   * cannot distinguish success from detection.
   */
  company: z.string().max(200).optional(),
})

export type LeadInput = z.input<typeof leadSchema>
export type Lead = z.output<typeof leadSchema>

/**
 * Error codes this schema is allowed to emit.
 *
 * The API route filters against this list so that only known codes reach a
 * client. If a field is ever added without an explicit `error` annotation, Zod
 * would otherwise return raw English prose ("Invalid input: expected string,
 * received undefined") which the UI cannot localise and which exposes internal
 * shape. Anything unrecognised is replaced with `invalidValue`.
 */
export const LEAD_ERROR_CODES = [
  'nameRequired',
  'nameTooLong',
  'phoneRequired',
  'phoneInvalid',
  'emailInvalid',
  'messageTooLong',
  'invalidValue',
] as const

export type LeadErrorCode = (typeof LEAD_ERROR_CODES)[number]

export function toKnownErrorCode(message: string): LeadErrorCode {
  return (LEAD_ERROR_CODES as readonly string[]).includes(message)
    ? (message as LeadErrorCode)
    : 'invalidValue'
}

/** A stored lead, with server-assigned fields the client cannot influence. */
export interface StoredLead extends Omit<Lead, 'company'> {
  id: string
  receivedAt: string
  /** Truncated, for abuse investigation only. Never displayed. */
  sourceHash: string
}
