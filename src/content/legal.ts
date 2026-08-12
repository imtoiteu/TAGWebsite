import type { Locale } from '@/lib/i18n/config'

/**
 * ⚠️  DRAFT LEGAL TEXT — REQUIRES REVIEW BY A QUALIFIED LAWYER
 *
 * These are structurally complete drafts covering what a Vietnamese education
 * company's site would normally address, written to be honest about what this
 * site actually does (it collects enquiry details; it sets no cookies and runs
 * no analytics as shipped). They are NOT legal advice and have not been
 * reviewed against Nghị định 13/2023/NĐ-CP on personal data protection or any
 * other applicable law.
 *
 * Have a lawyer review before launch. See docs/PLACEHOLDERS.md.
 */

export const lastUpdated = '2026-08-12'

type Section = { heading: Record<Locale, string>; body: Record<Locale, string[]> }

export const privacySections: Section[] = [
  {
    heading: { vi: 'Thông tin chúng tôi thu thập', en: 'Information we collect' },
    body: {
      vi: [
        'Khi bạn gửi biểu mẫu đăng ký tư vấn, chúng tôi thu thập họ tên, số điện thoại, địa chỉ email (nếu bạn cung cấp), khoá học hoặc chương trình bạn quan tâm, thời gian tiện liên hệ và nội dung bạn nhập vào phần tin nhắn.',
        'Chúng tôi cũng lưu một mã định danh được tạo từ địa chỉ IP của bạn dưới dạng đã băm một chiều. Mã này chỉ dùng để phát hiện việc gửi biểu mẫu tự động hàng loạt; chúng tôi không lưu địa chỉ IP nguyên bản.',
        'Website này không sử dụng cookie theo dõi, không tích hợp công cụ phân tích của bên thứ ba, và không chèn mã quảng cáo.',
      ],
      en: [
        'When you submit the consultation form, we collect your name, phone number, email address (if you provide one), the course or program you are interested in, your preferred contact time, and anything you write in the message field.',
        'We also store an identifier derived from your IP address using a one-way hash. It is used solely to detect automated bulk submissions; we do not retain the raw IP address.',
        'This website sets no tracking cookies, integrates no third-party analytics, and carries no advertising code.',
      ],
    },
  },
  {
    heading: { vi: 'Mục đích sử dụng', en: 'How we use it' },
    body: {
      vi: [
        'Thông tin bạn cung cấp chỉ được dùng để liên hệ tư vấn, sắp xếp buổi kiểm tra trình độ và trao đổi về lộ trình học phù hợp với bạn.',
        'Chúng tôi không bán, cho thuê hoặc chia sẻ thông tin của bạn cho bên thứ ba vì mục đích tiếp thị.',
        'Chúng tôi không sử dụng thông tin của bạn để gửi thư quảng cáo định kỳ trừ khi bạn đồng ý riêng cho việc đó.',
      ],
      en: [
        'The information you provide is used only to contact you about your enquiry, arrange your placement assessment, and discuss a suitable learning pathway.',
        'We do not sell, rent or share your information with third parties for marketing purposes.',
        'We do not use your details to send recurring promotional mail unless you separately agree to it.',
      ],
    },
  },
  {
    heading: { vi: 'Thời gian lưu trữ', en: 'How long we keep it' },
    body: {
      vi: [
        'Thông tin đăng ký tư vấn được lưu trong thời gian cần thiết để xử lý yêu cầu của bạn và phục vụ việc chăm sóc học viên. Nếu bạn không đăng ký học, thông tin sẽ được xoá theo chu kỳ rà soát định kỳ của công ty.',
        'PLACEHOLDER — cần xác định và nêu rõ thời hạn lưu trữ cụ thể (ví dụ: 24 tháng) sau khi được bộ phận pháp chế xác nhận.',
      ],
      en: [
        'Enquiry details are retained for as long as needed to handle your request and support you as a learner. If you do not enrol, your details are removed as part of the company’s periodic review.',
        'PLACEHOLDER — a specific retention period (for example, 24 months) must be determined and stated here once confirmed with legal counsel.',
      ],
    },
  },
  {
    heading: { vi: 'Quyền của bạn', en: 'Your rights' },
    body: {
      vi: [
        'Bạn có quyền yêu cầu xem, chỉnh sửa hoặc xoá thông tin cá nhân mà chúng tôi đang lưu giữ về bạn. Bạn cũng có quyền rút lại sự đồng ý đã cung cấp trước đó.',
        'Để thực hiện các quyền này, vui lòng liên hệ với chúng tôi qua thông tin ở trang Liên hệ. Chúng tôi sẽ phản hồi trong thời hạn theo quy định của pháp luật hiện hành.',
      ],
      en: [
        'You may request access to, correction of, or deletion of the personal information we hold about you. You may also withdraw consent you previously gave.',
        'To exercise these rights, contact us using the details on the Contact page. We will respond within the period required by applicable law.',
      ],
    },
  },
  {
    heading: { vi: 'Bảo mật thông tin', en: 'Security' },
    body: {
      vi: [
        'Chúng tôi áp dụng các biện pháp kỹ thuật và tổ chức hợp lý để bảo vệ thông tin bạn cung cấp, bao gồm truyền dữ liệu qua kết nối được mã hoá và giới hạn quyền truy cập trong nội bộ.',
        'Tuy nhiên, không có phương thức truyền tải hoặc lưu trữ dữ liệu nào là an toàn tuyệt đối. Chúng tôi không thể cam kết mức bảo mật tuyệt đối cho thông tin được truyền qua internet.',
      ],
      en: [
        'We apply reasonable technical and organisational measures to protect the information you provide, including encrypted transport and restricted internal access.',
        'No method of transmission or storage is completely secure, however, and we cannot guarantee absolute security for information sent over the internet.',
      ],
    },
  },
]

