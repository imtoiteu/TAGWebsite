import { z } from 'zod'
import { company, type Fact } from '@/lib/site-config'

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  SITE SETTINGS SCHEMA
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * The company facts, moved out of `src/lib/site-config.ts` and into the
 * database so a staff member can correct a phone number without a deployment.
 *
 * ── The shape is deliberately IDENTICAL to `company` ───────────────────────
 *
 * Every field is still a `Fact<T>` — a value plus `verified | placeholder`
 * provenance — because that wrapper is load-bearing. It powers the development
 * banner, the pre-launch checklist and `outstandingPlaceholders()`, and it is
 * what stops a plausible-looking invented address from quietly becoming "the
 * company's address" with nobody able to say whether anyone ever checked it.
 *
 * Keeping the shape identical also means the sixty-odd call sites that read
 * `f(company.phone)` become `f(settings.phone)` and nothing else changes.
 *
 * `src/lib/site-config.ts` remains as the DEFAULTS: the values a fresh database
 * starts from, and the fallback when no settings row exists yet.
 */

const factOf = <T extends z.ZodTypeAny>(inner: T) =>
  z.object({
    value: inner,
    status: z.enum(['verified', 'placeholder']),
  })

const openingHoursSchema = z.array(
  z.object({
    days: z.array(z.string().min(1)).min(1),
    opens: z.string().regex(/^\d{2}:\d{2}$/, 'Giờ mở cửa phải theo dạng HH:MM'),
    closes: z.string().regex(/^\d{2}:\d{2}$/, 'Giờ đóng cửa phải theo dạng HH:MM'),
  }),
)

/**
 * A social URL, or an empty string.
 *
 * Empty is meaningful rather than missing: it hides that link everywhere it
 * appears, which is the correct behaviour for a company that genuinely has no
 * LinkedIn page. `z.url()` alone would reject the empty string and force a
 * placeholder URL to exist, which is how a footer ends up linking to nothing.
 */
const socialUrl = z.union([z.literal(''), z.url('Phải là một địa chỉ web hợp lệ')])

export const settingsSchema = z.object({
  legalNameVi: factOf(z.string().min(1, 'Không được để trống')),
  legalNameEn: factOf(z.string().min(1, 'Không được để trống')),
  shortName: factOf(z.string().min(1, 'Không được để trống')),
  brandName: factOf(z.string().min(1, 'Không được để trống')),
  brandNameFull: factOf(z.string().min(1, 'Không được để trống')),

  phone: factOf(z.string().min(1, 'Không được để trống')),
  phoneHref: factOf(
    z.string().regex(/^\+\d{6,15}$/, 'Phải ở dạng E.164, ví dụ +84338767667'),
  ),
  email: factOf(z.email('Địa chỉ email không hợp lệ')),
  addressLine: factOf(z.string().min(1, 'Không được để trống')),
  addressCity: factOf(z.string().min(1, 'Không được để trống')),
  addressCountry: factOf(z.string().min(1, 'Không được để trống')),
  addressCountryCode: factOf(z.string().length(2, 'Mã quốc gia gồm đúng 2 ký tự')),

  latitude: factOf(z.number().min(-90).max(90)),
  longitude: factOf(z.number().min(-180).max(180)),

  businessRegistrationNumber: factOf(z.string().min(1, 'Không được để trống')),
  businessRegistrationAuthority: factOf(z.string().min(1, 'Không được để trống')),
  businessRegistrationDate: factOf(
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Phải theo dạng YYYY-MM-DD'),
  ),
  taxCode: factOf(z.string().min(1, 'Không được để trống')),
  legalRepresentative: factOf(z.string().min(1, 'Không được để trống')),

  openingHours: factOf(openingHoursSchema),

  social: factOf(
    z.object({
      facebook: socialUrl,
      youtube: socialUrl,
      linkedin: socialUrl,
      zalo: socialUrl,
    }),
  ),
})

export type SiteSettings = z.infer<typeof settingsSchema>
export type SettingsField = keyof SiteSettings

/**
 * The defaults, taken from `site-config.ts`.
 *
 * `company` is declared `as const`, which makes its arrays and objects readonly
 * and its strings literal types. Zod's inferred type is mutable and widened, so
 * the two describe the same data with different modifiers — hence the cast,
 * which is checked at runtime by `settingsSchema.parse` in the store rather
 * than trusted here.
 */
export const defaultSettings = company as unknown as SiteSettings

/** Every field name, in the order they should appear in the settings form. */
export const settingsFields = Object.keys(defaultSettings) as SettingsField[]

/** Reads the value out of a fact, dropping the provenance wrapper. */
export function value<T>(fact: Fact<T>): T {
  return fact.value
}
