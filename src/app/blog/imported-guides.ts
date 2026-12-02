import type { Guide } from "./guides";

const passport = { label: "Cổng Dịch vụ công Bộ Công an · Cấp hộ chiếu trong nước", href: "https://dichvucong.bocongan.gov.vn/public/link-to/chi-tiet-thu-tuc?ma-thu-tuc=29497" };
const checklist = { label: "Phiếu hướng dẫn thành phần hồ sơ", href: "https://dichvucong.bocongan.gov.vn/block/phieu-huong-dan/thu-tuc/29497" };
const chip = { label: "Thủ tục cấp hộ chiếu phổ thông có gắn chíp", href: "https://dichvucong.bocongan.gov.vn/public/link-to/chi-tiet-thu-tuc?ma-thu-tuc=35572" };
const identity = { label: "Danh mục thủ tục cấp, quản lý căn cước", href: "https://dichvucong.bocongan.gov.vn/bocongan/bothutuc?linh_vuc=CAP_CCCD" };

export const importedGuides: Guide[] = [
  {
    slug: "ho-chieu-tre-em-duoi-14-tuoi", topic: "Hộ chiếu",
    title: "Làm hộ chiếu cho trẻ dưới 14 tuổi: cha mẹ cần chuẩn bị gì?",
    description: "Xác định người đại diện, rà giấy tờ của trẻ và chuẩn bị trước khi nộp.",
    sections: [
      { title: "Xác định người đại diện", text: "Bắt đầu bằng việc xác định ai sẽ khai và nộp hồ sơ cho trẻ. Tra cứu thủ tục theo độ tuổi và chuẩn bị giấy tờ chứng minh tư cách đại diện theo yêu cầu của cơ quan tiếp nhận." },
      { title: "Kiểm tra thông tin trên từng giấy tờ", text: "Đối chiếu họ tên, ngày sinh và giấy tờ dùng để chứng minh quan hệ với người đại diện. Xem yêu cầu về mẫu tờ khai và ảnh của trẻ trên phiếu hướng dẫn trước khi đi chụp." },
      { title: "Theo dõi yêu cầu bổ sung", text: "Nếu hồ sơ được gửi trực tuyến, lưu mã hồ sơ và kiểm tra thông báo về bản giấy hoặc giấy tờ điện tử. Nếu dự định đi cùng trẻ, hãy kiểm tra hồ sơ của từng thành viên riêng." },
    ], sources: [checklist, passport],
  },
  {
    slug: "anh-ho-chieu-online-can-kiem-tra-gi", topic: "Hộ chiếu",
    title: "Ảnh làm hộ chiếu online: kiểm tra gì trước khi tải lên?",
    description: "Cách rà ảnh gốc, tệp đính kèm và ảnh hiển thị trong bản xem trước.",
    sections: [
      { title: "Đọc tiêu chí trước khi chụp", text: "Mở đúng thủ tục và đọc yêu cầu về ảnh hiển thị trên cổng. Dùng các tiêu chí tại thời điểm nộp để kiểm tra nền, bố cục, định dạng và dung lượng." },
      { title: "Dùng tệp ảnh gốc", text: "Nếu nhờ tiệm ảnh, hãy xin tệp gốc phù hợp để tải lên. Tránh dùng ảnh chụp lại từ bản in hoặc ảnh đã qua ứng dụng nhắn tin nếu chất lượng bị giảm." },
      { title: "Xem lại ảnh sau khi tải", text: "Kiểm tra ảnh có bị xoay, cắt mặt hoặc nhòe trong bản xem trước hay không. Nếu cổng trả lỗi, ghi lại thông báo và xử lý đúng lỗi trước khi gửi lại." },
    ], sources: [checklist],
  },
  {
    slug: "tra-cuu-tien-do-ho-chieu-online", topic: "Hộ chiếu",
    title: "Tra cứu tiến độ hồ sơ hộ chiếu online",
    description: "Tìm lại mã hồ sơ, đọc thông báo tiếp nhận và phân biệt trạng thái xử lý với phát bưu chính.",
    sections: [
      { title: "Bắt đầu từ tài khoản đã gửi hồ sơ", text: "Đăng nhập cổng chính thức bằng tài khoản đã nộp hồ sơ và tìm mục quản lý hoặc tra cứu hồ sơ. Nếu có nhiều hồ sơ, dùng mã và ngày nộp để mở đúng hồ sơ." },
      { title: "Đọc yêu cầu trong từng thông báo", text: "Kiểm tra thông báo mới nhất để biết hồ sơ đang chờ xem xét, cần bổ sung hay có hướng dẫn thanh toán. Lưu lại nội dung yêu cầu và thời điểm cập nhật." },
      { title: "Theo dõi kết quả và phát bưu chính riêng", text: "Nếu đăng ký nhận qua bưu chính, trạng thái xử lý hồ sơ và trạng thái giao hàng được theo dõi riêng. Dùng mã vận đơn khi đơn vị chuyển phát cung cấp." },
    ], sources: [passport],
  },
  {
    slug: "bo-sung-ho-so-ho-chieu-bi-tra-lai", topic: "Hộ chiếu",
    title: "Hồ sơ hộ chiếu cần bổ sung: xử lý theo thứ tự nào?",
    description: "Cách đọc yêu cầu, sửa đúng mục và quản lý giấy tờ bổ sung.",
    sections: [
      { title: "Ghi rõ từng mục cần chỉnh", text: "Đọc nguyên văn thông báo tiếp nhận và lập danh sách những trường hoặc tệp được yêu cầu bổ sung. Kiểm tra mã hồ sơ trước khi thao tác." },
      { title: "Dùng đúng kênh được yêu cầu", text: "Với hồ sơ có giấy tờ bổ sung, làm theo thông báo của cơ quan tiếp nhận về tệp điện tử hoặc việc gửi giấy tờ qua bưu chính công ích. Giữ lại bằng chứng gửi nếu có." },
      { title: "Xem lại trạng thái sau khi gửi", text: "Mở lại hồ sơ để xác nhận phần bổ sung đã được ghi nhận. Nếu thông báo chưa rõ, liên hệ cơ quan tiếp nhận và nêu mã hồ sơ khi được yêu cầu qua kênh chính thức." },
    ], sources: [passport, checklist],
  },
  {
    slug: "nhan-ho-chieu-qua-buu-chinh", topic: "Hộ chiếu",
    title: "Nhận hộ chiếu qua bưu chính: cần kiểm tra những gì?",
    description: "Kiểm tra phương thức trả kết quả, địa chỉ và kế hoạch nhận trước ngày đi.",
    sections: [
      { title: "Chọn phương thức trả kết quả", text: "Xem lựa chọn nhận kết quả trong thủ tục bạn thực hiện. Nếu chọn nhận qua bưu chính, đọc thông tin về chi phí và cách theo dõi chuyển phát." },
      { title: "Kiểm tra thông tin người nhận", text: "Dùng địa chỉ có thể nhận trong khung giờ phát và nhập số điện thoại đang hoạt động. Nếu phát hiện sai sau khi gửi, liên hệ cơ quan tiếp nhận để hỏi cách xử lý." },
      { title: "Dành thời gian cho bước giao hàng", text: "Khi có chuyến đi gần, tính thêm thời gian phát sau thời gian giải quyết hồ sơ. Nếu có mã vận đơn, dùng kênh chính thức của đơn vị phát để tra cứu." },
    ], sources: [passport],
  },
  {
    slug: "ho-chieu-co-chip-va-khong-chip", topic: "Hộ chiếu",
    title: "Chọn hộ chiếu có chíp hay không gắn chíp?",
    description: "So sánh các mục cần đọc trước khi chọn thủ tục nộp hồ sơ.",
    sections: [
      { title: "Mở đúng thủ tục của từng loại", text: "Cổng Bộ Công an công bố thủ tục riêng cho hộ chiếu phổ thông có gắn chíp và không gắn chíp. So sánh đối tượng, cách nộp và cơ quan tiếp nhận của đúng hồ sơ." },
      { title: "Kiểm tra các bước cần thực hiện", text: "Xem hướng dẫn về ảnh, giấy tờ và các bước có thể yêu cầu đối chiếu hoặc thu nhận tại cơ quan tiếp nhận. Quy trình có thể khác theo loại hồ sơ và trường hợp nộp." },
      { title: "Lập kế hoạch theo giấy hẹn", text: "Sau khi chọn phương án, dựa vào thông báo hoặc giấy hẹn của cơ quan tiếp nhận và phương thức trả kết quả để lên lịch." },
    ], sources: [chip, passport],
  },
  {
    slug: "ho-chieu-hu-hong-can-lam-gi", topic: "Hộ chiếu",
    title: "Hộ chiếu bị rách, ướt hoặc hư hỏng cần làm gì?",
    description: "Chuẩn bị cuốn hộ chiếu hiện có và chọn đúng lý do khi làm hồ sơ.",
    sections: [
      { title: "Giữ lại cuốn hộ chiếu", text: "Giữ nguyên cuốn hộ chiếu và các trang còn lại để có thể đối chiếu. Nếu bạn vẫn còn cuốn hộ chiếu, mô tả đúng tình trạng hư hỏng khi liên hệ tư vấn hoặc cơ quan tiếp nhận." },
      { title: "Đọc phần thành phần hồ sơ", text: "Kiểm tra yêu cầu về hộ chiếu được cấp gần nhất và cách nộp giấy tờ trong hồ sơ cấp hộ chiếu. Hãy làm theo yêu cầu cụ thể nếu cần gửi hoặc xuất trình cuốn cũ." },
      { title: "Chủ động nếu sắp đi", text: "Nếu chuyến đi đã gần, hỏi cơ quan tiếp nhận hoặc hãng vận chuyển về giấy tờ cần xuất trình và căn cứ vào phản hồi trước khi chốt lịch." },
    ], sources: [passport, checklist],
  },
  {
    slug: "lam-ho-chieu-online-khi-o-khac-tinh", topic: "Hộ chiếu",
    title: "Đang ở khác tỉnh, chọn nơi nộp hồ sơ hộ chiếu thế nào?",
    description: "Cách đối chiếu loại hồ sơ, nơi tiếp nhận và phương án nhận kết quả.",
    sections: [
      { title: "Xác định hồ sơ cấp lần đầu hay cấp lại", text: "Quyền lựa chọn nơi tiếp nhận có thể phụ thuộc trường hợp hồ sơ và giấy tờ định danh. Tra cứu đúng thủ tục trước khi lựa chọn cơ quan trên cổng." },
      { title: "Kiểm tra khả năng nộp và bổ sung từ xa", text: "Xem các phương thức nộp được công bố. Nếu có giấy tờ chưa ở dạng phù hợp để nộp online, đọc hướng dẫn về việc bổ sung hoặc đối chiếu." },
      { title: "Tách nơi nộp và địa chỉ nhận", text: "Nếu có lựa chọn nhận kết quả qua bưu chính, xác nhận địa chỉ nhận có người nhận được. Theo dõi mã hồ sơ để biết cơ quan tiếp nhận có yêu cầu thêm gì." },
    ], sources: [passport, checklist],
  },
  {
    slug: "doi-the-can-cuoc-khi-thong-tin-thay-doi", topic: "CCCD",
    title: "Thông tin cá nhân thay đổi: chuẩn bị gì trước khi đổi thẻ căn cước?",
    description: "Cách kiểm tra thông tin dân cư, đặt lịch và chuẩn bị cho buổi tiếp nhận.",
    sections: [
      { title: "Đối chiếu thông tin đã được cập nhật", text: "Kiểm tra thông tin hiển thị trên kênh định danh hoặc hỏi cơ quan tiếp nhận nếu dữ liệu cũ vẫn còn. Xác định rõ trường thông tin nào thay đổi." },
      { title: "Xem yêu cầu của thủ tục cấp đổi", text: "Tra cứu thành phần giấy tờ và cách đặt lịch. Nếu được hướng dẫn điều chỉnh cơ sở dữ liệu dân cư trước, thực hiện bước đó rồi làm theo hướng dẫn cấp đổi." },
      { title: "Chuẩn bị cho lịch làm việc", text: "Kiểm tra địa điểm, giờ hẹn và giấy tờ cần mang theo. Khi nhận giấy hẹn, kiểm tra họ tên và cách nhận kết quả." },
    ], sources: [identity, { label: "Thủ tục cấp đổi thẻ căn cước cấp tỉnh", href: "https://dichvucong.bocongan.gov.vn/bocongan/bothutuc/tthc?matt=26094" }],
  },
  {
    slug: "mat-the-can-cuoc-xin-cap-lai", topic: "CCCD",
    title: "Mất thẻ căn cước: cách tra cứu thủ tục cấp lại",
    description: "Chọn thủ tục, kiểm tra thông tin và theo dõi kết quả cấp lại thẻ.",
    sections: [
      { title: "Chọn mục cấp lại", text: "Mở danh mục thủ tục căn cước trên cổng và chọn thủ tục cấp lại tương ứng với nơi tiếp nhận. Xem phần đối tượng và cách thức thực hiện trước khi gửi đề nghị." },
      { title: "Kiểm tra thông tin định danh", text: "Đối chiếu thông tin được hiển thị. Nếu dữ liệu sai hoặc không có lựa chọn phù hợp, hỏi cơ quan tiếp nhận cách cập nhật và hoàn tất hồ sơ." },
      { title: "Lưu thông báo và giấy hẹn", text: "Sau khi gửi, lưu mã hồ sơ hoặc giấy hẹn để xem tiến độ. Chỉ chia sẻ mã hồ sơ và giấy tờ cá nhân khi cần qua kênh chính thức." },
    ], sources: [identity, { label: "Phiếu hướng dẫn cấp lại thẻ căn cước cấp tỉnh", href: "https://dichvucong.bocongan.gov.vn/block/phieu-huong-dan/thu-tuc/26093" }],
  },
];
