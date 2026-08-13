import type { Locale } from './config'

/**
 * UI strings.
 *
 * Both locales live in one file so a translator can see them side by side and
 * they cannot drift apart unnoticed. `en` is typed as `typeof vi`, which means
 * a missing or misspelled key is a TypeScript error rather than a string that
 * silently renders as `undefined` in production.
 *
 * Content (programs, courses, articles) is NOT here — it lives in `src/content`.
 * This file is only for chrome: labels, buttons, form messages, headings.
 */

const vi = {
  common: {
    skipToContent: 'Chuyển đến nội dung chính',
    openMenu: 'Mở menu',
    closeMenu: 'Đóng menu',
    language: 'Ngôn ngữ',
    switchLanguage: 'Chuyển ngôn ngữ',
    loading: 'Đang tải…',
    required: 'bắt buộc',
    optional: 'không bắt buộc',
    inDevelopment: 'Đang phát triển',
    availableNow: 'Đang tuyển sinh',
    readMore: 'Đọc tiếp',
    viewAll: 'Xem tất cả',
    backTo: (label: string) => `Quay lại ${label}`,
    home: 'Trang chủ',
  },

  nav: {
    about: 'Về TAG',
    areas: 'Lĩnh vực',
    programs: 'Chương trình',
    teachers: 'Giảng viên',
    resources: 'Tài nguyên',
    contact: 'Liên hệ',
    faq: 'Câu hỏi thường gặp',
  },

  areas: {
    title: 'Lĩnh vực hoạt động',
    lede:
      'TAG hoạt động trong ba lĩnh vực giáo dục. Mỗi lĩnh vực được xây dựng theo cùng một chuẩn: chỉ mở khi đội ngũ và chương trình đã sẵn sàng để chịu trách nhiệm.',
    programsInArea: 'Chương trình trong lĩnh vực này',
    coursesInArea: 'Khoá học đang tuyển sinh',
    noPrograms: 'Lĩnh vực này chưa có chương trình nào được mở.',
    exploreArea: 'Tìm hiểu lĩnh vực',
    activeCount: (n: number) => `${n} chương trình đang tuyển sinh`,
    developingCount: (n: number) => `${n} chương trình đang phát triển`,
    allDeveloping: 'Đang phát triển',
    menuHint: 'Ba lĩnh vực, cùng một chuẩn: chỉ mở khi đã đủ năng lực chịu trách nhiệm.',
    viewAll: 'Xem tất cả lĩnh vực',
    approachTitle: 'Cách chúng tôi làm việc trong lĩnh vực này',
    teachersInArea: 'Đội ngũ phụ trách',
  },

  service: {
    howItWorks: 'Quy trình thực hiện',
    includes: 'Dịch vụ bao gồm',
    notYetOpen: 'Dịch vụ này hiện chưa nhận hồ sơ',
    notYetOpenBody:
      'Chúng tôi đang xây dựng năng lực cho dịch vụ này và sẽ công bố khi thực sự sẵn sàng. Nếu bạn quan tâm, hãy liên hệ — chúng tôi ghi nhận nhu cầu cụ thể và đó là thông tin ảnh hưởng đến thứ tự ưu tiên phát triển.',
    registerInterest: 'Đăng ký nhận thông tin',
  },

  studyAbroad: {
    destinationsTitle: 'Một số hướng đi phổ biến',
    destinationsLede:
      'Thông tin tham khảo về các điểm đến sinh viên Việt Nam thường cân nhắc, để gia đình có cơ sở ban đầu khi bắt đầu tìm hiểu.',
    destinationsCaveat:
      'Đây là thông tin tham khảo mang tính định hướng, tổng hợp từ nguồn công khai và thay đổi theo từng năm. TAG không có quan hệ đối tác với bất kỳ trường nào và không cam kết kết quả nhập học. Vui lòng kiểm tra thông tin chính thức từ nhà trường trước khi ra quyết định.',
    languageRequirement: 'Yêu cầu ngôn ngữ',
    indicativeCost: 'Chi phí tham khảo mỗi năm',
    intakes: 'Kỳ nhập học',
    suitsLearners: 'Phù hợp với',
    noDestinations: 'Thông tin về các hướng đi sẽ được cập nhật.',
  },

  packages: {
    title: 'Các gói dịch vụ',
    lede: 'Phạm vi và thời lượng dưới đây mang tính tham khảo. Nội dung cụ thể được thống nhất sau buổi trao đổi đầu tiên.',
    bestFor: 'Phù hợp với',
    includes: 'Bao gồm',
    duration: 'Thời lượng dự kiến',
  },

  excludes: {
    title: 'Những điều chúng tôi không làm',
    lede: 'Nêu rõ giới hạn cũng quan trọng như nêu rõ phạm vi. Đây là những điều TAG không cung cấp.',
  },

  faqPage: {
    title: 'Câu hỏi thường gặp',
    lede: 'Tổng hợp câu hỏi về chương trình học, quy trình đăng ký, học phí và các lĩnh vực đang phát triển.',
    topics: {
      general: 'Về TAG',
      enrolment: 'Đăng ký và xếp lớp',
      courses: 'Chương trình và khoá học',
      tuition: 'Học phí',
      'study-abroad': 'Tư vấn du học',
      'educational-development': 'Phát triển giáo dục',
    },
  },

  cta: {
    consult: 'Đăng ký tư vấn',
    consultShort: 'Tư vấn miễn phí',
    placement: 'Kiểm tra trình độ',
    viewProgram: 'Xem chương trình',
    exploreAreas: 'Tìm hiểu lĩnh vực hoạt động',
    viewCourse: 'Xem chi tiết khoá học',
    viewCourses: 'Xem các khoá học',
    contactUs: 'Liên hệ với chúng tôi',
    callNow: 'Gọi ngay',
  },

  home: {
    heroEyebrow: 'Công ty Dịch vụ và Phát triển Giáo dục',
    // Company-level, not offering-level: the headline must not name a language.
    // Kept short so it wraps cleanly — Vietnamese compounds break badly at
    // display sizes if the line is long.
    // Split for the highlighter mark in the hero. The marked phrase is the one
    // carrying the claim — "nghiêm túc" — not the verb that precedes it.
    heroTitle: 'Làm giáo dục một cách',
    heroTitleMark: 'nghiêm túc',
    heroLede:
      'THÁI ANH GIANG TAG là công ty dịch vụ và phát triển giáo dục, hoạt động trong ba lĩnh vực: giáo dục ngôn ngữ, tư vấn du học và phát triển giáo dục. Chúng tôi mở từng lĩnh vực một, và chỉ mở khi đã đủ năng lực chịu trách nhiệm.',
    heroNote: 'Hiện đang tuyển sinh: chương trình Tiếng Anh. Kiểm tra trình độ miễn phí.',

    principlesTitle: 'Cách chúng tôi làm việc',
    principlesLede:
      'Chúng tôi không đưa ra cam kết về điểm số. Thay vào đó, đây là những điều chúng tôi kiểm soát được và chịu trách nhiệm.',

    areasTitle: 'Ba lĩnh vực giáo dục',
    areasLede:
      'Công ty được xây dựng quanh ba lĩnh vực, không quanh một sản phẩm. Mỗi lĩnh vực có lộ trình phát triển riêng và được công bố trạng thái rõ ràng.',

    programsTitle: 'Chương trình đào tạo',
    programsLede:
      'Tiếng Anh là chương trình đang tuyển sinh. Các chương trình khác đang trong quá trình xây dựng và sẽ được công bố khi thực sự sẵn sàng.',

    coursesTitle: 'Khoá học đang tuyển sinh',
    coursesLede:
      'Thuộc chương trình Tiếng Anh, lĩnh vực Giáo dục Ngôn ngữ. Mỗi khoá bắt đầu bằng buổi kiểm tra trình độ để xếp lớp đúng với năng lực hiện tại.',

    pathTitle: 'Bắt đầu như thế nào',
    pathLede: 'Bốn bước, không có bước nào yêu cầu bạn quyết định khi chưa đủ thông tin.',

    directionTitle: 'Định hướng phát triển',
    directionLede:
      'TAG được thành lập như một công ty giáo dục, không phải một trung tâm ngoại ngữ. Tiếng Anh là điểm khởi đầu vì đó là nhu cầu rõ ràng nhất hiện nay — không phải vì đó là giới hạn của chúng tôi.',

    resourcesTitle: 'Bài viết',
    resourcesLede: 'Nội dung chuyên môn do đội ngũ giảng viên biên soạn, dành cho người đang tự học.',

    ctaTitle: 'Bắt đầu bằng một buổi trao đổi',
    ctaBody:
      'Buổi kiểm tra trình độ mất khoảng 30–45 phút và không thu phí. Kết quả cho bạn biết mình đang ở đâu và lộ trình nào phù hợp — kể cả khi kết luận là chưa cần học ngay.',
  },

  about: {
    title: 'Về THÁI ANH GIANG TAG',
    lede:
      'Một công ty giáo dục được xây dựng quanh nguyên tắc rằng việc dạy học tử tế quan trọng hơn việc quảng cáo giỏi.',
    positioningTitle: 'Chúng tôi là ai',
    approachTitle: 'Quan điểm giáo dục',
    directionTitle: 'Hướng phát triển',
    legalTitle: 'Thông tin doanh nghiệp',
  },

  programs: {
    title: 'Chương trình đào tạo',
    lede:
      'TAG xây dựng từng chương trình theo một lộ trình có cấu trúc rõ ràng. Chương trình chỉ được mở tuyển sinh khi đội ngũ và giáo trình đã sẵn sàng.',
    activeHeading: 'Đang tuyển sinh',
    plannedHeading: 'Đang phát triển',
    plannedNote:
      'Các chương trình dưới đây đang trong quá trình xây dựng. Chúng tôi công bố định hướng để bạn hình dung được hướng đi của TAG, nhưng chưa nhận đăng ký.',
    coursesInProgram: 'Các khoá học trong chương trình',
    noCourses: 'Chương trình này chưa có khoá học nào được mở.',
    notifyMe: 'Liên hệ để được thông báo khi chương trình mở',
  },

  course: {
    audience: 'Dành cho',
    level: 'Trình độ',
    duration: 'Thời lượng',
    schedule: 'Số giờ mỗi tuần',
    classSize: 'Sĩ số tối đa',
    delivery: 'Hình thức học',
    tuition: 'Học phí',
    tuitionConsult: 'Trao đổi sau buổi kiểm tra trình độ',
    tuitionConsultNote:
      'Học phí phụ thuộc vào lộ trình được đề xuất sau khi kiểm tra trình độ. Toàn bộ chi phí được thông báo đầy đủ trước khi bạn quyết định đăng ký.',
    objectives: 'Mục tiêu khoá học',
    curriculum: 'Nội dung chương trình',
    outcomes: 'Sau khi hoàn thành',
    teachers: 'Giảng viên phụ trách',
    faq: 'Câu hỏi thường gặp',
    relatedCourses: 'Các khoá học khác',
    scheduleLabel: 'Lịch học dự kiến',
    prerequisites: 'Yêu cầu đầu vào',
    assessmentTitle: 'Cách đánh giá',
    weeks: (n: number) => `${n} tuần`,
    hoursPerWeek: (n: number) => `${n} giờ / tuần`,
    learners: (n: number) => `${n} học viên`,
    delivery_inPerson: 'Học tại lớp',
    delivery_online: 'Trực tuyến',
    delivery_hybrid: 'Kết hợp',
  },

  teachers: {
    title: 'Đội ngũ giảng viên',
    lede:
      'Giảng viên của TAG được tuyển chọn dựa trên năng lực sư phạm thực tế, không chỉ dựa trên bằng cấp. Mỗi người phụ trách một nhóm học viên và một nhóm kỹ năng cụ thể.',
    specialties: 'Chuyên môn',
    credentials: 'Bằng cấp và chứng chỉ',
    empty: 'Thông tin giảng viên sẽ được cập nhật trong thời gian tới.',
    philosophyTitle: 'Quan điểm tuyển chọn giảng viên',
    yearsTeaching: (n: number) => `${n} năm giảng dạy`,
    worksOn: 'Tham gia chương trình',
  },

  resources: {
    title: 'Tài nguyên học tập',
    lede:
      'Bài viết chuyên môn do đội ngũ TAG biên soạn. Nội dung tập trung vào phương pháp học và những khó khăn cụ thể mà người học Việt Nam thường gặp.',
    empty: 'Chưa có bài viết nào được đăng.',
    readingTime: (n: number) => `${n} phút đọc`,
    publishedOn: 'Đăng ngày',
    writtenBy: 'Tác giả',
    byTag: 'Đội ngũ TAG',
    relatedTitle: 'Bài viết khác',
    contents: 'Nội dung bài viết',
    allCategories: 'Tất cả',
    filterLabel: 'Lọc theo chủ đề',
    noneInCategory: 'Chưa có bài viết nào trong chủ đề này.',
    categories: {
      'learning-methods': 'Phương pháp học',
      'exam-preparation': 'Luyện thi',
      'study-abroad': 'Du học',
      'education-insights': 'Góc nhìn giáo dục',
      career: 'Định hướng',
      announcements: 'Thông báo',
    },
  },

  contact: {
    title: 'Liên hệ',
    lede:
      'Bạn có thể gọi điện, gửi email, hoặc điền vào biểu mẫu bên dưới. Chúng tôi phản hồi trong giờ làm việc, thường trong vòng một ngày làm việc.',
    detailsTitle: 'Thông tin liên hệ',
    hoursTitle: 'Giờ làm việc',
    addressTitle: 'Địa chỉ',
    phoneLabel: 'Điện thoại',
    emailLabel: 'Email',
    faqTitle: 'Câu hỏi thường gặp',
  },

  consult: {
    title: 'Đăng ký tư vấn và kiểm tra trình độ',
    lede:
      'Điền thông tin bên dưới và chúng tôi sẽ liên hệ để sắp xếp buổi kiểm tra trình độ. Buổi này miễn phí, mất khoảng 30–45 phút, và không kèm bất kỳ ràng buộc nào.',
    whatHappensTitle: 'Sau khi bạn gửi thông tin',
    steps: [
      'Chúng tôi gọi lại trong giờ làm việc để xác nhận và hẹn lịch.',
      'Bạn làm bài kiểm tra ngắn và trao đổi trực tiếp với giảng viên.',
      'Chúng tôi trao đổi kết quả, lộ trình đề xuất và học phí cụ thể.',
      'Bạn có thể học thử một buổi trước khi quyết định.',
    ],
    privacyNote:
      'Thông tin của bạn chỉ được dùng để liên hệ tư vấn. Chúng tôi không chia sẻ cho bên thứ ba.',
  },

  form: {
    nameLabel: 'Họ và tên',
    namePlaceholder: 'Nguyễn Văn A',
    phoneLabel: 'Số điện thoại',
    phonePlaceholder: '09xx xxx xxx',
    emailLabel: 'Email',
    emailPlaceholder: 'ban@example.com',
    interestLabel: 'Bạn quan tâm đến',
    interestPlaceholder: 'Chọn một khoá học hoặc chương trình',
    interestGeneral: 'Chưa xác định — cần tư vấn',
    learnerLabel: 'Người học',
    learnerSelf: 'Bản thân tôi',
    learnerChild: 'Con tôi',
    learnerOrganisation: 'Nhân sự của tổ chức',
    contactTimeLabel: 'Thời gian tiện liên hệ',
    contactTimeAny: 'Bất kỳ lúc nào trong giờ làm việc',
    contactTimeMorning: 'Buổi sáng (8:00 – 12:00)',
    contactTimeAfternoon: 'Buổi chiều (13:00 – 17:00)',
    contactTimeEvening: 'Buổi tối (17:00 – 21:00)',
    messageLabel: 'Nội dung cần trao đổi',
    messagePlaceholder:
      'Ví dụ: mục tiêu học của bạn, thời gian có thể học, hoặc câu hỏi cụ thể bạn muốn được giải đáp.',
    submit: 'Gửi thông tin',
    submitting: 'Đang gửi…',
    successTitle: 'Đã nhận được thông tin của bạn',
    successBody:
      'Chúng tôi sẽ liên hệ trong giờ làm việc, thường trong vòng một ngày làm việc. Nếu cần trao đổi gấp, bạn có thể gọi trực tiếp theo số điện thoại bên dưới.',
    successAgain: 'Gửi một đăng ký khác',
    errorTitle: 'Không gửi được thông tin',
    errorBody: 'Đã có lỗi xảy ra. Bạn vui lòng thử lại, hoặc liên hệ trực tiếp qua điện thoại.',
    errorRetry: 'Thử lại',
    fixErrors: 'Vui lòng kiểm tra lại các mục được đánh dấu bên dưới.',
    validation: {
      nameRequired: 'Vui lòng nhập họ và tên.',
      nameTooLong: 'Họ và tên quá dài.',
      phoneRequired: 'Vui lòng nhập số điện thoại.',
      phoneInvalid: 'Số điện thoại không hợp lệ. Ví dụ: 0912 345 678.',
      emailInvalid: 'Địa chỉ email không hợp lệ.',
      messageTooLong: 'Nội dung quá dài (tối đa 2000 ký tự).',
      rateLimited: 'Bạn đã gửi quá nhiều lần. Vui lòng thử lại sau ít phút.',
      invalidValue: 'Giá trị không hợp lệ.',
    },
  },

  footer: {
    tagline: 'Công ty Dịch vụ và Phát triển Giáo dục',
    exploreTitle: 'Khám phá',
    programsTitle: 'Chương trình',
    contactTitle: 'Liên hệ',
    legalTitle: 'Thông tin pháp lý',
    businessRegistration: 'Giấy chứng nhận ĐKKD số',
    issuedBy: 'cấp bởi',
    taxCode: 'Mã số thuế',
    privacy: 'Chính sách bảo mật',
    terms: 'Điều khoản sử dụng',
    rights: (year: number, name: string) => `© ${year} ${name}. Bảo lưu mọi quyền.`,
  },

  notFound: {
    title: 'Không tìm thấy trang',
    body: 'Trang bạn tìm không tồn tại hoặc đã được chuyển sang địa chỉ khác.',
    backHome: 'Về trang chủ',
    browsePrograms: 'Xem các chương trình',
  },

  error: {
    title: 'Đã có lỗi xảy ra',
    body: 'Chúng tôi gặp sự cố khi hiển thị trang này. Bạn vui lòng thử lại.',
    retry: 'Thử lại',
  },

  legal: {
    privacyTitle: 'Chính sách bảo mật',
    termsTitle: 'Điều khoản sử dụng',
    lastUpdated: 'Cập nhật lần cuối',
  },
}

