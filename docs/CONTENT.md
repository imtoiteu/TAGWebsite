# Editing content

> **Working with sample data?** Read [`DEMO-DATA.md`](DEMO-DATA.md) first — most
> content currently in the repo is realistic sample data that must be replaced
> before launch, and there is a mechanism for tracking it.

All content lives in `src/content/`. Everything is validated at build time, so
a mistake **fails the build with a readable message** rather than producing a
broken page.

After any change:

```bash
npm run build     # validates content
npm run dev       # check it
```

Every translatable field is an object with both locales:

```ts
title: { vi: 'Tiếng Anh giao tiếp', en: 'English Communication' }
```

Both are required. A missing locale is a type error.

**Slugs must be lowercase, hyphenated, ASCII** — write Vietnamese slugs without
diacritics (`tieng-anh-giao-tiep`, not `tiếng-anh-giao-tiếp`). Slugs must be
unique per locale; a collision fails the build.

---

## Add a course

`src/content/courses.ts` — copy an existing entry and edit.

```ts
{
  id: 'english-pronunciation',        // unique, never change once public
  programId: 'english',               // must match a program id
  slug: { vi: 'luyen-phat-am', en: 'pronunciation' },
  order: 6,                           // display order within the program
  featured: false,                    // true → appears on the homepage (keep ≤ 3)

  title:   { vi: '…', en: '…' },
  audience:{ vi: 'Who this is for, in plain language', en: '…' },
  summary: { vi: '…', en: '…' },

  level: { vi: 'A2 – B1 (theo CEFR)', en: 'A2 – B1 (CEFR)' },
  durationWeeks: 8,
  hoursPerWeek: 3,
  maxClassSize: 12,
  delivery: ['in-person', 'online'],  // 'in-person' | 'online' | 'hybrid'

  objectives: { vi: ['…', '…'], en: ['…', '…'] },   // min 2
  outcomes:   { vi: ['…', '…'], en: ['…', '…'] },   // min 2

  curriculum: [
    { title: { vi: '…', en: '…' }, detail: { vi: '…', en: '…' } },
  ],

  tuition: { mode: 'consult' },       // or a range, see below

  teacherIds: ['gv-nguyen-minh-anh'], // must resolve
  faqIds: ['faq-placement'],          // must resolve

  seo: {
    vi: { title: '…', description: '…' },   // description: 50–300 chars
    en: { title: '…', description: '…' },
  },
}
```

The course page, sitemap, structured data and footer links all pick it up
automatically.

### Publishing a price

```ts
tuition: {
  mode: 'range',
  currency: 'VND',
  min: 3_200_000,
  max: 4_800_000,
  note: { vi: 'Đã bao gồm giáo trình.', en: 'Includes course materials.' },
}
```

`mode: 'consult'` renders "discussed after your placement assessment" instead.

---

## The three-level structure

```
Area (src/content/areas.ts)  →  Program (programs.ts)  →  Course (courses.ts)
```

Most additions are a Program. You only add an **Area** when TAG enters a genuinely
new field of business.

---

## Add a language (or any course-based program)

`src/content/programs.ts` — this is the common case.

```ts
{
  id: 'japanese',
  areaId: 'language-education',       // ← which field it belongs to
  slug: { vi: 'tieng-nhat', en: 'japanese' },
  status: 'in_development',           // see "Change an offering's status" below
  kind: 'courses',                    // lists Courses
  order: 4,                           // display order within its area
  icon: 'language',                   // see src/components/icons.tsx
  name:    { vi: 'Tiếng Nhật', en: 'Japanese' },
  tagline: { vi: '…', en: '…' },      // one line
  summary: { vi: '…', en: '…' },      // 2–3 sentences
  description: { vi: ['para', 'para'], en: [...] },   // optional, long-form
  seo: { vi: {…}, en: {…} },
}
```

It immediately appears in its area's card, on the areas page, in the sitemap,
and gets its own page. **No component changes.**

> A program with `kind: 'courses'` and `status: 'active'` **must** have at least
> one course, or the build fails — an active program with an empty catalogue is
> a broken promise to a visitor ready to buy.

