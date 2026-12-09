---
name: "Đan Khuê — trang chủ"
description: "Phòng trưng bày số với ảnh thật, chữ lớn và mặt phẳng xanh hải quân."
colors:
  nen-dam: "#082f49"
  nen-sau: "#071f2e"
  nen-nhat: "#f1f5f5"
  xanh-suong: "#b9d8df"
  dong: "#d6ae78"
  dong-hover: "#eac99d"
  chu: "#102c3d"
  chu-phu: "#506674"
  chu-phu-ke-thua: "#526774"
  trang: "#fff"
  chu-tren-nen-dam: "#d5e4e9"
  vien-nut-phu: "#9cbac8"
  nen-nut-phu-hover: "#17445e"
typography:
  display:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "clamp(54px,6.45vw,94px)"
    fontWeight: 400
    lineHeight: 1.17
    letterSpacing: "-0.04em"
  headline:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "clamp(34px,3.8vw,58px)"
    fontWeight: 400
    lineHeight: 1.22
    letterSpacing: "-0.035em"
  title:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "31px"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "-0.02em"
  body:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "14px"
    fontWeight: 700
rounded:
  vuong: "0"
  tron: "50%"
spacing:
  nho: "12px"
  vua: "24px"
  rong: "32px"
  luoi: "44px"
  muc-dien-thoai: "66px"
  muc-may-tinh-bang: "80px"
  muc-may-tinh: "112px"
components:
  button-primary:
    backgroundColor: "{colors.dong}"
    textColor: "{colors.nen-sau}"
    typography: "{typography.label}"
    rounded: "{rounded.vuong}"
    padding: "16px 28px"
  button-primary-hover:
    backgroundColor: "{colors.dong-hover}"
  button-quote:
    backgroundColor: "{colors.dong}"
    textColor: "{colors.nen-sau}"
    rounded: "{rounded.vuong}"
    padding: "15px 24px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.trang}"
    rounded: "{rounded.vuong}"
    padding: "15px 24px"
  button-outline-hover:
    backgroundColor: "{colors.nen-nut-phu-hover}"
  text-link:
    typography: "{typography.label}"
    padding: "12px 0"
  image-selector:
    backgroundColor: "transparent"
    width: "44px"
    height: "44px"
---

# Design System: Đan Khuê

## Overview

**Creative North Star: "Phòng trưng bày kiến trúc"**

Ảnh thật dẫn trải nghiệm, chữ lớn và khoảng trống rộng làm rõ từng nhu cầu cung ứng. Nền xanh hải quân xen mặt phẳng sáng, điểm nhấn đồng dành cho hành động; ngôn ngữ hình thức dùng cạnh thẳng và đường phân cách mảnh.

Tài liệu ghi hệ hình ảnh và màu sắc của trang chủ đã triển khai trong `src/app/trang-chu.css`, cùng các thành phần riêng của trang chủ. Font Be Vietnam Pro được dùng thống nhất toàn ứng dụng; cỡ nội dung tối thiểu là 14px, còn tiêu đề giữ phân cấp theo vai trò. Các trang danh mục và quản trị tiếp tục giữ màu sắc, bố cục riêng.

**Key Characteristics:**
- Ảnh không gian thật, khung ảnh vuông góc.
- Chữ Be Vietnam Pro lớn, trọng lượng thường; hành động đậm.
- Mặt phẳng rộng, đường phân cách thay cho bóng đổ.
- Chuyển ảnh theo lựa chọn chủ động, giữ thao tác bàn phím.

Bằng chứng: `src/app/trang-chu.css`, `khong-gian-mo-dau.tsx`, `page.tsx`, `noi-dung-trang-chu.tsx`, CSS kế thừa, `public/phong-chu`, `../../PRODUCT.md`, bản hướng `.impeccable/surfaces/src-app-page-tsx.md`; đối chiếu ảnh viewport 1440×900 và 390×844 trong `../../.impeccable/review/man-hinh/`. Đây là bản ghi nguồn triển khai, không phải chứng nhận toàn bộ tiêu chí WCAG.

## Colors

