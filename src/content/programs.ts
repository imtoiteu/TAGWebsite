import type { ProgramInput } from '@/lib/content/schema'

/**
 * Programs — offerings inside an Area.
 *
 * Status drives both the badge and the call to action (see lib/status.ts), so a
 * non-operating offering can never invite someone to enrol. Only `english` is
 * `active`.
 *
 * `kind` decides how the page renders:
 *   'courses'  → lists Courses from courses.ts
 *   'service'  → renders the `service` block (process, includes, excludes, packages)
 *
 * To add a language: one object with `areaId: 'language-education'`.
 * To add an advisory service: one object with `kind: 'service'`.
 * Neither requires touching a component.
 *
 * ⚠️ Most entries are `provenance: 'demo'` — realistic sample content written to
 * exercise the design, NOT verified fact about TAG. See docs/DEMO-DATA.md.
 */
export const programs: ProgramInput[] = [
  // ══ Language Education ═════════════════════════════════════════════════════
  {
    id: 'english',
    areaId: 'language-education',
    slug: { vi: 'tieng-anh', en: 'english' },
    status: 'active',
    kind: 'courses',
    order: 1,
    icon: 'language',
    name: { vi: 'Tiếng Anh', en: 'English' },
    tagline: {
      vi: 'Từ nền tảng đến sử dụng thành thạo trong học tập và công việc',
      en: 'From foundations to confident use in study and work',
    },
    summary: {
      vi: 'Chương trình tiếng Anh của TAG được xây dựng theo Khung tham chiếu châu Âu (CEFR), với lộ trình riêng cho từng nhóm học viên: thiếu nhi, thiếu niên, người đi làm và người chuẩn bị thi chứng chỉ. Mỗi học viên bắt đầu bằng một buổi kiểm tra trình độ để được xếp lớp đúng với năng lực hiện tại.',
      en: 'TAG’s English program is built on the Common European Framework of Reference (CEFR), with distinct pathways for young learners, teenagers, working professionals and exam candidates. Every learner begins with a placement assessment so they join a class matched to their current level.',
    },
    description: {
      vi: [
        'Chúng tôi thiết kế chương trình xoay quanh một nguyên tắc đơn giản: học viên cần được nói nhiều hơn nghe giảng. Lớp học được giữ ở quy mô nhỏ để mỗi người đều có thời gian thực hành trong mỗi buổi.',
        'Lộ trình được chia thành các cấp độ rõ ràng theo CEFR. Sau mỗi cấp độ, học viên nhận được đánh giá cụ thể về bốn kỹ năng, kèm theo khuyến nghị cho giai đoạn tiếp theo.',
        'Giáo trình quốc tế được điều chỉnh cho phù hợp với người học Việt Nam, đặc biệt ở những điểm thường gây khó khăn như phát âm phụ âm cuối, trọng âm từ và ngữ điệu câu.',
      ],
      en: [
        'The program is built around a simple principle: learners need to speak more than they listen. Classes are kept small so that everyone gets practice time in every session.',
        'The pathway is divided into clear CEFR levels. At the end of each level, learners receive a specific assessment across all four skills, together with a recommendation for the next stage.',
        'International coursebooks are adapted for Vietnamese learners, particularly around the areas that reliably cause difficulty: final-consonant pronunciation, word stress and sentence intonation.',
      ],
    },
    audiences: [
      {
        title: { vi: 'Thiếu nhi (6–11 tuổi)', en: 'Young learners (6–11)' },
        detail: {
          vi: 'Xây dựng phản xạ nghe nói tự nhiên và phát âm đúng ngay từ đầu, thông qua hoạt động và kể chuyện thay vì học thuộc quy tắc.',
          en: 'Building natural listening and speaking reflexes and correct pronunciation from the start, through activity and storytelling rather than rule memorisation.',
        },
      },
      {
        title: { vi: 'Thiếu niên (12–15 tuổi)', en: 'Teenagers (12–15)' },
        detail: {
          vi: 'Bổ trợ chương trình phổ thông, tập trung vào đọc hiểu và viết đoạn — hai kỹ năng thường bị bỏ trống ở lứa tuổi này.',
          en: 'Complementing school study, focused on reading comprehension and paragraph writing — the two skills most often left underdeveloped at this age.',
        },
      },
      {
        title: { vi: 'Người đi làm', en: 'Working professionals' },
        detail: {
          vi: 'Tiếng Anh dùng được trong công việc thật: email, họp, trình bày và trao đổi hằng ngày, với lịch học buổi tối và cuối tuần.',
          en: 'English that works at work: email, meetings, presentations and everyday exchanges, on evening and weekend schedules.',
        },
      },
      {
        title: { vi: 'Người luyện thi chứng chỉ', en: 'Exam candidates' },
        detail: {
          vi: 'Nền tảng cho IELTS và các kỳ thi quốc tế, tập trung vào kỹ năng thật thay vì mẹo làm bài.',
          en: 'Groundwork for IELTS and other international examinations, built on genuine skill rather than test tricks.',
        },
      },
    ],
    outcomes: {
      vi: [
        'Đánh giá bốn kỹ năng vào cuối mỗi cấp độ, kèm nhận xét viết cho từng học viên',
        'Lộ trình rõ ràng cho giai đoạn tiếp theo, dựa trên kết quả thực tế',
        'Khả năng sử dụng tiếng Anh trong tình huống thật, không chỉ trong bài kiểm tra',
      ],
      en: [
        'A four-skills assessment at the end of each level, with individual written feedback',
        'A clear pathway for the next stage, based on actual results',
        'The ability to use English in real situations, not only in tests',
      ],
    },
    faqIds: ['faq-placement', 'faq-trial', 'faq-missed-class', 'faq-cefr', 'faq-tuition'],
    teacherIds: ['gv-nguyen-minh-anh', 'gv-david-carter', 'gv-tran-thu-ha', 'gv-le-quoc-bao'],
    provenance: 'draft',
    seo: {
      vi: {
        title: 'Chương trình tiếng Anh — Lộ trình theo chuẩn CEFR',
        description:
          'Chương trình tiếng Anh tại TAG theo chuẩn CEFR, lớp quy mô nhỏ, lộ trình riêng cho thiếu nhi, thiếu niên, người đi làm và luyện thi. Kiểm tra trình độ miễn phí trước khi xếp lớp.',
      },
      en: {
        title: 'English Program — A CEFR-aligned pathway',
        description:
          'TAG’s English program follows the CEFR framework with small classes and distinct pathways for young learners, teenagers, professionals and exam candidates. Free placement assessment before enrolment.',
      },
    },
  },

  {
    id: 'chinese',
    areaId: 'language-education',
    slug: { vi: 'tieng-trung', en: 'chinese' },
    status: 'coming_soon',
    kind: 'courses',
    order: 2,
    icon: 'language',
    name: { vi: 'Tiếng Trung', en: 'Chinese' },
    tagline: {
      vi: 'Ngôn ngữ thứ hai trong lộ trình phát triển của TAG',
      en: 'The second language in TAG’s development plan',
    },
    summary: {
      vi: 'Chương trình tiếng Trung được xây dựng theo khung năng lực HSK, với cùng nguyên tắc đã áp dụng cho tiếng Anh: lớp quy mô nhỏ, xếp lớp dựa trên đánh giá thật và phản hồi cụ thể trên từng bài làm. Chương trình dự kiến mở tuyển sinh trong thời gian tới.',
      en: 'The Chinese program follows the HSK framework, built on the same principles applied to English: small classes, placement from real assessment, and specific feedback on every piece of work. Enrolment is expected to open before long.',
    },
    description: {
      vi: [
        'Nhu cầu học tiếng Trung tại Việt Nam tăng ổn định trong cả nhóm học sinh và người đi làm, đặc biệt ở các ngành có quan hệ thương mại và sản xuất với thị trường Trung Quốc.',
        'Chúng tôi không mở chương trình chỉ vì có nhu cầu. Một chương trình ngôn ngữ chỉ hoạt động tốt khi có đủ ba yếu tố: giảng viên đủ chuyên môn, giáo trình phù hợp với người học Việt Nam, và quy trình đánh giá đáng tin cậy.',
        '## Vì sao tiếng Trung khác tiếng Anh về mặt sư phạm',
        'Người Việt học tiếng Trung có một lợi thế đáng kể ở từ vựng: một tỷ lệ lớn từ Hán Việt tương ứng trực tiếp với từ tiếng Trung, giúp việc mở rộng vốn từ nhanh hơn nhiều so với tiếng Anh.',
        'Nhưng có hai khó khăn đặc thù: hệ thống thanh điệu và chữ Hán. Tiếng Việt cũng có thanh điệu, nên phần này dễ hơn với người Việt so với người phương Tây — nhưng bộ thanh điệu khác nhau, và việc chuyển sai thanh vẫn làm người nghe hiểu nhầm.',
        'Chữ Hán đòi hỏi một chiến lược ghi nhớ hoàn toàn khác với bảng chữ cái Latinh. Chương trình của chúng tôi dạy chữ Hán theo bộ thủ và theo tần suất sử dụng, thay vì theo thứ tự xuất hiện trong giáo trình.',
        '## Trạng thái hiện tại',
        'Giáo trình và lộ trình đã được xây dựng. Chúng tôi đang hoàn tất khâu tuyển chọn giảng viên và chạy thử với nhóm nhỏ trước khi mở tuyển sinh chính thức.',
      ],
      en: [
        'Demand for Chinese in Vietnam has grown steadily among both students and working professionals, particularly in sectors with trade and manufacturing links to the Chinese market.',
        'We do not open a program merely because demand exists. A language program works only with three things in place: sufficiently qualified teachers, materials suited to Vietnamese learners, and a dependable assessment process.',
        '## Why Chinese differs pedagogically from English',
        'Vietnamese learners have a substantial advantage in vocabulary: a large proportion of Sino-Vietnamese words map directly onto Chinese words, making vocabulary growth considerably faster than in English.',
        'But two difficulties are specific. Tones and characters. Vietnamese is also tonal, so this is easier for Vietnamese learners than for Western ones — but the tone inventories differ, and transferring the wrong tone still causes misunderstanding.',
        'Characters require an entirely different memorisation strategy from an alphabetic script. Our program teaches characters by radical and by frequency of use, rather than in the order they happen to appear in a coursebook.',
        '## Current status',
        'Materials and the pathway are built. We are completing teacher selection and piloting with a small group before opening enrolment.',
      ],
    },
    audiences: [
      {
        title: { vi: 'Người đi làm trong ngành có giao thương', en: 'Professionals in trade-facing sectors' },
        detail: {
          vi: 'Sản xuất, logistics, thương mại và du lịch — nơi tiếng Trung tạo ra khác biệt trực tiếp trong công việc hằng ngày.',
          en: 'Manufacturing, logistics, trade and tourism — where Chinese makes a direct difference to daily work.',
        },
      },
      {
        title: { vi: 'Học sinh chuẩn bị du học', en: 'Students preparing to study abroad' },
        detail: {
          vi: 'Học sinh cân nhắc bậc đại học tại Trung Quốc hoặc Đài Loan, cần đạt mức HSK theo yêu cầu đầu vào.',
          en: 'Students considering undergraduate study in China or Taiwan who need to reach the required HSK level.',
        },
      },
      {
        title: { vi: 'Người học ngôn ngữ thứ hai', en: 'Second-language learners' },
        detail: {
          vi: 'Người đã có nền tảng tiếng Anh và muốn mở rộng sang một ngôn ngữ có giá trị khác trong khu vực.',
          en: 'Learners with an English foundation who want to add another language of regional value.',
        },
      },
    ],
    outcomes: {
      vi: [
        'Lộ trình theo HSK 1–4 với đánh giá ở cuối mỗi cấp độ',
        'Khả năng đọc và viết chữ Hán ở mức tương ứng với cấp độ đang học',
        'Phát âm và thanh điệu được sửa có hệ thống ngay từ giai đoạn đầu',
      ],
      en: [
        'An HSK 1–4 pathway with assessment at the end of each level',
        'Character reading and writing at the level appropriate to each stage',
        'Pronunciation and tone corrected systematically from the outset',
      ],
    },
    faqIds: ['faq-chinese-when', 'faq-chinese-hard', 'faq-placement'],
    provenance: 'demo',
    provenanceNote:
      'Program direction, pedagogy notes and HSK pathway are illustrative. Confirm against TAG’s actual Chinese teaching plan and staffing before publishing.',
    seo: {
      vi: {
        title: 'Chương trình tiếng Trung — Lộ trình theo khung HSK',
        description:
          'Chương trình tiếng Trung tại TAG theo khung năng lực HSK, lớp quy mô nhỏ, dạy chữ Hán theo bộ thủ và tần suất. Sắp mở tuyển sinh — đăng ký nhận thông tin.',
      },
      en: {
        title: 'Chinese Program — An HSK-aligned pathway',
        description:
          'TAG’s Chinese program follows the HSK framework with small classes and characters taught by radical and frequency. Opening soon — register to be notified.',
      },
    },
  },

  {
    id: 'exam-preparation',
    areaId: 'language-education',
    slug: { vi: 'luyen-thi-chung-chi', en: 'exam-preparation' },
    status: 'in_development',
    kind: 'courses',
    order: 3,
    icon: 'certificate',
    name: { vi: 'Luyện thi chứng chỉ', en: 'Exam Preparation' },
    tagline: {
      vi: 'IELTS, TOEIC, HSK và các chứng chỉ quốc tế khác',
      en: 'IELTS, TOEIC, HSK and other international certifications',
    },
    summary: {
      vi: 'Chương trình luyện thi chuyên sâu đang được xây dựng, tập trung vào chiến lược làm bài và luyện đề có phản hồi chi tiết. Hiện tại, học viên có nhu cầu luyện thi có thể tham gia khoá IELTS Nền tảng trong chương trình Tiếng Anh.',
      en: 'A dedicated exam-preparation program is in development, focused on test strategy and practice with detailed feedback. In the meantime, learners preparing for exams can join the IELTS Foundation course within the English program.',
    },
    description: {
      vi: [
        'Luyện thi là một kỹ năng riêng, tách biệt với năng lực ngôn ngữ. Một người có trình độ B2 vẫn có thể đạt điểm thấp nếu không hiểu cấu trúc bài thi và cách phân bổ thời gian.',
        'Nhưng điều ngược lại nguy hiểm hơn: luyện mẹo làm bài mà không có nền tảng ngôn ngữ tương ứng tạo ra điểm số không phản ánh năng lực thật, và học viên gặp khó ngay khi bước vào môi trường học tập hoặc làm việc thực tế.',
        'Vì vậy chương trình luyện thi của TAG sẽ luôn yêu cầu một mức nền tảng đầu vào, và sẽ từ chối nhận học viên chưa đủ trình độ để đạt mục tiêu họ đặt ra trong thời gian họ có.',
      ],
      en: [
        'Exam technique is a distinct skill, separate from language ability. Someone at B2 can still score poorly without understanding the test structure and how to allocate time.',
        'The reverse is more dangerous: drilling technique without the underlying language produces a score that does not reflect real ability, and the learner struggles the moment they enter an actual academic or professional setting.',
        'So TAG’s exam program will always require a minimum entry level, and will decline learners who are not yet in a position to reach the target they have set in the time they have.',
      ],
    },
    faqIds: ['faq-ielts-target', 'faq-placement'],
    provenance: 'draft',
    seo: {
      vi: {
        title: 'Luyện thi chứng chỉ quốc tế — Chương trình đang phát triển',
        description:
          'TAG đang xây dựng chương trình luyện thi IELTS, TOEIC, HSK và các chứng chỉ quốc tế. Tìm hiểu định hướng phát triển và các khoá học hiện có tại TAG.',
      },
      en: {
        title: 'Exam Preparation — Program in development',
        description:
          'TAG is developing a dedicated preparation program for IELTS, TOEIC, HSK and other international certifications. Learn about our direction and the courses available today.',
      },
    },
  },

  // ══ Study Abroad Advisory ══════════════════════════════════════════════════
  {
    id: 'study-abroad-advisory',
    areaId: 'study-abroad',
    slug: { vi: 'tu-van-lo-trinh-du-hoc', en: 'study-abroad-advisory' },
    status: 'in_development',
    kind: 'service',
    order: 1,
    icon: 'globe',
    name: { vi: 'Tư vấn lộ trình du học', en: 'Study Abroad Pathway Advisory' },
    tagline: {
      vi: 'Đánh giá năng lực trước, chọn trường sau',
      en: 'Assess readiness first, choose a destination second',
    },
    summary: {
      vi: 'Dịch vụ tư vấn du học đang được TAG xây dựng. Điểm khác biệt trong định hướng của chúng tôi là bắt đầu từ đánh giá năng lực học thuật và ngôn ngữ thực tế, thay vì bắt đầu từ danh sách trường. Dịch vụ hiện chưa nhận hồ sơ.',
      en: 'A study-abroad advisory service is in development. What we intend to do differently is start from an assessment of real academic and language readiness rather than from a school list. The service is not yet accepting applications.',
    },
    description: {
      vi: [
        'Phần lớn khó khăn mà du học sinh gặp phải không xuất hiện ở khâu nộp hồ sơ, mà xuất hiện trong học kỳ đầu tiên: không theo kịp bài giảng, không viết được luận học thuật, hoặc không sẵn sàng cho việc sống một mình.',
        'Vì vậy định hướng của chúng tôi là dành phần lớn công sức cho giai đoạn chuẩn bị, chứ không phải cho việc hoàn tất giấy tờ. Hồ sơ là phần dễ nhất của quá trình này.',
        '## Vì sao nên bắt đầu sớm',
        'Một lộ trình du học hợp lý cần từ 18 đến 24 tháng chuẩn bị. Khoảng thời gian đó không dành cho việc điền đơn — nó dành cho việc nâng trình độ ngôn ngữ lên mức đủ để học, xây dựng hồ sơ học thuật, và tích luỹ những hoạt động thực sự có ý nghĩa.',
        'Gia đình bắt đầu trước kỳ nộp hồ sơ ba tháng thường buộc phải chọn theo những gì còn khả thi, thay vì theo những gì phù hợp nhất.',
      ],
      en: [
        'Most of the difficulty international students encounter does not appear at the application stage. It appears in the first semester: not following lectures, not being able to write academically, or not being ready to live alone.',
        'So our intended approach puts most of the effort into preparation rather than paperwork. The application is the easiest part of the process.',
        '## Why to start early',
        'A sensible study-abroad pathway needs 18 to 24 months of preparation. That time is not for filling in forms — it is for raising language ability to the level needed to actually study, building an academic record, and accumulating activities that genuinely mean something.',
        'A family that begins three months before the deadline is usually choosing from what remains feasible rather than what fits best.',
      ],
    },
    service: {
      steps: [
        {
          title: { vi: 'Đánh giá năng lực hiện tại', en: 'Assess current readiness' },
          detail: {
            vi: 'Kiểm tra trình độ ngôn ngữ, xem xét kết quả học tập và trao đổi về mức độ sẵn sàng sống độc lập. Đây là bước quyết định mọi khuyến nghị sau đó.',
            en: 'Language assessment, review of academic results, and a conversation about readiness to live independently. This step determines every recommendation that follows.',
          },
        },
        {
          title: { vi: 'Xác định khoảng cách cần lấp', en: 'Identify the gap' },
          detail: {
            vi: 'So sánh năng lực hiện tại với yêu cầu thực tế của bậc học và quốc gia đang cân nhắc. Nếu khoảng cách còn lớn, chúng tôi nói rõ cần bao lâu để chuẩn bị.',
            en: 'Compare current readiness against the real requirements of the level and country being considered. Where the gap is wide, we state plainly how long preparation will take.',
          },
        },
        {
          title: { vi: 'Xây dựng lộ trình chuẩn bị', en: 'Build a preparation plan' },
          detail: {
            vi: 'Kế hoạch cụ thể cho ngôn ngữ, học thuật và kỹ năng tự học, với các mốc kiểm tra định kỳ để biết có đang đi đúng hướng hay không.',
            en: 'A specific plan for language, academics and independent study skills, with checkpoints so progress can be measured against the target.',
          },
        },
        {
          title: { vi: 'Chọn hướng đi phù hợp', en: 'Select a suitable pathway' },
          detail: {
            vi: 'Chỉ đến bước này mới bàn đến quốc gia, bậc học và loại chương trình — khi đã biết học viên thực sự phù hợp với điều gì.',
            en: 'Only at this stage do we discuss country, level and program type — once it is clear what the student is genuinely suited to.',
          },
        },
        {
          title: { vi: 'Chuẩn bị hồ sơ và phỏng vấn', en: 'Prepare the application and interview' },
          detail: {
            vi: 'Hướng dẫn viết bài luận cá nhân, chuẩn bị thư giới thiệu và luyện phỏng vấn. Học viên tự viết; chúng tôi hướng dẫn và phản hồi.',
            en: 'Guidance on the personal statement, preparing references, and interview practice. The student writes it; we guide and give feedback.',
          },
        },
        {
          title: { vi: 'Chuẩn bị trước khi lên đường', en: 'Pre-departure preparation' },
          detail: {
            vi: 'Kỹ năng học thuật, quản lý tài chính cá nhân và những điều thực tế về việc sống ở nước ngoài mà hồ sơ không đề cập đến.',
            en: 'Academic skills, personal financial management, and the practical realities of living abroad that an application never covers.',
          },
        },
      ],
      includes: {
        vi: [
          'Đánh giá trình độ ngôn ngữ và tư vấn lộ trình đạt yêu cầu đầu vào',
          'Trao đổi trung thực về mức độ phù hợp, kể cả khi kết luận là nên hoãn lại',
          'Kế hoạch chuẩn bị theo mốc thời gian cụ thể',
          'Hướng dẫn viết bài luận và chuẩn bị phỏng vấn',
          'Thông tin tham khảo về các hướng đi và yêu cầu đầu vào phổ biến',
        ],
        en: [
          'Language assessment and a plan to reach entry requirements',
          'An honest discussion of suitability, including where the conclusion is to wait',
          'A preparation plan with concrete milestones',
          'Guidance on the personal statement and interview preparation',
          'Reference information on common pathways and entry requirements',
        ],
      },
      excludes: {
        vi: [
          'Chúng tôi không có quan hệ đối tác chính thức với trường đại học nào',
          'Chúng tôi không làm dịch vụ xin visa và không đại diện cho bất kỳ cơ sở giáo dục nước ngoài nào',
          'Chúng tôi không cam kết kết quả nhập học hoặc học bổng — quyết định đó thuộc về nhà trường',
          'Chúng tôi không viết hộ bài luận cá nhân',
        ],
        en: [
          'We have no formal partnership with any university',
          'We do not process visas and do not represent any overseas institution',
          'We do not promise admission or scholarship outcomes — those decisions belong to the institution',
          'We do not write personal statements on a student’s behalf',
        ],
      },
      packages: [
        {
          id: 'sa-orientation',
          name: { vi: 'Định hướng ban đầu', en: 'Initial orientation' },
          summary: {
            vi: 'Một buổi đánh giá và trao đổi để gia đình hiểu rõ vị trí hiện tại và các hướng đi khả thi.',
            en: 'A single assessment and discussion so a family understands where they currently stand and what is realistically open to them.',
          },
          bestFor: {
            vi: 'Gia đình đang bắt đầu cân nhắc và chưa xác định quốc gia hay bậc học',
            en: 'Families beginning to consider the idea, with no country or level decided',
          },
          includes: {
            vi: [
              'Kiểm tra trình độ ngôn ngữ',
              'Xem xét kết quả học tập hiện tại',
              'Bản tóm tắt các hướng đi phù hợp và yêu cầu tương ứng',
            ],
            en: [
              'Language assessment',
              'Review of current academic results',
              'A written summary of suitable pathways and their requirements',
            ],
          },
          duration: { vi: '1–2 buổi', en: '1–2 sessions' },
        },
        {
          id: 'sa-preparation',
          name: { vi: 'Đồng hành chuẩn bị', en: 'Preparation partnership' },
          summary: {
            vi: 'Đồng hành trong suốt giai đoạn chuẩn bị, với các mốc kiểm tra định kỳ và điều chỉnh kế hoạch theo tiến độ thực tế.',
            en: 'Support across the whole preparation period, with regular checkpoints and plan adjustments based on actual progress.',
          },
          bestFor: {
            vi: 'Học viên đã xác định hướng đi và còn 12–24 tháng chuẩn bị',
            en: 'Students with a direction decided and 12–24 months of preparation ahead',
          },
          includes: {
            vi: [
              'Toàn bộ nội dung của gói Định hướng ban đầu',
              'Kế hoạch chuẩn bị chi tiết theo mốc thời gian',
              'Kiểm tra tiến độ định kỳ và điều chỉnh kế hoạch',
              'Tư vấn lựa chọn hoạt động học thuật và ngoại khoá phù hợp',
            ],
            en: [
              'Everything in the Initial orientation package',
              'A detailed, time-bound preparation plan',
              'Regular progress reviews and plan adjustment',
              'Guidance on choosing academic and extracurricular activities that fit',
            ],
          },
          duration: { vi: '6–18 tháng', en: '6–18 months' },
        },
        {
          id: 'sa-application',
          name: { vi: 'Hỗ trợ hồ sơ', en: 'Application support' },
          summary: {
            vi: 'Hướng dẫn hoàn tất hồ sơ ứng tuyển và chuẩn bị phỏng vấn trong mùa nộp hồ sơ.',
            en: 'Guidance through completing applications and preparing for interviews during the application season.',
          },
          bestFor: {
            vi: 'Học viên đã đạt yêu cầu đầu vào và đang bước vào giai đoạn nộp hồ sơ',
            en: 'Students who have met entry requirements and are entering the application stage',
          },
          includes: {
            vi: [
              'Hướng dẫn viết và phản hồi bài luận cá nhân',
              'Hỗ trợ chuẩn bị thư giới thiệu',
              'Luyện phỏng vấn',
              'Rà soát hồ sơ trước khi nộp',
            ],
            en: [
              'Guidance and feedback on the personal statement',
              'Support preparing references',
              'Interview practice',
              'A final review before submission',
            ],
          },
          duration: { vi: '3–6 tháng', en: '3–6 months' },
        },
      ],
    },
    faqIds: ['faq-sa-when-start', 'faq-sa-guarantee', 'faq-sa-cost', 'faq-sa-visa', 'faq-sa-language'],
    provenance: 'demo',
    provenanceNote:
      'Service process, package tiers and durations are illustrative. Confirm scope, staffing and pricing model before this service opens.',
    seo: {
      vi: {
        title: 'Tư vấn lộ trình du học — Dịch vụ đang phát triển',
        description:
          'Dịch vụ tư vấn du học của TAG bắt đầu từ đánh giá năng lực học thuật và ngôn ngữ thực tế, không bắt đầu từ danh sách trường. Dịch vụ đang được xây dựng.',
      },
      en: {
        title: 'Study Abroad Pathway Advisory — Service in development',
        description:
          'TAG’s study-abroad advisory starts from an assessment of real academic and language readiness rather than a school list. The service is currently in development.',
      },
    },
  },

  // ══ Educational Development ════════════════════════════════════════════════
  {
    id: 'corporate-training',
    areaId: 'educational-development',
    slug: { vi: 'dao-tao-doanh-nghiep', en: 'corporate-training' },
    status: 'in_development',
    kind: 'service',
    order: 1,
    icon: 'building',
    name: { vi: 'Đào tạo doanh nghiệp', en: 'Corporate Training' },
    tagline: {
      vi: 'Chương trình thiết kế riêng theo nhu cầu của tổ chức',
      en: 'Programs designed around an organisation’s actual needs',
    },
    summary: {
      vi: 'TAG đang phát triển năng lực đào tạo tại doanh nghiệp: khảo sát nhu cầu, thiết kế chương trình theo đặc thù ngành, giảng dạy tại văn phòng hoặc trực tuyến, và báo cáo tiến độ định kỳ cho bộ phận nhân sự.',
      en: 'TAG is developing its corporate training capability: needs assessment, industry-specific program design, delivery on-site or online, and regular progress reporting for HR teams.',
    },
    description: {
      vi: [
        'Đào tạo ngôn ngữ tại doanh nghiệp thất bại phổ biến vì một lý do có thể dự đoán được: chương trình được thiết kế cho lớp học, không cho công việc.',
        'Nhân sự được xếp lớp theo phòng ban thay vì theo trình độ, học nội dung tổng quát không liên quan đến tình huống họ thực sự gặp, và bỏ dở khi công việc bận. Sau sáu tháng, báo cáo duy nhất mà bộ phận nhân sự nhận được là tỷ lệ chuyên cần.',
        'Định hướng của chúng tôi là ngược lại: xếp lớp theo kết quả kiểm tra đầu vào, xây dựng nội dung quanh tình huống công việc thật của chính tổ chức đó, và báo cáo tiến bộ theo kỹ năng cụ thể.',
      ],
      en: [
        'Corporate language training commonly fails for a predictable reason: the program is designed for a classroom, not for the job.',
        'Staff are grouped by department rather than level, study general content unrelated to the situations they actually face, and drop off when work gets busy. Six months later, the only report HR receives is an attendance percentage.',
        'Our intended approach inverts this: group by assessed level, build content around that organisation’s real work scenarios, and report progress by specific skill.',
      ],
    },
    service: {
      steps: [
        {
          title: { vi: 'Khảo sát nhu cầu', en: 'Needs assessment' },
          detail: {
            vi: 'Xác định nhóm nhân sự, tình huống sử dụng ngôn ngữ thực tế trong công việc, và mục tiêu cụ thể của tổ chức.',
            en: 'Identify the staff groups, the real situations in which language is used at work, and the organisation’s specific objectives.',
          },
        },
        {
          title: { vi: 'Kiểm tra trình độ đầu vào', en: 'Baseline assessment' },
          detail: {
            vi: 'Đánh giá năng lực từng nhân sự để chia nhóm hợp lý, thay vì xếp lớp theo phòng ban.',
            en: 'Assess each participant so groups are formed by level rather than by department.',
          },
        },
        {
          title: { vi: 'Thiết kế chương trình', en: 'Program design' },
          detail: {
            vi: 'Nội dung xây dựng quanh tình huống công việc thực tế của tổ chức: email nội bộ, họp với đối tác, tài liệu kỹ thuật, thuyết trình.',
            en: 'Content built around the organisation’s real scenarios: internal email, partner meetings, technical documentation, presentations.',
          },
        },
        {
          title: { vi: 'Triển khai', en: 'Delivery' },
          detail: {
            vi: 'Giảng dạy tại văn phòng, trực tuyến hoặc kết hợp, theo lịch phù hợp với hoạt động của tổ chức.',
            en: 'On-site, online or hybrid, on a schedule that fits the organisation’s operations.',
          },
        },
        {
          title: { vi: 'Báo cáo tiến độ', en: 'Progress reporting' },
          detail: {
            vi: 'Báo cáo định kỳ cho bộ phận nhân sự, mô tả tiến bộ theo kỹ năng cụ thể thay vì chỉ nêu tỷ lệ chuyên cần.',
            en: 'Regular reports for HR describing progress by specific skill, rather than attendance percentages alone.',
          },
        },
      ],
      includes: {
        vi: [
          'Khảo sát nhu cầu và kiểm tra trình độ toàn bộ nhân sự tham gia',
          'Chương trình thiết kế theo tình huống công việc của tổ chức',
          'Giảng dạy tại văn phòng, trực tuyến hoặc kết hợp',
          'Báo cáo tiến độ định kỳ theo kỹ năng cho bộ phận nhân sự',
          'Đánh giá cuối chương trình và khuyến nghị cho giai đoạn tiếp theo',
        ],
        en: [
          'Needs assessment and baseline testing for all participants',
          'A program designed around the organisation’s real work scenarios',
          'Delivery on-site, online or hybrid',
          'Regular skill-level progress reporting for the HR team',
          'End-of-program assessment and a recommendation for what follows',
        ],
      },
      excludes: {
        vi: [
          'Chúng tôi không cam kết mức tăng điểm chứng chỉ cho toàn bộ nhân sự',
          'Chúng tôi không nhận nhóm quá lớn nếu điều đó làm mất hiệu quả thực hành',
        ],
        en: [
          'We do not promise certification score gains across a whole workforce',
          'We do not accept groups so large that practice becomes ineffective',
        ],
      },
      packages: [
        {
          id: 'ct-assessment',
          name: { vi: 'Khảo sát và đánh giá', en: 'Assessment and audit' },
          summary: {
            vi: 'Đánh giá năng lực ngôn ngữ hiện tại của đội ngũ và đề xuất phương án đào tạo, không kèm cam kết triển khai.',
            en: 'Assess the team’s current language ability and propose a training approach, with no obligation to proceed.',
          },
          bestFor: {
            vi: 'Tổ chức đang cân nhắc đầu tư vào đào tạo và cần dữ liệu để quyết định',
            en: 'Organisations weighing an investment in training who need data to decide',
          },
          includes: {
            vi: [
              'Kiểm tra trình độ toàn bộ nhân sự trong phạm vi',
              'Phỏng vấn ngắn với quản lý trực tiếp về nhu cầu thực tế',
              'Báo cáo hiện trạng và đề xuất lộ trình',
            ],
            en: [
              'Level assessment for all staff in scope',
              'Short interviews with line managers about actual needs',
              'A current-state report with a proposed pathway',
            ],
          },
          duration: { vi: '2–3 tuần', en: '2–3 weeks' },
        },
        {
          id: 'ct-programme',
          name: { vi: 'Chương trình theo nhóm', en: 'Group program' },
          summary: {
            vi: 'Chương trình đào tạo định kỳ cho các nhóm được chia theo trình độ, với nội dung xây dựng riêng.',
            en: 'A recurring training program for level-based groups, with content built for the organisation.',
          },
          bestFor: {
            vi: 'Tổ chức có nhóm nhân sự cần nâng năng lực ngôn ngữ ổn định theo thời gian',
            en: 'Organisations with staff groups who need language ability raised steadily over time',
          },
          includes: {
            vi: [
              'Toàn bộ nội dung của gói Khảo sát và đánh giá',
              'Chương trình 10–16 tuần theo nhóm trình độ',
              'Giảng dạy tại văn phòng hoặc trực tuyến',
              'Báo cáo tiến độ giữa và cuối chương trình',
            ],
            en: [
              'Everything in the Assessment and audit package',
              'A 10–16 week program by level group',
              'Delivery on-site or online',
              'Mid-point and end-of-program progress reports',
            ],
          },
          duration: { vi: '10–16 tuần', en: '10–16 weeks' },
        },
      ],
    },
    faqIds: ['faq-ed-corporate', 'faq-ed-timeline'],
    provenance: 'demo',
    provenanceNote:
      'Service packages, durations and delivery model are illustrative. Confirm before offering to organisations.',
    seo: {
      vi: {
        title: 'Đào tạo ngôn ngữ cho doanh nghiệp — Chương trình đang phát triển',
        description:
          'TAG đang phát triển chương trình đào tạo ngôn ngữ và kỹ năng cho doanh nghiệp, xếp lớp theo trình độ và báo cáo tiến độ theo kỹ năng cho bộ phận nhân sự.',
      },
      en: {
        title: 'Corporate language training — Program in development',
        description:
          'TAG is developing language and skills training for organisations, grouped by assessed level with skill-level progress reporting for HR teams.',
      },
    },
  },

  {
    id: 'learning-skills',
    areaId: 'educational-development',
    slug: { vi: 'ky-nang-hoc-tap', en: 'learning-skills' },
    status: 'in_development',
    kind: 'courses',
    order: 2,
    icon: 'compass',
    name: { vi: 'Kỹ năng học tập', en: 'Learning Skills' },
    tagline: {
      vi: 'Phương pháp học, tư duy phản biện và kỹ năng trình bày',
      en: 'Study methods, critical thinking and presentation skills',
    },
    summary: {
      vi: 'Một phần đáng kể khó khăn khi học ngôn ngữ không nằm ở ngôn ngữ, mà ở phương pháp học. TAG đang phát triển các khoá ngắn về cách ghi nhớ hiệu quả, cách tự học có kỷ luật và cách trình bày ý tưởng rõ ràng.',
      en: 'A meaningful share of the difficulty in language learning is not linguistic but methodological. TAG is developing short courses on effective memorisation, disciplined self-study and clear presentation of ideas.',
    },
    description: {
      vi: [
        'Chúng tôi quan sát thấy một mô hình lặp lại ở các lớp ngôn ngữ: hai học viên cùng trình độ đầu vào, cùng số buổi học, nhưng sau sáu tháng có khoảng cách rất lớn. Sự khác biệt hiếm khi nằm ở năng khiếu — nó nằm ở cách họ học ngoài giờ lên lớp.',
        'Người tiến bộ nhanh thường ôn tập giãn cách thay vì học dồn, tự kiểm tra thay vì đọc lại, và học theo cụm từ thay vì từ đơn lẻ. Đây đều là kỹ thuật có thể dạy được.',
        'Các khoá trong nhóm này được thiết kế ngắn và độc lập với ngôn ngữ cụ thể, để học viên có thể áp dụng cho bất kỳ môn học nào.',
      ],
      en: [
        'A pattern recurs in language classes: two learners with the same starting level and the same number of sessions, but a wide gap after six months. The difference is rarely aptitude — it is how they study outside class.',
        'Those who progress fastest tend to review at spaced intervals rather than cramming, test themselves rather than reread, and learn phrases rather than isolated words. These are all teachable techniques.',
        'Courses in this group are short and independent of any particular language, so learners can apply them to any subject.',
      ],
    },
    faqIds: ['faq-ed-timeline'],
    provenance: 'demo',
    provenanceNote: 'Program direction is illustrative. Confirm whether TAG intends to deliver this.',
    seo: {
      vi: {
        title: 'Kỹ năng học tập — Chương trình đang phát triển',
        description:
          'TAG đang phát triển các khoá học ngắn về phương pháp học tập, ôn tập giãn cách, tư duy phản biện và kỹ năng trình bày dành cho học sinh và người đi làm.',
      },
      en: {
        title: 'Learning Skills — Program in development',
        description:
          'TAG is developing short courses on study method, spaced review, critical thinking and presentation skills for students and working professionals.',
      },
    },
  },

  {
    id: 'online-learning',
    areaId: 'educational-development',
    slug: { vi: 'hoc-truc-tuyen', en: 'online-learning' },
    status: 'in_development',
    kind: 'service',
    order: 3,
    icon: 'screen',
    name: { vi: 'Học trực tuyến', en: 'Online Learning' },
    tagline: {
      vi: 'Lớp trực tuyến và tài nguyên tự học có hướng dẫn',
      en: 'Live online classes and guided self-study resources',
    },
    summary: {
      vi: 'TAG đang xây dựng nền tảng học trực tuyến để học viên ở xa vẫn theo được lộ trình đầy đủ, bao gồm lớp trực tiếp qua video, bài tập có phản hồi và theo dõi tiến độ. Một số khoá học hiện tại đã có hình thức trực tuyến.',
      en: 'TAG is building an online learning platform so learners at a distance can follow the full pathway, including live video classes, assignments with feedback and progress tracking. Several current courses are already available online.',
    },
    description: {
      vi: [
        'Học trực tuyến thất bại khi nó cố gắng thay thế lớp học bằng video một chiều. Người học xem, gật đầu, và không nói một câu nào trong suốt buổi.',
        'Định hướng của chúng tôi là giữ nguyên những gì làm cho lớp học hoạt động — sĩ số nhỏ, thời gian nói cho từng người, phản hồi cụ thể — và chỉ thay đổi phương tiện truyền tải.',
      ],
      en: [
        'Online learning fails when it tries to replace a classroom with one-way video. The learner watches, nods, and does not speak once.',
        'Our intended approach keeps what makes a class work — small groups, speaking time per person, specific feedback — and changes only the medium.',
      ],
    },
    service: {
      steps: [
        {
          title: { vi: 'Lớp trực tiếp qua video', en: 'Live video classes' },
          detail: {
            vi: 'Giữ nguyên quy mô lớp nhỏ và thời gian nói cho từng học viên, thay vì phát video một chiều.',
            en: 'The same small class sizes and speaking time per learner, rather than one-way video delivery.',
          },
        },
        {
          title: { vi: 'Bài tập có phản hồi', en: 'Assignments with feedback' },
          detail: {
            vi: 'Bài viết và bài nói được chấm và trả lại kèm nhận xét cụ thể, giống hệt lớp học trực tiếp.',
            en: 'Written and spoken work marked and returned with specific comments, exactly as in a physical class.',
          },
        },
        {
          title: { vi: 'Theo dõi tiến độ', en: 'Progress tracking' },
          detail: {
            vi: 'Học viên và phụ huynh thấy được tiến bộ theo từng kỹ năng, không chỉ số buổi đã tham dự.',
            en: 'Learners and parents can see progress by skill, not merely sessions attended.',
          },
        },
      ],
      includes: {
        vi: [
          'Lớp trực tiếp qua video với sĩ số giữ nguyên như lớp tại trung tâm',
          'Bài tập được chấm và phản hồi cụ thể',
          'Theo dõi tiến độ theo từng kỹ năng',
          'Tài nguyên tự học có hướng dẫn giữa các buổi',
        ],
        en: [
          'Live video classes at the same size as in-centre groups',
          'Assignments marked with specific feedback',
          'Progress tracking by skill',
          'Guided self-study resources between sessions',
        ],
      },
      packages: [],
    },
    faqIds: ['faq-ed-timeline'],
    provenance: 'demo',
    provenanceNote: 'Platform capability is illustrative. Confirm what online delivery TAG can actually support today.',
    seo: {
      vi: {
        title: 'Học trực tuyến — Nền tảng đang phát triển',
        description:
          'TAG đang phát triển nền tảng học trực tuyến với lớp trực tiếp qua video, sĩ số nhỏ, bài tập có phản hồi và theo dõi tiến độ theo kỹ năng.',
      },
      en: {
        title: 'Online Learning — Platform in development',
        description:
          'TAG is developing an online learning platform with small live video classes, assignments with feedback and skill-level progress tracking.',
      },
    },
  },

  {
    id: 'curriculum-development',
    areaId: 'educational-development',
    slug: { vi: 'phat-trien-chuong-trinh', en: 'curriculum-development' },
    status: 'interest_only',
    kind: 'service',
    order: 4,
    icon: 'layers',
    name: { vi: 'Phát triển chương trình', en: 'Curriculum Development' },
    tagline: {
      vi: 'Thiết kế chương trình và tài liệu giảng dạy cho đơn vị giáo dục',
      en: 'Designing programs and teaching materials for education providers',
    },
    summary: {
      vi: 'Dịch vụ thiết kế chương trình học và tài liệu giảng dạy cho trường học, trung tâm và tổ chức đào tạo. Chúng tôi triển khai khi có đủ nhu cầu thực tế — hãy để lại thông tin nếu đơn vị bạn quan tâm.',
      en: 'Program and materials design for schools, centres and training organisations. We will run this when there is enough genuine demand — leave your details if it would be useful to your organisation.',
    },
    description: {
      vi: [
        'Nhiều đơn vị giáo dục có giảng viên tốt nhưng không có chương trình mạch lạc: mỗi lớp dạy theo một giáo trình khác nhau, không có mốc đánh giá thống nhất, và học viên chuyển cấp mà không rõ mình đã đạt được gì.',
        'Đây là công việc chúng tôi làm cho chính mình khi xây dựng chương trình tiếng Anh, và là năng lực có thể chia sẻ với đơn vị khác nếu có nhu cầu.',
      ],
      en: [
        'Many education providers have good teachers but no coherent program: each class follows different materials, there are no shared assessment points, and learners move up without a clear picture of what they have achieved.',
        'This is work we do for ourselves in building the English program, and a capability we could share with others if there is demand.',
      ],
    },
    service: {
      steps: [
        {
          title: { vi: 'Rà soát hiện trạng', en: 'Review current state' },
          detail: {
            vi: 'Xem xét chương trình, tài liệu và quy trình đánh giá đang sử dụng, cùng với phản hồi từ giảng viên.',
            en: 'Examine the programs, materials and assessment processes in use, alongside feedback from teaching staff.',
          },
        },
        {
          title: { vi: 'Thiết kế khung chương trình', en: 'Design the framework' },
          detail: {
            vi: 'Xây dựng lộ trình theo cấp độ với mục tiêu học tập rõ ràng và mốc đánh giá thống nhất giữa các lớp.',
            en: 'Build a level-based pathway with clear learning objectives and assessment points consistent across classes.',
          },
        },
        {
          title: { vi: 'Biên soạn tài liệu', en: 'Develop materials' },
          detail: {
            vi: 'Soạn hoặc điều chỉnh tài liệu giảng dạy phù hợp với khung chương trình và đặc thù người học.',
            en: 'Write or adapt teaching materials aligned to the framework and to the learner profile.',
          },
        },
        {
          title: { vi: 'Chuyển giao và tập huấn', en: 'Handover and training' },
          detail: {
            vi: 'Tập huấn cho đội ngũ giảng viên và bàn giao tài liệu kèm hướng dẫn sử dụng.',
            en: 'Train the teaching team and hand over materials with usage guidance.',
          },
        },
      ],
      includes: {
        vi: [
          'Rà soát chương trình và tài liệu hiện có',
          'Khung chương trình theo cấp độ với mục tiêu học tập rõ ràng',
          'Bộ tài liệu giảng dạy được biên soạn hoặc điều chỉnh',
          'Tập huấn chuyển giao cho đội ngũ giảng viên',
        ],
        en: [
          'A review of existing programs and materials',
          'A level-based framework with clear learning objectives',
          'Teaching materials written or adapted to fit',
          'Handover training for the teaching team',
        ],
      },
      excludes: {
        vi: ['Chúng tôi không nhận vận hành lớp học thay cho đơn vị khác'],
        en: ['We do not take over classroom operations on another provider’s behalf'],
      },
      packages: [],
    },
    faqIds: ['faq-ed-timeline'],
    provenance: 'demo',
    provenanceNote:
      'This service is a proposal, not a committed offering. Confirm whether TAG wants to enter this market at all.',
    seo: {
      vi: {
        title: 'Phát triển chương trình giáo dục — Đăng ký quan tâm',
        description:
          'TAG có thể thiết kế khung chương trình và tài liệu giảng dạy cho trường học và trung tâm đào tạo. Dịch vụ triển khai khi có đủ nhu cầu thực tế.',
      },
      en: {
        title: 'Curriculum development — Register interest',
        description:
          'TAG can design program frameworks and teaching materials for schools and training centres. The service runs when there is sufficient genuine demand.',
      },
    },
  },
]
