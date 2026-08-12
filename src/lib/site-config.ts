/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH FOR COMPANY FACTS
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Every factual claim about the company lives here and nowhere else. Anything
 * marked `PLACEHOLDER` is NOT real data — it is a structurally-correct stand-in
 * so the site can be built and reviewed before the real details are supplied.
 *
 * See `docs/PLACEHOLDERS.md` for the replacement checklist. Search the codebase
 * for the string "PLACEHOLDER" to find anything still outstanding.
 *
 * Values that are real (the registered company names) are marked `verified`.
 */

export type PlaceholderStatus = 'verified' | 'placeholder'

/** Wraps a value with provenance so the UI can flag unverified data in dev. */
export interface Fact<T> {
  value: T
  status: PlaceholderStatus
}

const verified = <T,>(value: T): Fact<T> => ({ value, status: 'verified' })
const placeholder = <T,>(value: T): Fact<T> => ({ value, status: 'placeholder' })

export const company = {
  /** Registered Vietnamese name — supplied by the client, treated as authoritative. */
  legalNameVi: verified(
    'CÔNG TY TNHH DỊCH VỤ VÀ PHÁT TRIỂN GIÁO DỤC THÁI ANH GIANG TAG',
  ),
  /** Registered English name — supplied by the client. */
  legalNameEn: verified(
    'THAI ANH GIANG TAG EDUCATIONAL DEVELOPMENT AND SERVICES COMPANY LIMITED',
  ),
  /** Trading / short name used throughout the UI. */
  shortName: verified('THAI ANH GIANG TAG CO., LTD'),
  /** The brand mark shown in the header. */
  brandName: verified('TAG'),
  brandNameFull: verified('Thái Anh Giang TAG'),

  // ── Contact details ────────────────────────────────────────────────────────
  // PLACEHOLDER: replace all of the following with real company data.
  phone: placeholder('+84 000 000 000'),
  /** Digits only, for `tel:` links. */
  phoneHref: placeholder('+84000000000'),
  email: placeholder('lienhe@thaianhgiang.example'),
  addressLine: placeholder('Số 00, Đường ABC, Phường XYZ'),
  addressCity: placeholder('Thành phố Hồ Chí Minh'),
  addressCountry: verified('Việt Nam'),
  addressCountryCode: verified('VN'),
  /** Geo coordinates power the LocalBusiness structured data + any future map. */
  latitude: placeholder(10.762622),
  longitude: placeholder(106.660172),

  // ── Legal / registration ───────────────────────────────────────────────────
  // Vietnamese sites conventionally publish the business registration number in
  // the footer; it is a genuine trust signal for local visitors.
  businessRegistrationNumber: placeholder('0000000000'),
  businessRegistrationAuthority: placeholder(
    'Sở Kế hoạch và Đầu tư Thành phố Hồ Chí Minh',
  ),
  businessRegistrationDate: placeholder('2024-01-01'),
  taxCode: placeholder('0000000000'),
  legalRepresentative: placeholder('Nguyễn Văn A'),

  // ── Operating hours (used for LocalBusiness structured data) ───────────────
  openingHours: placeholder([
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '21:00' },
    { days: ['Saturday', 'Sunday'], opens: '08:00', closes: '17:30' },
  ]),

  // ── Social profiles ────────────────────────────────────────────────────────
  // Leave a URL empty to hide that link everywhere it appears.
  social: placeholder({
    facebook: '',
    youtube: '',
    linkedin: '',
    zalo: '',
  }),
} as const

/**
 * Canonical origin, used for absolute URLs in metadata, sitemap and JSON-LD.
 * Set `NEXT_PUBLIC_SITE_URL` in the environment for production.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
).replace(/\/$/, '')

/** Convenience accessor — reads the value and drops the provenance wrapper. */
export function f<T>(fact: Fact<T>): T {
  return fact.value
}

/** Lists every placeholder field. Used by the dev-only banner and the docs. */
export function outstandingPlaceholders(): string[] {
  return Object.entries(company)
    .filter(([, fact]) => (fact as Fact<unknown>).status === 'placeholder')
    .map(([key]) => key)
}
