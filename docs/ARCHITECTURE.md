# Architecture

Why things are the way they are. For *how to change content*, see
[`CONTENT.md`](CONTENT.md).

---

## The central design problem

TAG sells English courses today, but is registered as an education and
development company and intends to expand into exam preparation, corporate
training, skills and online learning.

The obvious failure mode is a site architected as "an English centre": a hero
reading *Learn English with us* and a nav of Home / Courses / Teachers / Contact.
That site cannot grow — every expansion becomes a rebuild.

So the catalogue has **three levels**:

```
Area      Language Education │ Study Abroad Advisory │ Educational Development
  ↓
Program   English, Chinese,  │ Pathway Advisory      │ Corporate Training,
          Exam Preparation   │                       │ Skills, Online Learning
  ↓
Course    Communication, Young Learners, IELTS…   (only where kind: 'courses')
```

**Area is the level that defines the company.** English is one Program inside
one Area — never a top-level entity — which is what stops the site reading as an
English centre and what lets Chinese sit beside English as a peer rather than as
an afterthought.

Two design decisions carry most of the weight here:

**`kind` on Program.** A course catalogue (English) and a consultative service
(Study Abroad Advisory) have to sit at the same structural level, but they
render nothing alike. `kind: 'courses'` lists Courses; `kind: 'service'` renders
a process and a what's-included block. One entity, one route, one component
tree — no parallel code path, and no temptation to bolt "services" on as a
special case later.

**Area status is derived, not stored.** `isAreaActive(areaId)` returns true when
at least one of the area's Programs is active. Storing it separately would let
an area claim to be operating while everything inside it is still in
development.

Adding a field of business is one object in `src/content/areas.ts`. Adding a
language is one object in `src/content/programs.ts` with
`areaId: 'language-education'`. Neither touches a component.

`Program → Course` remains the extensibility hinge for a future **Class** (a
specific cohort with a start date, room and roster): it attaches beneath Course
without disturbing anything above it.

### The status system

`lib/status.ts` defines four states and, critically, maps each to **both** a
badge and a call to action:

| Status | Badge | CTA |
| --- | --- | --- |
| `active` | Đang tuyển sinh | Đăng ký tư vấn |
| `coming_soon` | Sắp ra mắt | Nhận thông tin khi triển khai |
| `in_development` | Đang phát triển | Đăng ký quan tâm |
| `interest_only` | Đăng ký quan tâm | Đăng ký quan tâm |

Binding the CTA to the status is what structurally prevents a non-operating
service from inviting someone to enrol. Never hardcode a status label or CTA at
a call site — go through `statusPresentation()` or `<StatusBadge>`.

### Content provenance

Every entity carries `provenance: 'demo' | 'draft' | 'verified'`, defaulting to
`demo`. This powers `npm run content:report` and an optional build gate
(`CONTENT_REQUIRE_VERIFIED=true`). See [`DEMO-DATA.md`](DEMO-DATA.md).

### Honest signalling

Planned programs and areas are badged *Đang phát triển*, visually recessed, and
link to real pages explaining direction and stating plainly that enrolment is
not open. This is what lets the site communicate ambition without overclaiming —
the distinction is enforced by data (`status`), not by prose, and tests assert
it.

Only `english` is currently `active`. Chinese is `coming_soon`; Exam
Preparation, Study Abroad Advisory, Corporate Training, Learning Skills and
Online Learning are `in_development`; Curriculum Development is `interest_only`.

Critically, "in development" does **not** mean "unfinished page". Every
non-operating area and program gets a complete, designed page — principle,
approach, process, reference data, FAQs, related writing — differing only in its
badge and its call to action. A test asserts these pages carry substantive
content and never render "Đăng ký ngay".

### The homepage positioning guard

`tests/journeys.spec.ts` asserts the `<h1>` does **not** match `/tiếng anh|english/i`
and that all three areas appear in the first screen.

This exists because an earlier revision put a CEFR level ladder in the hero,
which hard-coded "English centre" into the most prominent position on the site.
The ladder now lives on the English program page, where it is relevant. The test
stops that regressing.

---

## Rendering and routing

Everything is statically prerendered at build time. The only dynamic route is
`POST /api/leads`.

### Locale routing

Vietnamese is the default and is served **without a URL prefix**; English lives
under `/en`.

| Request         | Result                                    |
| --------------- | ----------------------------------------- |
| `/programs`     | rewritten internally to `/vi/programs`    |
| `/en/programs`  | passes through                            |
| `/vi/programs`  | **308 redirect** to `/programs`           |

`src/proxy.ts` implements this. The redirect matters for SEO: without it the
same page is reachable at two URLs and ranking signals split.

Pages live at `app/[locale]/…`, so **the root layout is
`app/[locale]/layout.tsx`**, not `app/layout.tsx`. Two consequences that are
easy to trip over:

- An unmatched URL never enters the `[locale]` segment, so
  `[locale]/not-found.tsx` does not serve it. `app/global-not-found.tsx` renders
  the branded 404 for those.
- File-convention metadata at `app/` does **not** cascade into `[locale]`.
  `opengraph-image.tsx` therefore sits at `app/`, is **exempted from the proxy
  matcher**, and is referenced explicitly from `lib/seo.ts`. A locale-prefixed
  card URL would have been 308-redirected, and social crawlers frequently do not
  follow redirects for images.

### Path segments are not localised

`/courses/tieng-anh-giao-tiep` in Vietnamese, `/courses/english-communication`
in English — the **collection segment stays English, the content slug is
localised**. That is where the keyword value actually sits; localising
`/courses/` too would have meant a parallel route tree for negligible gain.

All internal URLs are built through `src/lib/routes.ts`, so no component needs
to know that the default locale has no prefix.

---

## Content layer

```
src/content/*.ts          ← authored data (plain objects, *Input types)
       ↓
lib/content/schema.ts        Zod schemas + provenance
       ↓
lib/content/repository.ts    validates once, checks integrity  ← THE SEAM
       ↓
lib/content/source.ts        query functions
       ↓
page components              import ONLY from source.ts
```

`repository.ts` implements a `ContentRepository` interface and is the only
module that knows content comes from files. To move to Postgres or a CMS:
implement that interface against the new source, swap what `getRepository()`
returns, make the interface async, and add `await` at the `source.ts` call
sites. Page components are already async server components — **none of them
changes shape**. Keep the Zod schemas either way: validating rows out of a
database catches drift a TypeScript type cannot.

Content files are typed as `*Input` (e.g. `ProgramInput`) rather than the output
type, because schemas use `.default()` for fields like `teacherIds` and
`provenance` — optional on the way in, guaranteed on the way out.

Validation runs at module load — that is, at build time — so a malformed entry
**fails the build** rather than shipping a broken page. On top of per-entity
schemas, the repository checks things a schema cannot express:

- every `areaId`, `programId`, `teacherId`, `faqId` and `authorId` resolves
- slugs are unique **per locale** (two pages colliding on one route)
- an area has at least one program (else it renders as an empty pillar)
- an `active` course-kind program has at least one course (else a ready-to-buy
  visitor hits an empty catalogue)
- a pathway stage is not simultaneously "not offered" and linked to a course

### Why no CMS

The brief asked not to add one merely because it exists. Content here changes
rarely, and every likely editor can open a file. A CMS would add a server, a
database, an authentication surface, backups, and an upgrade treadmill — real
ongoing cost and a materially larger attack surface — for no current benefit.

The layer is nonetheless **shaped for one**. The schemas are CMS-shaped: flat
fields, relations by id, no React in the data. Migrating means rewriting
`source.ts` internals and making the query functions `async`. No page component
changes shape.

### Localisation of content

Every translatable field is `{ vi: …, en: … }` via the `localized()` helper, so
translations sit adjacent in one file and cannot drift apart unnoticed.

UI chrome is separate, in `lib/i18n/dictionaries.ts`. `en` is typed as
`typeof vi`, so a missing key is a **compile error**, not an `undefined` in
production. (Note the absence of `as const` on `vi` — it would freeze each
string into a literal type that `en` could never satisfy.)

---

## Enquiry handling

`POST /api/leads`, checks cheapest-first:

1. `Content-Type` must be JSON — blocks trivial cross-origin form posts
2. body-size cap, checked against both the header and the actual body
3. per-IP fixed-window rate limit (5 per 10 minutes)
4. honeypot
5. Zod validation — the same schema the client uses

Responses carry **stable error codes** (`phoneInvalid`), never prose. The client
maps codes to localised strings, so the API stays language-agnostic. Unknown
codes are normalised to `invalidValue` so raw Zod English can never leak into a
Vietnamese UI.

**The honeypot deliberately passes validation.** Rejecting a filled honeypot
with a 400 would tell a bot exactly which field gave it away; instead the route
accepts it, returns 200, and stores nothing.

Submitter IPs are stored **hashed with `LEAD_HASH_SECRET`**. Abuse
investigation only needs to know that two submissions share an origin; keeping
raw IPs next to names and phone numbers would widen a breach for no gain.

### Rate-limiting limits

The limiter is in-memory and therefore **per instance**. On a single VPS or
container it is effective. Under horizontal scaling the effective limit
multiplies by the instance count. If this endpoint becomes a target, replace the
store in `lib/leads/rate-limit.ts` with Redis or Vercel KV — the interface is
deliberately narrow so the change is contained.

`x-forwarded-for` is trusted for the client IP, which is spoofable if the app is
exposed directly. Deploy behind a proxy that **overwrites** that header.

### Storage