---

## Add a service (advisory, consulting, non-course offering)

Same file, `kind: 'service'`. Instead of a course list, the page renders a
process and a what's-included block.

```ts
{
  id: 'career-advisory',
  areaId: 'educational-development',
  slug: { vi: 'tu-van-nghe-nghiep', en: 'career-advisory' },
  status: 'in_development',
  kind: 'service',                    // ← renders service block, not courses
  order: 4,
  icon: 'compass',
  name: { vi: '…', en: '…' },
  tagline: { vi: '…', en: '…' },
  summary: { vi: '…', en: '…' },

  service: {                          // REQUIRED when kind is 'service'
    steps: [
      { title: { vi: '…', en: '…' }, detail: { vi: '…', en: '…' } },
    ],
    includes: { vi: ['…', '…'], en: ['…', '…'] },   // min 2
  },

  seo: { vi: {…}, en: {…} },
}
```

Omitting `service` on a `kind: 'service'` program fails the build.

---

## Add an area (a new field of business)

Rare. Only when TAG genuinely enters a new field — say Educational Publishing.

`src/content/areas.ts`:

```ts
{
  id: 'publishing',
  slug: { vi: 'xuat-ban-giao-duc', en: 'educational-publishing' },
  order: 4,
  icon: 'layers',
  name:    { vi: '…', en: '…' },
  tagline: { vi: '…', en: '…' },
  summary: { vi: '…', en: '…' },
  description: { vi: [...], en: [...] },   // optional
  seo: { vi: {…}, en: {…} },
}
```

Then point at least one Program at it with `areaId: 'publishing'` — **an area
with no programs fails the build**, because it would render as an empty pillar
on the homepage.

Areas have **no `status` field**. An area is active exactly when one of its
programs is; storing it twice would let the two disagree.

`icon` must be a key of `programIcons` in `src/components/icons.tsx` (shared by
Areas and Programs). Add a new one there if none fits — icons are hand-drawn on
a 24×24 grid with 1.5 stroke. **Do not use emoji.**

---

## Add an article

`src/content/articles.ts`

```ts
{
  id: 'unique-id',
  slug: { vi: 'khong-dau-gach-ngang', en: 'english-slug' },
  category: 'learning-methods',   // 'exam-preparation' | 'study-abroad'
                                  // 'education-insights' | 'career' | 'announcements'
  publishedAt: '2026-09-01',      // YYYY-MM-DD; drives sort order
  authorId: 'gv-david-carter',    // a teacher id, or null for a house byline
  title:   { vi: '…', en: '…' },
  excerpt: { vi: '…', en: '…' },
  body:    { vi: ['…'], en: ['…'] },
  seo: { vi: {…}, en: {…} },
}
```

### Body format

An array of paragraphs. A string starting with `## ` becomes a section heading;
everything else is a paragraph.

```ts
body: {
  vi: [
    'Đoạn mở đầu.',
    '## Một tiêu đề phụ',
    'Đoạn tiếp theo.',
  ],
  en: [ … ],
}
```

Nothing is parsed as HTML, so article text cannot inject markup. There is no
MDX pipeline — the content is prose, and MDX would add a build dependency, a
sanitisation surface, and the ability for content to render arbitrary
components. If you genuinely need rich formatting later, extend `Prose` in
`src/components/content/Prose.tsx`.

Reading time is computed automatically at 200 wpm.

**Write articles that stand on their own merits.** The existing four are
teaching advice, not marketing — that is the only kind of content that earns
organic traffic and links.

---

## Add a teacher

`src/content/teachers.ts`

```ts
{
  id: 'gv-ten-giang-vien',
  name: 'Tên Giảng Viên',
  role: { vi: '…', en: '…' },
  credentials: ['CELTA', 'MA TESOL'],   // verify these before publishing
  bio: { vi: '…', en: '…' },
  specialties: { vi: ['…'], en: ['…'] },
  photo: '/teachers/ten.jpg',           // optional, under /public
}
```

Without `photo`, the card renders a typographic monogram — deliberate, so a
missing photo still looks intentional.