Bảng màu lạnh được cân bằng bằng điểm đồng ấm; token ở frontmatter là giá trị chuẩn cho phạm vi trang chủ.

### Primary
- **Đồng**: nút hành động chính, vùng chọn văn bản và vòng lấy nét; biến thể sáng hơn dùng khi rê chuột lên nút mở đầu.
- **Xanh hải quân**: các vùng báo giá, liên hệ; xanh sâu dùng cuối trang, phần doanh nghiệp và nền ảnh.

### Secondary
- **Xanh sương**: dòng nhấn trong tiêu đề mở đầu và nét nhận diện trên nền tối.

### Neutral
- **Trắng / nền nhạt**: nội dung, nhóm hàng, lĩnh vực và câu hỏi thường gặp.
- **Chữ / chữ phụ**: chữ chính xanh đen, phần giới thiệu dùng chữ phụ mới; nhiều mô tả vẫn kế thừa chữ phụ cũ. Không gộp hai giá trị thành một token giả.
- **Chữ trên nền đậm / viền nút phụ**: nội dung báo giá và nút viền.

### Named Rules
**The Điểm đồng cho hành động Rule.** Dùng đồng cho hành động và tiêu điểm, giữ nền đọc là các mặt phẳng xanh hoặc sáng đã triển khai.

## Typography

**Display Font:** Be Vietnam Pro, dự phòng sans-serif.
**Body Font:** Be Vietnam Pro, dự phòng sans-serif.

Bốn tệp WOFF2 tự lưu trữ trong `public/phong-chu` bao phủ Latin và tiếng Việt, trọng lượng 400/700, `font-display: swap`. Font được khai báo ở `src/app/globals.css` để dùng thống nhất cả website lẫn trang quản trị. Cỡ chữ tối thiểu cho nội dung, liên kết và điều khiển là 14px; tiêu đề và dấu hiệu thương hiệu giữ phân cấp lớn hơn. Tiêu đề dùng trọng lượng thường và khoảng chữ âm; nút và liên kết dùng chữ đậm.

### Hierarchy
- **Display**: vai trò `display`; ở ≤700px chuyển sang clamp(38px,8.8vw,60px), dòng 1.25, khoảng chữ −0.035em; ở ≤370px còn 36px.
- **Headline**: vai trò `headline`; ở ≤700px tiêu đề mục là 34px. Tiêu đề liên hệ dùng clamp(38px,4.5vw,66px), dòng 1.2; điện thoại 38px.
- **Title**: vai trò `title` dành tên lĩnh vực; tablet 26px, điện thoại 27px. Nhóm hàng 22px, điện thoại 18px; bước hướng dẫn 22px.
- **Body**: vai trò `body`, cỡ chuẩn 14px; mô tả mở đầu vẫn lớn hơn để giữ độ nổi bật. Văn bản hỗ trợ không nhỏ hơn 14px; đoạn giới thiệu giữ vai trò nhấn bằng cấp độ tiêu đề.
- **Label**: vai trò `label` cho nút/liên kết; nguồn hồ sơ 12px, điện thoại 11px. Không coi kích thước chữ thương hiệu phụ rất nhỏ là chuẩn cho nội dung đọc.

### Named Rules
**The Chữ thường cho tiêu đề Rule.** Giữ trọng lượng 400 cho tiêu đề trang chủ; dùng 700 để làm rõ hành động và các nhãn cần quét nhanh.

## Layout

Khung nội dung tối đa 1320px, rộng `calc(100% - 112px)`; giảm tổng lề xuống 72px ở ≤1150px và 40px ở ≤700px. Nhịp mục lớn đi từ 112px sang 80px ở ≤950px rồi 66px ở ≤700px. Đây là các điểm đổi bố cục riêng, không đồng nhất với breakpoint Bootstrap kế thừa.

Ảnh mở đầu phủ ngang, cao `min(960px,100svh)`, tối thiểu 780px; ≥1800px tối thiểu 860px. Ở ≤950px cao 90svh, tối thiểu 760px; ≤700px chiều cao tự động, tối thiểu 740px. Nội dung chừa khoảng đầu 225px, tablet 170px, điện thoại 162px cho thanh điều hướng. Ảnh `object-fit: cover`, tâm dọc 52–55%; ảnh doanh nghiệp phía dưới lấy tâm 60%.

