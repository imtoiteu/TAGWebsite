import type { FaqInput } from '@/lib/content/schema'

/**
 * FAQs.
 *
 * These describe process and policy rather than unverifiable claims, so they
 * are safe to publish as drafted — but several commit TAG to specific
 * undertakings (make-up sessions, a free trial lesson, no score guarantee).
 * Confirm each against actual operating policy before launch.
 *
 * Answers deliberately vary in length: short ones and long multi-paragraph ones
 * both need to render well in the accordion.
 */
export const faqs: FaqInput[] = [
  // ── Enrolment ──────────────────────────────────────────────────────────────
  {
    id: 'faq-placement',
    topic: 'enrolment',
    provenance: 'draft',
    question: {
      vi: 'Làm sao để biết tôi nên bắt đầu từ lớp nào?',
      en: 'How do I know which class level to start at?',
    },
    answer: {
      vi: 'Mọi học viên đều bắt đầu bằng một buổi kiểm tra trình độ miễn phí, gồm phần bài viết ngắn và phần trao đổi trực tiếp với giảng viên. Buổi này thường mất khoảng 30–45 phút. Kết quả cho biết trình độ hiện tại theo thang CEFR và lớp phù hợp. Nếu bạn đang ở giữa hai cấp độ, chúng tôi sẽ trao đổi để cùng chọn hướng phù hợp với mục tiêu của bạn.',
      en: 'Every learner begins with a free placement assessment: a short written component and a conversation with a teacher, usually taking 30–45 minutes. It establishes your current CEFR level and the appropriate class. If you fall between two levels, we will discuss the options with you and choose based on your goals.',
    },
  },
  {
    id: 'faq-trial',
    topic: 'enrolment',
    provenance: 'draft',
    question: {
      vi: 'Tôi có thể học thử trước khi đăng ký không?',
      en: 'Can I take a trial lesson before enrolling?',
    },
    answer: {
      vi: 'Có. Sau khi kiểm tra trình độ, bạn có thể tham dự một buổi học thử tại lớp được đề xuất để xem cách giảng dạy và không khí lớp có phù hợp với mình hay không. Chúng tôi khuyến khích điều này, vì sự phù hợp giữa học viên và phương pháp học quan trọng hơn nhiều so với những gì có thể mô tả trên một trang web.',
      en: 'Yes. After the placement assessment you can attend a trial lesson in the recommended class to see whether the teaching approach and class atmosphere suit you. We encourage this, because the fit between a learner and a method matters far more than anything a website can describe.',
    },
  },
  {
    id: 'faq-schedule',
    topic: 'enrolment',
    provenance: 'draft',
    question: {
      vi: 'Lịch học có linh hoạt cho người đi làm không?',
      en: 'Are schedules flexible for working professionals?',
    },
    answer: {
      vi: 'Các lớp dành cho người đi làm được xếp vào buổi tối trong tuần và cuối tuần. Nhiều khoá cũng có hình thức trực tuyến hoặc kết hợp, phù hợp với người thường xuyên đi công tác. Khi tư vấn, chúng tôi sẽ trao đổi về lịch làm việc của bạn để đề xuất ca học thực tế có thể theo được đều đặn.',
      en: 'Classes for working professionals run on weekday evenings and at weekends. Many courses are also available online or in hybrid format, which suits people who travel regularly. During consultation we will discuss your working schedule and suggest a session you can realistically attend consistently.',
    },
  },

  // ── Courses ────────────────────────────────────────────────────────────────
  {
    id: 'faq-cefr',
    topic: 'courses',
    provenance: 'draft',
    question: {
      vi: 'CEFR là gì và vì sao TAG dùng khung này?',
      en: 'What is CEFR, and why does TAG use it?',
    },
    answer: {
      vi: 'CEFR (Khung tham chiếu chung châu Âu về ngôn ngữ) mô tả năng lực ngôn ngữ theo sáu bậc, từ A1 đến C2, dựa trên những gì người học thực sự làm được — chứ không dựa trên số giờ đã học hay số bài đã hoàn thành.\n\nChúng tôi dùng khung này vì nó cho phép trả lời một câu hỏi cụ thể: "Hiện tại tôi làm được gì bằng tiếng Anh?" Ví dụ, một người ở bậc B1 có thể xử lý được phần lớn tình huống khi đi du lịch và trình bày ngắn gọn về kinh nghiệm cá nhân, nhưng chưa theo được một cuộc thảo luận chuyên môn nhanh.\n\nCách mô tả này hữu ích hơn nhiều so với các nhãn như "sơ cấp" hay "trung cấp", vốn có nghĩa khác nhau ở mỗi trung tâm. Nó cũng là khung được các trường đại học và nhà tuyển dụng quốc tế công nhận rộng rãi.',
      en: 'CEFR (the Common European Framework of Reference for Languages) describes language ability across six bands, A1 to C2, based on what a learner can actually do — not on hours studied or units completed.\n\nWe use it because it answers a specific question: "What can I currently do in English?" Someone at B1, for example, can handle most travel situations and give a short account of personal experience, but cannot yet follow a fast professional discussion.\n\nThat is considerably more useful than labels like "elementary" or "intermediate", which mean different things at different centres. It is also the framework most widely recognised by international universities and employers.',
    },
  },
  {
    id: 'faq-missed-class',
    topic: 'courses',
    provenance: 'draft',
    question: {
      vi: 'Nếu tôi nghỉ một buổi thì sao?',
      en: 'What happens if I miss a class?',
    },
    answer: {
      vi: 'Giảng viên sẽ gửi tóm tắt nội dung và bài tập của buổi đó. Với các lớp có nhiều ca trong tuần, bạn có thể học bù ở ca khác cùng cấp độ nếu còn chỗ. Nếu bạn phải nghỉ dài ngày vì lý do công việc hoặc sức khoẻ, hãy báo sớm để chúng tôi sắp xếp phương án phù hợp.',
      en: 'Your teacher will send a summary of what was covered along with the exercises. For levels running multiple sessions a week, you can attend another session at the same level if there is space. If you need an extended absence for work or health reasons, let us know early so we can arrange something workable.',
    },
  },
  {
    id: 'faq-parent-report',
    topic: 'courses',
    provenance: 'draft',
    question: {
      vi: 'Phụ huynh có được cập nhật tình hình học tập của con không?',
      en: 'Do parents receive updates on their child’s progress?',
    },
    answer: {
      vi: 'Có. Với các lớp thiếu nhi và thiếu niên, phụ huynh nhận báo cáo tiến độ vào giữa khoá và cuối khoá. Báo cáo mô tả cụ thể em đang làm tốt điều gì và cần hỗ trợ thêm ở đâu, thay vì chỉ đưa ra một mức điểm. Giảng viên cũng liên hệ trực tiếp khi có vấn đề cần trao đổi sớm.',
      en: 'Yes. For young learner and teenage classes, parents receive progress reports at the mid-point and end of the course. Reports describe specifically what the child is doing well and where they need support, rather than reducing it to a grade. Teachers also make contact directly when something needs discussing sooner.',
    },
  },
  {
    id: 'faq-ielts-target',
    topic: 'courses',
    provenance: 'draft',
    question: {
      vi: 'TAG có cam kết đầu ra điểm IELTS không?',
      en: 'Does TAG guarantee an IELTS band score?',
    },
    answer: {
      vi: 'Chúng tôi không cam kết một mức điểm cụ thể. Kết quả thi phụ thuộc vào điểm xuất phát, thời gian tự học và mức độ đều đặn của mỗi người — những yếu tố mà trung tâm không kiểm soát hoàn toàn. Điều chúng tôi cam kết là: đánh giá trung thực về năng lực hiện tại của bạn, một mục tiêu thực tế được thống nhất từ đầu, và phản hồi chi tiết trên từng bài làm trong suốt khoá học.',
      en: 'We do not guarantee a specific band. Exam results depend on starting level, independent study time and consistency — factors a centre does not fully control. What we do commit to is an honest assessment of where you currently stand, a realistic target agreed at the outset, and detailed feedback on every piece of work through the course.',
    },
  },
  {
    id: 'faq-chinese-when',
    topic: 'courses',
    provenance: 'demo',
    provenanceNote: 'Timing claim is illustrative — confirm the real launch plan.',
    question: {
      vi: 'Khi nào chương trình tiếng Trung mở tuyển sinh?',
      en: 'When does the Chinese program open for enrolment?',
    },
    answer: {
      vi: 'Chương trình đang trong giai đoạn hoàn tất tuyển chọn giảng viên và chạy thử với nhóm nhỏ. Chúng tôi chưa công bố ngày mở tuyển sinh chính thức, vì chúng tôi chỉ mở khi chất lượng giảng dạy đạt cùng chuẩn với chương trình tiếng Anh. Nếu bạn để lại thông tin, chúng tôi sẽ liên hệ ngay khi bắt đầu nhận đăng ký.',
      en: 'The program is completing teacher selection and piloting with a small group. We have not announced an enrolment date, because we will only open once teaching quality matches the English program. If you leave your details, we will contact you as soon as enrolment starts.',
    },
  },
  {
    id: 'faq-chinese-hard',
    topic: 'courses',
    provenance: 'draft',
    question: {
      vi: 'Người Việt học tiếng Trung có khó không?',
      en: 'Is Chinese difficult for Vietnamese learners?',
    },
    answer: {
      vi: 'Khó ở một số điểm và dễ hơn nhiều ở những điểm khác, so với người học phương Tây.\n\nLợi thế lớn nhất là từ vựng. Một tỷ lệ đáng kể từ Hán Việt tương ứng trực tiếp với từ tiếng Trung, nên vốn từ mở rộng nhanh hơn nhiều so với khi học tiếng Anh. Thanh điệu cũng dễ tiếp cận hơn, vì tiếng Việt vốn là ngôn ngữ có thanh điệu — dù bộ thanh khác nhau nên vẫn cần luyện có hệ thống.\n\nKhó khăn chính là chữ Hán. Đây là hệ thống chữ viết không phản ánh cách phát âm, nên đòi hỏi chiến lược ghi nhớ khác hẳn với bảng chữ cái Latinh. Chúng tôi dạy chữ Hán theo bộ thủ và theo tần suất sử dụng, để học viên nhận ra quy luật thay vì học thuộc từng chữ riêng lẻ.',
      en: 'Harder in some respects and considerably easier in others, compared with Western learners.\n\nThe biggest advantage is vocabulary. A substantial proportion of Sino-Vietnamese words map directly onto Chinese ones, so vocabulary grows much faster than in English. Tones are also more approachable, since Vietnamese is itself tonal — though the tone inventories differ, so systematic practice is still needed.\n\nThe main difficulty is characters. The script does not encode pronunciation, so it demands an entirely different memorisation strategy from an alphabet. We teach characters by radical and by frequency, so learners recognise patterns rather than memorising each one in isolation.',
    },
  },

  // ── Tuition ────────────────────────────────────────────────────────────────
  {
    id: 'faq-tuition',
    topic: 'tuition',
    provenance: 'draft',
    question: {
      vi: 'Học phí được tính như thế nào?',
      en: 'How is tuition calculated?',
    },
    answer: {
      vi: 'Học phí phụ thuộc vào chương trình, số buổi và hình thức học. Vì lớp được xếp theo kết quả kiểm tra trình độ, chúng tôi trao đổi mức học phí cụ thể sau buổi kiểm tra, khi đã rõ lộ trình phù hợp với bạn. Toàn bộ chi phí được thông báo đầy đủ trước khi bạn quyết định đăng ký — không có khoản phát sinh sau đó.',
      en: 'Tuition depends on the program, the number of sessions and the delivery format. Because classes are assigned from placement results, we discuss specific fees after the assessment, once the right pathway is clear. All costs are stated in full before you decide to enrol — there are no additional charges afterwards.',
    },
  },

  // ── General ────────────────────────────────────────────────────────────────
  {
    id: 'faq-corporate',
    topic: 'general',
    provenance: 'draft',
    question: {
      vi: 'Doanh nghiệp có thể đặt chương trình đào tạo riêng không?',
      en: 'Can organisations commission a dedicated training program?',
    },
    answer: {
      vi: 'Chương trình đào tạo doanh nghiệp đang trong giai đoạn phát triển. Chúng tôi đã có thể trao đổi về nhu cầu cụ thể của tổ chức và xây dựng phương án phù hợp cho các nhóm nhỏ. Vui lòng liên hệ để chúng tôi tìm hiểu yêu cầu của đơn vị bạn trước khi đề xuất.',
      en: 'Our corporate training program is still in development. We are, however, able to discuss an organisation’s specific requirements and design something workable for smaller groups. Please get in touch so we can understand your needs before proposing anything.',
    },
  },
  {
    id: 'faq-why-slow',
    topic: 'general',
    provenance: 'draft',
    question: {
      vi: 'Vì sao TAG mở rộng chậm như vậy?',
      en: 'Why is TAG expanding so slowly?',
    },
    answer: {
      vi: 'Vì mở một dịch vụ giáo dục trước khi đủ năng lực là cách nhanh nhất để làm hỏng uy tín, và uy tín là tài sản duy nhất có ý nghĩa trong ngành này.\n\nChúng tôi có thể công bố cả ba lĩnh vực là "đang hoạt động" ngay hôm nay và nhận đăng ký. Nhưng một gia đình trả tiền cho dịch vụ tư vấn du học mà chúng tôi chưa đủ năng lực thực hiện sẽ mất nhiều hơn tiền — họ mất thời gian, và trong một số trường hợp là mất một năm học.\n\nVì vậy chúng tôi công bố định hướng công khai, nói rõ lĩnh vực nào đang hoạt động và lĩnh vực nào chưa, và chỉ chuyển sang trạng thái tuyển sinh khi có thể chịu trách nhiệm cho kết quả.',
      en: 'Because opening an educational service before the capability exists is the fastest way to destroy credibility, and credibility is the only asset that really matters in this field.\n\nWe could declare all three fields "active" today and take registrations. But a family paying for study-abroad advice we are not yet equipped to give loses more than money — they lose time, and in some cases an academic year.\n\nSo we publish the direction openly, state plainly which fields are operating and which are not, and only move to enrolling status when we can take responsibility for the outcome.',
    },
  },

  // ── Study abroad ───────────────────────────────────────────────────────────
  {
    id: 'faq-sa-when-start',
    topic: 'study-abroad',
    provenance: 'draft',
    question: {
      vi: 'Nên bắt đầu chuẩn bị du học từ khi nào?',
      en: 'When should study-abroad preparation begin?',
    },
    answer: {
      vi: 'Sớm hơn hầu hết các gia đình dự tính. Một lộ trình hợp lý cần khoảng 18 đến 24 tháng.\n\nKhoảng thời gian đó không dành cho việc điền đơn — hồ sơ thường chỉ mất vài tuần. Nó dành cho việc nâng trình độ ngôn ngữ lên mức đủ để thực sự học được bằng ngôn ngữ đó, xây dựng kết quả học thuật ổn định, và tích luỹ những hoạt động có ý nghĩa thật.\n\nGia đình bắt đầu ba tháng trước hạn nộp thường buộc phải chọn theo những gì còn khả thi, thay vì theo những gì phù hợp nhất với con mình.',
      en: 'Earlier than most families expect. A sensible pathway needs roughly 18 to 24 months.\n\nThat time is not for the application — paperwork usually takes a few weeks. It is for raising language ability to the level needed to genuinely study in that language, building a consistent academic record, and accumulating activities that actually mean something.\n\nA family starting three months before the deadline is usually choosing from what remains feasible rather than what fits their child best.',
    },
  },
  {
    id: 'faq-sa-guarantee',
    topic: 'study-abroad',
    provenance: 'draft',
    question: {
      vi: 'TAG có cam kết đỗ hoặc có học bổng không?',
      en: 'Does TAG guarantee admission or a scholarship?',
    },
    answer: {
      vi: 'Không. Quyết định nhập học và học bổng thuộc về nhà trường, và bất kỳ đơn vị nào cam kết điều đó đều đang hứa một thứ họ không kiểm soát được.\n\nĐiều chúng tôi làm là chuẩn bị hồ sơ mạnh nhất có thể từ năng lực thật của học viên, và nói rõ ngay từ đầu về mức độ khả thi. Nếu mục tiêu bạn đặt ra không thực tế với điểm xuất phát và thời gian hiện có, chúng tôi sẽ nói như vậy trước khi bạn đầu tư thêm.',
      en: 'No. Admission and scholarship decisions belong to the institution, and any agency promising them is promising something it does not control.\n\nWhat we do is prepare the strongest possible case from the student’s actual ability, and be clear from the outset about how realistic the target is. If your goal is not achievable from your current starting point in the time available, we will say so before you invest further.',
    },
  },
  {
    id: 'faq-sa-cost',
    topic: 'study-abroad',
    provenance: 'demo',
    provenanceNote: 'Cost figures are illustrative reference ranges, not TAG quotes. Verify before publishing.',
    question: {
      vi: 'Du học tốn khoảng bao nhiêu?',
      en: 'Roughly how much does studying abroad cost?',
    },
    answer: {
      vi: 'Khoảng dao động rất lớn tuỳ quốc gia, bậc học và thành phố. Các con số tham khảo trên trang Tư vấn Du học chỉ mang tính định hướng ban đầu và thay đổi theo từng năm.\n\nĐiều quan trọng hơn con số tổng là cấu trúc chi phí: học phí, sinh hoạt phí, bảo hiểm, đi lại và một khoản dự phòng. Nhiều gia đình tính đủ học phí nhưng đánh giá thấp sinh hoạt phí, và gặp khó khăn từ năm thứ hai.\n\nTrong buổi tư vấn, chúng tôi giúp gia đình dựng bảng chi phí đầy đủ theo từng năm để đánh giá tính khả thi tài chính một cách thực tế trước khi cam kết.',
      en: 'The range is very wide depending on country, level and city. The reference figures on the Study Abroad page are indicative only and change year to year.\n\nMore important than a total is the cost structure: tuition, living costs, insurance, travel and a contingency. Many families budget tuition accurately but underestimate living costs, and run into difficulty from the second year.\n\nDuring consultation we help a family build a full year-by-year cost picture so financial feasibility can be assessed realistically before committing.',
    },
  },
  {
    id: 'faq-sa-visa',
    topic: 'study-abroad',
    provenance: 'draft',
    question: {
      vi: 'TAG có làm dịch vụ xin visa không?',
      en: 'Does TAG handle visa applications?',
    },
    answer: {
      vi: 'Không. Chúng tôi không làm dịch vụ visa và không đại diện cho bất kỳ cơ sở giáo dục nước ngoài nào. Định hướng của chúng tôi tập trung vào giai đoạn chuẩn bị năng lực học thuật và ngôn ngữ, là phần quyết định việc học viên có học được hay không sau khi sang.',
      en: 'No. We do not process visas and we do not represent any overseas institution. Our focus is the academic and language preparation stage, which is what determines whether a student can actually cope once they arrive.',
    },
  },
  {
    id: 'faq-sa-language',
    topic: 'study-abroad',
    provenance: 'draft',
    question: {
      vi: 'Cần đạt trình độ ngôn ngữ nào để du học?',
      en: 'What language level is needed to study abroad?',
    },
    answer: {
      vi: 'Yêu cầu chính thức của phần lớn chương trình đại học nằm trong khoảng IELTS 6.0–6.5, tương đương B2 theo CEFR. Nhưng đây là mức tối thiểu để được nhận, không phải mức đủ để học thoải mái.\n\nTheo quan sát của chúng tôi, học viên vào chương trình ở đúng mức tối thiểu thường gặp khó khăn trong học kỳ đầu, đặc biệt với bài đọc dài và viết học thuật. Học viên bắt đầu ở mức cao hơn yêu cầu khoảng nửa bậc thường thích nghi nhanh hơn nhiều.',
      en: 'The formal requirement for most undergraduate programs sits around IELTS 6.0–6.5, roughly B2 on the CEFR. But that is the minimum to be admitted, not the level needed to cope comfortably.\n\nIn our observation, students entering at exactly the minimum typically struggle in the first semester, particularly with long reading loads and academic writing. Students who start around half a band above the requirement tend to adapt considerably faster.',
    },
  },

  // ── Educational development ────────────────────────────────────────────────
  {
    id: 'faq-ed-corporate',
    topic: 'educational-development',
    provenance: 'draft',
    question: {
      vi: 'Tổ chức của chúng tôi cần đào tạo cho bao nhiêu người thì phù hợp?',
      en: 'How many people does our organisation need for training to make sense?',
    },
    answer: {
      vi: 'Chúng tôi thiết kế theo nhóm trình độ, không theo tổng số nhân sự. Một nhóm hoạt động hiệu quả thường từ 8 đến 12 người cùng trình độ.\n\nTổ chức có 15 nhân sự nhưng trải rộng từ A1 đến B2 sẽ cần ít nhất ba nhóm, và điều đó ảnh hưởng đến chi phí. Ngược lại, một nhóm 10 người cùng trình độ triển khai rất hiệu quả. Buổi khảo sát ban đầu giúp làm rõ điều này trước khi bàn đến ngân sách.',
      en: 'We design by level group, not by headcount. A group works effectively at around 8 to 12 people at the same level.\n\nAn organisation with 15 staff spread from A1 to B2 needs at least three groups, and that affects cost. Conversely, a single group of 10 at one level runs very efficiently. The initial assessment clarifies this before any budget discussion.',
    },
  },
  {
    id: 'faq-ed-timeline',
    topic: 'educational-development',
    provenance: 'draft',
    question: {
      vi: 'Khi nào các dịch vụ phát triển giáo dục sẽ được triển khai?',
      en: 'When will the educational development services launch?',
    },
    answer: {
      vi: 'Chúng tôi chưa công bố thời điểm cụ thể. Thứ tự ưu tiên phát triển phụ thuộc trực tiếp vào nhu cầu thực tế mà chúng tôi ghi nhận được — đó là lý do trang của mỗi dịch vụ đều có mục đăng ký quan tâm.\n\nNếu tổ chức của bạn có nhu cầu cụ thể, việc để lại thông tin có ảnh hưởng thật đến việc chúng tôi xây dựng gì trước.',
      en: 'We have not announced specific dates. Build priority depends directly on the demand we record — which is why every service page has an interest registration.\n\nIf your organisation has a specific need, registering it genuinely affects what we build first.',
    },
  },
]
