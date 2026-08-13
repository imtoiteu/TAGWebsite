# THAI ANH GIANG TAG — Website

> ## ⚠ TAGWebsite — TracyEnglish UI Experiment
>
> **This checkout is an experimental visual branch, not the production site.**
> The stable baseline is `/root/imtoiteu/TAGWebsite`. Everything below describes
> the project as a whole; what is different here is in **[EXPERIMENT.md](./EXPERIMENT.md)**.
> Delete this directory to discard the experiment — nothing else needs undoing.


Marketing and enrolment website for **CÔNG TY TNHH DỊCH VỤ VÀ PHÁT TRIỂN GIÁO DỤC THÁI ANH GIANG TAG**
(THAI ANH GIANG TAG EDUCATIONAL DEVELOPMENT AND SERVICES COMPANY LIMITED).

Bilingual (Vietnamese primary, English secondary), statically rendered, with a
typed file-based content layer and a consultation-enquiry endpoint.

---

## ⚠️ Before this goes live

The site is functionally complete but is populated with **realistic sample
content** so it could be reviewed as a finished product before real data exists.

```bash
npm run content:report      # authoritative list of what must be replaced
```

Start with [`docs/DEMO-DATA.md`](docs/DEMO-DATA.md). A build gate
(`CONTENT_REQUIRE_VERIFIED=true npm run build`) fails while any demo content
remains, so sample data cannot ship by accident.

The two most important items:

1. **All contact and registration details are fake** (`src/lib/site-config.ts`).
   A development-only banner lists what is outstanding on every page.
2. **Teacher profiles describe people who do not exist** (`src/content/teachers.ts`).
   Publishing them as real staff would be a false credential claim.

