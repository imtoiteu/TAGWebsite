# Demo data — what must be replaced before launch

The site is built out with **realistic sample content** so it can be reviewed as
a finished product before real company data exists. That content is deliberately
convincing, which is exactly why it needs a hard mechanism to stop it reaching
production. This page is that mechanism's documentation.

```bash
npm run content:report      # authoritative list of everything unverified
```

Exits non-zero while demo content remains.

---

## How provenance works

Every content entity declares where its data came from:

| Value | Meaning | Action needed |
| --- | --- | --- |
| `demo` | Sample content invented to exercise the design. **Not true of TAG.** | Replace or delete |
| `draft` | Written from real company direction, not yet fact-checked. | Confirm |
| `verified` | Confirmed accurate by TAG. | None |

```ts
{
  id: 'gv-nguyen-minh-anh',
  provenance: 'demo',
  provenanceNote: 'Fictional profile. Replace with a real teacher and verified credentials.',
  …
}
```

**The default is `demo`.** Omitting the field means "treat as unverified" — a
forgotten annotation can never fail toward "assume it is real".

### The production gate

```bash
CONTENT_REQUIRE_VERIFIED=true npm run build
```

Fails the build while any entity is still `demo`. Turn this on in the production
pipeline once real data has landed, and sample content can never ship by
accident. Implemented in `src/lib/content/repository.ts`.

---

## What is currently demo, and why

### 🔴 Teacher profiles — `src/content/teachers.ts`

**All seven describe people who do not exist.** Publishing them as staff would be
a false credential claim.

Replace with real profiles (with each person's written consent and verified
qualifications), or **empty the array** — the Teachers page and every teacher
block degrades to a proper empty state.

### 🔴 Study-abroad destinations — `src/content/destinations.ts`

Cost ranges, language requirements and intake months for Australia, Canada, the
UK, and China/Taiwan. These are broad public figures that **change every year**,
and a family could make a real financial decision on them.

Verify against current official sources, or remove the entries — the Study Abroad
page renders correctly without them.

> These entries are descriptive only. There is deliberately **no** claim of
> university partnership, overseas representation, guaranteed admission,
> scholarship outcomes or success rates. Do not add any without evidence.

### 🔴 Service packages — `src/content/programs.ts`

The advisory and corporate-training tiers (`service.packages`) with their scopes
and durations are proposals, not committed offerings. Confirm what TAG will
actually deliver, and at what price, before these services open.

### 🔴 Course operational facts — `src/content/courses.ts`

Schedules, class caps, durations, prerequisites and assessment models are
structurally realistic defaults, shown prominently and read as commitments:

| Course | Weeks | Hrs/wk | Max class | Schedule |
| --- | --- | --- | --- | --- |
| Tiếng Anh giao tiếp | 12 | 3 | 14 | Tue & Thu 18:30–20:00 |
| Tiếng Anh thiếu nhi | 16 | 3 | 12 | Sat & Sun 09:00–10:30 |
| IELTS Nền tảng | 14 | 4 | 12 | Mon/Wed/Fri 19:00–20:30 |
| Tiếng Anh thiếu niên | 16 | 3 | 14 | Tue & Thu 17:30–19:00 |
| Tiếng Anh công sở | 10 | 3 | 12 | Sat 09:00–12:00 |

### 🔴 Chinese program — `src/content/programs.ts`, `src/content/pathways.ts`

Status is `coming_soon` and the HSK stage durations are illustrative. Confirm the
real launch plan and staffing, or move the status to `in_development`.

### 🟡 Draft content

Areas, the English program, most FAQs and all articles are `draft`: written from
real company direction but not fact-checked. Several FAQs commit TAG to specific
undertakings — **`faq-missed-class`** (make-up sessions), **`faq-trial`** (a free
trial lesson) and **`faq-ielts-target`** (no score guarantee). Confirm these are
actual policy.

---

## Company information — `src/lib/site-config.ts`

Not part of the content layer. Fourteen fields are placeholders:

| Field | Currently | Appears |
| --- | --- | --- |
| `phone` / `phoneHref` | `+84 000 000 000` | Header, footer, contact, form success |
| `email` | `lienhe@thaianhgiang.example` | Footer, contact |
| `addressLine` / `addressCity` | `Số 00, Đường ABC…` | Footer, contact, JSON-LD |
| `latitude` / `longitude` | HCMC centre | `LocalBusiness` structured data |
| `businessRegistrationNumber` | `0000000000` | Footer legal block, About |
| `businessRegistrationAuthority` | Placeholder DPI | Footer legal block, About |
| `businessRegistrationDate` | `2024-01-01` | About |
| `taxCode` | `0000000000` | Footer, About |
| `legalRepresentative` | `Nguyễn Văn A` | About |
| `openingHours` | Mon–Fri 08:00–21:00 | Contact, structured data |
| `social` | All empty | Footer (empty URLs hide their link) |

Company **names** are already `verified` — they came from the brief.

A development-only banner lists outstanding fields on every page. It never
renders in production.

---

## Legal text — `src/content/legal.ts`

Structurally complete drafts of a privacy policy and terms of use. **Not reviewed
by a lawyer** and not checked against Nghị định 13/2023/NĐ-CP.

Two sections contain an explicit `PLACEHOLDER` and cannot ship: the data
**retention period** and the **limitation of liability** wording.

While any section contains that string, both pages show a visible draft notice
**to real visitors** — deliberately, unlike the dev-only company banner.

---

## Deliberately absent

Not oversights. Adding these without evidence would be misrepresentation:

- **Testimonials.** `src/content/testimonials.ts` ships empty. Invented reviews
  attribute words to people who never said them and are unlawful in many
  jurisdictions. Every surface that renders them hides itself when empty.
- **Statistics.** No "10 years / 30,000 learners" anywhere. The company is new.
  The homepage makes *commitments* instead — class caps, honest placement,
  written feedback, no score guarantee — which are true by construction.
- **Partner logos, accreditations, success rates.** None claimed.

---

## Replacement order

1. **Company information** — blocks everything; 15 minutes of data entry.
2. **Teacher profiles** — replace or empty. Highest misrepresentation risk.
3. **Course operational facts** — confirm the table above.
4. **Legal review** — privacy and terms.
5. **Study-abroad destinations** — verify or remove.
6. **Service packages** — confirm scope and pricing.
7. **Status review** — is Chinese really `coming_soon`? Is anything now `active`?

Then:

```bash
npm run content:report                      # expect: all verified
CONTENT_REQUIRE_VERIFIED=true npm run build # expect: passes
```

Only then set `NEXT_PUBLIC_ALLOW_INDEXING=true`.
