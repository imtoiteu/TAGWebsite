import { z } from 'zod'
import { locales } from '@/lib/i18n/config'
import { offeringStatusSchema } from '@/lib/status'
import { provenanceFields } from './provenance'

/**
 * Content schemas.
 *
 * Content is authored as typed TypeScript objects and validated with Zod at
 * build time, so a malformed entry fails the build instead of rendering a
 * broken page. The shapes are deliberately CMS-shaped (flat fields, explicit
 * relations by id, no React in the data) so that swapping the file loader for a
 * CMS client later is a change to the repository layer only — page components
 * never touch the storage mechanism.
 *
 * Every entity carries provenance (`demo` | `draft` | `verified`) so sample
 * content written during development cannot silently become production copy.
 */

/** A value translated into every supported locale. */
export const localized = <T extends z.ZodTypeAny>(inner: T) =>
  z.object(Object.fromEntries(locales.map((l) => [l, inner])) as Record<(typeof locales)[number], T>)

const slug = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase, hyphen-separated, ASCII only')

const richText = z.array(z.string().min(1)).min(1)

const seoSchema = localized(
  z.object({
    title: z.string().min(1),
    description: z.string().min(50).max(300),
  }),
)

// ─────────────────────────────────────────────────────────────────────────────
// Areas — the top level of the business.
//
// An Area is a field TAG operates in: Language Education, Study Abroad
// Advisory, Educational Development. This level exists so the company is not
// defined by any single offering — English is one Program inside one Area, and
// adding Chinese, Japanese or a new advisory service is a content change, not a
// restructure.
//
// An Area has no `status` of its own: it is derived from its Programs, so the
// two can never disagree.
// ─────────────────────────────────────────────────────────────────────────────

export const areaSchema = z.object({
  id: slug,
  slug: localized(slug),
  order: z.number().int(),
  /** Key of an icon in `@/components/icons`. */
  icon: z.string().min(1),
  name: localized(z.string().min(1)),
  tagline: localized(z.string().min(1)),
  summary: localized(z.string().min(1)),
  description: localized(richText).optional(),

  /** The idea the area is organised around, shown as a pull quote. */
  principle: localized(z.string().min(1)).optional(),

  /**
   * Positioning points specific to this area — what TAG does and does not
   * claim to do here. Renders as the area's "our approach" block.
   */
  approach: z
    .array(
      z.object({
        title: localized(z.string().min(1)),
        detail: localized(z.string().min(1)),
      }),
    )
    .optional(),

  faqIds: z.array(slug).default([]),
  seo: seoSchema,
  ...provenanceFields,
})
export type Area = z.infer<typeof areaSchema>

// ─────────────────────────────────────────────────────────────────────────────
// Programs — an offering inside an Area.
//
// `kind` is the discriminator that lets a course catalogue (English) and a
// consultative service (Study Abroad Advisory) sit at the same structural level
// without a parallel code path:
//
//   kind: 'courses'  → the page lists Courses
//   kind: 'service'  → the page describes a process and what is included
//
// Status drives both the badge and the call to action, so a non-operating
// offering can never invite someone to enrol. See lib/status.ts.
// ─────────────────────────────────────────────────────────────────────────────

export const programKindSchema = z.enum(['courses', 'service'])
export type ProgramKind = z.infer<typeof programKindSchema>

/** A tier of a service offering — e.g. an advisory package. */
export const servicePackageSchema = z.object({
  id: slug,
  name: localized(z.string().min(1)),
  summary: localized(z.string().min(1)),
  /** Who this tier suits. */
  bestFor: localized(z.string().min(1)),
  includes: localized(z.array(z.string().min(1)).min(2)),
  /** Indicative duration, e.g. "3–6 tháng". Not a contractual commitment. */
  duration: localized(z.string().min(1)).optional(),
})
export type ServicePackage = z.infer<typeof servicePackageSchema>

export const programSchema = z
  .object({
    id: slug,
    /** Must match an Area id. */
    areaId: slug,
    slug: localized(slug),
    status: offeringStatusSchema,
    kind: programKindSchema,
    /** Controls display order within its Area. */
    order: z.number().int(),
    /** Surfaces the program on the homepage pillar cards. */
    name: localized(z.string().min(1)),
    /** One line, shown under the name in listings. */
    tagline: localized(z.string().min(1)),
    /** Two to three sentences for the program landing page. */
    summary: localized(z.string().min(1)),
    description: localized(richText).optional(),
    /** Key of an icon in `@/components/icons`. */
    icon: z.string().min(1),

    /** Who the program is for, as discrete audience cards. */
    audiences: z
      .array(
        z.object({
          title: localized(z.string().min(1)),
          detail: localized(z.string().min(1)),
        }),
      )
      .optional(),

    /** What a learner should be able to do afterwards. */
    outcomes: localized(z.array(z.string().min(1)).min(2)).optional(),

    /**
     * Present only when `kind === 'service'`. Describes how the service works
     * and what it covers, in place of a course list.
     */
    service: z
      .object({
        steps: z.array(
          z.object({
            title: localized(z.string().min(1)),
            detail: localized(z.string().min(1)),
          }),
        ),
        includes: localized(z.array(z.string().min(1)).min(2)),
        /** Explicit non-claims — what TAG does NOT offer. Builds trust. */
        excludes: localized(z.array(z.string().min(1))).optional(),
        packages: z.array(servicePackageSchema).default([]),
      })
      .optional(),

    faqIds: z.array(slug).default([]),
    teacherIds: z.array(slug).default([]),
    seo: seoSchema,
    ...provenanceFields,
  })
  .refine((program) => program.kind !== 'service' || program.service !== undefined, {
    message: "A program with kind 'service' must define a `service` block",
    path: ['service'],
  })
