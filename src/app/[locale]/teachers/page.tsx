import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Motif } from '@/components/brand/Motif'
import { Prose } from '@/components/content/Prose'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/ui/Reveal'
import { Section, SectionHeading } from '@/components/ui/Section'
import { getContent } from '@/lib/content/source'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { routes } from '@/lib/routes'
import { buildMetadata } from '@/lib/seo'

/** Initials for the monogram fallback, e.g. "Nguyễn Minh Anh" -> "NA". */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)

  return buildMetadata({
    locale,
    path: '/teachers',
    title: dict.teachers.title,
    description:
      locale === 'vi'
        ? 'Đội ngũ giảng viên của TAG: chuyên môn, bằng cấp và nhóm học viên phụ trách. Giảng viên được tuyển chọn dựa trên năng lực sư phạm thực tế.'
        : 'The teaching team at TAG: specialisms, qualifications and the learner groups each is responsible for. Teachers are selected on demonstrated classroom ability.',
  })
}

/** How TAG selects teachers. Process claims, not credential claims. */
const philosophy: Record<Locale, string[]> = {
  vi: [
    'Bằng cấp cho biết một người đã học gì. Nó không cho biết họ có dạy được hay không.',
    'Vì vậy quy trình tuyển chọn của chúng tôi có một bước bắt buộc: dạy thử một buổi thật, với học viên thật, và được quan sát. Chúng tôi quan tâm đến những điều chỉ nhìn thấy được trong lớp — giảng viên có nhận ra khi học viên chưa hiểu hay không, có sửa lỗi mà không làm người học mất tự tin hay không, và có để học viên nói nhiều hơn mình hay không.',
    'Chúng tôi cũng ưu tiên giảng viên sẵn sàng nói với học viên những điều không dễ nghe: rằng mục tiêu đặt ra chưa thực tế, rằng cần thêm thời gian, hoặc rằng vấn đề nằm ở thói quen tự học chứ không ở giáo trình.',
    'Đội ngũ hiện tại còn nhỏ. Chúng tôi mở rộng chậm, vì một giảng viên không phù hợp ảnh hưởng trực tiếp đến cả một lớp trong nhiều tháng.',
  ],
  en: [
    'A qualification tells you what someone has studied. It does not tell you whether they can teach.',
    'So our selection process has one mandatory step: teach a real session, with real learners, observed. We are interested in the things only visible in a room — whether the teacher notices when a learner has not understood, whether they correct without undermining confidence, and whether they let learners talk more than they do.',
    'We also prioritise teachers willing to tell a learner something they would rather not hear: that a target is not yet realistic, that more time is needed, or that the problem is a study habit rather than the coursebook.',
    'The team is currently small. We grow it slowly, because one poorly-matched teacher affects a whole class for months.',
  ],
}

