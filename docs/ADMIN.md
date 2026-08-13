# The admin portal

An internal portal at `/admin` for handling consultation enquiries, with
authentication, role-based access control, and an audit trail.

It is deliberately a **second application inside the same repository**: its own
root layout, its own document, its own dependencies. Nothing it does reaches the
public site.

---

## What it does today

| Screen | Path | Needs |
|---|---|---|
| Dashboard — counts by status, latest enquiries | `/admin` | `enquiries:read` |
| Enquiry list — search, filter, paginate | `/admin/enquiries` | `enquiries:read` |
| Enquiry detail — notes, status, assignment, history | `/admin/enquiries/[id]` | `enquiries:read` |
| CSV export | `/admin/enquiries/export` | `enquiries:export` |
| Administrator accounts | `/admin/users` | `users:manage` |
| Audit trail | `/admin/audit` | `audit:read` |

---

## Identity and authority are separate

**Clerk answers *who are you*. This application answers *what may you do*.**

A Clerk account grants nothing on its own. Authority comes from a row in
`admin_users`, and a signed-in user without one sees a "no access" page. That is
what makes it safe for the Clerk instance to permit sign-up at all: a stranger
who signs up gets an account that can reach precisely nothing.

Three distinct refusals, because they need different answers from the person
reading them:

| State | Screen | What it means |
|---|---|---|
| Not signed in | `/admin/sign-in` | Sign in. |
| Signed in, no `admin_users` row | `/admin/no-access` | Ask an owner to invite this exact address. |
| Row exists, `status = 'suspended'` | `/admin/suspended` | Access was withdrawn. |
| Row exists, role lacks the permission | `/admin/forbidden` | Ask an owner to change your role. |

### Roles

Defined in `src/lib/admin/permissions.ts` as a static matrix — **code, not
data**. A permission change is a security change: it should arrive as a
reviewable diff, be unit-tested, and deploy atomically with the code relying on
it. Which role a *person* holds is data, in `admin_users.role`.

|                   | owner | manager | consultant | viewer |
|-------------------|:-----:|:-------:|:----------:|:------:|
| `enquiries:read`  | ✓ | ✓ | ✓ | ✓ |
| `enquiries:write` | ✓ | ✓ | ✓ | · |
| `enquiries:export`| ✓ | ✓ | · | · |
| `enquiries:delete`| ✓ | ✓ | · | · |
| `content:read`    | ✓ | ✓ | · | ✓ |
| `content:write`   | ✓ | ✓ | · | · |
| `content:publish` | ✓ | · | · | · |
| `users:manage`    | ✓ | · | · | · |
| `audit:read`      | ✓ | ✓ | · | · |

A consultant can work every enquiry end to end and still cannot walk out with
the list. That separation is the point of having `enquiries:export` at all.

