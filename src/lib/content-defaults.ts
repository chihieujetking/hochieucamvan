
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
  ["Gói làm nhanh 3 ngày áp dụng thế nào?", "Hãy cho chúng tôi biết ngày bạn cần hộ chiếu. Cẩm Vân sẽ kiểm tra thông tin hồ sơ và xác nhận khả năng áp dụng gói 3 ngày trước khi bạn lựa chọn."],
  ["Tôi có thể liên hệ từ tỉnh khác không?", "Có. Bạn có thể gọi hoặc gửi email để được tư vấn hồ sơ hộ chiếu online từ bất kỳ tỉnh, thành nào."],
  ["Có hỗ trợ cấp lại hộ chiếu không?", "Có. Khi liên hệ, hãy cho biết hộ chiếu cũ đã hết hạn, bị mất hay cần cấp lại vì lý do khác để được hướng dẫn chuẩn bị hồ sơ phù hợp."],
  ["Tôi cần đổi hoặc cấp lại CCCD thì liên hệ thế nào?", "Gọi hoặc gửi email và cho biết bạn cần cấp mới, đổi hay cấp lại thẻ căn cước để được hướng dẫn."],
];


export const defaultSite = {
  "copy": {
    "mark": "CV",
    "brandPrefix": "Hộ chiếu",
    "brandName": "Cẩm Vân",
    "blogNav": "Blog",
    "contactNav": "Liên hệ",
    "eyebrow": "Hỗ trợ trên toàn quốc",
    "heroTitle": "Làm hộ chiếu",
    "heroAccent": "online",
    "heroDescription": "Chuẩn bị và nộp hồ sơ từ xa với hướng dẫn từng bước. Có gói làm nhanh 3 ngày tùy hồ sơ.",
    "consult": "Tư vấn ngay",
    "servicesLink": "Xem dịch vụ",
    "image": "/images/cam-van-huong-dan.webp",
    "imageAlt": "Poster hướng dẫn cấp mới và cấp lại hộ chiếu, hotline Cẩm Vân 0379 672 661",
    "fastLabel": "Gói làm nhanh",
    "fastValue": "3 ngày",
    "services": "Dịch vụ",
    "passport": "Hộ chiếu online toàn quốc",
    "passportDescription": "Hỗ trợ cấp mới, cấp lại và kiểm tra điều kiện áp dụng gói làm nhanh 3 ngày.",
    "processLink": "Xem quy trình",
    "identity": "CCCD",
    "identityDescription": "Hướng dẫn chuẩn bị hồ sơ cấp mới, đổi hoặc cấp lại thẻ căn cước.",
    "identityLink": "Tư vấn CCCD",
    "cases": "Bạn cần làm hộ chiếu trong trường hợp nào?",
    "casesIntro": "Chọn tình huống của bạn để xem các giấy tờ và bước cần chuẩn bị.",
    "readGuide": "Đọc hướng dẫn",
    "expressTitle": "Cần hộ chiếu trước ngày khởi hành?",
    "expressText": "Cho Cẩm Vân biết ngày bạn cần nhận hộ chiếu và tình trạng hồ sơ. Chúng tôi sẽ trao đổi về khả năng áp dụng gói làm nhanh 3 ngày và chi phí trước khi bạn quyết định.",
    "process": "Quy trình làm hộ chiếu online",
    "step": "Bước",
    "faq": "Câu hỏi thường gặp",
    "blog": "Blog hướng dẫn thủ tục",
    "allArticles": "Xem tất cả bài viết",
    "footerName": "Hộ chiếu Cẩm Vân",
    "footerText": "Hộ chiếu online toàn quốc và CCCD."
  },
  "phoneNumber": "0379 672 661",
  "email": "lienhe@example.com",
  "metaTitle": "Hộ chiếu Cẩm Vân | Hộ chiếu online toàn quốc, làm nhanh 3 ngày",
  "metaDescription": "Hỗ trợ làm hộ chiếu online toàn quốc, có gói làm nhanh 3 ngày và tư vấn CCCD.",
  "blogDescription": "Chuẩn bị hồ sơ, chọn đúng thủ tục và theo dõi kết quả.",
  "backToArticles": "Tất cả bài viết",
  "contents": "Trong bài này",
  "sources": "Nguồn chính thức",
  "related": "Bài viết liên quan",
  navigation, steps, passportCases, questions,
};