/**
 * The shape every locale must satisfy.
 *
 * Note there is no `as const` on `vi`: that would freeze each string into its
 * own literal type, and `en` could then never satisfy the resulting type. What
 * we want checked is the STRUCTURE — that every key exists with the right kind
 * of value — which is exactly what `typeof vi` gives without it.
 */
export type Dictionary = typeof vi

const en: Dictionary = {
  common: {
    skipToContent: 'Skip to main content',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    language: 'Language',
    switchLanguage: 'Switch language',
    loading: 'Loading…',
    required: 'required',
    optional: 'optional',
    inDevelopment: 'In development',
    availableNow: 'Enrolling now',
    readMore: 'Read more',
    viewAll: 'View all',
    backTo: (label: string) => `Back to ${label}`,
    home: 'Home',
  },

  nav: {
    about: 'About',
    areas: 'What we do',
    programs: 'Programs',
    teachers: 'Teachers',
    resources: 'Resources',
    contact: 'Contact',
    faq: 'FAQ',
  },

  areas: {
    title: 'What we do',
    lede:
      'TAG works across three fields of education. Each is built to the same standard: it opens only once the team and the programme are ready to stand behind it.',
    programsInArea: 'Programs in this field',
    coursesInArea: 'Courses open for enrolment',
    noPrograms: 'No programs have opened in this field yet.',
    exploreArea: 'Explore this field',
    activeCount: (n: number) => `${n} program${n === 1 ? '' : 's'} enrolling`,
    developingCount: (n: number) => `${n} in development`,
    allDeveloping: 'In development',
    menuHint: 'Three fields, one standard: each opens only once we can be accountable for it.',
    viewAll: 'View all fields',
    approachTitle: 'How we work in this field',
    teachersInArea: 'The team behind it',
  },

  service: {
    howItWorks: 'How it works',
    includes: 'What it includes',
    notYetOpen: 'This service is not yet accepting applications',
    notYetOpenBody:
      'We are building the capability for this service and will announce it when it is genuinely ready. If you are interested, please get in touch — we record specific demand, and it affects what we build next.',
    registerInterest: 'Register your interest',
  },

  studyAbroad: {
    destinationsTitle: 'Some commonly considered destinations',
    destinationsLede:
      'Reference information on destinations Vietnamese students often consider, so a family has a starting point when they begin looking.',
    destinationsCaveat:
      'This is indicative reference information compiled from public sources and it changes year to year. TAG has no partnership with any institution and does not promise admission outcomes. Please check official information from the institution before making any decision.',
    languageRequirement: 'Language requirement',
    indicativeCost: 'Indicative annual cost',
    intakes: 'Intakes',
    suitsLearners: 'Suits',
    noDestinations: 'Destination information will be published shortly.',
  },

  packages: {
    title: 'Service options',
    lede: 'The scope and durations below are indicative. Specifics are agreed after an initial conversation.',
    bestFor: 'Best for',
    includes: 'Includes',
    duration: 'Indicative duration',
  },

  excludes: {
    title: 'What we do not do',
    lede: 'Being clear about limits matters as much as being clear about scope. These are things TAG does not provide.',
  },

  faqPage: {
    title: 'Frequently asked questions',
    lede: 'Questions about programs, enrolment, tuition and the fields we are still developing.',
    topics: {
      general: 'About TAG',
      enrolment: 'Enrolment and placement',
      courses: 'Programs and courses',
      tuition: 'Tuition',
      'study-abroad': 'Study abroad',
      'educational-development': 'Educational development',
    },
  },

  cta: {
    consult: 'Book a consultation',
    consultShort: 'Free consultation',
    placement: 'Placement assessment',
    viewProgram: 'View program',
    exploreAreas: 'See what we do',
    viewCourse: 'View course details',
    viewCourses: 'View courses',
    contactUs: 'Get in touch',
    callNow: 'Call now',
  },

  home: {
    heroEyebrow: 'Educational Development and Services Company',
    // The mark falls on a different word than in Vietnamese — English puts the
    // load-bearing noun last, Vietnamese puts the qualifier last.
    heroTitle: 'Serious about',
    heroTitleMark: 'education',
    heroLede:
      'THAI ANH GIANG TAG is an educational development and services company working across three fields: language education, study abroad advisory, and educational development. We open them one at a time, and only when we can stand behind the result.',
    heroNote: 'Currently enrolling: the English program. Free placement assessment.',

    principlesTitle: 'How we work',
    principlesLede:
      'We do not make promises about scores. Instead, here is what we do control — and hold ourselves accountable for.',

    areasTitle: 'Three fields of education',
    areasLede:
      'The company is built around three fields, not around a single product. Each has its own development path, and each states its status plainly.',

    programsTitle: 'Programs',
    programsLede:
      'English is open for enrolment. Our other programs are under development and will be announced when they are genuinely ready.',

    coursesTitle: 'Courses open for enrolment',
    coursesLede:
      'Part of the English program, within Language Education. Every course begins with a placement assessment so you join a class matched to your current level.',

    pathTitle: 'How to begin',
    pathLede: 'Four steps, none of which asks you to decide before you have enough information.',

    directionTitle: 'Where we are heading',
    directionLede:
      'TAG was founded as an education company, not a language centre. English is the starting point because it is the clearest present need — not because it is the limit of what we intend to do.',

    resourcesTitle: 'Writing',
    resourcesLede: 'Teaching notes from our staff, written for people studying on their own.',

    ctaTitle: 'Start with a conversation',
    ctaBody:
      'The placement assessment takes 30–45 minutes and costs nothing. It tells you where you currently stand and which pathway fits — including when the honest answer is that you do not need to enrol yet.',
  },

  about: {
    title: 'About THAI ANH GIANG TAG',
    lede:
      'An education company built on the principle that teaching well matters more than advertising well.',
    positioningTitle: 'Who we are',
    approachTitle: 'Our approach to teaching',
    directionTitle: 'Where we are going',
    legalTitle: 'Company information',
  },

  programs: {
    title: 'Programs',
    lede:
      'TAG builds each program around a clearly structured pathway. A program opens for enrolment only once its teaching team and materials are ready.',
    activeHeading: 'Open for enrolment',
    plannedHeading: 'In development',
    plannedNote:
      'The programs below are still being built. We publish our direction so you can see where TAG is heading, but we are not yet accepting enrolments for them.',
    coursesInProgram: 'Courses in this program',
    noCourses: 'No courses are open in this program yet.',
    notifyMe: 'Contact us to be notified when this program opens',
  },

  course: {
    audience: 'Who it is for',
    level: 'Level',
    duration: 'Duration',
    schedule: 'Hours per week',
    classSize: 'Maximum class size',
    delivery: 'Delivery',
    tuition: 'Tuition',
    tuitionConsult: 'Discussed after your placement assessment',
    tuitionConsultNote:
      'Tuition depends on the pathway recommended after your placement assessment. All costs are stated in full before you decide to enrol.',
    objectives: 'Course objectives',
    curriculum: 'Curriculum',
    outcomes: 'On completion',
    teachers: 'Teaching team',
    faq: 'Frequently asked questions',
    relatedCourses: 'Other courses',
    scheduleLabel: 'Indicative schedule',
    prerequisites: 'Entry requirements',
    assessmentTitle: 'How progress is assessed',
    weeks: (n: number) => `${n} weeks`,
    hoursPerWeek: (n: number) => `${n} hours / week`,
    learners: (n: number) => `${n} learners`,
    delivery_inPerson: 'In person',
    delivery_online: 'Online',
    delivery_hybrid: 'Hybrid',
  },

  teachers: {
    title: 'Our teachers',
    lede:
      'TAG selects teachers on demonstrated classroom ability, not on credentials alone. Each is responsible for a specific group of learners and a specific set of skills.',
    specialties: 'Specialisms',
    credentials: 'Qualifications',
    empty: 'Teacher profiles will be published shortly.',
    philosophyTitle: 'How we select teachers',
    yearsTeaching: (n: number) => `${n} years teaching`,
    worksOn: 'Works on',
  },

  resources: {
    title: 'Learning resources',
    lede:
      'Writing from the TAG teaching team, focused on method and on the specific difficulties Vietnamese learners encounter.',
    empty: 'No articles have been published yet.',
    readingTime: (n: number) => `${n} min read`,
    publishedOn: 'Published',
    writtenBy: 'Written by',
    byTag: 'The TAG team',
    relatedTitle: 'More writing',
    contents: 'In this article',
    allCategories: 'All',
    filterLabel: 'Filter by topic',
    noneInCategory: 'No articles in this topic yet.',
    categories: {
      'learning-methods': 'Learning methods',
      'exam-preparation': 'Exam preparation',
      'study-abroad': 'Study abroad',
      'education-insights': 'Education insights',
      career: 'Guidance',
      announcements: 'Announcements',
    },
  },

  contact: {
    title: 'Contact',
    lede:
      'Call us, send an email, or use the form below. We respond during business hours, usually within one working day.',
    detailsTitle: 'Contact details',
    hoursTitle: 'Opening hours',
    addressTitle: 'Address',
    phoneLabel: 'Telephone',
    emailLabel: 'Email',
    faqTitle: 'Frequently asked questions',
  },

  consult: {
    title: 'Book a consultation and placement assessment',
    lede:
      'Fill in the form below and we will get in touch to arrange your placement assessment. It is free, takes 30–45 minutes, and carries no obligation.',
    whatHappensTitle: 'What happens next',
    steps: [
      'We call you back during business hours to confirm and arrange a time.',
      'You take a short assessment and talk with one of our teachers.',
      'We discuss the results, the recommended pathway and specific tuition costs.',
      'You can sit in on a trial lesson before deciding.',
    ],
    privacyNote:
      'Your details are used only to contact you about this enquiry. We do not share them with third parties.',
  },

  form: {
    nameLabel: 'Full name',
    namePlaceholder: 'Your name',
    phoneLabel: 'Phone number',
    phonePlaceholder: '09xx xxx xxx',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    interestLabel: 'I am interested in',
    interestPlaceholder: 'Choose a course or program',
    interestGeneral: 'Not sure yet — I would like advice',
    learnerLabel: 'Who is the learner',
    learnerSelf: 'Myself',
    learnerChild: 'My child',
    learnerOrganisation: 'Staff at my organisation',
    contactTimeLabel: 'Best time to reach you',
    contactTimeAny: 'Any time during business hours',
    contactTimeMorning: 'Morning (8:00 – 12:00)',
    contactTimeAfternoon: 'Afternoon (13:00 – 17:00)',
    contactTimeEvening: 'Evening (17:00 – 21:00)',
    messageLabel: 'What would you like to discuss',
    messagePlaceholder:
      'For example: your learning goals, when you are available to study, or a specific question you would like answered.',
    submit: 'Send enquiry',
    submitting: 'Sending…',
    successTitle: 'We have received your details',
    successBody:
      'We will be in touch during business hours, usually within one working day. If your enquiry is urgent, please call us directly on the number below.',
    successAgain: 'Submit another enquiry',
    errorTitle: 'Your enquiry could not be sent',
    errorBody: 'Something went wrong. Please try again, or contact us directly by phone.',
    errorRetry: 'Try again',
    fixErrors: 'Please check the fields marked below.',
    validation: {
      nameRequired: 'Please enter your name.',
      nameTooLong: 'That name is too long.',
      phoneRequired: 'Please enter a phone number.',
      phoneInvalid: 'That phone number does not look valid. For example: 0912 345 678.',
      emailInvalid: 'That email address does not look valid.',
      messageTooLong: 'That message is too long (2000 characters maximum).',
      rateLimited: 'Too many submissions. Please try again in a few minutes.',
      invalidValue: 'That value is not valid.',
    },
  },

  footer: {
    tagline: 'Educational Development and Services Company',
    exploreTitle: 'Explore',
    programsTitle: 'Programs',
    contactTitle: 'Contact',
    legalTitle: 'Legal information',
    businessRegistration: 'Business registration no.',
    issuedBy: 'issued by',
    taxCode: 'Tax code',
    privacy: 'Privacy policy',
    terms: 'Terms of use',
    rights: (year: number, name: string) => `© ${year} ${name}. All rights reserved.`,
  },

  notFound: {
    title: 'Page not found',
    body: 'The page you are looking for does not exist, or has moved to a different address.',
    backHome: 'Back to home',
    browsePrograms: 'Browse programs',
  },

  error: {
    title: 'Something went wrong',
    body: 'We had trouble displaying this page. Please try again.',
    retry: 'Try again',
  },

  legal: {
    privacyTitle: 'Privacy policy',
    termsTitle: 'Terms of use',
    lastUpdated: 'Last updated',
  },
}

const dictionaries: Record<Locale, Dictionary> = { vi, en }

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