Lĩnh vực có hai cột lệch nhịp, cột chẵn hạ 100px, tablet 70px; điện thoại một cột và bỏ độ lệch. Ảnh lĩnh vực cao 460px, tablet 340px, điện thoại 360px. Quy tắc ≤1150px đặt 370px cho ảnh thường nhưng selector ảnh cột chẵn vẫn có độ ưu tiên cao hơn: đây là sai khác cascade, không phải nhịp mới để nhân rộng.

Nhóm hàng có ba cột, hai cột ở ≤950px và một cột ở ≤370px; ảnh contain trên nền nhạt, tỷ lệ 1.3, điện thoại vuông, ≤370px là 1.5. Khối giới thiệu, hỗ trợ, doanh nghiệp, báo giá và FAQ chuyển một cột ở ≤700px. Danh sách chuẩn bị kế thừa 4/2/1 cột tại 900px/600px. Chân ảnh có ba lối danh mục ngang; điện thoại chuyển ba hàng cao tối thiểu 50px. Khoảng cuộn đến section là 32px.

## Elevation & Depth

Trang chủ dùng chồng lớp ảnh và nền bán trong suốt; bảng nhu cầu và khối cửa hàng là hai ngoại lệ có bóng đổ mềm để phân cấp bề mặt. Thanh điều hướng là lớp tuyệt đối trên ảnh, nền rgba(7,31,46,.76), không phải thanh cố định khi cuộn. Hai gradient phủ ảnh làm tối phía chữ và chân ảnh; chúng là chức năng bảo đảm đọc được trên ảnh, không phải họa tiết trang trí.

### Named Rules
**The Độ sâu từ ảnh Rule.** Tách nội dung bằng nền, lớp phủ và đường viền; giữ thẻ nội dung phẳng như bản triển khai.

## Shapes

Ảnh và nút chính vuông góc. Đường viền thường 1px, bộ chọn ảnh dùng vạch ngang thay cho chấm. Hình tròn vẫn có vai trò bản địa ở nút gợi ý cuộn và nền số/dấu trong phần chuẩn bị; không biến cạnh vuông thành lệnh cấm mọi hình tròn. Biểu tượng điều hướng dùng SVG nét 1.5, đầu nét bo tròn.

## Components

### Buttons

Nút mở đầu màu đồng, cao tối thiểu 58px, đệm theo `button-primary`; điện thoại cao tối thiểu 54px, đệm 15px 22px. Rê chuột đổi sang đồng sáng trong 0.2s. Nút báo giá bên dưới cao tối thiểu 56px, theo `button-quote`; kế thừa `filter: brightness(.94)` khi rê chuột. Nút viền có viền 1px và nền trong suốt, rê chuột dùng nền xanh đậm hơn, vẫn kế thừa bộ lọc sáng.

Liên kết hành động có đường dưới, vùng cao tối thiểu 44px; liên kết phụ trên ảnh dùng chữ trắng và viền nhạt. Lấy nét trên a/button/summary trong trang chủ có outline đồng 3px, lệch 5px. Liên kết bỏ qua đầu trang xuất hiện khi lấy nét.

### Cards / Containers

Thẻ lĩnh vực phẳng, ảnh trước và chữ bên dưới; ảnh phóng 1.035 khi rê liên kết, chuyển 0.65s cubic-bezier(.16,1,.3,1). Thẻ nhóm hàng dùng ảnh contain, khoảng đệm 28px (điện thoại 12px), phóng 1.04 trong 0.4s khi rê ảnh. Luôn giữ liên kết đến danh mục và nguồn hồ sơ; nhóm hàng không được thể hiện như SKU có giá/tồn kho đã xác nhận.

### Chips

Các tên mặt hàng dưới lĩnh vực là danh sách văn bản, không phải chip tương tác: nền trong suốt, đường phân cách phải, mục cuối bỏ viền. Không gán trạng thái chọn hoặc vai trò nút cho chúng.

