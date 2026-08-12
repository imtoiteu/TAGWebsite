import type { TeacherInput } from '@/lib/content/schema'

/**
 * ⚠️  DEMO DATA — THESE PEOPLE DO NOT EXIST
 *
 * Illustrative profiles showing the shape and tone real teacher entries should
 * take. Publishing them as real staff would be a false credential claim, so
 * they MUST be replaced with genuine profiles (with each person's written
 * consent) before launch. Every entry is `provenance: 'demo'`, which surfaces
 * them in `npm run content:demo-report`.
 *
 * To ship without teacher profiles, empty this array — the Teachers page and
 * every teacher block degrades gracefully to an empty state.
 *
 * Bio lengths deliberately vary, and two entries carry a long-form `bioLong`,
 * so the card grid and the detail layout are both exercised by real content
 * rather than by uniformly-sized filler.
 */
export const teachers: TeacherInput[] = [
  {
    id: 'gv-nguyen-minh-anh',
    name: 'Nguyễn Minh Anh',
    provenance: 'demo',
    provenanceNote: 'Fictional profile. Replace with a real teacher and verified credentials.',
    role: { vi: 'Trưởng bộ môn Tiếng Anh giao tiếp', en: 'Head of Communicative English' },
    credentials: ['CELTA', 'IELTS 8.0', 'BA English Linguistics'],
    yearsTeaching: 9,
    programIds: ['english'],
    bio: {
      vi: 'Minh Anh làm việc với người học trưởng thành và tập trung vào một vấn đề cụ thể: khoảng cách giữa việc biết ngữ pháp và việc nói được. Lớp của cô dành phần lớn thời gian cho hoạt động thực hành, với can thiệp sửa lỗi ngắn và đúng lúc.',
      en: 'Minh Anh works with adult learners, focused on one specific problem: the gap between knowing grammar and being able to speak. Her classes give most of their time to practice, with short, well-timed correction.',
    },
    bioLong: {
      vi: [
        'Minh Anh bắt đầu dạy tiếng Anh cho người đi làm sau vài năm làm việc trong môi trường doanh nghiệp, nơi cô quan sát thấy một mô hình lặp lại: đồng nghiệp có điểm TOEIC cao nhưng im lặng trong các cuộc họp bằng tiếng Anh.',
        'Cô cho rằng nguyên nhân không nằm ở kiến thức mà ở phản xạ. Một người có thể biết chính xác cấu trúc cần dùng nhưng vẫn mất bốn giây để dựng câu — và trong một cuộc hội thoại thật, bốn giây là quá lâu.',
        'Vì vậy lớp của cô được thiết kế để tối đa hoá số lần học viên phải tạo ra câu dưới áp lực thời gian nhẹ, với việc sửa lỗi được giữ ngắn để không làm gián đoạn dòng chảy. Ngữ pháp được xử lý khi nó thực sự cản trở giao tiếp, không theo thứ tự trong giáo trình.',
      ],
      en: [
        'Minh Anh began teaching working professionals after several years in a corporate environment, where she observed a recurring pattern: colleagues with high TOEIC scores who said nothing in English-language meetings.',
        'She holds that the cause is not knowledge but reflex. Someone can know exactly which structure to use and still take four seconds to assemble the sentence — and in real conversation, four seconds is too long.',
        'So her classes are designed to maximise how often learners must produce language under mild time pressure, with correction kept short so it does not break the flow. Grammar is addressed when it genuinely obstructs communication, not in coursebook order.',
      ],
    },
    specialties: {
      vi: ['Tiếng Anh giao tiếp', 'Tiếng Anh công sở', 'Sửa lỗi phát âm'],
      en: ['Communicative English', 'Business English', 'Pronunciation correction'],
    },
  },
  {
    id: 'gv-david-carter',
    name: 'David Carter',
    provenance: 'demo',
    provenanceNote: 'Fictional profile. Replace with a real teacher and verified credentials.',
    role: { vi: 'Giảng viên IELTS và Tiếng Anh học thuật', en: 'IELTS and Academic English Instructor' },
    credentials: ['DELTA', 'MA TESOL', 'Cambridge Assessment examiner training'],
    yearsTeaching: 14,
    programIds: ['english', 'exam-preparation'],
    bio: {
      vi: 'David giảng dạy IELTS với quan điểm rằng điểm số là kết quả của kỹ năng thật, không phải của mẹo làm bài. Anh dành nhiều thời gian cho phản hồi viết chi tiết, vì đây là phần học viên tiến bộ chậm nhất nếu không có người sửa.',
      en: 'David teaches IELTS on the view that a band score follows from genuine skill rather than test tricks. He invests heavily in detailed written feedback, since writing is where learners progress slowest without correction.',
    },
    bioLong: {
      vi: [
        'David đã chấm hàng nghìn bài viết IELTS và cho rằng phần lớn điểm bị mất không đến từ trình độ tiếng Anh mà từ việc không trả lời đúng câu hỏi được đặt ra.',
        'Anh dạy học viên đọc kỹ đề trước khi viết một chữ nào, và dành riêng thời gian đầu khoá cho việc phân tích tiêu chí chấm — vì học viên không thể đạt tiêu chí mà họ chưa từng đọc.',
        'Quan điểm của anh về cam kết điểm số khá thẳng thắn: một trung tâm không thể cam kết điều phụ thuộc chủ yếu vào thời gian tự học của học viên. Điều anh cam kết là mỗi bài viết nộp lên đều được trả lại với nhận xét cụ thể, trong vòng một tuần.',
      ],
      en: [
        'David has marked thousands of IELTS scripts and holds that most lost marks come not from level of English but from not answering the question that was actually asked.',
        'He teaches candidates to read the prompt closely before writing a word, and spends dedicated time early in a course analysing the marking criteria — because a learner cannot meet criteria they have never read.',
        'His view on score guarantees is blunt: a centre cannot promise something that depends largely on a learner’s own study time. What he does commit to is that every piece of writing submitted comes back with specific comments, within a week.',
      ],
    },
    specialties: {
      vi: ['IELTS Writing', 'Tiếng Anh học thuật', 'Chiến lược làm bài thi'],
      en: ['IELTS Writing', 'Academic English', 'Exam strategy'],
    },
  },
  {
    id: 'gv-tran-thu-ha',
    name: 'Trần Thu Hà',
    provenance: 'demo',
    provenanceNote: 'Fictional profile. Replace with a real teacher and verified credentials.',
    role: { vi: 'Giảng viên Tiếng Anh thiếu nhi và thiếu niên', en: 'Young Learners and Teens Instructor' },
    credentials: ['TKT Young Learners', 'CELTA', 'BA Primary Education'],
    yearsTeaching: 7,
    programIds: ['english'],
    bio: {
      vi: 'Thu Hà làm việc với trẻ em và học sinh cấp hai. Cô cho rằng ở lứa tuổi này, việc giữ được sự hứng thú quan trọng hơn tốc độ tiến bộ, vì một đứa trẻ chán tiếng Anh sẽ mất nhiều năm để quay lại.',
      en: 'Thu Hà works with children and lower-secondary students. She holds that at this age sustained interest matters more than pace, because a child who comes to dislike English can take years to return to it.',
    },
    specialties: {
      vi: ['Tiếng Anh thiếu nhi', 'Ngữ âm cho người mới bắt đầu', 'Phối hợp với phụ huynh'],
      en: ['Young learners', 'Phonics for beginners', 'Working with parents'],
    },
  },
  {
    id: 'gv-le-quoc-bao',
    name: 'Lê Quốc Bảo',
    provenance: 'demo',
    provenanceNote: 'Fictional profile. Replace with a real teacher and verified credentials.',
    role: { vi: 'Giảng viên Tiếng Anh học thuật', en: 'Academic English Instructor' },
    credentials: ['MA Applied Linguistics', 'IELTS 8.5'],
    yearsTeaching: 6,
    programIds: ['english', 'exam-preparation'],
    bio: {
      vi: 'Quốc Bảo tập trung vào kỹ năng đọc hiểu và viết học thuật cho học sinh chuẩn bị bước vào bậc học cao hơn. Anh xây dựng phần lớn tài liệu đọc bổ trợ đang dùng trong các lớp thiếu niên tại TAG.',
      en: 'Quốc Bảo focuses on reading comprehension and academic writing for students preparing for the next stage of education. He developed much of the supplementary reading material used in TAG’s teenage classes.',
    },
    specialties: {
      vi: ['Đọc hiểu học thuật', 'Viết luận', 'Phát triển tài liệu giảng dạy'],
      en: ['Academic reading', 'Essay writing', 'Materials development'],
    },
  },
  {
    id: 'gv-pham-hai-yen',
    name: 'Phạm Hải Yến',
    provenance: 'demo',
    provenanceNote: 'Fictional profile. Replace with a real teacher and verified credentials.',
    role: { vi: 'Giảng viên Tiếng Trung', en: 'Chinese Language Instructor' },
    credentials: ['HSK 6', 'MA Chinese Linguistics', 'Chứng chỉ giảng dạy Hán ngữ quốc tế (CTCSOL)'],
    yearsTeaching: 8,
    programIds: ['chinese'],
    bio: {
      vi: 'Hải Yến phụ trách xây dựng chương trình tiếng Trung của TAG. Cô tập trung vào việc dạy chữ Hán theo bộ thủ và tần suất sử dụng, thay vì theo thứ tự xuất hiện trong giáo trình.',
      en: 'Hải Yến leads the development of TAG’s Chinese program. She focuses on teaching characters by radical and frequency of use, rather than in the order they appear in a coursebook.',
    },
    bioLong: {
      vi: [
        'Hải Yến học và làm việc tại Trung Quốc trong năm năm trước khi trở về Việt Nam giảng dạy. Cô cho rằng người Việt học tiếng Trung thường bị đánh giá thấp về tốc độ tiến bộ khả dĩ.',
        'Lý do là lớp từ Hán Việt: một người Việt trưởng thành đã sở hữu sẵn hàng nghìn khái niệm tương ứng trực tiếp với từ tiếng Trung, chỉ chưa biết cách phát âm và viết chúng. Chương trình khai thác được lợi thế này có thể nhanh hơn đáng kể so với chương trình thiết kế cho người học phương Tây.',
        'Điểm cô dành nhiều công sức nhất là thanh điệu. Người Việt quen với thanh điệu nên thường chủ quan, nhưng bộ thanh của hai ngôn ngữ không trùng nhau, và việc chuyển thanh tiếng Việt sang tiếng Trung tạo ra lỗi rất khó tự nhận ra.',
      ],
      en: [
        'Hải Yến studied and worked in China for five years before returning to Vietnam to teach. She holds that Vietnamese learners of Chinese are routinely underestimated in how fast they can progress.',
        'The reason is the Sino-Vietnamese layer: an adult Vietnamese speaker already holds thousands of concepts that map directly onto Chinese words, and simply does not yet know how to pronounce or write them. A program that exploits this can move considerably faster than one designed for Western learners.',
        'Where she invests most effort is tone. Vietnamese speakers are comfortable with tone and therefore often complacent, but the two inventories do not align, and transferring Vietnamese tones into Chinese produces errors that are very hard to self-diagnose.',
      ],
    },
    specialties: {
      vi: ['Tiếng Trung tổng quát', 'Chữ Hán và bộ thủ', 'Luyện thanh điệu', 'Luyện thi HSK'],
      en: ['General Chinese', 'Characters and radicals', 'Tone training', 'HSK preparation'],
    },
  },
  {
    id: 'gv-do-thanh-tung',
    name: 'Đỗ Thanh Tùng',
    provenance: 'demo',
    provenanceNote: 'Fictional profile. Replace with a real teacher and verified credentials.',
    role: { vi: 'Phụ trách Đào tạo doanh nghiệp', en: 'Corporate Training Lead' },
    credentials: ['MA TESOL', 'IELTS 8.0', 'Chứng chỉ thiết kế chương trình đào tạo'],
    yearsTeaching: 11,
    programIds: ['corporate-training', 'english'],
    bio: {
      vi: 'Thanh Tùng thiết kế chương trình đào tạo ngôn ngữ cho tổ chức. Anh bắt đầu mọi dự án bằng việc quan sát cách nhân sự thực sự sử dụng tiếng Anh trong công việc, trước khi đề xuất bất kỳ nội dung nào.',
      en: 'Thanh Tùng designs language training for organisations. He begins every engagement by observing how staff actually use English at work, before proposing any content.',
    },
    specialties: {
      vi: ['Đào tạo tại doanh nghiệp', 'Khảo sát nhu cầu đào tạo', 'Thiết kế chương trình'],
      en: ['In-company training', 'Training needs analysis', 'Program design'],
    },
  },
  {
    id: 'gv-vu-khanh-linh',
    name: 'Vũ Khánh Linh',
    provenance: 'demo',
    provenanceNote: 'Fictional profile. Replace with a real teacher and verified credentials.',
    role: { vi: 'Cố vấn học thuật và định hướng du học', en: 'Academic and Study Abroad Adviser' },
    credentials: ['MSc Education (University of Edinburgh)', 'IELTS 8.5'],
    yearsTeaching: 5,
    programIds: ['study-abroad-advisory', 'english'],
    bio: {
      vi: 'Khánh Linh phụ trách xây dựng định hướng tư vấn du học của TAG. Cô từng là du học sinh và cho rằng phần khó nhất không phải là được nhận, mà là theo kịp trong học kỳ đầu tiên.',
      en: 'Khánh Linh leads the development of TAG’s study-abroad advisory approach. A former international student herself, she holds that the hardest part is not being admitted but keeping up in the first semester.',
    },
    specialties: {
      vi: ['Định hướng lộ trình học tập', 'Chuẩn bị kỹ năng học thuật', 'Hướng dẫn viết bài luận cá nhân'],
      en: ['Educational pathway guidance', 'Academic skills preparation', 'Personal statement guidance'],
    },
  },
]
