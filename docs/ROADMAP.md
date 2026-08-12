# Roadmap

What to build next, roughly in order, and what each step costs architecturally.
Nothing here is required for the current release.

---

## Immediately after launch

**Replace placeholder data.** [`PLACEHOLDERS.md`](PLACEHOLDERS.md).

**Make enquiries reach a person.** The production default writes one log line
per enquiry. Wire a real `LeadSink` — email or a shared sheet is enough — and
confirm end to end. This is the single highest-value item: everything else on
the site exists to produce these.

**Analytics, privately.** The site currently sets no cookies and loads no
third-party scripts, which is why the privacy policy is short and honest.
Preserve that: prefer a cookieless, self-hostable option (Plausible, Umami) over
Google Analytics. Adding GA means a cookie banner, a longer privacy policy, and
a third-party origin in the CSP — a real cost, so make it a decision rather than
a reflex.

**Real photography.** The design assumes photographs of actual classrooms and
staff. Stock imagery of unrelated people would undercut the credibility the rest
of the site is built on.

---

## Near term

### A CMS, if and when editing becomes a bottleneck

Do this when a non-technical person needs to publish without a developer — not
before.

The content layer is already shaped for it: schemas are flat, relations are by
id, and no React appears in the data. Migration means rewriting the internals of
`src/lib/content/source.ts` and making its query functions `async`. **No page
component changes shape.**

Payload CMS is the natural fit (TypeScript, self-hosted, Postgres). Budget for
what it actually brings: a database, an auth surface, backups, and an upgrade
treadmill.

### Article search and category filtering

Worth doing once there are ~15+ articles. Below that, the flat list is better.
Filtering by `category` is already possible from the existing schema.

### Class schedules

The `Program → Course` hierarchy was designed with the next level in mind. A
**Class** — a specific cohort with a start date, timetable, room and capacity —
attaches beneath `Course` without disturbing anything above it:

```ts
interface Class {
  id: string
  courseId: string        // → Course
  startDate: string
  schedule: string        // "Tue/Thu 18:30–20:00"
  capacity: number
  enrolled: number
  status: 'open' | 'full' | 'running' | 'finished'
}
```

That unlocks "next intake starts 12 September, 3 places left" — a materially
stronger conversion signal than a generic enquiry form. It needs mutable state,
so this is the point at which a database genuinely earns its place.

---

## Medium term

### Additional programs

Adding Chinese, exam preparation or corporate training is a **content change**,
not a rebuild — that was the point of the two-level catalogue. Add a program
object, flip `status` to `active` when it is genuinely ready, and add its
courses.

### Corporate training enquiries

Organisations have different questions from individuals (team size, sector,
on-site vs online, invoicing). If corporate becomes a real line, give it a
dedicated enquiry form rather than overloading the current one — the
`learnerType: 'organisation'` field already tags these so you can measure demand
first.

### A third locale

Add it to `locales` in `src/lib/i18n/config.ts`, add a dictionary, add
translations. Routing, hreflang and the sitemap all derive from that array and
need no changes.

---

## Longer term

### Student accounts

The natural first step is *not* a full LMS. It is a place for an existing
student to see their timetable, their progress reports and their marked work —
things TAG already produces on paper.

That needs real auth. When you get there, use a maintained provider rather than
rolling it yourself, keep the marketing site statically rendered, and put the
authenticated area behind its own route group so the public site's performance
and caching are unaffected.

### Online learning

`online-learning` is already a `planned` program with a real page. Delivering it
means video, assignment submission and progress tracking — a separate product,
not a website feature. Do not let it grow inside this repository by accident.

### AI-assisted learning

The company brief names this as a direction, and the About page states the
position: technology is worth adopting where it demonstrably improves learning
outcomes, not to freshen a press release.

The honest sequencing is that this comes **after** student accounts and online
delivery, because it needs learner data to be useful at all. A placement-test
grader or a writing-feedback assistant are plausible first steps — but both
touch student work, so treat data handling and disclosure as part of the design,
not an afterthought.

---

## Things to deliberately not do

**Do not add testimonials or statistics until they are real.** The site is
currently credible partly *because* it makes no unverifiable claims. Inventing
social proof to fill a section trades long-term trust for short-term polish, and
fabricated reviews carry legal risk.

**Do not add a score guarantee.** The FAQ and the homepage both explain why TAG
does not promise band scores. That position is a differentiator; reversing it
for a campaign would undermine the rest of the messaging.

**Do not let the homepage become a feature list.** Every section currently earns
its place in the user journey. New sections should replace weaker ones rather
than accumulate.
