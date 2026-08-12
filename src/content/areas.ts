import type { AreaInput } from '@/lib/content/schema'

/**
 * The three fields TAG operates in.
 *
 * This is the level that defines the company. English is one Program inside
 * `language-education`, not a top-level entity — which is what keeps TAG from
 * reading as an English centre, and what lets Chinese, Japanese or a new
 * advisory service be added without restructuring anything.
 *
 * Areas carry no status field: an Area is active exactly when one of its
 * Programs is (see `isAreaActive` in lib/content/source.ts).
 *
 * To add a fourth field — say Educational Publishing — add an object here and
 * point Programs at it with `areaId`. Nothing else needs to change.
 */
export const areas: AreaInput[] = [
  {
    id: 'language-education',
    slug: { vi: 'giao-duc-ngon-ngu', en: 'language-education' },
    order: 1,
    icon: 'language',
    name: { vi: 'Giáo dục Ngôn ngữ', en: 'Language Education' },
    tagline: {
      vi: 'Đào tạo ngoại ngữ theo lộ trình có cấu trúc, bắt đầu từ tiếng Anh',
      en: 'Structured foreign-language training, beginning with English',
    },
    summary: {
      vi: 'Lĩnh vực đang hoạt động của TAG. Chúng tôi xây dựng chương trình ngoại ngữ theo khung tham chiếu quốc tế, với lớp quy mô nhỏ và đánh giá năng lực trung thực. Tiếng Anh là chương trình đang tuyển sinh; tiếng Trung và các chương trình luyện thi chứng chỉ đang được xây dựng.',
      en: 'TAG’s operating field today. We build language programs against international reference frameworks, with small classes and honest assessment of ability. English is open for enrolment; Chinese and certification preparation are in development.',
    },
    description: {
      vi: [
        'Chúng tôi tiếp cận việc dạy ngoại ngữ theo một nguyên tắc đơn giản: kết quả đến từ thời gian thực hành có hướng dẫn, không đến từ số giờ ngồi trong lớp.',
        'Vì vậy mọi chương trình ngôn ngữ tại TAG đều được thiết kế quanh ba yếu tố có thể kiểm chứng: sĩ số lớp đủ nhỏ để mỗi học viên được nói, quy trình xếp lớp dựa trên đánh giá thật, và phản hồi cụ thể trên từng bài làm.',
        'Tiếng Anh là ngôn ngữ đầu tiên chúng tôi triển khai vì đó là nhu cầu rõ ràng nhất và là nơi chúng tôi có đủ đội ngũ để làm tốt ngay. Các ngôn ngữ khác sẽ được mở khi đội ngũ giảng viên và giáo trình đạt cùng một chuẩn.',
      ],
      en: [
        'We approach language teaching on a simple principle: results come from guided practice time, not from hours seated in a classroom.',
        'So every language program at TAG is built around three verifiable things: a class small enough that each learner speaks, placement based on real assessment, and specific feedback on every piece of work.',
        'English is the first language we deliver because it is the clearest need and where we have the team to do it well now. Other languages open when their teaching staff and materials meet the same standard.',
      ],
    },
    principle: {
      vi: 'Kết quả đến từ thời gian thực hành có hướng dẫn, không đến từ số giờ ngồi trong lớp.',
      en: 'Results come from guided practice time, not from hours seated in a classroom.',
    },
    approach: [
      {
        title: { vi: 'Xếp lớp dựa trên đánh giá thật', en: 'Placement from real assessment' },
        detail: {
          vi: 'Mỗi học viên làm bài kiểm tra gồm phần viết và phần nói trước khi vào lớp. Không xếp lớp theo độ tuổi hay theo lớp còn chỗ.',
          en: 'Every learner completes a written and spoken assessment before joining a class. We do not place by age, or by which class happens to have space.',
        },
      },
      {
        title: { vi: 'Lớp đủ nhỏ để mỗi người được nói', en: 'Classes small enough that everyone speaks' },
        detail: {
          vi: 'Sĩ số tối đa 12–14 tuỳ khoá. Trong lớp đông, thời gian nói trung bình của mỗi học viên giảm xuống mức không đủ để hình thành phản xạ.',
          en: 'A cap of 12–14 depending on the course. In a large class, average speaking time per learner falls below the point at which a reflex can form.',
        },
      },
      {
        title: { vi: 'Phản hồi cụ thể trên từng bài làm', en: 'Specific feedback on every piece of work' },
        detail: {
          vi: 'Bài viết và bài nói được chấm và trả lại kèm nhận xét chỉ rõ lỗi và hướng sửa — không chỉ là một mức điểm.',
          en: 'Written and spoken work is marked and returned with comments identifying the error and the direction of the fix, not merely a grade.',
        },
      },
      {
        title: { vi: 'Mục tiêu thực tế, không cam kết điểm số', en: 'Realistic targets, no score guarantees' },
        detail: {
          vi: 'Chúng tôi thống nhất mục tiêu dựa trên điểm xuất phát và thời gian bạn thực sự có. Kết quả phụ thuộc phần lớn vào mức độ đều đặn của chính người học.',
          en: 'We agree a target from your actual starting point and the time you genuinely have. Outcomes depend largely on the learner’s own consistency.',
        },
      },
    ],
    faqIds: ['faq-placement', 'faq-trial', 'faq-missed-class', 'faq-cefr'],
    provenance: 'draft',
    seo: {
      vi: {
        title: 'Giáo dục Ngôn ngữ — Tiếng Anh, tiếng Trung và luyện thi',
        description:
          'Lĩnh vực giáo dục ngôn ngữ của TAG: chương trình tiếng Anh theo chuẩn CEFR đang tuyển sinh, tiếng Trung và luyện thi chứng chỉ đang được xây dựng. Lớp quy mô nhỏ, kiểm tra trình độ miễn phí.',
      },
      en: {
        title: 'Language Education — English, Chinese and exam preparation',
        description:
          'TAG’s language education field: a CEFR-aligned English program open for enrolment, with Chinese and certification preparation in development. Small classes and a free placement assessment.',
      },
    },
  },

  {
    id: 'study-abroad',
    slug: { vi: 'tu-van-du-hoc', en: 'study-abroad' },
    order: 2,
    icon: 'globe',
    name: { vi: 'Tư vấn Du học', en: 'Study Abroad Advisory' },
    tagline: {
      vi: 'Định hướng lộ trình học tập ở nước ngoài, dựa trên năng lực thật',
      en: 'Guidance on studying abroad, grounded in actual readiness',
    },
    summary: {
      vi: 'Lĩnh vực đang được TAG xây dựng. Định hướng của chúng tôi là tư vấn du học gắn liền với năng lực học thuật và ngôn ngữ thực tế của người học, thay vì tập trung vào việc hoàn tất hồ sơ. Chúng tôi chỉ mở dịch vụ khi đủ năng lực chịu trách nhiệm cho một quyết định có ảnh hưởng lớn đến gia đình học viên.',
      en: 'A field TAG is currently building. Our intended approach ties study-abroad advice to a learner’s actual academic and language readiness, rather than centring on paperwork completion. We will open the service only when we can take responsibility for a decision that carries this much weight for a family.',
    },
    description: {
      vi: [
        'Tư vấn du học là một quyết định tài chính lớn và một quyết định cuộc đời lớn hơn. Chúng tôi cho rằng lĩnh vực này chỉ nên được mở khi đơn vị tư vấn sẵn sàng nói với gia đình những điều họ không muốn nghe.',
        'Định hướng của TAG là bắt đầu từ đánh giá năng lực thật — trình độ ngôn ngữ, nền tảng học thuật, và mức độ sẵn sàng sống độc lập — trước khi bàn đến danh sách trường. Nếu kết luận là học viên nên chuẩn bị thêm một hoặc hai năm, chúng tôi sẽ nói như vậy.',
        'Chúng tôi đang xây dựng năng lực này một cách thận trọng. Nếu bạn hoặc gia đình đang cân nhắc du học và muốn trao đổi sớm, hãy liên hệ — chúng tôi ghi nhận nhu cầu cụ thể và đó là thông tin ảnh hưởng trực tiếp đến thứ tự ưu tiên phát triển.',
      ],
      en: [
        'Studying abroad is a large financial decision and a larger life decision. We think this field should only open once an advisor is prepared to tell a family things they would rather not hear.',
        'TAG’s intended approach starts from real assessment — language level, academic grounding, and readiness to live independently — before any discussion of a school list. If the honest conclusion is that a student should prepare for another year or two, we will say so.',
        'We are building this capability deliberately slowly. If you or your family are weighing study abroad and would like to talk early, please get in touch — we record specific demand, and it directly affects what we build next.',
      ],
    },
    principle: {
      vi: 'Du học là một quyết định lớn. Lĩnh vực này chỉ nên mở khi người tư vấn sẵn sàng nói với gia đình những điều họ không muốn nghe.',
      en: 'Studying abroad is a major decision. This field should only open when an advisor is prepared to tell a family things they would rather not hear.',
    },
    approach: [
      {
        title: { vi: 'Bắt đầu từ năng lực, không từ danh sách trường', en: 'Start from readiness, not a school list' },
        detail: {
          vi: 'Đánh giá trình độ ngôn ngữ, nền tảng học thuật và mức độ sẵn sàng sống độc lập trước khi bàn đến bất kỳ trường nào.',
          en: 'Assess language level, academic grounding and readiness to live independently before discussing any institution.',
        },
      },
      {
        title: { vi: 'Chuẩn bị quan trọng hơn hồ sơ', en: 'Preparation matters more than paperwork' },
        detail: {
          vi: 'Phần lớn khó khăn của du học sinh xuất hiện trong học kỳ đầu tiên, không phải ở khâu nộp hồ sơ. Hồ sơ là phần dễ nhất của quá trình.',
          en: 'Most difficulty appears in the first semester, not at the application stage. The application is the easiest part of the process.',
        },
      },
      {
        title: { vi: 'Nói rõ khi chưa nên đi', en: 'Say so when it is not yet the right time' },
        detail: {
          vi: 'Nếu đánh giá cho thấy học viên cần thêm một hoặc hai năm chuẩn bị, chúng tôi sẽ nói như vậy, kể cả khi điều đó có nghĩa là không có giao dịch.',
          en: 'If the assessment shows a student needs another year or two of preparation, we will say so — including when that means no engagement.',
        },
      },
      {
        title: { vi: 'Không cam kết những gì không kiểm soát được', en: 'No promises about what we do not control' },
        detail: {
          vi: 'Quyết định nhập học và học bổng thuộc về nhà trường. Chúng tôi chuẩn bị hồ sơ tốt nhất có thể, nhưng không cam kết kết quả.',
          en: 'Admission and scholarship decisions belong to the institution. We prepare the strongest possible case, but we do not promise outcomes.',
        },
      },
    ],
    faqIds: ['faq-sa-when-start', 'faq-sa-guarantee', 'faq-sa-cost', 'faq-sa-visa'],
    provenance: 'draft',
    seo: {
      vi: {
        title: 'Tư vấn Du học — Lĩnh vực đang phát triển',
        description:
          'Định hướng tư vấn du học của TAG: gắn lời khuyên với năng lực học thuật và ngôn ngữ thực tế của học viên. Lĩnh vực đang được xây dựng, hiện chưa nhận hồ sơ.',
      },
      en: {
        title: 'Study Abroad Advisory — Field in development',
        description:
          'TAG’s intended approach to study-abroad advice: tying guidance to a learner’s real academic and language readiness. This field is in development and is not yet accepting applications.',
      },
    },
  },

  {
    id: 'educational-development',
    slug: { vi: 'phat-trien-giao-duc', en: 'educational-development' },
    order: 3,
    icon: 'layers',
    name: { vi: 'Phát triển Giáo dục', en: 'Educational Development' },
    tagline: {
      vi: 'Đào tạo doanh nghiệp, kỹ năng học tập và học trực tuyến',
      en: 'Corporate training, learning skills and online delivery',
    },
    summary: {
      vi: 'Lĩnh vực mở cho các chương trình và dịch vụ giáo dục mà TAG sẽ phát triển theo thời gian: đào tạo cho tổ chức, kỹ năng học tập, học trực tuyến, và các sản phẩm giáo dục khác. Đây là phần kiến trúc cho phép công ty mở rộng mà không cần định nghĩa lại chính mình.',
      en: 'The open field for educational programs and services TAG will develop over time: training for organisations, learning skills, online delivery, and other educational products. This is the part of the structure that lets the company grow without redefining itself.',
    },
    description: {
      vi: [
        'Tên công ty có cụm "phát triển giáo dục", và đó không phải là cách nói cho sang. Lĩnh vực này là nơi những chương trình và dịch vụ giáo dục mới được xây dựng và thử nghiệm trước khi trở thành một phần chính thức của TAG.',
        'Hiện tại, ba hướng đang được phát triển là đào tạo cho tổ chức, các khoá ngắn về phương pháp học tập, và nền tảng học trực tuyến. Không hướng nào trong số này đang nhận đăng ký.',
        'Chúng tôi công bố định hướng ngay từ đầu để bạn biết công ty đang đi về đâu, thay vì mở rộng âm thầm rồi giải thích sau. Khi một chương trình sẵn sàng, nó sẽ được chuyển sang trạng thái tuyển sinh và có trang riêng đầy đủ.',
      ],
      en: [
        'The company’s registered name contains "educational development", and that is not decorative. This field is where new educational programs and services are built and tested before becoming a formal part of TAG.',
        'Three directions are currently in development: training for organisations, short courses on learning method, and an online delivery platform. None of them is accepting enrolments.',
        'We publish the direction from the outset so you know where the company is heading, rather than expanding quietly and explaining afterwards. When a program is ready, it moves to enrolling status and gets a full page of its own.',
      ],
    },
    principle: {
      vi: 'Tên công ty có cụm "phát triển giáo dục". Đây là nơi cụm từ đó được thực hiện, không phải nơi nó được trưng bày.',
      en: 'The company’s registered name contains "educational development". This is where that phrase gets done, not where it gets displayed.',
    },
    approach: [
      {
        title: { vi: 'Xây dựng từ nhu cầu có thật', en: 'Build from demonstrated need' },
        detail: {
          vi: 'Mỗi chương trình trong lĩnh vực này bắt đầu từ một vấn đề cụ thể mà người học hoặc tổ chức đang gặp, không từ một xu hướng thị trường.',
          en: 'Each program here starts from a specific problem a learner or organisation actually has, not from a market trend.',
        },
      },
      {
        title: { vi: 'Thử nghiệm trước khi công bố', en: 'Pilot before announcing' },
        detail: {
          vi: 'Chương trình được chạy thử với nhóm nhỏ và điều chỉnh dựa trên kết quả thực tế trước khi mở rộng.',
          en: 'Programs run with a small group and are adjusted on real results before being widened.',
        },
      },
      {
        title: { vi: 'Công nghệ phục vụ việc dạy, không thay thế', en: 'Technology serving teaching, not replacing it' },
        detail: {
          vi: 'Chúng tôi quan tâm đến công cụ giúp cá nhân hoá luyện tập và giảm việc lặp lại cho giảng viên — với điều kiện nó thực sự cải thiện kết quả học.',
          en: 'We are interested in tools that personalise practice and reduce repetitive work for teachers — provided they genuinely improve outcomes.',
        },
      },
    ],
    faqIds: ['faq-ed-corporate', 'faq-ed-timeline'],
    provenance: 'draft',
    seo: {
      vi: {
        title: 'Phát triển Giáo dục — Đào tạo doanh nghiệp, kỹ năng và học trực tuyến',
        description:
          'Lĩnh vực phát triển giáo dục của TAG: đào tạo cho tổ chức, kỹ năng học tập và học trực tuyến. Các chương trình đang được xây dựng và sẽ công bố khi sẵn sàng.',
      },
      en: {
        title: 'Educational Development — Corporate training, skills and online learning',
        description:
          'TAG’s educational development field: training for organisations, learning skills and online delivery. These programs are in development and will be announced when ready.',
      },
    },
  },
]
