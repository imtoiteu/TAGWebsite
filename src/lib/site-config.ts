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
  phone: verified('033 876 7667'),
  /** E.164, for `tel:` links — the leading 0 becomes +84. */
  phoneHref: verified('+84338767667'),
  email: verified('thaianhite@gmail.com'),
  addressLine: verified('B14 Khu quy hoạch 78 Trung Tiền, Phường Văn Miếu - Quốc Tử Giám'),
  addressCity: verified('Thành phố Hà Nội'),
  addressCountry: verified('Việt Nam'),
  addressCountryCode: verified('VN'),
  /**
   * Geo coordinates power the LocalBusiness structured data + any future map.
   *
   * PLACEHOLDER: approximate, derived from the ward in the registered address
   * rather than surveyed. They are close enough not to point search engines at
   * the wrong city, but the building has not been located — replace with the
   * real pin before relying on these for a map or directions.
   */
  latitude: placeholder(21.0245),
  longitude: placeholder(105.834),

  // ── Legal / registration ───────────────────────────────────────────────────
  // Vietnamese sites conventionally publish the business registration number in
  // the footer; it is a genuine trust signal for local visitors.
  businessRegistrationNumber: verified('0111565076'),
  /**
   * PLACEHOLDER: the issuing authority was not supplied. This is the expected
   * body for a Hanoi registration, but it has NOT been read off the giấy chứng
   * nhận đăng ký doanh nghiệp — confirm the exact wording there. It is published
   * on the About page and in the footer.
   */
  businessRegistrationAuthority: placeholder(
    'Phòng Đăng ký kinh doanh - Sở Kế hoạch và Đầu tư Thành phố Hà Nội',
  ),
  /** Ngày đăng ký lần đầu: 08/07/2026. */
  businessRegistrationDate: verified('2026-07-08'),
  /**
   * Under Vietnamese law the mã số doanh nghiệp IS the mã số thuế — one number
   * serves as both, so this deliberately mirrors businessRegistrationNumber.
   */
  taxCode: verified('0111565076'),
  /** Người đại diện theo pháp luật. Shown on About. */
  legalRepresentative: verified('Đặng Thị Thùy Giang'),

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
