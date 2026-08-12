import type { Locale } from '@/lib/i18n/config'

type L10n = Record<Locale, string>

/**
 * Homepage editorial content.
 *
 * These are commitments TAG can actually keep — statements about process and
 * policy, which are true by construction once adopted. There are deliberately
 * no statistics ("10 years", "30,000 learners"): the company is new and such
 * figures would be fabricated. Qualitative commitments that a visitor can hold
 * the company to build more durable trust than unverifiable numbers anyway.
 */

export const principles: { title: L10n; body: L10n }[] = [
  {
    title: {
      vi: 'Lớp nhỏ, vì thời gian nói mới là thứ quyết định',
      en: 'Small classes, because speaking time is what decides outcomes',
    },
    body: {
      vi: 'Chúng tôi giới hạn sĩ số ở mức 12–14 học viên tuỳ khoá. Trong một lớp đông, thời gian nói trung bình của mỗi người giảm xuống mức không đủ để hình thành phản xạ, dù giảng viên có giỏi đến đâu.',
      en: 'We cap classes at 12–14 learners depending on the course. In a large class the average speaking time per person falls below the threshold at which a reflex can form, however good the teacher is.',
    },
  },
  {
    title: {
      vi: 'Xếp lớp dựa trên đánh giá thật, không dựa trên lớp còn chỗ',
      en: 'Placement from real assessment, not from which class has space',
    },
    body: {
      vi: 'Mỗi học viên làm bài kiểm tra gồm phần viết và phần nói trước khi xếp lớp. Nếu kết quả cho thấy bạn chưa cần học ngay, hoặc cần một lộ trình khác với điều bạn dự định, chúng tôi sẽ nói thẳng.',
      en: 'Every learner completes a written and spoken assessment before placement. If the result shows you do not need to enrol yet, or need a different pathway from the one you had in mind, we will say so directly.',
    },
  },
  {
    title: {
      vi: 'Bài viết được chấm và trả lại kèm nhận xét cụ thể',
      en: 'Written work is marked and returned with specific comments',
    },
    body: {
      vi: 'Kỹ năng viết gần như không tiến bộ nếu không có người sửa. Mỗi bài viết trong khoá đều được chấm và trả lại kèm nhận xét chỉ rõ lỗi và hướng sửa, không chỉ là một mức điểm.',
      en: 'Writing barely improves without correction. Every piece submitted during a course is marked and returned with comments identifying the error and the direction of the fix — not merely a grade.',
    },
  },
  {
    title: {
      vi: 'Không cam kết điểm số',
      en: 'No guaranteed scores',
    },
    body: {
      vi: 'Kết quả phụ thuộc phần lớn vào thời gian tự học và mức độ đều đặn của chính bạn — những yếu tố không trung tâm nào kiểm soát được. Chúng tôi cam kết về chất lượng giảng dạy và tính trung thực của đánh giá, không cam kết về con số.',
      en: 'Results depend largely on your own study time and consistency — factors no centre controls. We commit to the quality of the teaching and the honesty of the assessment, not to a number.',
    },
  },
]

export const enrolmentSteps: { title: L10n; body: L10n }[] = [
  {
    title: { vi: 'Đăng ký tư vấn', en: 'Request a consultation' },
    body: {
      vi: 'Bạn để lại thông tin qua biểu mẫu hoặc gọi trực tiếp. Chúng tôi liên hệ lại trong giờ làm việc để hẹn lịch.',
      en: 'Leave your details through the form or call us directly. We will get back to you during business hours to arrange a time.',
    },
  },
  {
    title: { vi: 'Kiểm tra trình độ', en: 'Take the placement assessment' },
    body: {
      vi: 'Một bài viết ngắn và một buổi trao đổi trực tiếp với giảng viên, khoảng 30–45 phút. Không thu phí.',
      en: 'A short written task and a conversation with a teacher, around 30–45 minutes. Free of charge.',
    },
  },
  {
    title: { vi: 'Nhận lộ trình đề xuất', en: 'Receive a recommended pathway' },
    body: {
      vi: 'Chúng tôi trao đổi kết quả, đề xuất lớp phù hợp và thông báo học phí cụ thể. Bạn có toàn bộ thông tin trước khi quyết định.',
      en: 'We discuss the results, recommend a suitable class and state the specific tuition. You have all the information before deciding.',
    },
  },
  {
    title: { vi: 'Học thử rồi quyết định', en: 'Sit in on a class, then decide' },
    body: {
      vi: 'Bạn tham dự một buổi học tại lớp được đề xuất trước khi đăng ký chính thức. Không có ràng buộc nào ở bước này.',
      en: 'Attend a session in the recommended class before enrolling. There is no obligation at this stage.',
    },
  },
]

