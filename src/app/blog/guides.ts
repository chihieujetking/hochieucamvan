const passportSource = "https://dichvucong.bocongan.gov.vn/public/link-to/chi-tiet-thu-tuc?ma-thu-tuc=29497";
const lostSource = "https://dichvucong.bocongan.gov.vn/bocongan/bothutuc/tthc?matt=36396";
const identitySource = "https://dichvucong.bocongan.gov.vn/bocongan/bothutuc?linh_vuc=CAP_CCCD";

export interface ArticleImage {
  src: string;
  alt: string;
  caption: string;
}

interface Section {
  html?: string;
  images?: ArticleImage[];
  title: string;
  text: string;
  items?: string[];
}

export interface Guide {
  slug: string;
  priority?: number;
  status?: "draft" | "published" | "scheduled" | "trash";
  publishAt?: string;
  seoTitle?: string;
  seoDescription?: string;
  sourceImages?: { src: string; alt: string }[];
  topic: "Hộ chiếu" | "CCCD";
  title: string;
  description: string;
  sections: Section[];
  sources: { label: string; href: string }[];
}

export const guides: Guide[] = [
  {
    slug: "lam-ho-chieu-online-lan-dau",
    topic: "Hộ chiếu",
    title: "Làm hộ chiếu online lần đầu cần chuẩn bị gì?",
    description: "Từ chọn đúng thủ tục đến kiểm tra ảnh, nộp hồ sơ và theo dõi kết quả.",
    sections: [
      { title: "Chuẩn bị trước khi đăng nhập", text: "Mở trang thủ tục cấp hộ chiếu phổ thông ở trong nước và kiểm tra đối tượng, cơ quan tiếp nhận, yêu cầu đối với ảnh và giấy tờ theo hồ sơ của bạn.", items: ["Chuẩn bị ảnh chân dung theo hướng dẫn hiển thị trên cổng.", "Kiểm tra họ tên, ngày sinh và thông tin định danh trước khi điền.", "Nếu làm cho trẻ em hoặc qua người đại diện, kiểm tra phần giấy tờ bổ sung."] },
      { title: "Nộp và theo dõi hồ sơ", text: "Nếu đủ điều kiện nộp online, hãy khai thông tin, đính kèm giấy tờ được yêu cầu và rà soát trước khi gửi. Lưu mã hồ sơ để theo dõi yêu cầu sửa đổi, thanh toán và trả kết quả." },
      { title: "Chọn cách nhận kết quả", text: "Xem các lựa chọn hiển thị khi nộp hồ sơ. Nếu có phương án nhận qua bưu chính và bạn chọn phương án đó, hãy kiểm tra kỹ người nhận, địa chỉ và số điện thoại." },
    ],
    sources: [{ label: "Thủ tục cấp hộ chiếu phổ thông trong nước", href: passportSource }],
  },
  {
    slug: "cap-lai-ho-chieu-het-han",
    topic: "Hộ chiếu",
    title: "Hộ chiếu hết hạn, xin cấp lại như thế nào?",
    description: "Cách kiểm tra hộ chiếu cũ và chuẩn bị hồ sơ trước chuyến đi.",
    sections: [
      { title: "Kiểm tra hộ chiếu đang có", text: "Đối chiếu ngày hết hạn và thông tin nhân thân trên cuốn hộ chiếu gần nhất. Nếu hộ chiếu sắp hết hạn, bị hư hỏng hoặc đã mất, hãy khai đúng tình trạng khi làm hồ sơ." },
      { title: "Chuẩn bị giấy tờ theo trường hợp", text: "Giữ hộ chiếu cũ để đối chiếu khi cần. Thủ tục chính thức có hướng dẫn riêng về hộ chiếu gần nhất còn giá trị sử dụng và giấy tờ liên quan nếu thông tin nhân thân đã thay đổi." },
      { title: "Lên lịch trước chuyến đi", text: "Kiểm tra giấy hẹn hoặc trạng thái hồ sơ và tính thêm thời gian vận chuyển nếu nhận qua bưu chính. Nếu lịch đi sát, hãy báo trước ngày khởi hành khi hỏi tư vấn." },
    ],
    sources: [{ label: "Thành phần hồ sơ cấp hộ chiếu phổ thông", href: passportSource }],
  },
  {
    slug: "mat-ho-chieu-trong-nuoc",
    topic: "Hộ chiếu",
    title: "Mất hộ chiếu trong nước cần làm gì?",
    description: "Cách tách hai việc cần làm là trình báo mất và chuẩn bị hồ sơ xin cấp hộ chiếu.",
    sections: [
      { title: "Trình báo mất", text: "Tra cứu thủ tục trình báo mất hộ chiếu phổ thông. Cổng dịch vụ công Bộ Công an công bố các cách gửi đơn gồm nộp trực tuyến, qua bưu chính công ích hoặc tại Công an cấp xã nơi gần nhất." },
      { title: "Lưu hồ sơ trình báo", text: "Giữ đơn báo mất hoặc thông báo tiếp nhận. Khi xin cấp hộ chiếu mới do mất cuốn còn giá trị sử dụng, đối chiếu thành phần giấy tờ trên thủ tục cấp hộ chiếu." },
      { title: "Nộp đề nghị cấp hộ chiếu", text: "Chọn đúng trường hợp bị mất khi khai tờ khai mới và theo dõi thông báo bổ sung nếu có. Hướng dẫn này dành cho trường hợp mất trong nước." },
    ],
    sources: [{ label: "Trình báo mất hộ chiếu tại cấp xã", href: lostSource }, { label: "Hồ sơ cấp hộ chiếu phổ thông", href: passportSource }],
  },
  {
    slug: "can-ho-chieu-gap-3-ngay",
    topic: "Hộ chiếu",
    title: "Cần hộ chiếu trước chuyến đi? Những điều nên hỏi khi cần gấp",
    description: "Bốn câu hỏi để làm rõ thời gian, chi phí và cách nhận kết quả.",
    sections: [
      { title: "Cho biết lịch đi và tình trạng hồ sơ", text: "Khi hỏi Cẩm Vân, hãy nêu ngày cần nhận hộ chiếu, tỉnh hoặc thành nơi bạn đang ở và lý do nộp hồ sơ. Các thông tin này giúp tư vấn sát trường hợp của bạn." },
      { title: "Trao đổi về thời gian dự kiến", text: "Nếu cần hộ chiếu gấp, hãy trao đổi về phương án phù hợp với hồ sơ và lịch đi của bạn. Kết quả và thời hạn giải quyết chính thức do cơ quan có thẩm quyền xác định.", items: ["Thời gian dự kiến được tính từ thời điểm nào?", "Thời gian dự kiến đã tính việc bổ sung hồ sơ hoặc vận chuyển chưa?", "Lệ phí nhà nước, phí dịch vụ và phí chuyển phát được tính riêng thế nào?", "Nếu lịch thay đổi, bạn sẽ nhận thông báo qua kênh nào?"] },
      { title: "Theo dõi trên kênh chính thức", text: "Sau khi hồ sơ được tiếp nhận, lưu mã hồ sơ và xem thông báo mới nhất trên cổng. Kiểm tra phương thức nhận trước khi chốt lịch đi." },
    ],
    sources: [{ label: "Thời hạn và cách thức giải quyết thủ tục cấp hộ chiếu", href: passportSource }],
  },
  {
    slug: "cap-doi-cap-lai-can-cuoc",
    topic: "CCCD",
    title: "Cấp, đổi và cấp lại thẻ căn cước khác nhau thế nào?",
    description: "Cách chọn đúng thủ tục và kiểm tra phần có thể làm trực tuyến.",
    sections: [
      { title: "Xác định lý do làm thẻ", text: "Nếu làm thẻ lần đầu, tra cứu thủ tục cấp thẻ theo độ tuổi. Nếu đã có thẻ và cần đổi thông tin, thẻ hết hạn hoặc bị mất, hãy đối chiếu mục cấp đổi hoặc cấp lại để chọn đúng trường hợp." },
      { title: "Kiểm tra bước nào làm được online", text: "Tùy thủ tục, bạn có thể kiểm tra thông tin, gửi đề nghị hoặc đăng ký thời gian và địa điểm qua cổng. Với thủ tục cấp đổi có yêu cầu thu nhận sinh trắc học, thực hiện theo hướng dẫn của cơ quan tiếp nhận." },
      { title: "Lưu lịch hẹn và theo dõi kết quả", text: "Ghi lại địa điểm, thời gian hẹn và giấy tờ cần mang theo. Khi hồ sơ được tiếp nhận, xem trên giấy hẹn hoặc cổng để biết cách nhận thẻ." },
    ],
    sources: [{ label: "Danh mục thủ tục về căn cước", href: identitySource }, { label: "Hướng dẫn cấp đổi thẻ căn cước tại cấp tỉnh", href: "https://dichvucong.bocongan.gov.vn/bocongan/bothutuc/tthc?matt=26094" }],
  },
  {
    slug: "kiem-tra-ho-so-ho-chieu-truoc-khi-nop",
    topic: "Hộ chiếu",
    title: "5 việc nên kiểm tra trước khi nộp hồ sơ hộ chiếu online",
    description: "Danh sách kiểm tra ảnh, tờ khai, giấy tờ, cách nhận và mã hồ sơ.",
    sections: [
      { title: "1. Chọn đúng thủ tục", text: "Tra cứu mục cấp hộ chiếu phổ thông trong nước. Đọc phần đối tượng, cơ quan tiếp nhận và cách thức thực hiện để chọn thủ tục phù hợp với hồ sơ của bạn." },
      { title: "2. Kiểm tra ảnh và thông tin trên tờ khai", text: "Đọc yêu cầu về ảnh trên cổng trước khi tải lên. Soát lại họ tên, ngày sinh và thông tin định danh trong bản xem trước của hồ sơ." },
      { title: "3. Chuẩn bị giấy tờ bổ sung", text: "Đối chiếu thành phần hồ sơ theo trường hợp cấp lần đầu, đã có hộ chiếu hoặc bị mất. Kiểm tra từng tệp đính kèm còn đọc được sau khi tải lên." },
      { title: "4. Chọn cách nhận hộ chiếu", text: "Nếu chọn nhận qua bưu chính, kiểm tra số điện thoại, người nhận và địa chỉ. Đọc thông tin lệ phí và phí chuyển phát trước khi xác nhận." },
      { title: "5. Lưu mã hồ sơ", text: "Giữ mã hồ sơ và kiểm tra thông báo từ cổng để biết khi nào cần bổ sung giấy tờ, thanh toán hoặc nhận kết quả." },
    ],
    sources: [{ label: "Hướng dẫn cấp hộ chiếu phổ thông trong nước", href: passportSource }],
  },
];