`content:*` is defined and assigned but nothing checks it yet — see
[Extending it](#extending-it).

### Every page and every action checks for itself

`requirePermission(...)` is called at the top of each page **and each server
action**, never once in a layout.

A server action is a POST endpoint with a stable id. It can be invoked directly,
and **it does not run its route's layout first**. A portal that checks
permissions only in `layout.tsx` will happily let a suspended viewer replay a
status change they captured earlier. The same applies to the CSV export, which
is a route handler and equally skips layouts.

The interface hiding a button is a courtesy. These calls are the control.

---

## Local setup

### 1. A database

```bash
docker run -d --name tag-db \
  -e POSTGRES_PASSWORD=devpass -e POSTGRES_USER=tag -e POSTGRES_DB=tag_dev \
  -p 54329:5432 postgres:17
```

```env
DATABASE_URL=postgresql://tag:devpass@localhost:54329/tag_dev
```

On Vercel this comes from the Neon integration instead:

```bash
vercel integration add neon --plan free_v3 -m region=sin1 -m auth=false
vercel env pull .env.local
```

Use Neon's **pooled** endpoint — the host containing `-pooler`. The direct
endpoint allows only a handful of connections and refuses traffic under light
load.

### 2. Apply the schema

```bash
npm run db:migrate
```

### 3. Clerk

```bash
vercel integration add clerk --plan hobby_2025_08
vercel env pull .env.local
```

`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is inlined at **build** time, not read at
runtime — it must be present when `next build` runs, not merely when the server
starts.

### 4. Become the first owner

```env
ADMIN_BOOTSTRAP_EMAIL=you@yourdomain.com
```

Sign in at `/admin/sign-in` with that address. If `admin_users` is empty and
your **verified** email matches, you become the owner and the event is written
to the audit trail.

Once any administrator exists the variable is inert, so it is safe to leave set.
Only a verified address counts — on an instance that allows sign-up, trusting an
unverified one would let anybody claim ownership.

### 5. Optional: demo data

An empty portal is hard to evaluate — every screen shows its empty state and
neither search nor pagination can be exercised.

```bash
DATABASE_URL=postgresql://tag:devpass@localhost:54329/tag_dev \
  npx tsx scripts/seed-demo-enquiries.ts
```

It **refuses to run against a hosted database** (Neon, Supabase, RDS) unless you
pass `--force`. Fabricated customers sitting in a real portal are
indistinguishable from real ones to the staff working them.

### 6. Invite everyone else

`/admin/users`. Invitations are by email and are created **before** that person
has a Clerk account; the row binds to their account on their first sign-in with
that address verified. They never have to hit an error page as a step in being
onboarded.

---

## Migrations

```bash
npm run db:generate    # author a migration from a schema change
npm run db:migrate     # apply pending migrations
npm run db:studio      # browse the data
```

Drizzle records what it has applied in `drizzle.__drizzle_migrations`, so
re-running is a no-op.

**The first migration was hand-edited** to add `CREATE EXTENSION IF NOT EXISTS
pg_trgm`, which drizzle-kit does not generate — the trigram index on
`search_text` cannot be created without it. If you ever rebuild migrations from
scratch, that line has to go back.

---

## Clerk configuration held in this repository

Two things are deliberately configured in code rather than in the Clerk
dashboard, so they are reviewable in a diff and survive the integration being
reprovisioned:

**The application name.** Clerk interpolates `{{applicationName}}` from the
Clerk instance, which the Vercel integration names after the resource slug — so
without this, staff are greeted with "Đăng nhập vào tag-website-auth" and Clerk's
emails say the same. `src/app/admin/layout.tsx` rewrites the token across the
whole localization object rather than overriding individual strings, because the
slug surfaces in a dozen keys and a Clerk upgrade adding a thirteenth would put
it back with nothing to catch it.

**The Content-Security-Policy.** Clerk's middleware generates its own policy for
`/admin`, and `src/proxy.ts` adds `img-src 'self' data:` to it — Clerk's default
omits `data:` while its own components render inline SVG, so the browser blocks
its assets and the console fills with violations. This was found only by
rendering the portal and asserting on console errors; no type check or build
surfaces it.

---

## Two details worth knowing

### Vietnamese search

`enquiries.search_text` is a diacritic-folded copy of name, phone, email and
message, written at insert time by `searchFold` in `src/lib/text.ts`, and
indexed with a `pg_trgm` GIN index.

It is computed in the application rather than as a Postgres generated column
because **Postgres `unaccent` does not map `đ` to `d`**. With `unaccent`,
searching `dai hoc` never finds `Đại học` — the data is right there and the
search box says there is nothing. The same function folds the query, so both
sides of the comparison are guaranteed to agree.

Phone numbers are also matched digits-only, so `0912 345 678` finds
`0912345678`.

### Dates are Vietnam time

`received_at` is a `timestamptz`, and the list's date filters are built with an
explicit `+07:00` offset. A filter anchored to UTC midnight would put every
enquiry submitted between midnight and 7am into the previous day — and a contact
form gets used late at night.

---

## Operational notes

**Enquiries are immutable.** Name, phone, message and the rest record what a
visitor actually submitted and cannot be edited. A mistyped number is corrected
in a note. Only `status` and `assigned_to` belong to staff.

**Deletion is permanent and audited.** The audit row is written first and has no
foreign key to `enquiries`, so it outlives the record it describes — it is the
only remaining evidence the enquiry existed. Notes cascade away with it.

**Prefer suspending to deleting an account.** Deleting detaches that person from
the enquiries they were assigned and from their own notes. The audit trail
survives either way, because it stores the actor's name and email as text rather
than only a foreign key.

**The last active owner cannot be demoted, suspended or removed.** That would
leave a portal nobody can administer, with no way back short of editing the
database by hand.

**Exports are audited** and capped at 5,000 rows. An export moves personal data
outside every access control this application has.

**Personal data never enters the audit trail.** `detail` carries ids, statuses
and counts — never a name, phone number or note body. The audit log is read by
more people than the records it describes, retained longer, and is the thing
most likely to be shipped to an external log sink.

**If the database is unreachable**, the public enquiry endpoint logs the full
payload under `[lead][unsaved]` and returns 500 — so the visitor knows to retry
and the enquiry is still recoverable from the runtime logs. Grep for that marker
after any incident.

---

## Isolation from the public site

The portal is a second root layout (`src/app/admin/layout.tsx`), a sibling of
`src/app/[locale]/layout.tsx`. There is no `app/layout.tsx`, so the two render
entirely separate documents.

- The public site stays **statically prerendered** with a strict CSP and no
  third-party scripts. Clerk's provider and JavaScript exist only under
  `/admin`.
- `src/proxy.ts` branches on `/admin` before any locale logic, so admin URLs are
  never rewritten into `[locale]`, and Clerk never runs for a public page.
- Clerk's middleware emits its **own** CSP for `/admin`, and `next.config.ts`
  excludes `/admin` from the public policy. Exactly one `Content-Security-Policy`
  header must reach an admin response — a browser given two enforces the
  intersection of both, which would block Clerk while looking like a Clerk bug.
- `/admin` is `noindex` in metadata *and* disallowed in `robots.txt`. robots.txt
  is a request that a crawler arriving from a pasted link never sees; the meta
  directive travels with the page.

`tests/admin.spec.ts` asserts all of this, including that no public page's HTML
so much as mentions Clerk.

---

## Testing

```bash
npm run test:unit    # Vitest
npm run test:e2e     # Playwright
npm test             # both
```

The repository integration tests run against a real Postgres and require
`TEST_DATABASE_URL` — **deliberately a different variable from `DATABASE_URL`**,
because the suite truncates every table between tests. Reading the ordinary
variable would mean that running the tests with a production `.env.local` loaded
destroys the customer database. They skip when it is absent.

```bash
TEST_DATABASE_URL=postgresql://tag:devpass@localhost:54329/tag_test npm run test:unit
```

The Playwright specs that need a signed-in browser skip when Clerk keys are
absent. The authenticated *behaviour* is covered by the integration tests
instead — driving Clerk's hosted sign-in from Playwright would mostly test
Clerk, slowly.

---

## Extending it

Adding management for programs, courses, teachers or articles does not touch
authentication, roles, or the audit trail. The seams are already in place:

1. **Permission** — `content:read/write/publish` already exist in
   `src/lib/admin/permissions.ts` and are already assigned to roles.
2. **Navigation** — one entry in `src/components/admin/nav.ts`:
   ```ts
   { href: '/admin/programs', label: 'Chương trình', permission: 'content:write' }
   ```
   Items the current role cannot use are not rendered.
3. **Data access** — a repository module beside `src/lib/enquiries/repository.ts`,
   with mutations that take the acting administrator and write their audit row in
   the same transaction.
4. **Screens** — `src/components/admin/ui.tsx` has the table, panel, page header
   and empty-state primitives.
5. **Audit** — add the verbs to `auditActions` and a sentence each to
   `describeAuditEvent`.

Note that public content still comes from TypeScript files through
`ContentRepository` (see [ARCHITECTURE.md](ARCHITECTURE.md) § Content layer).
Moving it into the database means implementing that interface against Postgres
and making the `source.ts` queries async — the page components do not change
shape. Do it when editing becomes a bottleneck, not before.
