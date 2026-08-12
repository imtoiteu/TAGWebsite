import type { PathwayInput } from '@/lib/content/schema'

/**
 * Learning pathways — an ordered progression through levels.
 *
 * Separate from Course because a pathway describes stages that may not map to a
 * bookable course. C1 is a real rung on the English ladder but TAG does not
 * teach it yet, and showing that honestly is more useful than hiding it.
 *
 * `framework` keeps the vocabulary correct per language: English uses CEFR,
 * Chinese uses HSK. A future Japanese program would use JLPT without either
 * needing to change.
 */
export const pathways: PathwayInput[] = [
  {
    id: 'english-cefr',
    programId: 'english',
    framework: 'CEFR',
    provenance: 'draft',
    name: { vi: 'Lộ trình tiếng Anh theo CEFR', en: 'English pathway (CEFR)' },
    intro: {
      vi: 'Khung tham chiếu châu Âu mô tả năng lực theo những gì người học làm được, không theo số giờ đã học. Buổi kiểm tra trình độ xác định bạn đang ở bậc nào và nên bắt đầu từ đâu.',
      en: 'The Common European Framework describes ability by what a learner can do, not by hours studied. The placement assessment establishes which band you are at and where to begin.',
    },
    stages: [
      {
        code: 'A1',
        name: { vi: 'Khởi đầu', en: 'Beginner' },
        canDo: {
          vi: 'Giới thiệu bản thân, hỏi và trả lời thông tin cá nhân đơn giản, hiểu câu nói chậm và rõ ràng.',
          en: 'Introduce yourself, ask and answer simple personal questions, and understand slow, clear speech.',
        },
        typicalDuration: { vi: '3–4 tháng', en: '3–4 months' },
        offered: true,
      },
      {
        code: 'A2',
        name: { vi: 'Sơ cấp', en: 'Elementary' },
        canDo: {
          vi: 'Trao đổi trong các tình huống quen thuộc hằng ngày, mô tả thói quen, nhu cầu và trải nghiệm gần đây.',
          en: 'Communicate in routine everyday situations, and describe habits, needs and recent experiences.',
        },
        typicalDuration: { vi: '4–5 tháng', en: '4–5 months' },
        offered: true,
        courseId: 'english-communication',
      },
      {
        code: 'B1',
        name: { vi: 'Trung cấp', en: 'Intermediate' },
        canDo: {
          vi: 'Xử lý phần lớn tình huống khi đi lại, trình bày ý kiến và lý do, kể lại sự việc một cách mạch lạc.',
          en: 'Handle most situations while travelling, express and justify an opinion, and narrate events coherently.',
        },
        typicalDuration: { vi: '5–6 tháng', en: '5–6 months' },
        offered: true,
        courseId: 'english-communication',
      },
      {
        code: 'B2',
        name: { vi: 'Trung cao cấp', en: 'Upper intermediate' },
        canDo: {
          vi: 'Theo được thảo luận chuyên môn trong lĩnh vực quen thuộc, viết văn bản rõ ràng có lập luận, giao tiếp tương đối trôi chảy với người bản ngữ.',
          en: 'Follow professional discussion in a familiar field, write clear argued text, and interact with reasonable fluency with native speakers.',
        },
        typicalDuration: { vi: '6–8 tháng', en: '6–8 months' },
        offered: true,
        courseId: 'business-english',
      },
      {
        code: 'C1',
        name: { vi: 'Cao cấp', en: 'Advanced' },
        canDo: {
          vi: 'Sử dụng ngôn ngữ linh hoạt và hiệu quả trong môi trường học thuật và nghề nghiệp, hiểu được hàm ý và sắc thái.',
          en: 'Use language flexibly and effectively in academic and professional settings, grasping implicit meaning and nuance.',
        },
        offered: false,
      },
    ],
  },

  {
    id: 'chinese-hsk',
    programId: 'chinese',
    framework: 'HSK',
    provenance: 'demo',
    provenanceNote: 'HSK stage durations are illustrative. Confirm against the actual Chinese curriculum plan.',
    name: { vi: 'Lộ trình tiếng Trung theo HSK', en: 'Chinese pathway (HSK)' },
    intro: {
      vi: 'HSK là khung năng lực tiếng Trung được công nhận rộng rãi, chia theo sáu bậc. Với người Việt, tốc độ tiến bộ ở phần từ vựng thường nhanh hơn dự kiến nhờ lớp từ Hán Việt.',
      en: 'HSK is the widely recognised Chinese proficiency framework, across six levels. For Vietnamese learners, vocabulary progress is often faster than expected thanks to the Sino-Vietnamese layer.',
    },
    stages: [
      {
        code: 'HSK 1',
        name: { vi: 'Nhập môn', en: 'Introductory' },
        canDo: {
          vi: 'Nhận biết và sử dụng khoảng 150 từ thông dụng, chào hỏi và trao đổi thông tin cá nhân cơ bản bằng pinyin và chữ Hán đơn giản.',
          en: 'Recognise and use around 150 common words, and exchange basic personal information using pinyin and simple characters.',
        },
        typicalDuration: { vi: '2–3 tháng', en: '2–3 months' },
        offered: false,
      },
      {
        code: 'HSK 2',
        name: { vi: 'Cơ bản', en: 'Basic' },
        canDo: {
          vi: 'Giao tiếp trong tình huống quen thuộc hằng ngày, đọc được câu ngắn viết bằng chữ Hán thông dụng.',
          en: 'Communicate in familiar everyday situations and read short sentences in common characters.',
        },
        typicalDuration: { vi: '3–4 tháng', en: '3–4 months' },
        offered: false,
      },
      {
        code: 'HSK 3',
        name: { vi: 'Trung cấp', en: 'Intermediate' },
        canDo: {
          vi: 'Xử lý phần lớn tình huống khi sinh sống, học tập và làm việc tại môi trường nói tiếng Trung.',
          en: 'Handle most situations encountered while living, studying or working in a Chinese-speaking environment.',
        },
        typicalDuration: { vi: '5–6 tháng', en: '5–6 months' },
        offered: false,
      },
      {
        code: 'HSK 4',
        name: { vi: 'Trung cao cấp', en: 'Upper intermediate' },
        canDo: {
          vi: 'Thảo luận tương đối rộng về nhiều chủ đề, giao tiếp trôi chảy với người bản ngữ trong công việc.',
          en: 'Discuss a relatively wide range of topics and communicate fluently with native speakers at work.',
        },
        typicalDuration: { vi: '6–8 tháng', en: '6–8 months' },
        offered: false,
      },
    ],
  },
]
