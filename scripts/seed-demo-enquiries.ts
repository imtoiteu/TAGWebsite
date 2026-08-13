import { closeDb, getDb } from '../src/db/client'
import { enquiries } from '../src/db/schema'
import { searchFold } from '../src/lib/text'

/**
 * Seeds realistic demo enquiries for local development.
 *
 * An empty portal is impossible to evaluate — every screen shows its empty
 * state, table columns never get exercised by long Vietnamese names, and
 * pagination and search cannot be checked at all. This produces enough
 * varied data to see the real thing.
 *
 *   DATABASE_URL=postgresql://… npx tsx scripts/seed-demo-enquiries.ts
 *
 * ── Refuses to touch a Neon database ───────────────────────────────────────
 *
 * Seeding fabricated customers into the production database would put fake
 * people in front of staff who have no way to tell them from real enquiries.
 * Pass `--force` only if you genuinely mean it.
 */

const names = [
  'Nguyễn Thị Hà', 'Trần Đình Đức', 'Lê Minh Quân', 'Phạm Thu Hằng',
  'Hoàng Văn Nam', 'Vũ Thị Ngọc Ánh', 'Đặng Quốc Bảo', 'Bùi Thị Mai Phương',
  'Đỗ Trung Kiên', 'Ngô Thị Lan Anh', 'Dương Hoàng Long', 'Lý Thị Kim Chi',
  'Phan Anh Tuấn', 'Trịnh Thu Trang', 'Cao Đức Thịnh', 'Mai Thị Bích Ngọc',
  'Hồ Nhật Minh', 'Đinh Thị Hồng Nhung', 'Tạ Quang Huy', 'Chu Thị Vân Anh',
  'Lương Bá Đạt', 'Tô Thị Diệu Linh', 'Kiều Anh Dũng', 'Hà Thị Thanh Tâm',
  'Trương Việt Hoàng', 'Lâm Thị Yến Nhi', 'Võ Thành Đạt', 'Đoàn Thị Kim Oanh',
]

/**
 * Real ids from `src/content/*`, not slugs.
 *
 * The enquiry form stores `course:<id>` / `program:<id>`, and the admin list
 * resolves those against the catalogue. Seeding slugs produces rows that render
 * as "no longer listed", which looks like a bug in the resolver rather than
 * wrong test data — so these have to be genuine ids.
 */
const interests = [
  'general',
  'course:english-communication',
  'course:english-young-learners',
  'course:ielts-foundation',
  'course:business-english',
  'program:study-abroad-advisory',
  'program:corporate-training',
  // One deliberately dangling id, so the "no longer listed" path is visible.
  'course:retired-summer-intensive',
]
const learnerTypes = ['self', 'child', 'organisation'] as const
const contactTimes = ['any', 'morning', 'afternoon', 'evening'] as const
const statuses = ['new', 'new', 'new', 'contacted', 'contacted', 'consulting', 'enrolled', 'lost'] as const
const messages = [
  'Tôi muốn tìm hiểu lộ trình học cho con lớp 6, hiện cháu học khá yếu phần nghe.',
  'Mục tiêu IELTS 6.5 trong 8 tháng, hiện tại chưa thi bao giờ.',
  'Bên mình cần đào tạo tiếng Anh cho khoảng 15 nhân sự phòng kinh doanh.',
  'Anh chị cho em hỏi học phí và lịch khai giảng lớp giao tiếp buổi tối ạ.',
  '', 'Cần tư vấn du học Úc bậc thạc sĩ, ngành quản trị.',
  'Con em 8 tuổi, muốn học phát âm chuẩn từ đầu.',
]

/** Deterministic PRNG so re-seeding produces the same data. */
function makeRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}

async function main() {
  const url = process.env.DATABASE_URL
  if (!url) {
    console.error('DATABASE_URL is not set.')
    process.exit(1)
  }

  const force = process.argv.includes('--force')
  if (/neon\.tech|amazonaws|supabase|\.vercel/.test(url) && !force) {
    console.error(
      'Refusing to seed demo enquiries into what looks like a hosted database.\n' +
        'Fabricated customers in a real portal are indistinguishable from real ones.\n' +
        'Point DATABASE_URL at a local Postgres, or pass --force if you truly mean it.',
    )
    process.exit(1)
  }

  const random = makeRandom(20260812)
  const db = getDb()
  const now = Date.now()

  const rows = names.map((name, index) => {
    const message = messages[Math.floor(random() * messages.length)] ?? ''
    const phone = `09${String(10_000_000 + Math.floor(random() * 89_999_999))}`
    const email = random() > 0.35 ? `lienhe${index}@example.com` : null
    // Spread across the last six weeks, newest first.
    const receivedAt = new Date(now - Math.floor(random() * 42 * 24 * 60 * 60 * 1000))

    return {
      name,
      phone,
      email,
      interest: interests[Math.floor(random() * interests.length)] ?? 'general',
      learnerType: learnerTypes[Math.floor(random() * learnerTypes.length)] ?? 'self',
      contactTime: contactTimes[Math.floor(random() * contactTimes.length)] ?? 'any',
      message: message || null,
      locale: (random() > 0.85 ? 'en' : 'vi') as 'vi' | 'en',
      sourceHash: 'seeddemo00000000',
      status: statuses[Math.floor(random() * statuses.length)] ?? 'new',
      receivedAt,
      searchText: searchFold([name, phone, email, message].filter(Boolean).join(' ')),
    }
  })

  await db.insert(enquiries).values(rows)
  console.log(`Seeded ${rows.length} demo enquiries.`)
  await closeDb()
}

main().catch(async (error) => {
  console.error(error)
  await closeDb().catch(() => {})
  process.exit(1)
})