/** The company-direction section. Explains the "not just an English centre" positioning. */
export const directionPoints: { title: L10n; body: L10n }[] = [
  {
    title: { vi: 'Giáo dục ngôn ngữ', en: 'Language education' },
    body: {
      vi: 'Điểm khởi đầu hiện tại. Tiếng Anh là nhu cầu rõ ràng nhất, và là nơi chúng tôi có đủ năng lực để làm tốt ngay từ bây giờ.',
      en: 'The present starting point. English is the clearest need, and where we have the capability to do well right now.',
    },
  },
  {
    title: { vi: 'Đào tạo và phát triển', en: 'Training and development' },
    body: {
      vi: 'Luyện thi chứng chỉ, kỹ năng học tập và đào tạo cho tổ chức — những lĩnh vực chúng tôi đang xây dựng năng lực.',
      en: 'Exam preparation, learning skills and training for organisations — the areas in which we are currently building capability.',
    },
  },
  {
    title: { vi: 'Học tập trực tuyến', en: 'Online learning' },
    body: {
      vi: 'Đưa lộ trình đầy đủ đến với người học ở xa, kèm theo dõi tiến độ và phản hồi có cấu trúc.',
      en: 'Bringing the full pathway to learners at a distance, with progress tracking and structured feedback.',
    },
  },
  {
    title: { vi: 'Công nghệ hỗ trợ giảng dạy', en: 'Technology in support of teaching' },
    body: {
      vi: 'Chúng tôi quan tâm đến việc dùng công nghệ để cá nhân hoá việc luyện tập và giảm tải công việc lặp lại cho giảng viên — với điều kiện nó thực sự cải thiện kết quả học, không phải để làm mới thông cáo báo chí.',
      en: 'We are interested in using technology to personalise practice and reduce repetitive workload for teachers — provided it genuinely improves learning outcomes rather than freshening a press release.',
    },
  },
]

/** The CEFR ladder shown in the hero. `offered` marks the current range. */
export const cefrLadder: { code: string; label: L10n; offered: boolean }[] = [
  { code: 'A1', label: { vi: 'Khởi đầu', en: 'Beginner' }, offered: true },
  { code: 'A2', label: { vi: 'Sơ cấp', en: 'Elementary' }, offered: true },
  { code: 'B1', label: { vi: 'Trung cấp', en: 'Intermediate' }, offered: true },
  { code: 'B2', label: { vi: 'Trung cao cấp', en: 'Upper intermediate' }, offered: true },
  { code: 'C1', label: { vi: 'Cao cấp', en: 'Advanced' }, offered: false },
]

