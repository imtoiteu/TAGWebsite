import { z } from 'zod'

/**
 * Content provenance.
 *
 * Every content entity declares where its data came from. This exists because
 * the site is being built and reviewed before real company data is available:
 * without an explicit marker, plausible-looking sample content silently becomes
 * "the website" and nobody remembers which teacher was real.
 *
 *   demo      Realistic sample content written to exercise the design. It is
 *             NOT true of TAG. Must be replaced or deleted before launch.
 *   draft     Written from real company direction, but not yet approved or
 *             fact-checked by the company.
 *   verified  Confirmed accurate by TAG.
 *
 * `demo` is the important one. It powers:
 *   • the pre-launch checklist (`npm run content:demo-report`)
 *   • a development-only banner listing outstanding demo content
 *   • a build-time gate: `CONTENT_REQUIRE_VERIFIED=true` fails the build if any
 *     demo content remains, so a production deploy cannot ship sample data by
 *     accident.
 *
 * See docs/DEMO-DATA.md.
 */
export const provenanceSchema = z.enum(['demo', 'draft', 'verified'])
export type Provenance = z.infer<typeof provenanceSchema>

/**
 * Mixed into every content schema.
 *
 * Defaults to `demo` deliberately: forgetting to mark something must fail
 * toward "treat this as unverified", never toward "assume it is real".
 */
export const provenanceFields = {
  provenance: provenanceSchema.default('demo'),
  /**
   * Optional note explaining what specifically needs verifying, surfaced in
   * the demo report. e.g. "confirm class caps against real operating model".
   */
  provenanceNote: z.string().optional(),
}

export interface HasProvenance {
  provenance: Provenance
  provenanceNote?: string
}

export function isDemo(entity: HasProvenance): boolean {
  return entity.provenance === 'demo'
}

/** Summarises provenance across a set of entities, for the demo report. */
export function summarise<T extends HasProvenance>(
  label: string,
  entities: T[],
  describe: (entity: T) => string,
): { label: string; total: number; demo: number; draft: number; verified: number; items: string[] } {
  const items = entities
    .filter((e) => e.provenance !== 'verified')
    .map((e) => `${describe(e)} [${e.provenance}]${e.provenanceNote ? ` — ${e.provenanceNote}` : ''}`)

  return {
    label,
    total: entities.length,
    demo: entities.filter((e) => e.provenance === 'demo').length,
    draft: entities.filter((e) => e.provenance === 'draft').length,
    verified: entities.filter((e) => e.provenance === 'verified').length,
    items,
  }
}