`LeadSink` is an interface with three implementations. `postgres` writes into the
table the admin portal reads and is chosen **automatically whenever
`DATABASE_URL` is set**, so a correctly provisioned deployment cannot silently
run on a weaker sink. `file` (JSON Lines) and `console` (structured log) remain
as development and degraded-operation fallbacks.

**When the sink throws, the full payload is logged under `[lead][unsaved]` and
the error is rethrown**, so the route returns 500. Losing an enquiry is the worst
outcome this system has — everything on the public site exists to produce them —
so the visitor gets an honest failure they can retry, and the record survives in
the runtime logs either way. Returning 200 and swallowing the error would be
worse in both directions: the person believes they have been heard, and nobody
has a record of them.

Adding email or a CRM means implementing `LeadSink` and registering it in
`getSink()`.

---

## The admin portal

`/admin` is a **second application in the same repository**, with its own root
layout. Full detail in [ADMIN.md](ADMIN.md); the architectural points are:

**Two root layouts, no shared root.** There is no `app/layout.tsx` — the public
site's root is `app/[locale]/layout.tsx` and the portal's is
`app/admin/layout.tsx`. They render entirely separate documents, so the public
site keeps its static build, its strict CSP and its zero third-party scripts
while the portal is free to be dynamic and JavaScript-heavy. Neither can inherit
the other's chrome by accident.

**Identity is outsourced; authority is not.** Clerk answers *who are you*;
`admin_users` answers *what may you do*. A Clerk account with no row in that
table can reach nothing, which is what makes it safe for the Clerk instance to
allow sign-up.

**Permissions are code, not data** (`lib/admin/permissions.ts`). A permission
change is a security change and should arrive as a reviewable, unit-tested diff.

**Every page and every server action checks for itself.** A server action is a
directly invocable POST endpoint that does **not** run its route's layout, and
neither does a route handler like the CSV export. A guard placed only in
`layout.tsx` protects rendering and nothing else.

**Mutations write their audit row in the same transaction as the change**, so an
unlogged privileged action is not reachable. Actor name and email are copied onto
audit rows rather than joined, so the trail still reads correctly after the
person's account is deleted.

**One CSP per response.** Clerk's middleware emits its own policy for `/admin`,
and `next.config.ts` excludes `/admin` from the public one. A response carrying
two `Content-Security-Policy` headers is enforced as the intersection of both.

### Database

Postgres (Neon in production), accessed with Drizzle over the `pg` driver.

The HTTP driver Neon markets for serverless was **not** used, for two reasons:
it cannot do interactive transactions, and status-change-plus-audit has to be
atomic; and it only speaks to Neon, which would make the data layer untestable
against a local Postgres in development and CI. Vercel's Fluid Compute reuses
instances, so a small connection pool is held efficiently.

`getDb()` is lazy, because Next evaluates module top-level code during
`next build` and an eager pool would fail every build where `DATABASE_URL` is not
yet set. It is a plain function, **not a `Proxy`** — proxying a database handle
breaks libraries that introspect it, and fails as a hang rather than an error.

---

## Styling

Tailwind v4, tokens declared in `src/app/globals.css` under `@theme`. No JS
config file.

The palette is defined in three layers — semantic tokens (`canvas`, `surface`,
`primary`, `border`), numeric ramps (`lilac-*`, `magenta-*`, `ink-*`), and
feedback ramps (`success`, `warning`, `danger`). Components should reach for the
highest layer that says what they mean. No hex value appears outside
`globals.css` except in `opengraph-image.tsx`, which renders through Satori and
cannot use CSS variables.

`npm run contrast:report` parses those tokens back out of the stylesheet and
checks every meaningful pairing, so the palette has exactly one definition and
the audit cannot drift from what ships.

One non-obvious detail: **`tailwind-merge` must be told about the custom
`--text-*` scale** (`src/lib/cn.ts`). It cannot otherwise distinguish `text-h2`
(a size) from `text-ink-950` (a colour) — both match `text-` — so it assumes the
later class wins and silently drops the font size. This shipped as every
`SectionHeading` rendering at the 16px browser default until it was caught by
measuring computed styles in a browser. **Any new `--text-*` key must be added
to the `font-size` class group there.**

See [`DESIGN.md`](DESIGN.md) for the palette and type scale.

---

## Testing

`tests/` runs against a **production build**, not the dev server — dev overlays
and unminified behaviour differ enough that a passing dev test can hide a real
production failure. Both a desktop and a mobile project run every spec.

- `journeys.spec.ts` — discovery path, locale routing, form validation and
  submission, 404, structured data. Also fails on any browser console error.
- `accessibility.spec.ts` — axe-core at WCAG 2.1 A/AA across 13 pages, plus
  keyboard operation, focus return and accessible names.

Automated accessibility testing catches roughly a third to a half of real
defects. It does not replace a manual screen-reader pass.