export default async function TeachersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const dict = getDictionary(locale)
  const content = await getContent()
  const teachers = content.getTeachers()

  return (
    <>
      <Section spacing="tight">
        <Container>
          <Breadcrumbs
            locale={locale}
            className="mb-8"
            items={[
              { name: dict.common.home, path: '/' },
              { name: dict.teachers.title, path: '/teachers' },
            ]}
          />
          <div className="max-w-3xl">
            <h1 className="text-h1 font-medium text-ink-950">{dict.teachers.title}</h1>
            <p className="mt-6 text-lead text-ink-600">{dict.teachers.lede}</p>
          </div>
        </Container>
      </Section>

      {/* ── How we select teachers ────────────────────────────────────────── */}
      <Section tone="surface" aria-labelledby="teacher-philosophy">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHeading
                id="teacher-philosophy"
                eyebrow={locale === 'vi' ? 'Nguyên tắc' : 'Principle'}
                title={dict.teachers.philosophyTitle}
              />
            </div>
            <div className="lg:col-span-8">
              <Prose paragraphs={philosophy[locale]} />
            </div>
          </div>
        </Container>
      </Section>

      {/* ── Gallery ───────────────────────────────────────────────────────
          The team as a single visual block before the long profiles below, so a
          visitor sees the size and shape of the team in one glance instead of
          scrolling seven full biographies to find out. Each tile jumps to its
          profile. */}
      {teachers.length > 0 ? (
        <Section tone="sunk" spacing="tight" aria-labelledby="teacher-gallery">
          <Container>
            <h2 id="teacher-gallery" className="sr-only">
              {dict.teachers.title}
            </h2>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
              {teachers.map((teacher, index) => (
                <Reveal
                  as="li"
                  key={teacher.id}
                  delay={(index % 7) * 50}
                  className="flex"
                >
                  <a
                    href={`#${teacher.id}`}
                    className="group flex w-full flex-col overflow-hidden border border-border bg-surface shadow-raise transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-1 hover:shadow-lift"
                  >
                    <span className="relative block aspect-square overflow-hidden">
                      <Motif
                        seed={teacher.id}
                        className="size-full transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.08]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center font-display text-3xl font-extrabold text-ink-950/85"
                      >
                        {initials(teacher.name)}
                      </span>
                    </span>
                    <span className="flex flex-1 flex-col p-3">
                      <span className="text-sm font-semibold leading-tight text-ink-900">
                        {teacher.name}
                      </span>
                      <span className="mt-1 text-xs leading-snug text-ink-500">
                        {teacher.role[locale]}
                      </span>
                    </span>
                  </a>
                </Reveal>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {/* ── Profiles ──────────────────────────────────────────────────────── */}
      <Section spacing="tight">
        <Container>
          {teachers.length > 0 ? (
            <ul className="flex flex-col">
              {teachers.map((teacher) => (
                <li
                  key={teacher.id}
                  id={teacher.id}
                  className="grid gap-8 border-t border-border py-12 first:border-t-0 lg:grid-cols-12 lg:gap-12"
                >
                  {/* Identity column */}
                  <div className="lg:col-span-4">
                    <div className="flex items-start gap-4">
                      <span
                        aria-hidden="true"
                        className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden border border-border"
                      >
                        <Motif seed={teacher.id} className="absolute inset-0 size-full" />
                        <span className="relative font-display text-xl font-extrabold text-ink-950/85">
                          {initials(teacher.name)}
                        </span>
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-h3 font-medium leading-tight">{teacher.name}</h2>
                        <p className="mt-1 text-sm text-lilac-700">{teacher.role[locale]}</p>
                        {teacher.yearsTeaching ? (
                          <p className="mt-1 text-xs text-ink-500">
                            {dict.teachers.yearsTeaching(teacher.yearsTeaching)}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-6 border-t border-ink-100 pt-4">
                      <h3 className="text-overline font-semibold uppercase text-ink-500">
                        {dict.teachers.credentials}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-ink-600">
                        {teacher.credentials.join(' · ')}
                      </p>
                    </div>

                    {/* Which programs they work on — links the team to the
                        catalogue rather than leaving profiles floating. */}
                    {teacher.programIds.length > 0 ? (
                      <div className="mt-4 border-t border-ink-100 pt-4">
                        <h3 className="text-overline font-semibold uppercase text-ink-500">
                          {dict.teachers.worksOn}
                        </h3>
                        <ul className="mt-2.5 flex flex-wrap gap-2">
                          {teacher.programIds.map((id) => {
                            const program = content.getProgramById(id)
                            if (!program) return null
                            return (
                              <li key={id}>
                                <Link
                                  href={routes.program(locale, program.slug[locale])}
                                  className="inline-flex rounded-full bg-lilac-200 px-2.5 py-1 text-xs font-medium text-ink-700 transition-colors hover:bg-lilac-200 hover:text-magenta-800"
                                >
                                  {program.name[locale]}
                                </Link>
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    ) : null}
                  </div>

                  {/* Biography column. Long-form when available, short otherwise —
                      the layout must hold both. */}
                  <div className="lg:col-span-8">
                    {teacher.bioLong ? (
                      <Prose paragraphs={teacher.bioLong[locale]} />
                    ) : (
                      <p className="text-[1.0625rem] leading-[1.75] text-ink-700">
                        {teacher.bio[locale]}
                      </p>
                    )}

                    <div className="mt-6 border-t border-ink-100 pt-4">
                      <h3 className="text-overline font-semibold uppercase text-ink-500">
                        {dict.teachers.specialties}
                      </h3>
                      <ul className="mt-2.5 flex flex-wrap gap-2">
                        {teacher.specialties[locale].map((specialty) => (
                          <li
                            key={specialty}
                            className="rounded-full bg-lilac-200 px-2.5 py-1 text-xs font-medium text-ink-700"
                          >
                            {specialty}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            /* Empty state. Reachable whenever profiles have not been supplied —
               the page stays coherent rather than blank. */
            <div className="border-l-2 border-ink-300 bg-surface p-8 shadow-raise">
              <p className="text-lead text-ink-600">{dict.teachers.empty}</p>
              <Button href={routes.contact(locale)} variant="secondary" className="mt-6">
                {dict.cta.contactUs}
              </Button>
            </div>
          )}
        </Container>
      </Section>

      <Section tone="sunk" spacing="tight">
        <Container width="narrow">
          <div className="border-t-2 border-magenta-600 bg-surface p-8 sm:p-10 shadow-raise">
            <h2 className="text-h2 font-medium">{dict.home.ctaTitle}</h2>
            <p className="mt-4 text-ink-600">{dict.home.ctaBody}</p>
            <Button href={routes.consult(locale)} size="lg" className="mt-7">
              {dict.cta.consult}
            </Button>
          </div>
        </Container>
      </Section>
    </>
  )
}
