# Managing website content

The admin portal at `/admin` is the source of truth for everything a visitor
sees. A non-developer can change any of it without touching code.

```
ADMIN  →  content_documents / site_settings  →  PUBLIC WEBSITE
```

---

## 1. What is managed where

| Content | Where it is edited | Public pages it drives |
| --- | --- | --- |
| Lĩnh vực (areas) | `/admin/content/areas` | `/areas`, `/areas/[slug]`, header menu |
| Chương trình (programs) | `/admin/content/programs` | `/programs/[slug]`, area pages, homepage pillars |
| Khoá học (courses) | `/admin/content/courses` | `/courses/[slug]`, program pages, footer, enquiry form |
| Lộ trình (pathways) | `/admin/content/pathways` | Program pages |
| Điểm đến du học | `/admin/content/destinations` | Study Abroad area page |
| Giảng viên (teachers) | `/admin/content/teachers` | `/teachers`, program and course pages, article bylines |
| Bài viết (articles) | `/admin/content/articles` | `/resources`, `/resources/[slug]`, topic pages |
| Cảm nhận học viên | `/admin/content/testimonials` | Program pages |
| Câu hỏi thường gặp | `/admin/content/faqs` | `/faq`, area, program and course pages |
| Thông tin doanh nghiệp | `/admin/settings` | Footer, `/about`, `/contact`, all structured data |

Everything else on the site is **interface copy** — button labels, section
headings, form validation messages — and lives in `src/lib/i18n/dictionaries.ts`.
That is deliberate: it is part of the design, it changes when the design
changes, and it is translated in pairs. It is not business content.

Legal text (`src/content/legal.ts`) is also still in code. It changes only after
a lawyer reviews it, which is a release, not an edit.

---

## 2. The editorial lifecycle

```
DRAFT  →  PUBLISHED  →  ARCHIVED
   ↕
SCHEDULED
```

- **Bản nháp (draft)** — the default for anything new. Not visible publicly.
- **Đã hẹn giờ (scheduled)** — becomes visible when its timestamp passes.
  Evaluated when a page is read, so there is no background job to keep alive.
- **Đang hiển thị (published)** — live.
- **Đã lưu trữ (archived)** — off the site, fully reversible. This is the normal
  way to remove something.

Saving never changes the lifecycle. Publishing is a separate button, because it
is a separate permission and a separate decision.

**Permanent deletion** is owner-only, requires the document to be archived
first, and requires typing the document's id. Use archive instead; it keeps
every cross-reference resolvable.

### Previewing

An unpublished document has a **Xem thử** button. It opens the real public page
with Next's draft mode enabled, so you see the actual page — same components,
same styling — not an approximation. A magenta banner across the top says you
are in preview and carries the way out.

---

## 3. Provenance — demo vs verified

Independently of the lifecycle, every document records where its information
came from:

| | Meaning |
| --- | --- |
| **Nội dung mẫu** (demo) | Not true of TAG. Written to exercise the design. |
| **Bản thảo** (draft) | From real company direction, not yet fact-checked. |
| **Đã xác minh** (verified) | Confirmed accurate by TAG. |

This exists because the site was built before the real data was available. Seven
teacher profiles describe **people who do not exist**; course durations and class
caps are plausible defaults, not policy.

`/admin/checklist` reads these marks and shows, in order of consequence:

1. demo content that is **published right now** — the website actively telling
   visitors something untrue;
2. company fields nobody has confirmed;
3. demo content that is not yet public.

Marking something verified needs `content:publish`, because it is an assertion
the company stands behind.

---

## 4. Who can do what

| | owner | manager | consultant | viewer |
| --- | --- | --- | --- | --- |
| `content:read` | ✓ | ✓ | | ✓ |
| `content:write` — create, edit, reorder, unpublish, archive | ✓ | ✓ | | |
| `content:publish` — publish, schedule, mark verified, edit settings | ✓ | ✓ | | |
| `content:delete` — destroy permanently | ✓ | | | |