export const termsSections: Section[] = [
  {
    heading: { vi: 'Phạm vi áp dụng', en: 'Scope' },
    body: {
      vi: [
        'Các điều khoản này áp dụng cho việc truy cập và sử dụng website của THÁI ANH GIANG TAG. Khi tiếp tục sử dụng website, bạn đồng ý với các điều khoản được nêu tại đây.',
        'Điều khoản này áp dụng cho website. Việc đăng ký và tham gia khoá học được điều chỉnh bởi thoả thuận riêng ký kết giữa bạn và công ty tại thời điểm đăng ký.',
      ],
      en: [
        'These terms apply to access to and use of the THAI ANH GIANG TAG website. By continuing to use the site, you agree to them.',
        'These terms govern the website. Enrolment on and participation in a course are governed by the separate agreement entered into at the point of enrolment.',
      ],
    },
  },
  {
    heading: { vi: 'Nội dung trên website', en: 'Website content' },
    body: {
      vi: [
        'Thông tin về khoá học, lộ trình, thời lượng và sĩ số được công bố trên website nhằm mục đích tham khảo và có thể thay đổi. Thông tin ràng buộc là thông tin được xác nhận với bạn tại thời điểm tư vấn và đăng ký.',
        'Các bài viết trong mục Tài nguyên mang tính chất chia sẻ chuyên môn và không thay thế cho tư vấn cá nhân dựa trên tình hình cụ thể của từng người học.',
        'Toàn bộ nội dung, văn bản, hình ảnh và tài liệu trên website thuộc quyền sở hữu của công ty, trừ khi có ghi chú khác. Bạn không được sao chép hoặc phân phối lại vì mục đích thương mại khi chưa có sự đồng ý bằng văn bản.',
      ],
      en: [
        'Information published about courses, pathways, duration and class size is provided for guidance and may change. The binding information is what is confirmed to you at the point of consultation and enrolment.',
        'Articles in the Resources section share professional guidance and do not replace individual advice based on a particular learner’s circumstances.',
        'All content, text, images and materials on this site are owned by the company unless otherwise noted. You may not copy or redistribute them commercially without written permission.',
      ],
    },
  },
  {
    heading: { vi: 'Sử dụng biểu mẫu liên hệ', en: 'Use of the enquiry form' },
    body: {
      vi: [
        'Khi gửi thông tin qua biểu mẫu, bạn xác nhận rằng thông tin cung cấp là chính xác và bạn có quyền cung cấp thông tin đó. Nếu bạn đăng ký thay cho người khác, bạn xác nhận đã được người đó (hoặc người giám hộ hợp pháp) đồng ý.',
        'Không được sử dụng biểu mẫu để gửi nội dung quảng cáo, nội dung vi phạm pháp luật hoặc để thực hiện hành vi gửi hàng loạt tự động.',
      ],
      en: [
        'By submitting the form you confirm that the information you provide is accurate and that you are entitled to provide it. If you are enquiring on someone else’s behalf, you confirm you have their consent (or that of their legal guardian).',
        'The form must not be used to send advertising, unlawful content, or automated bulk submissions.',
      ],
    },
  },
  {
    heading: { vi: 'Giới hạn trách nhiệm', en: 'Limitation of liability' },
    body: {
      vi: [
        'Chúng tôi nỗ lực bảo đảm thông tin trên website là chính xác và cập nhật, nhưng không cam kết website luôn hoạt động liên tục, không có lỗi hoặc không bị gián đoạn.',
        'PLACEHOLDER — phần giới hạn trách nhiệm cần được bộ phận pháp chế rà soát và điều chỉnh cho phù hợp với quy định pháp luật Việt Nam.',
      ],
      en: [
        'We aim to keep the information on this site accurate and current, but we do not warrant that the site will operate continuously, without error, or without interruption.',
        'PLACEHOLDER — this limitation of liability section must be reviewed and adjusted by legal counsel for compliance with Vietnamese law.',
      ],
    },
  },
  {
    heading: { vi: 'Luật áp dụng', en: 'Governing law' },
    body: {
      vi: [
        'Các điều khoản này được điều chỉnh bởi pháp luật Việt Nam. Mọi tranh chấp phát sinh sẽ được giải quyết thông qua thương lượng, hoặc tại cơ quan có thẩm quyền theo quy định pháp luật nếu không đạt được thoả thuận.',
      ],
      en: [
        'These terms are governed by the law of Vietnam. Any dispute will be resolved through negotiation, or before the competent authority as provided by law if no agreement is reached.',
      ],
    },
  },
]