> ⚠️ The profiles currently in this file describe **people who do not exist**.
> See [`PLACEHOLDERS.md`](PLACEHOLDERS.md).

---

## Testimonials

`src/content/testimonials.ts` is **deliberately empty**. Fabricated reviews
attribute statements to people who never made them and are unlawful in many
jurisdictions. Every surface that renders them hides itself when the list is
empty.

To add real ones, collect the quote **and written consent** from the learner (or
their parent, for a minor):

```ts
{
  id: 'tm-hoc-vien-a',
  quote: { vi: '…', en: '…' },
  authorName: 'Nguyễn Thị B',
  authorContext: { vi: 'Học viên Tiếng Anh giao tiếp', en: '…' },
  programId: 'english',
}
```

Do not translate a real quote into a claim the person did not make — if you
publish an English rendering of a Vietnamese quote, keep it a faithful
translation.

---

## FAQs

`src/content/faqs.ts`. Each has a `topic`
(`general` | `enrolment` | `courses` | `tuition`).

FAQs appear on the contact page (general + enrolment) and on any course listing
their id in `faqIds`. Course-page FAQs are also emitted as `FAQPage` structured
data.

Answers are commitments. `faq-missed-class` and `faq-trial` currently promise
make-up sessions and a free trial lesson — confirm those are real policy.

---

## Homepage & about copy

`src/content/home.ts` — the principles list, enrolment steps, direction points,
CEFR ladder and About prose.

These are **commitments about process**, not statistics. There is no "10 years /
30,000 learners" band anywhere, because the company is new and such figures
would be invented. If TAG later has real, verifiable numbers, they can be added
— but qualitative commitments a customer can hold you to age better than
unverifiable claims.

---

## UI strings

`src/lib/i18n/dictionaries.ts` — buttons, labels, form messages, headings.
Not content; content is above.

`en` is typed as `typeof vi`, so **a missing or misspelled key is a compile
error**. Add to `vi` first, then `en`; `npm run typecheck` tells you what's
missing.

---

## Provenance — required on every entity

```ts
provenance: 'demo',       // 'demo' | 'draft' | 'verified'
provenanceNote: 'Fictional profile — replace before launch.',   // optional
```

Defaults to `demo` when omitted, so forgetting it fails safe. Run
`npm run content:report` to list everything not yet `verified`.

---

## Change an offering's status

`status` lives on Program and Course, and drives the badge **and** the call to
action together (`src/lib/status.ts`):

```ts
status: 'active',          // Đang tuyển sinh    → Đăng ký tư vấn
status: 'coming_soon',     // Sắp ra mắt         → Nhận thông tin khi triển khai
status: 'in_development',  // Đang phát triển    → Đăng ký quan tâm
status: 'interest_only',   // Đăng ký quan tâm   → Đăng ký quan tâm
```

Areas have **no** status: an area is active exactly when one of its programs is.

Moving a program to `active` with `kind: 'courses'` and no courses **fails the
build** — an active program with an empty catalogue is a broken promise.

---

## Add a learning pathway

`src/content/pathways.ts`. One per program, framework-agnostic — English uses
CEFR, Chinese uses HSK, a future Japanese program would use JLPT.

```ts
{
  id: 'japanese-jlpt',
  programId: 'japanese',
  framework: 'JLPT',
  name: { vi: '…', en: '…' },
  intro: { vi: '…', en: '…' },
  stages: [
    {
      code: 'N5',
      name: { vi: '…', en: '…' },
      canDo: { vi: 'What a learner at this level can actually do', en: '…' },
      typicalDuration: { vi: '3–4 tháng', en: '3–4 months' },
      offered: false,          // shown but marked not-yet-taught
      courseId: 'japanese-n5', // only when offered: true
    },
  ],
}
```

Stages you do not yet teach stay listed and are marked — hiding them would imply
the framework ends where TAG's teaching currently ends.

---

## Add a study-abroad destination

`src/content/destinations.ts`. **Descriptive only.** Never add partnership,
representation, guaranteed admission or success-rate claims. Cost figures need a
source and a review date.
