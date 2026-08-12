import type { TestimonialInput } from '@/lib/content/schema'

/**
 * Testimonials — DELIBERATELY EMPTY.
 *
 * Fabricated testimonials are not a placeholder problem, they are a
 * misrepresentation problem: they attribute statements to people who never made
 * them, and in many jurisdictions publishing invented customer reviews is
 * unlawful. So this ships empty rather than seeded with plausible-looking
 * quotes that someone might forget to remove.
 *
 * Every surface that renders testimonials checks for an empty list and hides
 * itself, so the site is complete and correct in this state.
 *
 * To add real ones, collect the quote and written consent from the learner (or
 * their parent, for minors), then append entries in the shape below:
 *
 *   {
 *     id: 'tm-hoc-vien-a',
 *     quote: { vi: '…', en: '…' },
 *     authorName: 'Nguyễn Thị B',
 *     authorContext: { vi: 'Học viên Tiếng Anh giao tiếp', en: 'English Communication learner' },
 *     programId: 'english',
 *   }
 */
export const testimonials: TestimonialInput[] = []
