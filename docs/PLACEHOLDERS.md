# Pre-launch checklist

Everything on this page is **not real data**. Work top to bottom.

A development-only banner lists outstanding company fields on every page and
disappears by itself once `src/lib/site-config.ts` has no `placeholder` entries
left. It never renders in production, so this checklist is the authority.

To find anything still outstanding:

```bash
grep -rn "PLACEHOLDER" src/
```

---

## 1. Company details — **blocking**

`src/lib/site-config.ts`

Each field is wrapped as `placeholder(...)` or `verified(...)`. Replace the
value **and** change the wrapper to `verified(...)`.

| Field                            | Currently                       | Where it shows                          |
| -------------------------------- | ------------------------------- | --------------------------------------- |
| `phone` / `phoneHref`            | `+84 000 000 000`               | Header, footer, contact, form success    |
| `email`                          | `lienhe@thaianhgiang.example`   | Footer, contact                          |
| `addressLine` / `addressCity`    | `Số 00, Đường ABC…`             | Footer, contact, JSON-LD                 |
| `latitude` / `longitude`         | Ho Chi Minh City centre         | `LocalBusiness` structured data          |
| `businessRegistrationNumber`     | `0000000000`                    | Footer legal block, About                |
| `businessRegistrationAuthority`  | Placeholder DPI name            | Footer legal block, About                |
| `businessRegistrationDate`       | `2024-01-01`                    | About                                    |
| `taxCode`                        | `0000000000`                    | Footer, About                            |
| `legalRepresentative`            | `Nguyễn Văn A`                  | About                                    |
| `openingHours`                   | Mon–Fri 08:00–21:00, weekend    | Contact, structured data                 |
| `social`                         | All empty                       | Footer (each empty URL hides its link)   |

> The business registration number in the footer is a Vietnamese convention and
> a genuine trust signal for local visitors. Do not remove the block — fill it in.

Company **names** are already `verified` — they came from the brief.

---

## 2. Teacher profiles — **blocking**

`src/content/teachers.ts`

The four profiles describe **people who do not exist**, and each `credentials`
array contains a literal `PLACEHOLDER` entry. Publishing them as real staff is a
false credential claim.

Either:

- replace with genuine profiles, with each person's consent, and verified
  qualifications; or
- **empty the array** — the Teachers page and every teacher block degrades to a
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

`src/content/courses.ts`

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

Also review the FAQ answers in `src/content/faqs.ts` — `faq-missed-class` and
`faq-trial` commit the company to specific undertakings (make-up sessions, a
free trial lesson).

---

## 5. Tuition

All courses are `tuition: { mode: 'consult' }`, which renders "discussed after
your placement assessment". This is honest and matches local market norms.

To publish a price, switch an entry to:

```ts
tuition: {
  mode: 'range',
  currency: 'VND',
  min: 3_200_000,
  max: 4_800_000,
  note: { vi: '…', en: '…' },   // optional
}
```

The UI already renders both forms.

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
