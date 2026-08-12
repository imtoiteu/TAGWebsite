import type { DestinationInput } from '@/lib/content/schema'

/**
 * ⚠️  DEMO REFERENCE DATA — VERIFY BEFORE PUBLISHING
 *
 * Indicative study-abroad reference information, included so the Study Abroad
 * section is a genuinely useful page rather than a "coming soon" placeholder.
 *
 * Every entry is DESCRIPTIVE, never promissory. There is deliberately no
 * mention of partner universities, representation, guaranteed admission,
 * scholarship outcomes or success rates — TAG has none of those, and claiming
 * them would be a false statement to families making a major financial
 * decision.
 *
 * Cost and requirement figures are broad public ranges that change yearly and
 * MUST be checked against current official sources before launch. The UI
 * displays a caveat alongside them.
 */
export const destinations: DestinationInput[] = [
  {
    id: 'australia',
    countryCode: 'AU',
    provenance: 'demo',
    provenanceNote: 'Costs and requirements are indicative public ranges; verify against current official sources.',
    name: { vi: 'Úc', en: 'Australia' },
    summary: {
      vi: 'Điểm đến phổ biến với sinh viên Việt Nam nhờ hệ thống đại học ổn định, chính sách làm thêm rõ ràng và cộng đồng người Việt lớn ở các thành phố chính.',
      en: 'A common destination for Vietnamese students, with a stable university system, clear part-time work rules and large Vietnamese communities in the main cities.',
    },
    languageRequirement: { vi: 'IELTS 6.0 – 6.5 cho bậc đại học', en: 'IELTS 6.0 – 6.5 for undergraduate entry' },
    indicativeCost: {
      vi: 'Khoảng 30.000 – 50.000 AUD mỗi năm, gồm học phí và sinh hoạt phí',
      en: 'Roughly AUD 30,000 – 50,000 per year, including tuition and living costs',
    },
    intakes: { vi: ['Tháng 2', 'Tháng 7'], en: ['February', 'July'] },
    suitsLearners: {
      vi: [
        'Học viên muốn môi trường học tập nói tiếng Anh với hỗ trợ sinh viên quốc tế tốt',
        'Gia đình ưu tiên sự ổn định về chính sách và tính minh bạch của quy trình',
      ],
      en: [
        'Students wanting an English-speaking environment with strong international student support',
        'Families prioritising policy stability and process transparency',
      ],
    },
  },
  {
    id: 'canada',
    countryCode: 'CA',
    provenance: 'demo',
    provenanceNote: 'Costs and requirements are indicative public ranges; verify against current official sources.',
    name: { vi: 'Canada', en: 'Canada' },
    summary: {
      vi: 'Chi phí thường thấp hơn Úc và Anh ở nhiều chương trình, với hệ thống cao đẳng nghề mạnh bên cạnh các đại học nghiên cứu.',
      en: 'Often lower cost than Australia or the UK across many programs, with a strong college sector alongside research universities.',
    },
    languageRequirement: { vi: 'IELTS 6.0 – 6.5 cho bậc đại học', en: 'IELTS 6.0 – 6.5 for undergraduate entry' },
    indicativeCost: {
      vi: 'Khoảng 25.000 – 45.000 CAD mỗi năm, gồm học phí và sinh hoạt phí',
      en: 'Roughly CAD 25,000 – 45,000 per year, including tuition and living costs',
    },
    intakes: { vi: ['Tháng 1', 'Tháng 9'], en: ['January', 'September'] },
    suitsLearners: {
      vi: [
        'Học viên cân nhắc cả hướng đại học và cao đẳng nghề định hướng việc làm',
        'Gia đình cần cân đối giữa chất lượng đào tạo và chi phí',
      ],
      en: [
        'Students weighing both university and employment-oriented college pathways',
        'Families balancing quality against cost',
      ],
    },
  },
  {
    id: 'united-kingdom',
    countryCode: 'GB',
    provenance: 'demo',
    provenanceNote: 'Costs and requirements are indicative public ranges; verify against current official sources.',
    name: { vi: 'Anh Quốc', en: 'United Kingdom' },
    summary: {
      vi: 'Chương trình đại học thường ngắn hơn (3 năm) và thạc sĩ một năm, phù hợp với học viên muốn rút ngắn thời gian và chi phí tổng thể.',
      en: 'Undergraduate degrees are typically shorter (three years) and master’s programs one year, which suits students wanting to compress overall time and cost.',
    },
    languageRequirement: { vi: 'IELTS 6.0 – 7.0 tuỳ chương trình', en: 'IELTS 6.0 – 7.0 depending on program' },
    indicativeCost: {
      vi: 'Khoảng 25.000 – 45.000 GBP mỗi năm, gồm học phí và sinh hoạt phí',
      en: 'Roughly GBP 25,000 – 45,000 per year, including tuition and living costs',
    },
    intakes: { vi: ['Tháng 9', 'Tháng 1 (một số chương trình)'], en: ['September', 'January (some programs)'] },
    suitsLearners: {
      vi: [
        'Học viên đã xác định rõ ngành học, vì chương trình Anh chuyên sâu sớm',
        'Người học thạc sĩ muốn hoàn thành trong một năm',
      ],
      en: [
        'Students with a clear subject choice, since UK degrees specialise early',
        'Master’s candidates wanting to finish within a year',
      ],
    },
  },
  {
    id: 'china-taiwan',
    countryCode: 'CN',
    provenance: 'demo',
    provenanceNote: 'Costs and requirements are indicative public ranges; verify against current official sources.',
    name: { vi: 'Trung Quốc và Đài Loan', en: 'China and Taiwan' },
    summary: {
      vi: 'Chi phí thấp hơn đáng kể so với các điểm đến nói tiếng Anh, với nhiều chương trình học bổng chính phủ. Yêu cầu HSK thay vì IELTS ở phần lớn chương trình dạy bằng tiếng Trung.',
      en: 'Substantially lower cost than English-speaking destinations, with a range of government scholarship programs. Chinese-taught programs require HSK rather than IELTS.',
    },
    languageRequirement: {
      vi: 'HSK 4 – 5 cho chương trình dạy bằng tiếng Trung; một số chương trình dạy bằng tiếng Anh yêu cầu IELTS',
      en: 'HSK 4 – 5 for Chinese-taught programs; some English-taught programs require IELTS',
    },
    indicativeCost: {
      vi: 'Khoảng 5.000 – 15.000 USD mỗi năm, gồm học phí và sinh hoạt phí',
      en: 'Roughly USD 5,000 – 15,000 per year, including tuition and living costs',
    },
    intakes: { vi: ['Tháng 9', 'Tháng 3 (một số chương trình)'], en: ['September', 'March (some programs)'] },
    suitsLearners: {
      vi: [
        'Học viên đang học tiếng Trung và muốn tận dụng năng lực ngôn ngữ đó',
        'Gia đình cần phương án chi phí thấp hơn đáng kể so với các nước nói tiếng Anh',
      ],
      en: [
        'Students already learning Chinese who want to build on that ability',
        'Families needing a substantially lower-cost option than English-speaking countries',
      ],
    },
  },
]