Testimonials and company statistics are deliberately **absent** rather than
invented. See [Content decisions](#content-decisions).

---

## Quick start

Requires **Node 20.9+** (developed on 22).

```bash
npm install
cp .env.example .env.local     # then edit
npm run dev                    # http://localhost:3000
```

| Script                 | What it does                                        |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`          | Dev server                                          |
| `npm run build`        | Production build                                    |
| `npm start`            | Serve the production build                          |
| `npm run typecheck`    | `tsc --noEmit`                                      |
| `npm run lint`         | ESLint                                              |
| `npm test`             | Unit tests, then Playwright                          |
| `npm run test:unit`    | Vitest: permissions, search folding, query parsing, CSV, repository |
| `npm run test:e2e`     | Playwright: journeys + accessibility, desktop+mobile |
| `npm run test:ui`      | Playwright interactive runner                        |
| `npm run db:generate`  | Author a migration from a schema change              |
| `npm run db:migrate`   | Apply pending migrations                             |
| `npm run db:studio`    | Browse the database                                  |
| `npx tsx scripts/seed-demo-enquiries.ts` | Demo enquiries for local development (refuses hosted databases) |
| `npm run content:report` | Lists all unverified/demo content (see docs/DEMO-DATA.md) |
| `npm run contrast:report` | Checks every palette pairing against WCAG AA      |
| `npm run brand:build`  | Regenerates logo and favicon assets (`--check` to verify) |

Tests run against a **production build** on port 3210 and start the server
themselves.

---

## What's here

```
src/
  app/
    [locale]/            All pages. The root layout lives here, not at app/.
      page.tsx           Homepage
      about/ areas/ areas/[slug]/ programs/[slug]/ courses/[slug]/
      teachers/ resources/ resources/[slug]/ faq/
      contact/ consultation/ privacy/ terms/
    admin/               The portal. A SECOND root layout — see docs/ADMIN.md.
      (portal)/          Everything behind the sign-in gate
      sign-in/ no-access/ suspended/ forbidden/
    api/leads/           Consultation enquiry endpoint
    opengraph-image.tsx  Social card (one locale-independent asset)
    sitemap.ts robots.ts global-not-found.tsx
  components/
    ui/                  Button, Field, Section, Container, Badge, Accordion
    content/             CourseCard, ProgramCard, ArticleCard, TeacherCard, Prose
    layout/              Header, Footer, Logo, LanguageSwitcher
    admin/               Portal shell, tables, filters and action forms
  content/               ← the editable content lives here
  db/                    Drizzle schema, lazy client, SQL migrations
  lib/
    content/             schema · repository (the data-source seam) · queries
    status.ts            the four-state offering status system
    i18n/                Locale config and UI dictionaries
    leads/               Enquiry schema, rate limiting, storage
    admin/               Permissions matrix, session, guards, audit
    enquiries/           Enquiry queries, mutations, search, CSV export
    text.ts              Vietnamese folding, shared by search and anchors
    seo.ts               Metadata + JSON-LD builders
    site-config.ts       ← all company facts, in one file
  proxy.ts               Locale routing, and Clerk for /admin
docs/                    Architecture, content, deployment, placeholders
tests/                   Playwright specs
```

Further reading:

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — why the structure is the way it is
- [`docs/CONTENT.md`](docs/CONTENT.md) — how to add a course, article or program
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Vercel, Node VPS and Docker
- [`docs/ADMIN.md`](docs/ADMIN.md) — the admin portal: setup, roles, migrations
- [`docs/DESIGN.md`](docs/DESIGN.md) — the design system and its constraints
- [`docs/BRAND.md`](docs/BRAND.md) — **the logo is provisional**; how to replace it
- [`docs/DEMO-DATA.md`](docs/DEMO-DATA.md) — **what sample data must be replaced**
- [`docs/PLACEHOLDERS.md`](docs/PLACEHOLDERS.md) — company-information checklist
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — what to build next, and how

---

## Stack, and why

| Choice                        | Reason                                                                                                                              |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js 16** (App Router)   | Static rendering for every content page, with a real server runtime for the enquiry endpoint. Chosen over Next 15 because 15 pulled `sharp`/`postcss` versions carrying 3 high-severity advisories. |
| **TypeScript, strict**        | Plus `noUncheckedIndexedAccess`. Content is typed end to end.                                                                        |
| **Tailwind CSS v4**           | Design tokens declared in CSS (`src/app/globals.css`), no JS config file.                                                             |
| **Zod**                       | One schema validates content at build time and enquiries at runtime.                                                                 |
| **File-based content**        | Public content is still TypeScript files, not a CMS. See below.                                                                      |
| **Postgres (Neon) + Drizzle** | Enquiries are real records with state, notes and an audit trail — that needs a database. Only the portal and the enquiry endpoint touch it. |
| **Clerk**                     | Identity for the admin portal only. Loaded exclusively under `/admin`; the public site ships none of it.                              |
| **Vitest + Playwright + axe-core** | Unit coverage for the permission matrix and data layer; journey and accessibility coverage on desktop and mobile.                |

**A database, but still no CMS.** Enquiries genuinely need one — they have
mutable state, internal notes and an audit trail, and Vercel runtime logs are
not a record system. Public *content* still lives in TypeScript files: it
changes rarely and every editor is technical enough to open one. The content
layer is shaped so a CMS can be added later without any page changing shape —
see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

**The admin portal** is at `/admin`, with role-based access control and an audit
trail. It is a second root layout, so the public site keeps its static build,
its strict CSP and its zero third-party scripts. See
[`docs/ADMIN.md`](docs/ADMIN.md).

---

## Content decisions

Three choices were made on accuracy grounds and are worth knowing before you
change them:

**No testimonials.** `src/content/testimonials.ts` ships empty. Fabricated
reviews attribute statements to people who never made them and are unlawful in
many jurisdictions. Every surface that renders testimonials hides itself when
the list is empty, so the site is complete in this state. Add real ones with
written consent.

**No statistics.** There is no "10 years / 30,000 learners" band. The company is
new, so any such figure would be invented. The homepage instead makes
*commitments* — class-size caps, honest placement, written feedback, no score
guarantees — which are true by construction once adopted, and which a customer
can hold the company to.

**Non-operating offerings are labelled, not sold.** Only English is `active`.
The other seven programs carry `coming_soon`, `in_development` or
`interest_only`, and status drives the call to action as well as the badge — so
a service TAG cannot deliver can never invite someone to enrol. Each still gets
a complete, designed page. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
§ The status system.

---

## Accessibility & SEO

Both are enforced by tests rather than asserted here.

- `npm test` runs axe-core against 18 pages at WCAG 2.1 A/AA; the suite fails on
  any violation. Keyboard operation, focus return and accessible names are
  covered separately.
- `npm run contrast:report` checks 56 token pairings against WCAG 2.1 AA,
  reading the hex values straight out of `globals.css`. It covers what axe
  cannot: pairings that no tested page happens to use, and non-text boundaries
  like input borders and the secondary button's ring, where 1.4.11 requires 3:1
  and axe checks nothing at all.
- Every page emits a self-referencing canonical, a full hreflang cluster
  (vi / en / x-default) and JSON-LD. Structured data deliberately omits
  `aggregateRating` — a test asserts it never appears.

Automated checks catch perhaps a third to a half of real accessibility defects.
**Manual screen-reader testing is still required before launch.**

---

## Security

- Strict CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`,
  `Permissions-Policy`, `frame-ancestors 'none'` (`next.config.ts`).
- Fonts are self-hosted via `next/font`, so no third-party origin is needed.
- The enquiry endpoint enforces: JSON content-type, a body-size cap, per-IP rate
  limiting, a honeypot, and server-side Zod validation. Error responses are
  stable codes, never prose.
- Submitter IPs are stored **hashed with a server secret**, never raw.
- `npm audit` reports 0 vulnerabilities.

Known limit: rate limiting is in-memory and therefore per-instance. It is
effective on a single VPS or container and weakens under horizontal scaling —
see `src/lib/leads/rate-limit.ts` and `docs/DEPLOYMENT.md`.

---

## Licence

Proprietary. © THAI ANH GIANG TAG CO., LTD.
