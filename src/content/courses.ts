import type { CourseInput } from '@/lib/content/schema'

/**
 * Courses.
 *
 * All tuition is `mode: 'consult'` because real prices have not been supplied.
 * That is also the market norm here — price depends on placement results and
 * cohort size — so it reads as intentional rather than evasive. To publish a
 * price, switch an entry to `mode: 'range'`; the UI already renders both.
 *
 * Class sizes, durations and hours are structurally realistic defaults and
 * SHOULD be confirmed against TAG's actual operating model before launch.
 * See docs/PLACEHOLDERS.md.
 */
export const courses: CourseInput[] = [
  {
    id: 'english-communication',
    programId: 'english',
    slug: { vi: 'tieng-anh-giao-tiep', en: 'english-communication' },
    order: 1,
    featured: true,
    title: { vi: 'Tiếng Anh giao tiếp', en: 'English Communication' },
    audience: {
      vi: 'Người đi làm và sinh viên muốn nói tiếng Anh tự tin trong tình huống hằng ngày và công việc',
      en: 'Working professionals and university students who want to speak confidently in everyday and workplace situations',
    },
    summary: {
      vi: 'Khoá học tập trung vào khả năng nói và nghe trong các tình huống thực tế. Phần lớn thời gian trên lớp dành cho hoạt động thực hành theo cặp và nhóm, thay vì giảng lý thuyết ngữ pháp.',
      en: 'This course concentrates on speaking and listening in realistic situations. Most class time goes to paired and group practice rather than grammar lectures.',
    },
    level: { vi: 'A2 – B1 (theo CEFR)', en: 'A2 – B1 (CEFR)' },
    durationWeeks: 12,
    hoursPerWeek: 3,
    maxClassSize: 14,
    delivery: ['in-person', 'online'],
    objectives: {
      vi: [
        'Duy trì hội thoại về các chủ đề quen thuộc mà không cần dịch trong đầu',
        'Nghe hiểu ý chính của hội thoại tự nhiên ở tốc độ bình thường',
        'Diễn đạt ý kiến, đồng ý và phản đối một cách lịch sự',
        'Xử lý các tình huống công việc thường gặp: gọi điện, họp ngắn, trao đổi qua email',
      ],
      en: [
        'Sustain a conversation on familiar topics without translating mentally',
        'Follow the main ideas of natural speech at normal speed',
        'Express opinions, agree and disagree politely',
        'Handle common workplace situations: phone calls, short meetings, email exchanges',
      ],
    },
    outcomes: {
      vi: [
        'Đánh giá bốn kỹ năng vào cuối khoá, kèm nhận xét cụ thể cho từng học viên',
        'Đủ nền tảng để tiếp tục lên trình độ B1 – B2 hoặc chuyển sang lộ trình luyện thi',
      ],
      en: [
        'A four-skills assessment at the end of the course with individual written feedback',
        'A sufficient foundation to progress to B1 – B2 or move onto an exam-preparation pathway',
      ],
    },
    curriculum: [
      {
        title: { vi: 'Giai đoạn 1 — Nền tảng hội thoại', en: 'Stage 1 — Conversational foundations' },
        detail: {
          vi: 'Giới thiệu bản thân, hỏi đáp thông tin, mô tả thói quen và trải nghiệm. Sửa lỗi phát âm phụ âm cuối — lỗi phổ biến nhất của người học Việt Nam.',
          en: 'Introductions, exchanging information, describing routines and experiences. Correcting final-consonant pronunciation — the most common difficulty for Vietnamese learners.',
        },
      },
      {
        title: { vi: 'Giai đoạn 2 — Diễn đạt ý kiến', en: 'Stage 2 — Expressing opinions' },
        detail: {
          vi: 'Trình bày quan điểm, đưa lý do, so sánh lựa chọn. Luyện trọng âm từ và ngữ điệu câu để người nghe hiểu đúng ý.',
          en: 'Presenting a view, giving reasons, comparing options. Practising word stress and sentence intonation so that meaning lands as intended.',
        },
      },
      {
        title: { vi: 'Giai đoạn 3 — Tiếng Anh trong công việc', en: 'Stage 3 — English at work' },
        detail: {
          vi: 'Gọi điện, tham gia họp, viết email ngắn, trình bày cập nhật công việc trong hai đến ba phút.',
          en: 'Phone calls, participating in meetings, short emails, and delivering a two-to-three minute work update.',
        },
      },
      {
        title: { vi: 'Giai đoạn 4 — Tổng hợp và đánh giá', en: 'Stage 4 — Consolidation and assessment' },
        detail: {
          vi: 'Ôn tập tích hợp, thuyết trình cuối khoá và bài đánh giá bốn kỹ năng.',
          en: 'Integrated review, an end-of-course presentation and the four-skills assessment.',
        },
      },
    ],
    levelCode: 'A2',
    schedule: {
      vi: 'Thứ 3 & Thứ 5, 18:30 – 20:00',
      en: 'Tuesday & Thursday, 18:30 – 20:00',
    },
    prerequisites: {
      vi: 'Đã có nền tảng ngữ pháp cơ bản và vốn từ khoảng 800–1.000 từ. Buổi kiểm tra trình độ sẽ xác nhận.',
      en: 'Basic grammar and a vocabulary of roughly 800–1,000 words. The placement assessment confirms this.',
    },
    assessment: {
      vi: [
        'Đánh giá nói giữa khoá qua hoạt động thảo luận có ghi hình',
        'Bài viết ngắn hằng tuần được chấm và trả lại kèm nhận xét',
        'Bài đánh giá bốn kỹ năng cuối khoá',
      ],
      en: [
        'A mid-course speaking assessment through a recorded discussion task',
        'A short weekly writing task, marked and returned with comments',
        'A four-skills assessment at the end of the course',
      ],
    },
    provenance: 'demo',
    provenanceNote: 'Schedule, class cap, duration and assessment model are illustrative — confirm against TAG operations.',
    tuition: { mode: 'consult' },
    teacherIds: ['gv-nguyen-minh-anh', 'gv-david-carter'],
    faqIds: ['faq-placement', 'faq-missed-class', 'faq-trial', 'faq-tuition'],
    seo: {
      vi: {
        title: 'Khoá học Tiếng Anh giao tiếp (A2–B1) — Lớp nhỏ, tập trung thực hành',
        description:
          'Khoá tiếng Anh giao tiếp 12 tuần tại TAG dành cho người đi làm và sinh viên. Lớp tối đa 14 học viên, tập trung luyện nói. Kiểm tra trình độ miễn phí trước khi xếp lớp.',
      },
      en: {
        title: 'English Communication Course (A2–B1) — Small classes, practice-focused',
        description:
          'A 12-week English communication course at TAG for professionals and students. Maximum 14 learners per class with a focus on speaking. Free placement assessment before enrolment.',
      },
    },
  },

  {
    id: 'english-young-learners',
    programId: 'english',
    slug: { vi: 'tieng-anh-thieu-nhi', en: 'english-young-learners' },
    order: 2,
    featured: true,
    title: { vi: 'Tiếng Anh thiếu nhi', en: 'English for Young Learners' },
    audience: {
      vi: 'Trẻ từ 6 đến 11 tuổi, bao gồm cả những em mới bắt đầu làm quen với tiếng Anh',
      en: 'Children aged 6 to 11, including complete beginners',
    },
    summary: {
      vi: 'Lộ trình xây dựng phản xạ nghe nói tự nhiên thông qua hoạt động, trò chơi ngôn ngữ và kể chuyện. Mục tiêu ở giai đoạn này là giữ được sự hứng thú và hình thành thói quen sử dụng tiếng Anh, chứ không phải học thuộc quy tắc ngữ pháp.',
      en: 'A pathway that builds natural listening and speaking reflexes through activity, language games and storytelling. At this stage the goal is sustained interest and the habit of using English — not memorising grammar rules.',
    },
    level: { vi: 'Pre-A1 – A2 (theo CEFR)', en: 'Pre-A1 – A2 (CEFR)' },
    durationWeeks: 16,
    hoursPerWeek: 3,
    maxClassSize: 12,
    delivery: ['in-person'],
    objectives: {
      vi: [
        'Nghe hiểu và phản hồi các chỉ dẫn quen thuộc trong lớp bằng tiếng Anh',
        'Sử dụng vốn từ theo chủ đề gần gũi: gia đình, trường học, sở thích, thế giới xung quanh',
        'Đọc hiểu câu ngắn và viết được câu đơn giản đúng cấu trúc',
        'Phát âm rõ ràng ngay từ giai đoạn đầu, tránh hình thành thói quen sai khó sửa về sau',
      ],
      en: [
        'Understand and respond to familiar classroom instructions in English',
        'Use vocabulary across close-to-home topics: family, school, hobbies, the world around them',
        'Read short sentences and write simple, well-formed ones',
        'Pronounce clearly from the outset, avoiding habits that are hard to correct later',
      ],
    },
    outcomes: {
      vi: [
        'Báo cáo tiến độ gửi phụ huynh giữa khoá và cuối khoá, mô tả cụ thể điểm mạnh và điểm cần hỗ trợ',
        'Chuẩn bị nền tảng cho các kỳ thi thiếu nhi quốc tế nếu gia đình có nhu cầu',
      ],
      en: [
        'Progress reports for parents at mid-point and end of course, describing specific strengths and areas needing support',
        'A foundation for international young-learner examinations should the family wish to pursue them',
      ],
    },
    curriculum: [
      {
        title: { vi: 'Giai đoạn 1 — Làm quen và phản xạ nghe', en: 'Stage 1 — Familiarisation and listening reflexes' },
        detail: {
          vi: 'Ngôn ngữ lớp học, chào hỏi, số đếm, màu sắc, đồ vật quen thuộc. Hoạt động vận động kết hợp ngôn ngữ.',
          en: 'Classroom language, greetings, numbers, colours and familiar objects, combining movement with language.',
        },
      },
      {
        title: { vi: 'Giai đoạn 2 — Mở rộng chủ đề', en: 'Stage 2 — Widening topics' },
        detail: {
          vi: 'Gia đình, trường học, thức ăn, động vật. Bắt đầu ghép câu ngắn và kể lại chuyện đơn giản.',
          en: 'Family, school, food and animals. Beginning to build short sentences and retell simple stories.',
        },
      },
      {
        title: { vi: 'Giai đoạn 3 — Đọc và viết cơ bản', en: 'Stage 3 — Early reading and writing' },
        detail: {
          vi: 'Ghép vần, đọc hiểu câu ngắn, viết câu đơn. Duy trì hoạt động nói xen kẽ để không giảm hứng thú.',
          en: 'Phonics, reading short sentences, writing simple ones, with speaking activities interleaved to maintain engagement.',
        },
      },
      {
        title: { vi: 'Giai đoạn 4 — Dự án nhỏ cuối khoá', en: 'Stage 4 — End-of-course mini project' },
        detail: {
          vi: 'Mỗi em thực hiện một bài trình bày ngắn trước lớp, có sự tham dự của phụ huynh.',
          en: 'Each child delivers a short presentation to the class, with parents invited to attend.',
        },
      },
    ],
    levelCode: 'A1',
    schedule: {
      vi: 'Thứ 7 & Chủ nhật, 09:00 – 10:30',
      en: 'Saturday & Sunday, 09:00 – 10:30',
    },
    prerequisites: {
      vi: 'Không yêu cầu kiến thức trước. Phù hợp cả với trẻ mới bắt đầu làm quen với tiếng Anh.',
      en: 'No prior knowledge required. Suitable for complete beginners.',
    },
    assessment: {
      vi: [
        'Quan sát và ghi nhận trong lớp theo từng buổi',
        'Báo cáo tiến độ gửi phụ huynh giữa khoá và cuối khoá',
        'Bài trình bày ngắn cuối khoá trước lớp',
      ],
      en: [
        'Session-by-session in-class observation and notes',
        'Progress reports for parents at mid-point and end of course',
        'A short end-of-course presentation to the class',
      ],
    },
    provenance: 'demo',
    provenanceNote: 'Schedule, class cap, duration and assessment model are illustrative — confirm against TAG operations.',
    tuition: { mode: 'consult' },
    teacherIds: ['gv-tran-thu-ha'],
    faqIds: ['faq-placement', 'faq-parent-report', 'faq-trial', 'faq-tuition'],
    seo: {
      vi: {
        title: 'Tiếng Anh thiếu nhi 6–11 tuổi — Lớp tối đa 12 em',
        description:
          'Khoá tiếng Anh thiếu nhi tại TAG cho trẻ 6–11 tuổi, lớp tối đa 12 em, chú trọng phát âm đúng từ đầu và báo cáo tiến độ định kỳ cho phụ huynh.',
      },
      en: {
        title: 'English for Young Learners, ages 6–11 — Maximum 12 per class',
        description:
          'TAG’s English course for children aged 6–11. Classes capped at 12, with an emphasis on correct pronunciation from the start and regular progress reports for parents.',
      },
    },
  },

  {
    id: 'ielts-foundation',
    programId: 'english',
    slug: { vi: 'ielts-nen-tang', en: 'ielts-foundation' },
    order: 3,
    featured: true,
    title: { vi: 'IELTS Nền tảng', en: 'IELTS Foundation' },
    audience: {
      vi: 'Học sinh, sinh viên và người đi làm chuẩn bị thi IELTS lần đầu, đã có nền tảng khoảng B1',
      en: 'Students and professionals preparing for IELTS for the first time, starting from roughly a B1 base',
    },
    summary: {
      vi: 'Khoá học xây dựng nền tảng cho bốn phần thi IELTS: hiểu đúng yêu cầu từng dạng bài, nắm chiến lược xử lý thời gian và luyện viết có phản hồi chi tiết trên từng bài.',
      en: 'This course builds the groundwork for all four IELTS papers: understanding what each task type actually asks for, managing time under exam conditions, and writing practice with detailed feedback on every submission.',
    },
    level: { vi: 'B1 trở lên — mục tiêu 5.5 – 6.5', en: 'B1 and above — targeting 5.5 – 6.5' },
    durationWeeks: 14,
    hoursPerWeek: 4,
    maxClassSize: 12,
    delivery: ['in-person', 'hybrid'],
    objectives: {
      vi: [
        'Nhận diện và xử lý đúng từng dạng câu hỏi trong phần Reading và Listening',
        'Viết Task 1 và Task 2 đúng cấu trúc, đủ ý và đúng thời gian quy định',
        'Trình bày trôi chảy trong phần Speaking với lập luận có dẫn chứng',
        'Quản lý thời gian làm bài trong điều kiện thi thật',
      ],
      en: [
        'Recognise and correctly handle each question type in Reading and Listening',
        'Write Task 1 and Task 2 responses with sound structure, sufficient content and within time',
        'Speak fluently with supported arguments in the Speaking test',
        'Manage timing under genuine exam conditions',
      ],
    },
    outcomes: {
      vi: [
        'Ít nhất hai bài thi thử đầy đủ trong điều kiện mô phỏng, có chấm và nhận xét chi tiết',
        'Kế hoạch ôn tập cá nhân cho giai đoạn sau khoá học',
      ],
      en: [
        'At least two full mock examinations under simulated conditions, marked with detailed feedback',
        'A personal revision plan for the period after the course',
      ],
    },
    curriculum: [
      {
        title: { vi: 'Giai đoạn 1 — Hiểu bài thi', en: 'Stage 1 — Understanding the exam' },
        detail: {
          vi: 'Cấu trúc bài thi, tiêu chí chấm điểm, và bài kiểm tra đầu vào để xác định điểm xuất phát.',
          en: 'Exam structure, marking criteria, and a diagnostic test to establish a starting point.',
        },
      },
      {
        title: { vi: 'Giai đoạn 2 — Reading và Listening', en: 'Stage 2 — Reading and Listening' },
        detail: {
          vi: 'Xử lý từng dạng câu hỏi, kỹ thuật đọc lướt và đọc quét, nhận diện bẫy thường gặp.',
          en: 'Working through each question type, skimming and scanning technique, and recognising common traps.',
        },
      },
      {
        title: { vi: 'Giai đoạn 3 — Writing và Speaking', en: 'Stage 3 — Writing and Speaking' },
        detail: {
          vi: 'Cấu trúc bài viết, phát triển lập luận, luyện nói theo cả ba phần. Mỗi bài viết đều có phản hồi riêng.',
          en: 'Essay structure, developing an argument, and speaking practice across all three parts. Every written submission receives individual feedback.',
        },
      },
      {
        title: { vi: 'Giai đoạn 4 — Thi thử và điều chỉnh', en: 'Stage 4 — Mock exams and adjustment' },
        detail: {
          vi: 'Thi thử đầy đủ, phân tích kết quả và điều chỉnh chiến lược cho từng học viên.',
          en: 'Full mock examinations, results analysis and per-learner strategy adjustment.',
        },
      },
    ],
    levelCode: 'B1',
    schedule: {
      vi: 'Thứ 2, Thứ 4 & Thứ 6, 19:00 – 20:30',
      en: 'Monday, Wednesday & Friday, 19:00 – 20:30',
    },
    prerequisites: {
      vi: 'Trình độ tương đương B1 trở lên. Học viên chưa đạt mức này sẽ được đề xuất khoá nền tảng trước.',
      en: 'B1 or above. Learners below this level are directed to a foundation course first.',
    },
    assessment: {
      vi: [
        'Bài kiểm tra chẩn đoán đầu khoá để xác định điểm xuất phát',
        'Bài viết Task 1 và Task 2 hằng tuần, chấm theo tiêu chí IELTS',
        'Hai bài thi thử đầy đủ trong điều kiện mô phỏng',
      ],
      en: [
        'A diagnostic test at the start to establish a baseline',
        'Weekly Task 1 and Task 2 writing, marked against IELTS criteria',
        'Two full mock examinations under simulated conditions',
      ],
    },
    provenance: 'demo',
    provenanceNote: 'Schedule, class cap, duration and assessment model are illustrative — confirm against TAG operations.',
    tuition: { mode: 'consult' },
    teacherIds: ['gv-david-carter', 'gv-le-quoc-bao'],
    faqIds: ['faq-placement', 'faq-ielts-target', 'faq-trial', 'faq-tuition'],
    seo: {
      vi: {
        title: 'Khoá IELTS Nền tảng — Mục tiêu 5.5 đến 6.5',
        description:
          'Khoá IELTS Nền tảng 14 tuần tại TAG dành cho người thi lần đầu. Lớp tối đa 12 học viên, hai bài thi thử đầy đủ, phản hồi chi tiết cho từng bài viết.',
      },
      en: {
        title: 'IELTS Foundation Course — Targeting 5.5 to 6.5',
        description:
          'A 14-week IELTS Foundation course at TAG for first-time candidates. Classes capped at 12, two full mock examinations and detailed feedback on every written submission.',
      },
    },
  },

  {
    id: 'english-teens',
    programId: 'english',
    slug: { vi: 'tieng-anh-thieu-nien', en: 'english-for-teens' },
    order: 4,
    featured: false,
    title: { vi: 'Tiếng Anh thiếu niên', en: 'English for Teenagers' },
    audience: {
      vi: 'Học sinh từ 12 đến 15 tuổi, cần củng cố tiếng Anh song song với chương trình ở trường',
      en: 'Students aged 12 to 15 who need to strengthen their English alongside the school curriculum',
    },
    summary: {
      vi: 'Khoá học bổ trợ cho chương trình phổ thông, đồng thời phát triển khả năng sử dụng tiếng Anh ngoài phạm vi bài kiểm tra trên lớp. Chú trọng kỹ năng đọc hiểu và viết đoạn — hai kỹ năng thường bị bỏ trống ở lứa tuổi này.',
      en: 'A course that complements the school curriculum while developing English use beyond classroom tests. It emphasises reading comprehension and paragraph writing — the two skills most often left underdeveloped at this age.',
    },
    level: { vi: 'A2 – B1 (theo CEFR)', en: 'A2 – B1 (CEFR)' },
    durationWeeks: 16,
    hoursPerWeek: 3,
    maxClassSize: 14,
    delivery: ['in-person', 'online'],
    objectives: {
      vi: [
        'Đọc hiểu văn bản dài hơn và xác định được ý chính, ý phụ',
        'Viết đoạn văn có bố cục rõ ràng và liên kết câu hợp lý',
        'Mở rộng vốn từ học thuật cơ bản phục vụ cho bậc học cao hơn',
        'Tự tin phát biểu và thảo luận trong lớp bằng tiếng Anh',
      ],
      en: [
        'Read longer texts and identify main and supporting ideas',
        'Write well-structured paragraphs with sensible cohesion',
        'Build core academic vocabulary for later stages of education',
        'Speak and discuss confidently in English in class',
      ],
    },
    outcomes: {
      vi: [
        'Đánh giá bốn kỹ năng cuối khoá kèm báo cáo gửi phụ huynh',
        'Nền tảng để chuyển sang lộ trình luyện thi chứng chỉ khi đủ trình độ',
      ],
      en: [
        'An end-of-course four-skills assessment with a report for parents',
        'A foundation for moving onto an exam-preparation pathway when ready',
      ],
    },
    curriculum: [
      {
        title: { vi: 'Giai đoạn 1 — Củng cố nền tảng', en: 'Stage 1 — Consolidating foundations' },
        detail: {
          vi: 'Rà soát và lấp các lỗ hổng ngữ pháp, chuẩn hoá phát âm, xây dựng thói quen đọc.',
          en: 'Reviewing and closing grammar gaps, standardising pronunciation and building a reading habit.',
        },
      },
      {
        title: { vi: 'Giai đoạn 2 — Đọc hiểu', en: 'Stage 2 — Reading comprehension' },
        detail: {
          vi: 'Làm việc với văn bản dài hơn: xác định ý chính, suy luận, và tóm tắt bằng lời của mình.',
          en: 'Working with longer texts: identifying main ideas, inferring, and summarising in their own words.',
        },
      },
      {
        title: { vi: 'Giai đoạn 3 — Viết đoạn', en: 'Stage 3 — Paragraph writing' },
        detail: {
          vi: 'Câu chủ đề, câu hỗ trợ, liên kết. Mỗi bài viết được sửa và trả lại kèm nhận xét.',
          en: 'Topic sentences, supporting sentences and cohesion. Every piece is marked and returned with comments.',
        },
      },
      {
        title: { vi: 'Giai đoạn 4 — Thảo luận và trình bày', en: 'Stage 4 — Discussion and presentation' },
        detail: {
          vi: 'Thảo luận nhóm theo chủ đề và bài trình bày cá nhân cuối khoá.',
          en: 'Topic-based group discussion and an individual end-of-course presentation.',
        },
      },
    ],
    levelCode: 'A2',
    schedule: {
      vi: 'Thứ 3 & Thứ 5, 17:30 – 19:00',
      en: 'Tuesday & Thursday, 17:30 – 19:00',
    },
    prerequisites: {
      vi: 'Đã học tiếng Anh ở trường ít nhất hai năm. Buổi kiểm tra trình độ xác định lớp phù hợp.',
      en: 'At least two years of English at school. The placement assessment determines the right class.',
    },
    assessment: {
      vi: [
        'Bài đọc hiểu và viết đoạn hằng tuần có nhận xét',
        'Đánh giá bốn kỹ năng cuối khoá',
        'Báo cáo gửi phụ huynh',
      ],
      en: [
        'Weekly reading comprehension and paragraph writing with feedback',
        'An end-of-course four-skills assessment',
        'A report for parents',
      ],
    },
    provenance: 'demo',
    provenanceNote: 'Schedule, class cap, duration and assessment model are illustrative — confirm against TAG operations.',
    tuition: { mode: 'consult' },
    teacherIds: ['gv-tran-thu-ha', 'gv-le-quoc-bao'],
    faqIds: ['faq-placement', 'faq-parent-report', 'faq-missed-class', 'faq-tuition'],
    seo: {
      vi: {
        title: 'Tiếng Anh thiếu niên 12–15 tuổi — Bổ trợ chương trình phổ thông',
        description:
          'Khoá tiếng Anh cho học sinh 12–15 tuổi tại TAG, chú trọng đọc hiểu và viết đoạn, bổ trợ chương trình ở trường. Báo cáo tiến độ gửi phụ huynh.',
      },
      en: {
        title: 'English for Teenagers, ages 12–15 — Complementing school study',
        description:
          'TAG’s English course for students aged 12–15, emphasising reading comprehension and paragraph writing alongside the school curriculum, with progress reports for parents.',
      },
    },
  },

  {
    id: 'business-english',
    programId: 'english',
    slug: { vi: 'tieng-anh-cong-so', en: 'business-english' },
    order: 5,
    featured: false,
    title: { vi: 'Tiếng Anh công sở', en: 'Business English' },
    audience: {
      vi: 'Người đi làm cần sử dụng tiếng Anh trong môi trường chuyên nghiệp: email, họp, thuyết trình và đàm phán cơ bản',
      en: 'Professionals who need English in a workplace setting: email, meetings, presentations and basic negotiation',
    },
    summary: {
      vi: 'Khoá học tập trung vào các tình huống công việc cụ thể thay vì tiếng Anh tổng quát. Nội dung được điều chỉnh theo lĩnh vực của học viên trong lớp khi có thể.',
      en: 'This course focuses on specific workplace situations rather than general English. Content is adapted to the sectors represented in the class where possible.',
    },
    level: { vi: 'B1 – B2 (theo CEFR)', en: 'B1 – B2 (CEFR)' },
    durationWeeks: 10,
    hoursPerWeek: 3,
    maxClassSize: 12,
    delivery: ['in-person', 'online', 'hybrid'],
    objectives: {
      vi: [
        'Viết email chuyên nghiệp với giọng điệu phù hợp với từng đối tượng nhận',
        'Tham gia và điều phối cuộc họp bằng tiếng Anh',
        'Trình bày báo cáo hoặc đề xuất trong khoảng năm đến mười phút',
        'Xử lý các tình huống trao đổi và thương lượng cơ bản',
      ],
      en: [
        'Write professional email with a tone appropriate to the recipient',
        'Participate in and chair meetings in English',
        'Deliver a five-to-ten minute report or proposal',
        'Handle basic discussion and negotiation situations',
      ],
    },
    outcomes: {
      vi: [
        'Bộ mẫu email và cấu trúc trình bày có thể dùng ngay trong công việc',
        'Đánh giá cuối khoá tập trung vào kỹ năng giao tiếp nghề nghiệp',
      ],
      en: [
        'A set of email templates and presentation structures usable immediately at work',
        'An end-of-course assessment focused on professional communication skills',
      ],
    },
    curriculum: [
      {
        title: { vi: 'Giai đoạn 1 — Giao tiếp bằng văn bản', en: 'Stage 1 — Written communication' },
        detail: {
          vi: 'Email theo mức độ trang trọng khác nhau, tin nhắn công việc, và cách viết ngắn gọn nhưng đầy đủ.',
          en: 'Email across registers, workplace messaging, and writing concisely without losing content.',
        },
      },
      {
        title: { vi: 'Giai đoạn 2 — Họp và thảo luận', en: 'Stage 2 — Meetings and discussion' },
        detail: {
          vi: 'Ngôn ngữ dùng trong họp: đề xuất, phản biện, chốt kết luận, và cách xin làm rõ khi chưa hiểu.',
          en: 'Meeting language: proposing, challenging, concluding, and asking for clarification when something is unclear.',
        },
      },
      {
        title: { vi: 'Giai đoạn 3 — Trình bày', en: 'Stage 3 — Presenting' },
        detail: {
          vi: 'Cấu trúc bài trình bày, xử lý câu hỏi, và luyện tập có ghi hình để tự đánh giá.',
          en: 'Presentation structure, handling questions, and recorded practice for self-review.',
        },
      },
    ],
    levelCode: 'B1',
    schedule: {
      vi: 'Thứ 7, 09:00 – 12:00',
      en: 'Saturday, 09:00 – 12:00',
    },
    prerequisites: {
      vi: 'Trình độ B1 trở lên và có nhu cầu sử dụng tiếng Anh trong công việc hiện tại.',
      en: 'B1 or above, with a current work requirement to use English.',
    },
    assessment: {
      vi: [
        'Bài tập viết email theo tình huống công việc thật',
        'Bài trình bày có ghi hình để tự đánh giá',
        'Đánh giá cuối khoá tập trung vào giao tiếp nghề nghiệp',
      ],
      en: [
        'Email writing tasks based on real workplace scenarios',
        'A recorded presentation for self-review',
        'An end-of-course assessment focused on professional communication',
      ],
    },
    provenance: 'demo',
    provenanceNote: 'Schedule, class cap, duration and assessment model are illustrative — confirm against TAG operations.',
    tuition: { mode: 'consult' },
    teacherIds: ['gv-nguyen-minh-anh', 'gv-david-carter'],
    faqIds: ['faq-placement', 'faq-corporate', 'faq-trial', 'faq-tuition'],
    seo: {
      vi: {
        title: 'Tiếng Anh công sở (B1–B2) — Email, họp và thuyết trình',
        description:
          'Khoá tiếng Anh công sở 10 tuần tại TAG dành cho người đi làm, tập trung vào email, họp, thuyết trình và thương lượng cơ bản. Lớp tối đa 12 học viên.',
      },
      en: {
        title: 'Business English (B1–B2) — Email, meetings and presentations',
        description:
          'A 10-week Business English course at TAG for working professionals, covering email, meetings, presentations and basic negotiation. Classes capped at 12.',
      },
    },
  },
]