Note the asymmetry: **taking something off the site needs only `content:write`,
while putting it there needs `content:publish`.** Removing something wrong is
the urgent action and must never wait for whoever holds the publish right.

Every check is enforced server-side, in the page *and* in the server action. A
hidden button is a courtesy, not a control — a server action is a POST endpoint
that can be invoked directly and does not run its route's layout first.

---

## 5. Adding a course (or a teacher, or an article)

1. `/admin/content/courses` → **Thêm khoá học**
2. Fill in the mã định danh (`tieng-trung-a1`) — lowercase, hyphens, no accents.
   It is permanent: every cross-reference in the corpus points at it.
3. Fill the fields. Vietnamese and English sit side by side.
4. **Tạo bản nháp.**
5. Check it with **Xem thử**.
6. **Xuất bản.**

The public catalogue, the course page in both languages, the footer links, the
sitemap and the enquiry form's interest list all pick it up. No deployment.

### About the JSON fields

Six fields are edited as JSON rather than as forms:

`area.approach`, `course.curriculum`, `course.tuition`, `pathway.stages`,
`program.audiences`, `program.service`

These are repeating groups of nested translated text. A proper repeating editor
for each is real work that has not been done — this is a known gap, not a
feature. The content is validated on save and errors are reported against the
exact field, so a mistake cannot reach the site. Everything else, including SEO
and delivery modes, has ordinary form controls.

---

## 6. Company settings

`/admin/settings`. One screen: names, contact details, address, coordinates,
registration details, opening hours, social links.

Each field has a **Đã xác minh** checkbox. Unticked means "a plausible value
somebody typed so the site would build" — and unticked is what an absent
checkbox means, so forgetting to tick it can only ever mark data as unverified,
never the reverse.

Settings have no draft state. Saving is publishing, which is why it needs
`content:publish`.

---

## 7. Where the data lives

**`content_documents`** — one row per entity, keyed by `(type, id)`. The body is
`jsonb`, validated against the Zod schemas in `src/lib/content/schema.ts` on the
way in *and* on the way out. Lifecycle, slug, ordering, provenance and schedule
are real columns so they can be indexed and queried.

Why one table rather than nine: the entity shapes are already defined once, as
Zod schemas, and those schemas are the contract with the UI. Splitting them into
columns would duplicate that contract and guarantee drift. Relations here are
arrays of string ids *inside* documents (`teacherIds`, `faqIds`) because content
is authored, not transacted — there are no joins to speed up and no foreign keys
to gain. See the long note at the top of `src/db/schema.ts`.

**`site_settings`** — one row, `id = 'site'`.

**`media_assets`** — an image registry, so a photo is a row an editor can replace
rather than a path in a TypeScript file.

### The fallback

`src/content/*.ts` still exists. It is the **seed**, imported once by
`npm run content:seed`, and it is served in exactly one circumstance:
`DATABASE_URL` is not set at all. That keeps a fresh clone and CI building
without Postgres.

It does **not** fall back when the database is configured and failing. That
would be a silent fallback overriding admin content — unpublish a teacher, the
database has a bad minute, the teacher reappears with no error to explain it. A
configured-but-unreachable database throws.

Settings are the deliberate exception: they appear in the header and footer of
every page, so a settings read that threw would take the whole site down over a
phone number. They fall back to compiled defaults and log loudly.

---

## 8. Commands

```bash
npm run db:generate                 # author a migration from a schema change
npm run db:migrate                  # apply pending migrations
npm run content:seed                # import src/content/*.ts, skipping what exists
npm run content:seed -- --dry-run   # report what would change
npm run content:seed -- --force     # overwrite existing documents (scratch DBs only)
```

`--force` never touches `site_settings`: by the time anybody re-runs the seeder
those are the company's real details, and the compiled defaults are older.

### Tests

```bash
npm run test:unit                                        # unit tests
TEST_DATABASE_URL=postgresql://… npm run test:unit       # + integration tests
```

`TEST_DATABASE_URL` is separate from `DATABASE_URL` on purpose: the integration
suites truncate every table, and pointing them at a real database destroys real
content.
