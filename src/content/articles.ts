import type { ArticleInput } from '@/lib/content/schema'

/**
 * Articles.
 *
 * These are genuine educational writing — teaching advice that stands on its
 * own merits — rather than marketing copy dressed as content. That is the only
 * kind of article that earns organic traffic and links over time.
 *
 * Body format: an array of paragraphs. A string beginning with "## " renders as
 * a section heading; everything else renders as a paragraph. This keeps
 * authoring simple without pulling in an MDX pipeline for what is currently
 * plain prose. See `docs/CONTENT.md` if you need richer formatting later.
 */
export const articles: ArticleInput[] = [
  {
    id: 'phat-am-phu-am-cuoi',
    slug: {
      vi: 'vi-sao-nguoi-viet-hay-nuot-phu-am-cuoi',
      en: 'why-vietnamese-learners-drop-final-consonants',
    },
    category: 'learning-methods',
    publishedAt: '2026-05-18',
    authorId: 'gv-nguyen-minh-anh',
    featured: true,
    provenance: 'draft',
    areaId: 'language-education',
    title: {
      vi: 'Vì sao người Việt hay nuốt phụ âm cuối, và cách sửa',
      en: 'Why Vietnamese learners drop final consonants — and how to fix it',
    },
    excerpt: {
      vi: 'Đây là lỗi phát âm phổ biến nhất ở người học Việt Nam, và nguyên nhân nằm ở cấu trúc âm tiết của chính tiếng Việt chứ không phải ở sự thiếu cố gắng.',
      en: 'This is the single most common pronunciation difficulty for Vietnamese learners, and its cause lies in the syllable structure of Vietnamese itself — not in a lack of effort.',
    },
    body: {
      vi: [
        'Nếu bạn từng được nhận xét rằng người nghe khó hiểu mình dù ngữ pháp và từ vựng đều ổn, rất có thể vấn đề nằm ở phụ âm cuối. Đây là điểm khác biệt về mặt cấu trúc giữa tiếng Việt và tiếng Anh, và nó ảnh hưởng đến gần như mọi người học Việt Nam ở giai đoạn đầu.',
        '## Nguyên nhân nằm ở cấu trúc âm tiết',
        'Tiếng Việt chỉ cho phép một số phụ âm nhất định đứng cuối âm tiết, và những phụ âm này thường không được bật hơi rõ. Trong khi đó, tiếng Anh cho phép hầu như mọi phụ âm đứng cuối, kể cả các cụm phụ âm như trong "asked" hay "texts".',
        'Khi gặp một từ như "like", bộ máy phát âm đã quen với tiếng Việt sẽ có xu hướng dừng lại ở nguyên âm và bỏ qua âm /k/. Kết quả là "like" nghe gần như "lie". Với một hai từ thì người nghe vẫn đoán được, nhưng khi lặp lại trong cả câu, người nghe phải liên tục suy đoán và cuộc hội thoại trở nên mệt mỏi.',
        '## Vì sao điều này quan trọng hơn bạn nghĩ',
        'Phụ âm cuối trong tiếng Anh mang thông tin ngữ pháp. "Walk" và "walked" chỉ khác nhau ở âm cuối. "Book" và "books" cũng vậy. Khi phụ âm cuối bị bỏ, người nghe không chỉ mất một âm — họ mất thông tin về thì và về số nhiều, tức là mất chính phần ngữ pháp mà bạn đã bỏ nhiều công để học.',
        '## Cách luyện có hiệu quả',
        'Điều đầu tiên cần chấp nhận là bạn sẽ cảm thấy mình đang nói quá rõ, gần như cường điệu. Cảm giác đó là bình thường và cần thiết. Vì thói quen cũ rất mạnh, mức "vừa đủ" theo cảm nhận của bạn thường vẫn là chưa đủ với người nghe.',
        'Hãy luyện theo cặp từ tối thiểu: đọc "lie – like", "sea – seat", "way – wait" cạnh nhau và cảm nhận sự khác biệt ở cuối từ. Ghi âm lại và nghe chính mình — đây là bước nhiều người bỏ qua, nhưng nó là bước hiệu quả nhất, vì khoảng cách giữa điều bạn nghĩ mình đã phát âm và điều thực sự phát ra thường lớn hơn dự đoán.',
        'Sau đó chuyển sang câu ngắn, rồi đến đoạn hội thoại. Mục tiêu không phải là nói chậm mãi mãi, mà là để bộ máy phát âm hình thành phản xạ mới, sau đó tốc độ sẽ tự trở lại.',
        '## Khi nào nên nhờ người sửa',
        'Tự luyện giúp bạn tiến bộ đến một mức nhất định, nhưng có một giới hạn: bạn không nghe được lỗi mà tai mình chưa phân biệt được. Đây là lúc cần một người có chuyên môn chỉ ra cụ thể âm nào đang sai và sai theo cách nào. Một vài buổi được sửa đúng trọng tâm thường có tác dụng hơn nhiều tháng tự luyện theo cảm tính.',
      ],
      en: [
        'If you have ever been told that listeners struggle to follow you even though your grammar and vocabulary are sound, the problem is very likely final consonants. This is a structural difference between Vietnamese and English, and it affects nearly every Vietnamese learner in the early stages.',
        '## The cause is syllable structure',
        'Vietnamese permits only a limited set of consonants at the end of a syllable, and those are typically unreleased. English, by contrast, allows almost any consonant in final position, including clusters such as those in "asked" or "texts".',
        'Faced with a word like "like", an articulatory system trained on Vietnamese will tend to stop at the vowel and skip the /k/. The result sounds close to "lie". For one or two words a listener can still infer the meaning, but repeated across a whole conversation it forces constant guesswork and the exchange becomes tiring.',
        '## Why this matters more than it appears',
        'Final consonants in English carry grammatical information. "Walk" and "walked" differ only at the end. So do "book" and "books". When the final consonant disappears, the listener loses more than a sound — they lose tense and number, which is to say they lose precisely the grammar you worked hard to learn.',
        '## How to practise effectively',
        'The first thing to accept is that you will feel you are over-articulating, almost to the point of exaggeration. That feeling is normal and necessary. Because the old habit is strong, what feels like "enough" to you is usually still not enough for the listener.',
        'Work with minimal pairs: read "lie – like", "sea – seat", "way – wait" side by side and feel the difference at the end of the word. Record yourself and listen back — this is the step most people skip, and it is the most effective one, because the gap between what you think you produced and what you actually produced is usually wider than expected.',
        'Then move to short sentences, and afterwards to connected speech. The aim is not to speak slowly forever, but to let the articulatory system form a new reflex; speed returns on its own once it has.',
        '## When to get help',
        'Independent practice takes you a certain distance, but there is a ceiling: you cannot hear an error your ear does not yet distinguish. That is the point at which you need someone qualified to identify which sound is wrong and in what way. A few well-targeted corrective sessions typically achieve more than months of unguided practice.',
      ],
    },
    seo: {
      vi: {
        title: 'Vì sao người Việt hay nuốt phụ âm cuối tiếng Anh và cách khắc phục',
        description:
          'Phân tích nguyên nhân người học Việt Nam thường bỏ phụ âm cuối khi nói tiếng Anh, vì sao lỗi này ảnh hưởng đến ngữ pháp, và phương pháp luyện tập hiệu quả.',
      },
      en: {
        title: 'Why Vietnamese learners drop English final consonants, and how to fix it',
        description:
          'An explanation of why Vietnamese learners omit final consonants in English, how the habit erases grammatical information, and what practice actually corrects it.',
      },
    },
  },

  {
    id: 'hoc-tu-vung-hieu-qua',
    slug: {
      vi: 'hoc-tu-vung-tieng-anh-hieu-qua',
      en: 'learning-english-vocabulary-effectively',
    },
    category: 'learning-methods',
    publishedAt: '2026-06-09',
    authorId: 'gv-le-quoc-bao',
    featured: true,
    provenance: 'draft',
    areaId: 'language-education',
    title: {
      vi: 'Học từ vựng: vì sao chép đi chép lại không hiệu quả',
      en: 'Vocabulary: why copying words out repeatedly does not work',
    },
    excerpt: {
      vi: 'Phần lớn thời gian học từ vựng bị lãng phí vào việc ôn lại những từ ta đã nhớ. Vấn đề không phải là chăm chỉ hay không, mà là thời điểm ôn tập.',
      en: 'Most vocabulary study time is wasted reviewing words we already know. The issue is not diligence but timing.',
    },
    body: {
      vi: [
        'Cách học từ vựng phổ biến nhất là viết từ mới ra vở nhiều lần, hoặc đọc lại danh sách từ trước khi đi ngủ. Cách này cho cảm giác đang học, nhưng hiệu quả thực tế thấp hơn nhiều so với công sức bỏ ra.',
        '## Vấn đề của việc đọc lại',
        'Khi bạn đọc lại một danh sách từ, não bộ nhận ra từ đó quen thuộc và kết luận rằng bạn đã biết. Nhưng nhận ra một từ khi nhìn thấy nó khác hoàn toàn với việc gọi ra được từ đó khi cần dùng. Đây là lý do nhiều người có vốn từ đọc hiểu rất tốt nhưng khi nói lại không tìm ra từ.',
        'Nói cách khác, đọc lại luyện khả năng nhận diện, trong khi điều bạn cần khi giao tiếp là khả năng truy xuất.',
        '## Truy xuất chủ động',
        'Nguyên tắc thay thế rất đơn giản: thay vì đọc lại đáp án, hãy buộc mình nhớ ra nó trước. Che phần nghĩa và tự nhắc lại. Nếu không nhớ được, khi đó mới xem đáp án.',
        'Cảm giác khi làm việc này khó chịu hơn nhiều so với đọc lại, và đó chính là dấu hiệu nó đang có tác dụng. Nỗ lực truy xuất — kể cả khi thất bại — làm cho lần ghi nhớ sau đó bền hơn đáng kể.',
        '## Ôn đúng lúc thay vì ôn nhiều',
        'Điều thứ hai là thời điểm. Ôn một từ ngay sau khi vừa học gần như không thêm giá trị, vì nó vẫn còn trong trí nhớ ngắn hạn. Ôn lại khi bạn sắp quên mới là lúc tạo ra hiệu quả lớn nhất.',
        'Trên thực tế, điều này có nghĩa là khoảng cách giữa các lần ôn nên giãn dần: một ngày, ba ngày, một tuần, hai tuần. Các ứng dụng thẻ ghi nhớ có tính năng này sẵn, nhưng bạn hoàn toàn có thể làm thủ công bằng cách chia thẻ giấy thành vài nhóm theo mức độ thuộc.',
        '## Học từ trong ngữ cảnh, không học từ đơn lẻ',
        'Một từ tiếng Anh hiếm khi tương ứng chính xác với một từ tiếng Việt. "Make" và "do" đều dịch là "làm", nhưng không thể thay thế cho nhau. Vì vậy hãy ghi lại cả cụm: không phải "make", mà "make a decision"; không phải "heavy", mà "heavy rain".',
        'Cách này vừa giúp bạn nhớ nghĩa chính xác hơn, vừa cho bạn một đơn vị có thể dùng ngay khi nói, thay vì phải tự ghép từ và mạo hiểm tạo ra cách kết hợp không tự nhiên.',
        '## Bao nhiêu từ một ngày là hợp lý',
        'Ít hơn bạn nghĩ. Mười từ mỗi ngày được ôn đúng cách và thực sự đưa vào sử dụng có giá trị hơn năm mươi từ được chép lại rồi quên trong hai tuần. Thước đo không phải là số từ đã gặp, mà là số từ bạn có thể dùng mà không cần nghĩ.',
      ],
      en: [
        'The most common approach to vocabulary is writing new words out repeatedly, or rereading a list before bed. It feels like studying, but its return is far lower than the effort invested.',
        '## The problem with rereading',
        'When you reread a list, your brain registers the word as familiar and concludes that you know it. But recognising a word on sight is quite different from producing it when you need it. This is why many learners have strong reading vocabulary yet cannot find the word when speaking.',
        'Put another way: rereading trains recognition, whereas what conversation demands is retrieval.',
        '## Active retrieval',
        'The replacement principle is simple: instead of rereading the answer, force yourself to recall it first. Cover the meaning and try to produce it. Only then check.',
        'This feels considerably more uncomfortable than rereading, and that discomfort is the signal that it is working. The effort of retrieval — even when it fails — makes the subsequent encoding markedly more durable.',
        '## Review at the right time rather than more often',
        'The second factor is timing. Reviewing a word immediately after learning it adds almost nothing, because it is still in short-term memory. Reviewing at the point where you are about to forget produces the greatest effect.',
        'In practice this means the interval between reviews should expand: one day, three days, one week, two weeks. Flashcard applications implement this automatically, but you can do it by hand by sorting paper cards into a few piles according to how well you know them.',
        '## Learn words in context, not in isolation',
        'An English word rarely maps exactly onto a Vietnamese one. "Make" and "do" both translate as "làm", yet they are not interchangeable. So record the phrase rather than the word: not "make" but "make a decision"; not "heavy" but "heavy rain".',
        'This both fixes the meaning more precisely and gives you a unit you can deploy directly in speech, instead of assembling words yourself and risking an unnatural combination.',
        '## How many words a day is reasonable',
        'Fewer than you would think. Ten words a day, reviewed properly and actually put to use, are worth more than fifty copied out and forgotten within a fortnight. The measure is not how many words you have met, but how many you can use without stopping to think.',
      ],
    },
    seo: {
      vi: {
        title: 'Cách học từ vựng tiếng Anh hiệu quả — Truy xuất chủ động và ôn tập giãn cách',
        description:
          'Vì sao chép lại và đọc lại danh sách từ ít hiệu quả, và cách áp dụng truy xuất chủ động, ôn tập giãn cách cùng học theo cụm từ để nhớ từ vựng lâu hơn.',
      },
      en: {
        title: 'How to learn English vocabulary effectively — retrieval and spaced review',
        description:
          'Why copying and rereading word lists produces weak results, and how active retrieval, spaced review and learning phrases in context make vocabulary stick.',
      },
    },
  },

  {
    id: 'ielts-writing-task-2-loi-thuong-gap',
    slug: {
      vi: 'loi-thuong-gap-ielts-writing-task-2',
      en: 'common-mistakes-ielts-writing-task-2',
    },
    category: 'exam-preparation',
    publishedAt: '2026-07-02',
    authorId: 'gv-david-carter',
    featured: false,
    provenance: 'draft',
    areaId: 'language-education',
    title: {
      vi: 'Bốn lỗi thường gặp trong IELTS Writing Task 2',
      en: 'Four recurring mistakes in IELTS Writing Task 2',
    },
    excerpt: {
      vi: 'Phần lớn bài viết bị mất điểm không phải vì tiếng Anh yếu, mà vì trả lời chưa đúng câu hỏi được đặt ra.',
      en: 'Most essays lose marks not because the English is weak, but because they do not answer the question that was actually asked.',
    },
    body: {
      vi: [
        'Sau khi chấm một số lượng lớn bài viết, có thể thấy các lỗi làm mất điểm nhiều nhất lặp lại một cách đáng ngạc nhiên. Điều đáng chú ý là hầu hết chúng không liên quan đến trình độ tiếng Anh.',
        '## Lỗi thứ nhất: không trả lời đúng câu hỏi',
        'Đề bài IELTS thường có nhiều dạng: nêu quan điểm, thảo luận hai mặt, hoặc vừa thảo luận vừa nêu quan điểm. Nhiều thí sinh đọc lướt đề, nhận ra chủ đề quen thuộc, rồi viết một bài về chủ đề đó thay vì trả lời đúng yêu cầu.',
        'Một bài viết tiếng Anh tốt nhưng trả lời sai câu hỏi sẽ bị giới hạn điểm ở tiêu chí Task Response, bất kể ngôn ngữ có tốt đến đâu. Hãy dành một phút đọc kỹ đề và gạch chân chính xác điều được hỏi.',
        '## Lỗi thứ hai: ý không được phát triển',
        'Nhiều bài liệt kê ba đến bốn ý nhưng mỗi ý chỉ có một câu. Tiêu chí chấm không thưởng cho số lượng ý — nó thưởng cho ý được phát triển đầy đủ.',
        'Hai ý được giải thích kỹ, có ví dụ cụ thể và có phần nói rõ vì sao ví dụ đó chứng minh cho lập luận, sẽ đạt điểm cao hơn bốn ý được nêu ra rồi bỏ đó.',
        '## Lỗi thứ ba: lạm dụng từ nối',
        'Nhiều thí sinh được dạy rằng từ nối làm tăng điểm mạch lạc, nên mở đầu mỗi câu bằng "Moreover", "Furthermore", "In addition". Khi mật độ quá dày, bài viết trở nên máy móc và giám khảo nhận ra ngay đây là công thức học thuộc.',
        'Mạch lạc thật sự đến từ trật tự ý hợp lý và từ việc mỗi câu nối tiếp được câu trước về mặt nội dung, chứ không đến từ số lượng từ nối.',
        '## Lỗi thứ tư: dùng từ vựng "cao cấp" sai chỗ',
        'Việc chèn những từ dài và hiếm với hy vọng gây ấn tượng thường phản tác dụng. Nếu từ được dùng sai sắc thái hoặc sai kết hợp, nó thể hiện rõ hơn là bạn chưa nắm được từ đó.',
        'Tiêu chí chấm đánh giá độ chính xác và tính tự nhiên, không đánh giá độ dài của từ. Một từ thông dụng dùng đúng luôn tốt hơn một từ hiếm dùng sai.',
        '## Một cách kiểm tra nhanh',
        'Sau khi viết xong, đọc lại đề bài rồi đọc đoạn mở bài và kết bài của mình. Nếu người đọc chỉ xem ba phần đó mà vẫn nắm được chính xác quan điểm của bạn và bạn đang trả lời câu hỏi nào, bài viết nhiều khả năng đã đi đúng hướng.',
      ],
      en: [
        'After marking a large volume of essays, the errors that cost the most marks repeat with striking regularity. What is notable is that most of them have nothing to do with level of English.',
        '## First: not answering the question asked',
        'IELTS prompts come in several forms: state a view, discuss both sides, or discuss both sides and state a view. Many candidates skim the prompt, recognise a familiar topic, and then write about that topic rather than answering what was set.',
        'A well-written essay that answers the wrong question is capped under Task Response no matter how good the language is. Spend a minute reading the prompt closely and underline exactly what is being asked.',
        '## Second: undeveloped ideas',
        'Many essays list three or four points but give each a single sentence. The marking criteria do not reward the number of ideas — they reward ideas that are developed.',
        'Two points explained properly, with a concrete example and an explicit statement of why that example supports the argument, score higher than four points raised and abandoned.',
        '## Third: overusing linking words',
        'Candidates are often taught that connectives raise the coherence score, so they begin every sentence with "Moreover", "Furthermore", "In addition". At high density the writing becomes mechanical, and an examiner recognises a memorised formula immediately.',
        'Genuine coherence comes from a sensible ordering of ideas and from each sentence following on from the last in substance — not from the quantity of connectives.',
        '## Fourth: misplaced "advanced" vocabulary',
        'Inserting long, rare words in the hope of impressing usually backfires. If a word is used with the wrong connotation or in the wrong collocation, it demonstrates more clearly that you have not mastered it.',
        'The criteria assess accuracy and naturalness, not word length. A common word used correctly always beats a rare word used incorrectly.',
        '## A quick check',
        'When you have finished, reread the prompt and then read only your introduction and conclusion. If a reader seeing just those three things would know precisely what your position is and which question you are answering, the essay is probably on track.',
      ],
    },
    seo: {
      vi: {
        title: 'Bốn lỗi thường gặp trong IELTS Writing Task 2 và cách tránh',
        description:
          'Những lỗi khiến bài IELTS Writing Task 2 mất điểm nhiều nhất: trả lời sai câu hỏi, ý không phát triển, lạm dụng từ nối và dùng từ vựng sai ngữ cảnh.',
      },
      en: {
        title: 'Four recurring mistakes in IELTS Writing Task 2 and how to avoid them',
        description:
          'The errors that cost the most marks in IELTS Writing Task 2: not answering the prompt, undeveloped ideas, overused connectives and misplaced advanced vocabulary.',
      },
    },
  },

  {
    id: 'chon-trung-tam-tieng-anh',
    slug: {
      vi: 'cach-chon-trung-tam-tieng-anh-phu-hop',
      en: 'how-to-choose-an-english-centre',
    },
    category: 'career',
    publishedAt: '2026-07-28',
    authorId: null,
    featured: false,
    provenance: 'draft',
    title: {
      vi: 'Nên hỏi gì khi chọn một trung tâm tiếng Anh',
      en: 'What to ask when choosing an English centre',
    },
    excerpt: {
      vi: 'Một vài câu hỏi cụ thể giúp phân biệt giữa nơi thực sự dạy được và nơi chỉ giỏi quảng cáo — kể cả khi câu trả lời khiến chúng tôi bất lợi.',
      en: 'A few specific questions separate a centre that can genuinely teach from one that merely advertises well — including where the honest answer does not favour us.',
    },
    body: {
      vi: [
        'Chọn một trung tâm tiếng Anh là quyết định tốn kém cả về tiền lẫn thời gian, và phần lớn thông tin bạn tiếp cận được đều do chính các trung tâm đưa ra. Dưới đây là những câu hỏi chúng tôi cho là hữu ích khi bạn đi khảo sát — bao gồm cả những câu mà câu trả lời trung thực có thể không có lợi cho chúng tôi.',
        '## Một lớp có bao nhiêu học viên?',
        'Đây là câu hỏi có sức phân biệt cao nhất, vì nó quyết định trực tiếp lượng thời gian mỗi người được nói. Trong một lớp hai mươi lăm người học chín mươi phút, thời gian nói trung bình cho mỗi học viên rất nhỏ, dù giảng viên có giỏi đến đâu.',
        'Hãy hỏi con số tối đa, không phải con số trung bình, và hỏi điều gì xảy ra khi lớp vượt quá con số đó.',
        '## Học viên được xếp lớp dựa trên cơ sở nào?',
        'Một trung tâm nghiêm túc sẽ kiểm tra trình độ trước khi xếp lớp, và bài kiểm tra đó nên bao gồm cả phần nói. Nếu việc xếp lớp chỉ dựa trên độ tuổi hoặc dựa trên lớp còn chỗ, bạn có nguy cơ ngồi trong một lớp quá dễ hoặc quá khó — cả hai đều lãng phí.',
        '## Bài viết của tôi được sửa như thế nào?',
        'Kỹ năng viết tiến bộ chậm nhất khi không có phản hồi cụ thể. Hãy hỏi ai chấm bài, phản hồi ở dạng gì, và bao lâu thì nhận lại. "Giảng viên sẽ sửa" là câu trả lời chưa đủ; hãy đề nghị được xem một bài đã chấm ẩn danh.',
        '## Nếu tôi nghỉ buổi học thì sao?',
        'Câu trả lời cho thấy trung tâm vận hành có tổ chức đến mức nào. Có nội dung buổi học được ghi lại không? Có ca học bù không? Chính sách rõ ràng là dấu hiệu của một hệ thống được thiết kế, chứ không phải xử lý theo từng trường hợp.',
        '## Trung tâm có cam kết đầu ra không?',
        'Đây là câu hỏi nên đặt ngược lại. Một cam kết điểm số chắc chắn nghe rất yên tâm, nhưng kết quả học phụ thuộc phần lớn vào thời gian tự học và mức độ đều đặn của chính bạn — những yếu tố không trung tâm nào kiểm soát được.',
        'Chúng tôi cho rằng một nơi sẵn sàng nói rõ điều này đáng tin hơn một nơi hứa hẹn con số cụ thể. Nếu có cam kết, hãy đọc kỹ điều kiện đi kèm: thường sẽ có yêu cầu về tỷ lệ chuyên cần và bài tập mà nếu không đạt thì cam kết không còn hiệu lực.',
        '## Tôi có được học thử không?',
        'Không có mô tả nào trên website thay thế được việc ngồi trong lớp bốn mươi lăm phút. Bạn sẽ biết ngay nhịp độ có phù hợp không, giảng viên có sửa lỗi không, và những học viên khác có ở trình độ gần với mình không.',
        'Nếu một trung tâm không cho học thử, đó là thông tin đáng lưu ý.',
        '## Một lưu ý cuối',
        'Trung tâm phù hợp nhất không phải trung tâm nổi tiếng nhất, mà là nơi có lịch học bạn theo được đều đặn, mức học phí bạn duy trì được đến hết lộ trình, và cách dạy khiến bạn muốn quay lại vào tuần sau. Sự đều đặn quyết định kết quả nhiều hơn bất kỳ yếu tố nào khác.',
      ],
      en: [
        'Choosing an English centre is an expensive decision in both money and time, and most of the information available to you is produced by the centres themselves. Below are the questions we think are worth asking when you visit — including the ones where an honest answer may not favour us.',
        '## How many learners are in a class?',
        'This is the most discriminating question, because it directly determines how much time each person gets to speak. In a class of twenty-five running ninety minutes, average speaking time per learner is very small no matter how good the teacher is.',
        'Ask for the maximum, not the average, and ask what happens when a class exceeds it.',
        '## On what basis are learners placed?',
        'A serious centre assesses level before placement, and that assessment should include a spoken component. If placement is based on age alone, or on which class has space, you risk sitting in a class that is too easy or too hard — both of which waste your time.',
        '## How is my writing corrected?',
        'Writing improves most slowly without specific feedback. Ask who marks the work, in what form the feedback comes, and how long it takes to be returned. "The teacher will correct it" is not a sufficient answer; ask to see an anonymised marked script.',
        '## What happens if I miss a class?',
        'The answer reveals how well organised the centre is. Is the session content recorded? Is there a make-up option? A clear policy indicates a designed system rather than case-by-case improvisation.',
        '## Do you guarantee results?',
        'This one is worth turning around. A firm score guarantee sounds reassuring, but outcomes depend largely on your own independent study time and consistency — factors no centre controls.',
        'We think a place willing to say so plainly is more trustworthy than one promising a specific number. Where a guarantee does exist, read the attached conditions closely: there are usually attendance and homework thresholds, and falling below them voids it.',
        '## Can I attend a trial lesson?',
        'No description on a website substitutes for forty-five minutes sitting in the room. You will know quickly whether the pace suits you, whether the teacher actually corrects errors, and whether the other learners are near your level.',
        'If a centre will not offer a trial, that is itself informative.',
        '## A closing note',
        'The best centre is not the best-known one. It is the one whose schedule you can keep consistently, whose fees you can sustain to the end of the pathway, and whose teaching makes you want to come back next week. Consistency determines outcomes more than any other single factor.',
      ],
    },
    seo: {
      vi: {
        title: 'Nên hỏi gì khi chọn trung tâm tiếng Anh — 6 câu hỏi quan trọng',
        description:
          'Sáu câu hỏi cụ thể giúp bạn đánh giá một trung tâm tiếng Anh: sĩ số lớp, cách xếp lớp, cách chấm bài viết, chính sách nghỉ học, cam kết đầu ra và học thử.',
      },
      en: {
        title: 'What to ask when choosing an English centre — six questions that matter',
        description:
          'Six specific questions for assessing an English centre: class size, placement method, how writing is marked, missed-class policy, result guarantees and trial lessons.',
      },
    },
  },

  {
    id: 'du-hoc-bat-dau-tu-dau',
    slug: {
      vi: 'chuan-bi-du-hoc-nen-bat-dau-tu-dau',
      en: 'where-study-abroad-preparation-should-start',
    },
    category: 'study-abroad',
    publishedAt: '2026-08-04',
    authorId: 'gv-vu-khanh-linh',
    featured: true,
    provenance: 'draft',
    areaId: 'study-abroad',
    title: {
      vi: 'Chuẩn bị du học nên bắt đầu từ đâu, và vì sao không phải từ danh sách trường',
      en: 'Where study-abroad preparation should start — and why it is not a school list',
    },
    excerpt: {
      vi: 'Phần lớn gia đình bắt đầu bằng câu hỏi "nên đi nước nào". Đó là câu hỏi đúng, nhưng đặt quá sớm.',
      en: 'Most families begin by asking which country to choose. It is the right question, asked too early.',
    },
    body: {
      vi: [
        'Trong các buổi trao đổi với phụ huynh, câu hỏi đầu tiên gần như luôn là: nên cho con đi nước nào. Đó là câu hỏi hợp lý, nhưng nếu trả lời ngay, mọi quyết định sau đó sẽ được xây trên một nền không chắc.',
        '## Câu hỏi nên đặt trước',
        'Trước khi bàn đến quốc gia, có ba điều cần biết rõ: học viên hiện đang ở đâu về mặt ngôn ngữ, nền tảng học thuật có đủ để theo chương trình mục tiêu hay không, và em có sẵn sàng cho việc sống độc lập chưa.',
        'Ba câu hỏi này nghe có vẻ hiển nhiên, nhưng chúng thường bị bỏ qua vì câu trả lời có thể không dễ chịu. Một học sinh có học bạ tốt ở Việt Nam vẫn có thể chưa sẵn sàng cho việc đọc 80 trang mỗi tuần bằng tiếng Anh.',
        '## Vì sao thứ tự này quan trọng',
        'Nếu chọn quốc gia trước, gia đình sẽ tìm cách làm cho học viên khớp với lựa chọn đó — thường bằng cách rút ngắn thời gian chuẩn bị hoặc chọn chương trình có yêu cầu đầu vào thấp hơn thay vì chương trình phù hợp hơn.',
        'Nếu đánh giá năng lực trước, lựa chọn quốc gia trở thành hệ quả tự nhiên. Một học viên cần thêm 18 tháng để đạt yêu cầu ngôn ngữ sẽ có danh sách lựa chọn khác hẳn so với học viên đã đạt.',
        '## Khoảng thời gian thực tế',
        'Một lộ trình hợp lý cần khoảng 18 đến 24 tháng. Khoảng thời gian đó không dành cho hồ sơ — hồ sơ thường mất vài tuần. Nó dành cho việc nâng trình độ ngôn ngữ lên mức đủ để học, xây dựng kết quả học thuật ổn định, và tích luỹ hoạt động có ý nghĩa thật.',
        'Gia đình bắt đầu ba tháng trước hạn nộp thường phải chọn theo những gì còn khả thi, thay vì theo những gì phù hợp nhất.',
        '## Một lưu ý về chi phí',
        'Nhiều gia đình tính đủ học phí nhưng đánh giá thấp sinh hoạt phí, và gặp khó khăn từ năm thứ hai. Hãy dựng bảng chi phí đầy đủ theo từng năm — học phí, sinh hoạt, bảo hiểm, đi lại và một khoản dự phòng — trước khi cam kết bất cứ điều gì.',
      ],
      en: [
        'In conversations with parents, the first question is almost always which country to choose. It is a reasonable question, but answering it immediately builds every later decision on unstable ground.',
        '## The questions that come first',
        'Before discussing a country, three things need to be clear: where the student currently stands linguistically, whether their academic grounding is sufficient for the target program, and whether they are ready to live independently.',
        'These sound obvious, but they are routinely skipped because the answers can be uncomfortable. A student with strong school results in Vietnam may still not be ready to read 80 pages a week in English.',
        '## Why the order matters',
        'Choose the country first, and the family starts fitting the student to that choice — usually by compressing preparation time or picking a program with lower entry requirements rather than a better fit.',
        'Assess readiness first, and the country becomes a consequence. A student who needs another 18 months to reach the language requirement has a genuinely different shortlist from one who has already met it.',
        '## A realistic timeframe',
        'A sensible pathway needs roughly 18 to 24 months. That time is not for the application — paperwork usually takes weeks. It is for raising language ability to the level needed to actually study, building a consistent academic record, and accumulating activities that mean something.',
        'A family starting three months before the deadline is usually choosing from what remains feasible rather than what fits best.',
        '## A note on cost',
        'Many families budget tuition accurately but underestimate living costs, and run into difficulty in the second year. Build a full year-by-year picture — tuition, living, insurance, travel and a contingency — before committing to anything.',
      ],
    },
    seo: {
      vi: {
        title: 'Chuẩn bị du học nên bắt đầu từ đâu — Đánh giá năng lực trước khi chọn trường',
        description:
          'Vì sao việc chuẩn bị du học nên bắt đầu từ đánh giá năng lực ngôn ngữ và học thuật thay vì từ danh sách trường, và khoảng thời gian chuẩn bị thực tế cần thiết.',
      },
      en: {
        title: 'Where study-abroad preparation should start — readiness before destination',
        description:
          'Why study-abroad preparation should begin with an assessment of language and academic readiness rather than a school list, and how much preparation time is realistically needed.',
      },
    },
  },

  {
    id: 'hoc-tieng-trung-loi-the',
    slug: {
      vi: 'nguoi-viet-hoc-tieng-trung-loi-the-va-kho-khan',
      en: 'vietnamese-learners-of-chinese-advantages-and-difficulties',
    },
    category: 'learning-methods',
    publishedAt: '2026-08-19',
    authorId: 'gv-pham-hai-yen',
    featured: false,
    provenance: 'draft',
    areaId: 'language-education',
    title: {
      vi: 'Người Việt học tiếng Trung: lợi thế lớn và hai khó khăn thật',
      en: 'Vietnamese learners of Chinese: one large advantage and two real difficulties',
    },
    excerpt: {
      vi: 'Vốn từ Hán Việt là một lợi thế bị đánh giá thấp. Nhưng thanh điệu và chữ Hán đòi hỏi chiến lược riêng.',
      en: 'The Sino-Vietnamese vocabulary layer is an underrated advantage. But tones and characters each demand their own strategy.',
    },
    body: {
      vi: [
        'Người Việt học tiếng Trung có một lợi thế mà người học phương Tây không có, và một khó khăn mà họ thường chủ quan.',
        '## Lợi thế: bạn đã biết hàng nghìn khái niệm',
        'Một tỷ lệ lớn từ vựng tiếng Việt có gốc Hán. "Quốc gia", "phát triển", "giáo dục", "kinh tế" — tất cả đều tương ứng trực tiếp với từ tiếng Trung, chỉ khác cách phát âm và chữ viết.',
        'Điều này có nghĩa là bạn không học khái niệm mới, bạn học một cách gọi mới cho khái niệm đã biết. Tốc độ mở rộng vốn từ vì thế nhanh hơn đáng kể so với khi học tiếng Anh.',
        '## Khó khăn thứ nhất: thanh điệu không trùng nhau',
        'Tiếng Việt có thanh điệu, nên nhiều người cho rằng phần này sẽ dễ. Đúng là dễ hơn so với người nói tiếng Anh, nhưng có một cái bẫy: bộ thanh của hai ngôn ngữ không tương ứng.',
        'Người học thường vô thức chuyển thanh tiếng Việt gần nhất sang tiếng Trung, tạo ra âm gần đúng nhưng không đúng. Vì nghe "gần giống", lỗi này rất khó tự phát hiện và có thể tồn tại nhiều năm.',
        '## Khó khăn thứ hai: chữ Hán',
        'Chữ Hán không cho biết cách phát âm, nên không thể áp dụng chiến lược ghép vần như với bảng chữ cái. Học thuộc từng chữ riêng lẻ là cách chậm nhất.',
        'Cách hiệu quả hơn là học theo bộ thủ — các thành phần lặp lại tạo nên chữ. Khi nhận ra bộ thủ, một chữ mới không còn là hình vẽ ngẫu nhiên mà là tổ hợp của những phần đã biết.',
      ],
      en: [
        'Vietnamese learners of Chinese have one advantage Western learners do not, and one difficulty they tend to be complacent about.',
        '## The advantage: you already know thousands of concepts',
        'A large share of Vietnamese vocabulary has Chinese roots. "Quốc gia", "phát triển", "giáo dục", "kinh tế" all map directly onto Chinese words, differing only in pronunciation and script.',
        'That means you are not learning new concepts, you are learning new labels for concepts you already hold. Vocabulary growth is consequently much faster than in English.',
        '## First difficulty: the tone systems do not align',
        'Vietnamese is tonal, so many learners assume this part will be easy. It is easier than for English speakers, but there is a trap: the two tone inventories do not correspond.',
        'Learners unconsciously substitute the nearest Vietnamese tone, producing something close but not correct. Because it sounds "nearly right", the error is very hard to self-diagnose and can persist for years.',
        '## Second difficulty: characters',
        'Characters do not encode pronunciation, so no sounding-out strategy transfers from an alphabet. Memorising each one in isolation is the slowest possible approach.',
        'The more effective route is learning by radical — the recurring components characters are built from. Once radicals are recognisable, a new character stops being an arbitrary shape and becomes a combination of known parts.',
      ],
    },
    seo: {
      vi: {
        title: 'Người Việt học tiếng Trung — Lợi thế từ Hán Việt và hai khó khăn chính',
        description:
          'Vì sao người Việt có lợi thế lớn về từ vựng khi học tiếng Trung, và hai khó khăn thật sự cần chiến lược riêng: thanh điệu và chữ Hán.',
      },
      en: {
        title: 'Vietnamese learners of Chinese — the vocabulary advantage and two real difficulties',
        description:
          'Why Vietnamese speakers have a substantial vocabulary advantage in Chinese, and the two difficulties that need their own strategy: tone systems and characters.',
      },
    },
  },

  {
    id: 'dao-tao-doanh-nghiep-that-bai',
    slug: {
      vi: 'vi-sao-dao-tao-tieng-anh-tai-doanh-nghiep-thuong-that-bai',
      en: 'why-corporate-english-training-usually-fails',
    },
    category: 'education-insights',
    publishedAt: '2026-09-02',
    authorId: 'gv-do-thanh-tung',
    featured: false,
    provenance: 'draft',
    areaId: 'educational-development',
    title: {
      vi: 'Vì sao đào tạo tiếng Anh tại doanh nghiệp thường thất bại',
      en: 'Why corporate English training usually fails',
    },
    excerpt: {
      vi: 'Không phải vì nhân sự lười, mà vì chương trình được thiết kế cho lớp học chứ không cho công việc.',
      en: 'Not because staff are unmotivated, but because the program is designed for a classroom rather than for the job.',
    },
    body: {
      vi: [
        'Mô hình lặp lại khá giống nhau giữa các tổ chức: đầu tư một khoản đáng kể, nhân sự hào hứng trong tháng đầu, tỷ lệ tham gia giảm dần, và sau sáu tháng bộ phận nhân sự chỉ còn một chỉ số để báo cáo là tỷ lệ chuyên cần.',
        '## Nguyên nhân thứ nhất: xếp lớp theo phòng ban',
        'Việc gom nhân sự cùng phòng vào một lớp thuận tiện về mặt hành chính nhưng phá hỏng hiệu quả giảng dạy. Trong một lớp có cả người ở trình độ A1 và B2, giảng viên buộc phải dạy ở mức trung bình — quá nhanh với nhóm này và quá chậm với nhóm kia.',
        '## Nguyên nhân thứ hai: nội dung tổng quát',
        'Giáo trình tiếng Anh tổng quát dạy về đặt phòng khách sạn và mô tả kỳ nghỉ. Nhân sự cần viết email cho đối tác, đọc tài liệu kỹ thuật và trình bày báo cáo. Khoảng cách giữa hai điều này khiến việc học trở nên khó biện minh khi công việc bận.',
        '## Nguyên nhân thứ ba: không đo được tiến bộ',
        'Nếu chỉ số duy nhất là tỷ lệ chuyên cần, không ai biết chương trình có hiệu quả hay không. Điều cần đo là năng lực theo kỹ năng cụ thể, so với mốc ban đầu.',
        '## Điều gì thay đổi được',
        'Ba điều chỉnh: kiểm tra trình độ đầu vào và xếp lớp theo kết quả; xây dựng nội dung từ tình huống công việc thật của chính tổ chức đó; và báo cáo tiến bộ theo kỹ năng thay vì theo số buổi.',
        'Không điều nào trong ba điều này phức tạp. Chúng chỉ đòi hỏi giai đoạn khảo sát trước khi bắt đầu dạy — phần thường bị bỏ qua vì nó làm chậm việc ký hợp đồng.',
      ],
      en: [
        'The pattern is remarkably consistent across organisations: a significant investment, enthusiasm in month one, declining attendance, and six months later a single metric for HR to report — attendance.',
        '## First cause: grouping by department',
        'Putting a whole department in one class is administratively convenient and pedagogically destructive. With A1 and B2 learners in the same room, the teacher must pitch to the middle — too fast for one group, too slow for the other.',
        '## Second cause: generic content',
        'General English coursebooks cover hotel bookings and describing holidays. Staff need to write to partners, read technical documentation and present reports. The gap between the two makes the training hard to justify when work gets busy.',
        '## Third cause: progress is not measured',
        'If attendance is the only metric, nobody knows whether the program works. What needs measuring is ability by specific skill, against a baseline.',
        '## What changes the outcome',
        'Three adjustments: assess and group by level; build content from that organisation’s real work scenarios; and report progress by skill rather than by sessions attended.',
        'None of these is complicated. They simply require an assessment phase before teaching begins — the part most often skipped because it delays signing.',
      ],
    },
    seo: {
      vi: {
        title: 'Vì sao đào tạo tiếng Anh tại doanh nghiệp thường thất bại — Ba nguyên nhân',
        description:
          'Ba nguyên nhân khiến chương trình đào tạo tiếng Anh tại doanh nghiệp không hiệu quả: xếp lớp theo phòng ban, nội dung tổng quát và không đo được tiến bộ.',
      },
      en: {
        title: 'Why corporate English training usually fails — three causes',
        description:
          'Three reasons corporate English programs underdeliver: grouping by department, generic content, and measuring attendance instead of progress.',
      },
    },
  },

  {
    id: 'muc-tieu-hoc-thuc-te',
    slug: {
      vi: 'dat-muc-tieu-hoc-ngon-ngu-thuc-te',
      en: 'setting-realistic-language-learning-goals',
    },
    category: 'education-insights',
    publishedAt: '2026-09-15',
    authorId: null,
    featured: false,
    provenance: 'draft',
    title: {
      vi: 'Mục tiêu học ngôn ngữ thực tế trông như thế nào',
      en: 'What a realistic language learning goal looks like',
    },
    excerpt: {
      vi: 'Một mục tiêu tốt có thời hạn, đo được, và tính đến thời gian bạn thực sự có — không phải thời gian bạn hy vọng sẽ có.',
      en: 'A good goal has a deadline, is measurable, and accounts for the time you actually have — not the time you hope to have.',
    },
    body: {
      vi: [
        '"Tôi muốn giỏi tiếng Anh" không phải là một mục tiêu. Nó là một mong muốn, và mong muốn không có mốc để biết mình đang đi đúng hướng hay không.',
        '## Ba yếu tố của một mục tiêu dùng được',
        'Thứ nhất, nó mô tả một năng lực cụ thể: "trình bày cập nhật dự án trong năm phút mà không cần đọc kịch bản" thay vì "nói tốt hơn".',
        'Thứ hai, nó có thời hạn. Không có thời hạn thì không có cách nào biết mình đang chậm.',
        'Thứ ba — và đây là phần hay bị bỏ qua — nó tính đến thời gian thực tế bạn có mỗi tuần, không phải thời gian bạn dự định sẽ có sau khi công việc bớt bận.',
        '## Về khoảng thời gian',
        'Tiến từ một bậc CEFR lên bậc kế tiếp thường cần từ 150 đến 200 giờ học có hướng dẫn, và con số này tăng dần ở các bậc cao hơn. Với ba giờ mỗi tuần, đó là khoảng một năm cho một bậc.',
        'Con số này không hấp dẫn để quảng cáo, nhưng biết nó từ đầu giúp bạn đặt mục tiêu mình có thể đạt được, thay vì bỏ cuộc sau ba tháng vì không thấy tiến bộ như kỳ vọng.',
      ],
      en: [
        '"I want to be good at English" is not a goal. It is a wish, and a wish gives you no checkpoint for knowing whether you are on track.',
        '## Three properties of a usable goal',
        'First, it describes a specific capability: "deliver a five-minute project update without reading from a script", not "speak better".',
        'Second, it has a deadline. Without one there is no way to know you are behind.',
        'Third — and this is the part usually skipped — it accounts for the hours you genuinely have each week, not the hours you intend to have once work calms down.',
        '## On timeframes',
        'Moving from one CEFR band to the next typically takes 150 to 200 hours of guided study, and that figure rises at higher bands. At three hours a week, that is roughly a year per band.',
        'It is not an appealing number to advertise, but knowing it upfront lets you set a goal you can actually reach, instead of quitting after three months because progress did not match expectation.',
      ],
    },
    seo: {
      vi: {
        title: 'Đặt mục tiêu học ngôn ngữ thực tế — Ba yếu tố cần có',
        description:
          'Một mục tiêu học ngôn ngữ dùng được cần mô tả năng lực cụ thể, có thời hạn và tính đến thời gian thực tế bạn có mỗi tuần.',
      },
      en: {
        title: 'Setting realistic language learning goals — three properties',
        description:
          'A usable language goal describes a specific capability, has a deadline, and accounts for the study hours you genuinely have each week.',
      },
    },
  },
]
