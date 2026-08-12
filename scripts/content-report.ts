/**
 * Demo-data report.
 *
 *   npm run content:report
 *
 * Lists every piece of content that is not yet `verified`, grouped by type, so
 * the company owner has one authoritative list of what must be replaced or
 * confirmed before launch.
 *
 * Exits non-zero when demo content remains, so it can be wired into a release
 * gate if desired. `CONTENT_REQUIRE_VERIFIED=true npm run build` enforces the
 * same rule at build time.
 */
import { areas } from '../src/content/areas'
import { articles } from '../src/content/articles'
import { courses } from '../src/content/courses'
import { destinations } from '../src/content/destinations'
import { faqs } from '../src/content/faqs'
import { pathways } from '../src/content/pathways'
import { programs } from '../src/content/programs'
import { teachers } from '../src/content/teachers'
import { testimonials } from '../src/content/testimonials'
import { company, outstandingPlaceholders } from '../src/lib/site-config'

type Entry = { provenance?: string; provenanceNote?: string }

const groups: { label: string; items: Entry[]; describe: (item: never) => string }[] = [
  { label: 'Areas', items: areas, describe: (a: (typeof areas)[number]) => `${a.id} — ${a.name.vi}` },
  { label: 'Programs', items: programs, describe: (p: (typeof programs)[number]) => `${p.id} — ${p.name.vi}` },
  { label: 'Courses', items: courses, describe: (c: (typeof courses)[number]) => `${c.id} — ${c.title.vi}` },
  { label: 'Pathways', items: pathways, describe: (p: (typeof pathways)[number]) => `${p.id} — ${p.name.vi}` },
  {
    label: 'Study-abroad destinations',
    items: destinations,
    describe: (d: (typeof destinations)[number]) => `${d.id} — ${d.name.vi}`,
  },
  { label: 'Teachers', items: teachers, describe: (t: (typeof teachers)[number]) => `${t.id} — ${t.name}` },
  { label: 'Articles', items: articles, describe: (a: (typeof articles)[number]) => `${a.id} — ${a.title.vi}` },
  { label: 'FAQs', items: faqs, describe: (f: (typeof faqs)[number]) => `${f.id} — ${f.question.vi.slice(0, 60)}` },
  {
    label: 'Testimonials',
    items: testimonials,
    describe: (t: (typeof testimonials)[number]) => `${t.id} — ${t.authorName}`,
  },
]

const BOLD = '[1m'
const DIM = '[2m'
const RESET = '[0m'
const RED = '[31m'
const YELLOW = '[33m'
const GREEN = '[32m'

let demoTotal = 0
let draftTotal = 0
let verifiedTotal = 0

console.log(`\n${BOLD}TAG content provenance report${RESET}`)
console.log(`${DIM}demo = sample data, must be replaced · draft = written but unverified · verified = confirmed by TAG${RESET}\n`)

for (const group of groups) {
  const items = group.items as { provenance?: string; provenanceNote?: string }[]
  const demo = items.filter((i) => (i.provenance ?? 'demo') === 'demo')
  const draft = items.filter((i) => i.provenance === 'draft')
  const verified = items.filter((i) => i.provenance === 'verified')

  demoTotal += demo.length
  draftTotal += draft.length
  verifiedTotal += verified.length

  const badge =
    demo.length > 0 ? `${RED}${demo.length} demo${RESET}` : `${GREEN}0 demo${RESET}`
  console.log(
    `${BOLD}${group.label}${RESET} ${DIM}(${items.length} total)${RESET} — ${badge}, ${YELLOW}${draft.length} draft${RESET}, ${GREEN}${verified.length} verified${RESET}`,
  )

  for (const item of [...demo, ...draft]) {
    const level = (item.provenance ?? 'demo') === 'demo' ? `${RED}demo ${RESET}` : `${YELLOW}draft${RESET}`
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const label = (group.describe as any)(item)
    console.log(`   ${level}  ${label}`)
    if (item.provenanceNote) console.log(`          ${DIM}${item.provenanceNote}${RESET}`)
  }
  console.log('')
}

// Company facts live outside the content layer, in site-config.
const placeholders = outstandingPlaceholders()
console.log(
  `${BOLD}Company information${RESET} ${DIM}(src/lib/site-config.ts)${RESET} — ${
    placeholders.length > 0 ? `${RED}${placeholders.length} placeholder fields${RESET}` : `${GREEN}all verified${RESET}`
  }`,
)
for (const field of placeholders) {
  console.log(`   ${RED}placeholder${RESET}  ${field}`)
}
console.log(`   ${DIM}verified: ${company.legalNameVi.value}${RESET}\n`)

const blocking = demoTotal + placeholders.length
console.log(
  `${BOLD}Summary${RESET}  ${RED}${demoTotal} demo${RESET} · ${YELLOW}${draftTotal} draft${RESET} · ${GREEN}${verifiedTotal} verified${RESET} · ${RED}${placeholders.length} placeholder company fields${RESET}`,
)

if (blocking > 0) {
  console.log(
    `\n${YELLOW}${blocking} items must be replaced or verified before launch.${RESET} See ${BOLD}docs/DEMO-DATA.md${RESET}.\n`,
  )
  process.exit(1)
}

console.log(`\n${GREEN}All content verified.${RESET}\n`)