export type Program = z.infer<typeof programSchema>

// ─────────────────────────────────────────────────────────────────────────────
// Courses — a purchasable offering inside a Program.
//
// Program → Course is the extensibility hinge. A future "Class" (a specific
// cohort with a start date and a room) attaches to a Course without changing
// anything above it.
// ─────────────────────────────────────────────────────────────────────────────

export const deliveryModeSchema = z.enum(['in-person', 'online', 'hybrid'])

export const courseSchema = z.object({
  id: slug,
  programId: slug,
  slug: localized(slug),
  order: z.number().int(),
  /** Surfaces the course on the homepage. Keep to three or fewer. */
  featured: z.boolean().default(false),
  status: offeringStatusSchema.default('active'),

  title: localized(z.string().min(1)),
  /** Plain-language description of who this is for. */
  audience: localized(z.string().min(1)),
  summary: localized(z.string().min(1)),

  /** CEFR band or an equivalent plain-language level. */
  level: localized(z.string().min(1)),
  /** Machine-readable band for pathway rendering, e.g. 'A1'. */
  levelCode: z.string().optional(),
  durationWeeks: z.number().int().positive(),
  hoursPerWeek: z.number().positive(),
  maxClassSize: z.number().int().positive(),
  delivery: z.array(deliveryModeSchema).min(1),
  /** Indicative timetable, e.g. "Thứ 3 & Thứ 5, 18:30–20:00". */
  schedule: localized(z.string().min(1)).optional(),

  objectives: localized(z.array(z.string().min(1)).min(2)),
  outcomes: localized(z.array(z.string().min(1)).min(2)),
  /** What a learner needs before starting. */
  prerequisites: localized(z.string().min(1)).optional(),

  curriculum: z.array(
    z.object({
      title: localized(z.string().min(1)),
      detail: localized(z.string().min(1)),
    }),
  ),

  /** How progress is measured during and at the end of the course. */
  assessment: localized(z.array(z.string().min(1))).optional(),

  /**
   * Tuition. `mode: 'consult'` renders "contact for pricing" rather than a
   * number — honest until real prices are supplied, and the norm in this market
   * where pricing depends on placement results.
   */
  tuition: z.discriminatedUnion('mode', [
    z.object({ mode: z.literal('consult') }),
    z.object({
      mode: z.literal('range'),
      currency: z.literal('VND'),
      min: z.number().int().positive(),
      max: z.number().int().positive(),
      note: localized(z.string()).optional(),
    }),
  ]),

  teacherIds: z.array(slug).default([]),
  faqIds: z.array(slug).default([]),

  seo: seoSchema,
  ...provenanceFields,
})
export type Course = z.infer<typeof courseSchema>

// ─────────────────────────────────────────────────────────────────────────────
// Learning pathways — an ordered progression through levels.
//
// Separate from Course so a pathway can describe stages that do not yet map to
// a bookable course (C1 is on the English ladder but not yet taught), and so a
// Chinese HSK pathway can exist without borrowing CEFR vocabulary.
// ─────────────────────────────────────────────────────────────────────────────

export const pathwaySchema = z.object({
  id: slug,
  programId: slug,
  name: localized(z.string().min(1)),
  /** e.g. "CEFR" or "HSK" — the framework this ladder follows. */
  framework: z.string().min(1),
  intro: localized(z.string().min(1)),
  stages: z
    .array(
      z.object({
        code: z.string().min(1),
        name: localized(z.string().min(1)),
        /** What a learner at this level can actually do. */
        canDo: localized(z.string().min(1)),
        /** Typical time to progress through this stage. */
        typicalDuration: localized(z.string().min(1)).optional(),
        /** Whether TAG currently teaches this stage. */
        offered: z.boolean(),
        /** Optional link to the course covering this stage. */
        courseId: slug.optional(),
      }),
    )
    .min(2),
  ...provenanceFields,
})
export type Pathway = z.infer<typeof pathwaySchema>

// ─────────────────────────────────────────────────────────────────────────────
// Study-abroad destinations — sample reference data.
//
// Deliberately descriptive, not promissory: entry requirements and indicative
// costs, with NO claim of partnership, representation or guaranteed admission.
// ─────────────────────────────────────────────────────────────────────────────

