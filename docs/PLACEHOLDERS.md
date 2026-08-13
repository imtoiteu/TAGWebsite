# Pre-launch checklist

> **The live checklist is now `/admin/checklist` in the admin portal.**
>
> Content and company details moved into the database — see
> [`CONTENT.md`](CONTENT.md). That screen reads the actual data and orders it by
> consequence, putting demo content that is *published right now* first. This
> file remains as the background reasoning and covers the items the portal
> cannot see: legal text, brand assets and environment variables.

Everything described below as placeholder data is **not real**. Work top to
bottom.

A development-only banner lists unverified company fields on every page and
disappears once every field is marked verified at `/admin/settings`. It never
renders in production.

---

## 1. Company details — **blocking**

Edit these at **`/admin/settings`**, and tick “Đã xác minh” on each one.
(`src/lib/site-config.ts` now holds only the initial defaults the database was
seeded from; editing it changes nothing a visitor sees.)

Registration details were supplied on 13/08/2026 and are now `verified`. What
remains outstanding:

| Field                            | Currently                       | Where it shows                          |
| -------------------------------- | ------------------------------- | --------------------------------------- |
| `latitude` / `longitude`         | Approx. ward centroid, Hà Nội   | `LocalBusiness` structured data          |
| `businessRegistrationAuthority`  | Expected Hà Nội DPI wording     | Footer legal block, About                |
| `openingHours`                   | Mon–Fri 08:00–21:00, weekend    | Contact, structured data                 |
| `social`                         | All empty                       | Footer (each empty URL hides its link)   |

Already filled in and `verified`: `phone` / `phoneHref`, `email`, `addressLine`,
`addressCity`, `businessRegistrationNumber`, `businessRegistrationDate`,
`legalRepresentative` and `taxCode` (which is the same number as the business
registration number — under Vietnamese law the mã số doanh nghiệp serves as the
mã số thuế).

> The business registration number in the footer is a Vietnamese convention and
> a genuine trust signal for local visitors. Do not remove the block — fill it in.

Company **names** are already `verified` — they came from the brief.

---

## 2. Teacher profiles — **blocking**

Edit at **`/admin/content/teachers`**.

The seven profiles describe **people who do not exist**. Publishing them as real
staff is a false credential claim. All seven are marked `demo`, so
`/admin/checklist` lists them and flags that they are currently published.

Either:

- replace with genuine profiles, with each person’s consent, and verified
  qualifications; or
- **archive all seven** — the Teachers page and every teacher block degrades to a
  proper empty state, and the site remains coherent.

---

## 3. Legal text — **blocking**

`src/content/legal.ts`

Structurally complete drafts of a privacy policy and terms of use, written to
describe what this site actually does (collects enquiry details; sets no
cookies; runs no analytics). **They have not been reviewed by a lawyer** and have
not been checked against Nghị định 13/2023/NĐ-CP on personal data protection.

Two sections contain an explicit `PLACEHOLDER` and cannot ship as-is:

- data **retention period** (privacy policy)
- **limitation of liability** wording (terms)

While any section contains the string `PLACEHOLDER`, both pages display a visible
draft notice **to real visitors** — deliberately, unlike the dev-only company
banner. It disappears automatically once the placeholders are gone.

Update `lastUpdated` when the reviewed text lands.

---

## 4. Course operational facts — **verify before launch**

Edit at **`/admin/content/courses`**.

Durations, weekly hours, class-size caps and delivery modes are *structurally
realistic defaults*, not confirmed policy. They appear prominently on every
course page and in structured data, so a visitor will treat them as commitments.

Confirm each against how TAG actually intends to operate:

| Course                 | Weeks | Hrs/wk | Max class |
| ---------------------- | ----- | ------ | --------- |
| Tiếng Anh giao tiếp    | 12    | 3      | 14        |
| Tiếng Anh thiếu nhi    | 16    | 3      | 12        |
| IELTS Nền tảng         | 14    | 4      | 12        |
| Tiếng Anh thiếu niên   | 16    | 3      | 14        |
| Tiếng Anh công sở      | 10    | 3      | 12        |

Also review the FAQ answers at `/admin/content/faqs` — `faq-missed-class` and
`faq-trial` commit the company to specific undertakings (make-up sessions, a
free trial lesson).

---

## 5. Tuition

All courses are `tuition: { mode: 'consult' }`, which renders "discussed after
your placement assessment". This is honest and matches local market norms.

To publish a price, edit the course's **Học phí** field at
`/admin/content/courses` — it is one of the JSON fields (see
[`CONTENT.md`](CONTENT.md) § 5) — to:

```json
{
  "mode": "range",
  "currency": "VND",
  "min": 3200000,
  "max": 4800000,
  "note": { "vi": "…", "en": "…" }
}
```

`note` is optional. The UI already renders both forms.

---

## 6. Environment

`.env.example` → `.env.local` (dev) or your host's environment (production).

- `NEXT_PUBLIC_SITE_URL` — **must** be the real origin in production. Canonical
  URLs, hreflang, sitemap and JSON-LD all derive from it.
- `NEXT_PUBLIC_ALLOW_INDEXING=true` — **only** on the production host. Anything
  else serves `Disallow: /`, which keeps staging out of the index.
- `LEAD_HASH_SECRET` — set to a long random value (`openssl rand -hex 32`).
  Without it the IP hash is predictable.
- `LEAD_SINK` — decide where enquiries go. See [`DEPLOYMENT.md`](DEPLOYMENT.md);
  the default in production is `console`, which means **enquiries only reach your
  logs** until you configure something durable.

---

## 7. Brand assets

- `src/components/layout/Logo.tsx` is a typographic wordmark standing in for a
  real identity. Replace its internals only; every call site stays unchanged.
- No favicon ships. Add `src/app/icon.png` (and optionally `apple-icon.png`) and
  Next will wire up the tags.
- `src/app/opengraph-image.tsx` uses ASCII-only text on purpose: the renderer's
  fallback font does not reliably carry Vietnamese stacked diacritics, and an
  unsupported glyph renders as a blank box. If you localise it, embed a font
  with proper Vietnamese support and verify the output.

---

## 8. Before you announce it

- [ ] `npm run build && npm test` — all green
- [ ] Manual screen-reader pass (automated checks catch roughly a third to a half of real defects)
- [ ] Submit a real enquiry end to end and confirm it arrives where you expect
- [ ] Confirm `/robots.txt` allows indexing **only** on production
- [ ] Submit `/sitemap.xml` to Google Search Console
- [ ] Check the social card with a real share preview