/** About-page prose. */
export const aboutContent: Record<'positioning' | 'approach' | 'direction', Record<Locale, string[]>> = {
  positioning: {
    vi: [
      'THÁI ANH GIANG TAG được thành lập như một công ty dịch vụ và phát triển giáo dục. Cách diễn đạt này không phải là một lựa chọn ngôn từ cho đẹp — nó phản ánh đúng phạm vi hoạt động mà chúng tôi hướng tới.',
      'Chúng tôi bắt đầu bằng đào tạo tiếng Anh, vì đó là nhu cầu rõ ràng nhất trên thị trường hiện nay và là lĩnh vực chúng tôi có đủ đội ngũ để làm tốt ngay từ đầu. Nhưng công ty không được xây dựng để dừng lại ở đó.',
      'Về lâu dài, TAG hướng tới việc phát triển các chương trình đào tạo, nội dung học tập và giải pháp giáo dục rộng hơn phạm vi một trung tâm ngoại ngữ. Chúng tôi công bố định hướng này ngay từ đầu để bạn biết mình đang làm việc với ai, thay vì mở rộng âm thầm rồi giải thích sau.',
    ],
    en: [
      'THAI ANH GIANG TAG was established as an educational development and services company. That phrasing is not a decorative choice — it reflects the scope we are actually working towards.',
      'We are starting with English language training, because it is the clearest need in the market today and the area where we have the team to do it well from the outset. But the company was not built to stop there.',
      'Over time, TAG intends to develop training programs, learning content and education solutions broader than the remit of a language centre. We are stating that direction at the start so you know who you are dealing with, rather than expanding quietly and explaining afterwards.',
    ],
  },
  approach: {
    vi: [
      'Quan điểm của chúng tôi về việc dạy học có thể tóm gọn trong một câu: phần lớn kết quả đến từ những điều không hấp dẫn để quảng cáo.',
      'Sĩ số lớp quyết định thời gian mỗi học viên được nói. Chất lượng phản hồi trên bài viết quyết định tốc độ tiến bộ của kỹ năng viết. Độ chính xác của việc xếp lớp quyết định liệu học viên có đang học đúng thứ mình cần hay không. Đây đều là những yếu tố mang tính vận hành, ít khi xuất hiện trong quảng cáo, nhưng ảnh hưởng đến kết quả nhiều hơn bất kỳ khẩu hiệu nào.',
      'Chúng tôi cũng cho rằng việc nói thật với học viên về năng lực hiện tại của họ là một phần của công việc giảng dạy. Một đánh giá dễ chịu nhưng không chính xác sẽ khiến người học đặt sai mục tiêu và mất nhiều tháng trước khi nhận ra.',
      'Vì vậy chúng tôi không đưa ra cam kết về điểm số. Điều chúng tôi chịu trách nhiệm là chất lượng giảng dạy, tính trung thực của đánh giá, và sự rõ ràng về chi phí trước khi bạn quyết định.',
    ],
    en: [
      'Our view of teaching reduces to one sentence: most of the result comes from things that are unappealing to advertise.',
      'Class size determines how much each learner speaks. The quality of feedback on written work determines how fast writing improves. The accuracy of placement determines whether a learner is studying the thing they actually need. These are operational matters, they rarely appear in advertising, and they affect outcomes more than any slogan.',
      'We also hold that telling learners the truth about their current level is part of the teaching. A comfortable but inaccurate assessment leads someone to set the wrong target and lose months before noticing.',
      'This is why we do not guarantee scores. What we take responsibility for is the quality of the teaching, the honesty of the assessment, and clarity about cost before you commit.',
    ],
  },
  direction: {
    vi: [
      'Các chương trình ngoài tiếng Anh hiện đang trong quá trình xây dựng. Chúng tôi chỉ mở tuyển sinh khi đội ngũ giảng viên, giáo trình và quy trình đánh giá đã sẵn sàng ở mức có thể chịu trách nhiệm được.',
      'Trong thời gian đó, các trang chương trình trên website mô tả rõ trạng thái "đang phát triển" thay vì nhận đăng ký sớm. Nếu bạn hoặc tổ chức của bạn quan tâm đến một lĩnh vực chưa mở, hãy liên hệ — chúng tôi ghi nhận nhu cầu cụ thể và đó là thông tin ảnh hưởng trực tiếp đến thứ tự ưu tiên phát triển.',
    ],
    en: [
      'Programs beyond English are still being built. We open enrolment only once the teaching team, materials and assessment process are ready to a standard we can stand behind.',
      'Until then, those program pages state plainly that they are in development rather than taking early enrolments. If you or your organisation are interested in an area we have not yet opened, please get in touch — we record specific demand, and it directly affects the order in which we build.',
    ],
  },
}

/**
 * The company positioning statement.
 *
 * Supplied by the client and lightly tightened for rhythm; the underlying claim
 * is unchanged. It gets its own quiet section on the homepage because it is the
 * single sentence the whole information architecture is built to support.
 */
export const positioning: Record<Locale, { statement: string; support: string }> = {
  vi: {
    statement:
      'THÁI ANH GIANG TAG phát triển dịch vụ giáo dục trong ba lĩnh vực: ngôn ngữ, du học và phát triển giáo dục.',
    support:
      'Chúng tôi bắt đầu từ những gì có thể làm tốt, mở rộng từng bước, và chỉ triển khai khi đã đủ năng lực để chịu trách nhiệm.',
  },
  en: {
    statement:
      'THAI ANH GIANG TAG develops educational services across three fields: language, study abroad, and educational development.',
    support:
      'We start from what we can do well, expand one step at a time, and only launch once we are able to take responsibility for the result.',
  },
}