export const destinationSchema = z.object({
  id: slug,
  name: localized(z.string().min(1)),
  /** ISO 3166-1 alpha-2, used for grouping and future flag rendering. */
  countryCode: z.string().length(2),
  summary: localized(z.string().min(1)),
  /** Typical language requirement, e.g. "IELTS 6.0–6.5". */
  languageRequirement: localized(z.string().min(1)),
  /** Indicative annual cost range, as a human string with its own caveat. */
  indicativeCost: localized(z.string().min(1)),
  /** Main intake months. */
  intakes: localized(z.array(z.string().min(1)).min(1)),
  /** What tends to suit this destination. */
  suitsLearners: localized(z.array(z.string().min(1)).min(2)),
  ...provenanceFields,
})
export type Destination = z.infer<typeof destinationSchema>

// ─────────────────────────────────────────────────────────────────────────────
// Teachers
// ─────────────────────────────────────────────────────────────────────────────

export const teacherSchema = z.object({
  id: slug,
  name: z.string().min(1),
  /** Job title, e.g. "Giảng viên IELTS". */
  role: localized(z.string().min(1)),
  credentials: z.array(z.string().min(1)),
  /** Short bio for cards. */
  bio: localized(z.string().min(1)),
  /** Optional longer bio for the teachers page. Tests long-content layout. */
  bioLong: localized(richText).optional(),
  specialties: localized(z.array(z.string().min(1))),
  /** Which programs this teacher works on. */
  programIds: z.array(slug).default([]),
  /** Years teaching. Displayed only when present. */
  yearsTeaching: z.number().int().positive().optional(),
  /** Path under /public. Omitted entries render a typographic monogram. */
  photo: z.string().optional(),
  ...provenanceFields,
})
export type Teacher = z.infer<typeof teacherSchema>

// ─────────────────────────────────────────────────────────────────────────────
// Articles — the SEO content engine.
// ─────────────────────────────────────────────────────────────────────────────

export const articleCategorySchema = z.enum([
  'learning-methods',
  'exam-preparation',
  'study-abroad',
  'education-insights',
  'career',
  'announcements',
])
export type ArticleCategory = z.infer<typeof articleCategorySchema>

export const articleSchema = z.object({
  id: slug,
  slug: localized(slug),
  category: articleCategorySchema,
  /** ISO date, e.g. "2026-03-14". */
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Teacher id, or null for a house byline. */
  authorId: slug.nullable(),
  featured: z.boolean().default(false),
  title: localized(z.string().min(1)),
  excerpt: localized(z.string().min(1)),
  /** Body paragraphs. Headings use a leading "## ". */
  body: localized(richText),
  /** Related area, for cross-linking from area pages. */
  areaId: slug.optional(),
  seo: seoSchema,
  ...provenanceFields,
})
export type Article = z.infer<typeof articleSchema>

// ─────────────────────────────────────────────────────────────────────────────
// Testimonials & FAQs
// ─────────────────────────────────────────────────────────────────────────────

export const testimonialSchema = z.object({
  id: slug,
  quote: localized(z.string().min(1)),
  authorName: z.string().min(1),
  authorContext: localized(z.string().min(1)),
  /** Which program this relates to, for filtered display. */
  programId: slug.optional(),
  ...provenanceFields,
})
export type Testimonial = z.infer<typeof testimonialSchema>

export const faqTopicSchema = z.enum([
  'general',
  'enrolment',
  'courses',
  'tuition',
  'study-abroad',
  'educational-development',
])
export type FaqTopic = z.infer<typeof faqTopicSchema>

export const faqSchema = z.object({
  id: slug,
  /** Groups FAQs on the page they appear. */
  topic: faqTopicSchema,
  question: localized(z.string().min(1)),
  answer: localized(z.string().min(1)),
  ...provenanceFields,
})
export type Faq = z.infer<typeof faqSchema>

// ─────────────────────────────────────────────────────────────────────────────
// Authoring types.
//
// Schemas use `.default()` for fields like `teacherIds` and `provenance`, which
// makes them OPTIONAL on the way in and GUARANTEED on the way out. Content
// files author the input shape (so defaults can be omitted); everything
// downstream of the repository consumes the output shape (so nothing has to
// null-check a field that always has a value).
// ─────────────────────────────────────────────────────────────────────────────

export type AreaInput = z.input<typeof areaSchema>
export type ProgramInput = z.input<typeof programSchema>
export type CourseInput = z.input<typeof courseSchema>
export type PathwayInput = z.input<typeof pathwaySchema>
export type DestinationInput = z.input<typeof destinationSchema>
export type TeacherInput = z.input<typeof teacherSchema>
export type ArticleInput = z.input<typeof articleSchema>
export type TestimonialInput = z.input<typeof testimonialSchema>
export type FaqInput = z.input<typeof faqSchema>
