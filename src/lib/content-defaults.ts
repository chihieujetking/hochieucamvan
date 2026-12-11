import type { BannerSlide } from "./banner-slides";

const navigation = [
  ["Dịch vụ", "#dich-vu"],
  ["Hồ sơ", "#ho-so"],
  ["Quy trình", "#quy-trinh"],
  ["Câu hỏi", "#cau-hoi"],
];

const steps = [
  { title: "Trao đổi nhu cầu", text: "Cho chúng tôi biết loại hồ sơ và thời điểm bạn cần nhận hộ chiếu." },
  { title: "Chuẩn bị hồ sơ", text: "Kiểm tra ảnh, giấy tờ và thông tin trên tờ khai cùng bạn." },
  { title: "Nộp trực tuyến", text: "Hướng dẫn từng bước để bạn hoàn tất việc nộp hồ sơ online." },
  { title: "Theo dõi kết quả", text: "Hướng dẫn kiểm tra tiến độ và nhận hộ chiếu khi có kết quả." },
];

const passportCases = [
  { slug: "lam-ho-chieu-online-lan-dau", title: "Làm hộ chiếu lần đầu", text: "Cẩm Vân giúp bạn rà soát thông tin trên tờ khai, ảnh và giấy tờ cần chuẩn bị trước khi nộp online." },
  { slug: "cap-lai-ho-chieu-het-han", title: "Cấp lại hộ chiếu", text: "Nếu hộ chiếu đã hết hạn, bị mất hoặc cần thay đổi thông tin, hãy cho biết lý do cấp lại để được hướng dẫn đúng trường hợp." },
  { slug: "lam-ho-chieu-online-lan-dau", title: "Hộ chiếu cho trẻ em", text: "Khi liên hệ, hãy cho biết độ tuổi của trẻ và người đại diện dự kiến nộp hồ sơ để được tư vấn giấy tờ phù hợp." },
];

const questions = [
  ["Tôi đã có lịch khởi hành. Có thể được tư vấn riêng không?", "Có. Hãy cho Cẩm Vân biết ngày cần nhận hộ chiếu và tình trạng hồ sơ để cùng xem phương án phù hợp."],
  ["Tôi có thể liên hệ từ tỉnh khác không?", "Có. Bạn có thể gọi hoặc gửi email để được tư vấn hồ sơ hộ chiếu online từ bất kỳ tỉnh, thành nào."],
  ["Có hỗ trợ cấp lại hộ chiếu không?", "Có. Khi liên hệ, hãy cho biết hộ chiếu cũ đã hết hạn, bị mất hay cần cấp lại vì lý do khác để được hướng dẫn chuẩn bị hồ sơ phù hợp."],
  ["Tôi cần đổi hoặc cấp lại CCCD thì liên hệ thế nào?", "Gọi hoặc gửi email và cho biết bạn cần cấp mới, đổi hay cấp lại thẻ căn cước để được hướng dẫn."],
];


export interface CustomerFeedback {
  image?: string;
  name: string;
  message: string;
  phone?: string;
  sample?: true;
  rating?: number;
  status?: "pending" | "approved";
}

const exampleMessages = [
  "Lần đầu làm hộ chiếu, mình hỏi hơi nhiều mà các bạn vẫn trả lời rất dễ thương. Đọc xong là biết cần chuẩn bị gì luôn.",
  "Hộ chiếu hết hạn lâu rồi nên mình cứ ngại làm lại. Nhắn shop một lúc là hiểu phải bắt đầu từ đâu.",
  "Mình không rành mấy bước nộp online. Bạn tư vấn chỉ từng chỗ cần bấm, làm theo thấy dễ hơn mình tưởng.",
  "Ảnh mình chụp lúc đầu chưa ổn. Shop góp ý cụ thể chỗ cần sửa nên mình đỡ phải thử đi thử lại.",
  "Sát ngày đi mới lo hộ chiếu nên mình sốt ruột lắm. Bạn nhân viên hỏi kỹ lịch bay rồi nói rõ phương án nào phù hợp với hồ sơ của mình.",
  "Mình ưng nhất khoản hỏi giá. Bạn tư vấn nói rõ từng khoản ngay từ đầu, mình dễ cân nhắc.",
  "Làm hộ chiếu cho bé, mình sợ sót giấy tờ. Các bạn gửi danh sách để mình kiểm từng món, tiện lắm.",
  "Mất hộ chiếu nên lúc đầu mình rối thật sự. May có bạn chỉ rõ cần báo mất trước rồi mới chuẩn bị hồ sơ cấp lại.",
  "Nộp xong mình cứ lo không biết xem tiến độ ở đâu. Nhắn hỏi thì được chỉ ngay cách tra mã hồ sơ.",
  "Mình cứ tưởng mất thẻ căn cước là phải làm lại từ đầu. Bạn chăm sóc khách hàng giải thích dễ hiểu, còn gửi mình đúng mục để tra thủ tục cấp lại.",
  "Mình sát ngày bay mới phát hiện hộ chiếu hết hạn, lúc đó cuống thật sự. Nhắn shop thì được trả lời nhanh, các bạn chỉ luôn việc nào cần làm trước.",
  "Lịch công tác báo đột xuất, mình tưởng không xoay kịp. May là các bạn xử lý nhanh, hồ sơ có gì cần bổ sung cũng báo mình ngay.",
  "Mình cần hộ chiếu gấp cho chuyến đi cùng gia đình. Từ lúc hỏi đến lúc nộp hồ sơ khá nhanh, đỡ được một khoản thời gian chạy tới chạy lui.",
  "Ấn tượng nhất là tốc độ phản hồi. Mình nhắn hơi muộn mà bạn tư vấn vẫn hỏi kỹ ngày bay và hướng dẫn ngay những gì có thể chuẩn bị.",
  "Hồ sơ của mình cần bổ sung đúng lúc đang gấp. Bạn nhân viên chỉ rõ chỗ cần sửa nên mình gửi lại được ngay, không phải đoán.",
  "Mình nhận được hộ chiếu kịp chuyến đi, nhẹ cả người. Cảm ơn các bạn đã theo sát hồ sơ và báo mình khi có tin mới.",
];