### Navigation

Một header dùng chung cho các trang công khai, cao 76px; trên thanh đầu không hiển thị số điện thoại. Nút tìm hàng hình tròn dẫn tới `/tim-kiem`, bên cạnh lối yêu cầu báo giá. Ở ≤767px các liên kết desktop nhường chỗ cho menu, nút tìm và nút báo giá vẫn hiện. Menu có `aria-expanded`, `aria-controls`, nhãn mở/đóng, `hidden` khi đóng; chọn liên kết đóng menu, Escape đóng và đưa nét về nút. Menu là vùng mở rộng có thể cuộn, không phải hộp thoại có khóa tiêu điểm.

Ba lối ở chân ảnh dẫn trực tiếp tới `/danh-muc/bao-ho-lao-dong`, `/danh-muc/thiet-bi-vat-tu`, `/danh-muc/van-phong-pham`; đồng phục có lối riêng trong nội dung và chân trang. Menu cũng dẫn tới `/yeu-cau-bao-gia`; tư vấn dẫn trang đọc theo slug. Liên kết PDF mở thẻ mới với `rel="noreferrer"` và số trang nguồn khi có.

### Bộ chọn ảnh

Ba nút 44×44px, mỗi nút có nhãn riêng và `aria-pressed`; trạng thái hiện tại dùng vạch dày 4px thay vạch 2px, đồng thời nhãn ảnh thông báo `aria-live="polite"`. Ảnh nền đánh dấu trang trí, ảnh đầu tải ưu tiên; chuyển opacity 0.7s ease, không tự chạy. Chỉ lựa chọn chủ động thay ảnh.

### Báo giá và câu hỏi

Hai nút email mở thư nháp có nội dung điền trước; khách kiểm tra và tự gửi trong ứng dụng email. Zalo, điện thoại và email trực tiếp là lối thay thế. Trang chủ không có trường nhập, không có thao tác gửi biểu mẫu tự động; không tạo mẫu input mới từ hệ trang chủ để thay thế trang danh sách hiện hữu.

FAQ dùng `details`/`summary` bản địa, có thể mở độc lập; hàng cao tối thiểu 88px, điện thoại 78px. Khi người dùng chọn giảm chuyển động, trang chủ tắt transition/animation và phóng ảnh; cuộn mượt trên html được CSS chung tắt.

Trên desktop, ảnh FAQ kéo giãn theo toàn bộ chiều cao danh sách câu hỏi; trên điện thoại ảnh giữ tỷ lệ ngang 16:10.

Bảng nhu cầu lần lượt đưa các hàng vào tầm nhìn khi cuộn; khối cửa hàng nâng nhẹ cùng bóng đổ để báo hiệu một vùng nội dung mới. Mọi chuyển động này được bỏ qua khi bật `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** giữ phạm vi hệ trang chủ, kiểm tra CSS kế thừa trước khi áp dụng cho trang khác.
- **Do** dùng ảnh thật có nguồn, giữ đường dẫn hồ sơ và văn bản tiếng Việt có dấu.
- **Do** giữ lựa chọn ảnh chủ động, trạng thái bàn phím rõ và tùy chọn giảm chuyển động.

### Don't:
- **Don't** biến nhóm hàng thành sản phẩm có giá hoặc cam kết thương mại chưa được xác nhận.
- **Don't** biến bố cục mở đầu riêng thành khuôn bắt buộc cho mọi trang đọc hoặc danh mục.
- **Don't** nhân rộng ký tự văn bản dùng làm biểu tượng hoặc chữ phụ quá nhỏ thành quy chuẩn.

Không chuẩn hóa hoặc sửa trong lượt ghi nhận: các glyph ✓, +, ↑ còn ở checklist/FAQ/chân trang; sai khác cascade ảnh lĩnh vực tại 951–1150px; PRODUCT.md còn mô tả thiếu liên hệ trong khi giao diện đã trích nguồn hồ sơ. Đây là lỗi/độ lệch cần xem xét riêng, không phải quyết định hệ thống. Phần chỉ báo môi trường phát triển trong ảnh chụp không thuộc giao diện sản phẩm.