const feedback: CustomerFeedback[] = exampleMessages.map((message, index) => ({
  name: "Khách mẫu " + String(index + 1).padStart(2, "0"),
  message,
  status: "approved",
  sample: true,
}));

export const homeSections = { hero: "Banner", services: "Dịch vụ", cases: "Hồ sơ", process: "Quy trình", faq: "Câu hỏi", feedback: "Đánh giá", blog: "Blog" };
export type HomeSection = keyof typeof homeSections;

export function enabledHomeLinks(layout: { key: HomeSection; visible: boolean }[], navigation: string[][]) {
  const sections: Record<string, HomeSection> = { "#dich-vu": "services", "#ho-so": "cases", "#quy-trinh": "process", "#cau-hoi": "faq" };
  return navigation.filter(([, href]) => layout.some(({ key, visible }) => visible && sections[href] === key));
}

export const defaultSite = {
  bannerSlides: undefined as BannerSlide[] | undefined,
  homeLayout: (Object.keys(homeSections) as HomeSection[]).map((key) => ({ key, visible: true })),
  feedback,
  publicUrl: "https://hochieucamvan.onrender.com",
  announcement: { enabled: false, message: "", label: "", href: "/#lien-he" },
  "copy": {
    "mark": "CV",
    "brandPrefix": "Hộ chiếu",
    "brandName": "Cẩm Vân",
    "blogNav": "Blog",
    "contactNav": "Liên hệ",
    "eyebrow": "Hỗ trợ trên toàn quốc",
    "heroTitle": "Làm hộ chiếu nhanh",
    "heroAccent": "online",
    "heroDescription": "Cẩm Vân hỗ trợ chuẩn bị và nộp hồ sơ hộ chiếu trực tuyến trên toàn quốc, từ cấp lần đầu đến cấp lại.",
    "consult": "Tư vấn ngay",
    "servicesLink": "Xem dịch vụ",
    "image": "/images/cam-van-huong-dan.webp",
    "imageAlt": "Poster hướng dẫn cấp mới và cấp lại hộ chiếu, hotline Cẩm Vân 0379 672 661",
    "services": "Dịch vụ",
    "passport": "Làm hộ chiếu nhanh toàn quốc",
    "passportDescription": "Tư vấn cấp mới, cấp lại và hướng dẫn nộp hồ sơ trực tuyến theo từng trường hợp.",
    "processLink": "Xem quy trình",
    "identity": "CCCD",
    "identityDescription": "Hướng dẫn chuẩn bị hồ sơ cấp mới, đổi hoặc cấp lại thẻ căn cước.",
    "identityLink": "Tư vấn CCCD",
    "cases": "Bạn cần làm hộ chiếu trong trường hợp nào?",
    "casesIntro": "Chọn tình huống của bạn để xem các giấy tờ và bước cần chuẩn bị.",
    "readGuide": "Đọc hướng dẫn",
    "expressTitle": "Cần hộ chiếu trước ngày khởi hành?",
    "expressText": "Nếu đã có lịch khởi hành, hãy cho Cẩm Vân biết ngày cần hộ chiếu và tình trạng hồ sơ để được tư vấn phương án phù hợp.",
    "process": "Quy trình làm hộ chiếu online",
    "step": "Bước",
    "feedbackTitle": "Phản hồi khách hàng",
    "feedbackInvitation": "Bạn đã sử dụng dịch vụ của Cẩm Vân? Chúng tôi rất mong được nghe chia sẻ của bạn.",
    "feedbackAction": "Gửi phản hồi qua Zalo",
    "faq": "Câu hỏi thường gặp",
    "blog": "Blog hướng dẫn thủ tục",
    "allArticles": "Xem tất cả bài viết",
    "footerName": "Hộ chiếu Cẩm Vân",
    "footerText": "Hỗ trợ làm hộ chiếu nhanh toàn quốc và tư vấn CCCD."
  },
  "phoneNumber": "0379 672 661",
  "email": "lienhe@example.com",
  "facebook": "https://www.facebook.com/share/1CQvyffLud/?mibextid=wwXIfr",
  "metaTitle": "Hộ chiếu Cẩm Vân | Làm hộ chiếu nhanh online toàn quốc",
  "metaDescription": "Tư vấn làm hộ chiếu nhanh online trên toàn quốc, hỗ trợ cấp mới, cấp lại và hướng dẫn làm CCCD.",
  "blogDescription": "Chuẩn bị hồ sơ, chọn đúng thủ tục và theo dõi kết quả.",
  "backToArticles": "Tất cả bài viết",
  "contents": "Trong bài này",
  "sources": "Nguồn chính thức",
  "related": "Bài viết liên quan",
  navigation, steps, passportCases, questions,
};
