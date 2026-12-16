---
name: "Đan Khuê — B2B Industrial Modern"
description: "Giữ nguyên bố cục trang chủ; dùng phân cấp chữ, bề mặt sáng và điểm nhấn xanh công nghiệp."
colors:
  primary: "#030382"
  primaryHover: "#02025E"
  primaryLight: "#EEEEFA"
  heading: "#182338"
  body: "#263244"
  secondary: "#475569"
  muted: "#64748B"
  white: "#ffffff"
  surface: "#F1F5F9"
  border: "#E2E8F0"
typography:
  display:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "clamp(36px,calc(34px + 1vw),44px)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  headline:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "clamp(30px,calc(24px + .65vw),34px)"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  title:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "clamp(20px,calc(16px + .4vw),22px)"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "15px"
    fontWeight: 500
rounded:
  vuong: "8px"
  card: "12px"
  section: "16px"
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
    backgroundColor: "{colors.primary}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.vuong}"
    padding: "10px 18px"
  button-primary-hover:
    backgroundColor: "{colors.primaryHover}"
  button-quote:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.white}"
    rounded: "{rounded.vuong}"
    padding: "15px 24px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.white}"
    rounded: "{rounded.vuong}"
    padding: "15px 24px"
  button-outline-hover:
    backgroundColor: "{colors.primary}"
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

**Creative North Star: "B2B Industrial Modern"**

Giữ nguyên thứ tự section, nội dung, hình ảnh, dữ liệu và chức năng của trang chủ hiện có. Tạo cảm giác công nghiệp hiện đại bằng chữ dễ quét, bề mặt trắng/xám sáng, đường viền trung tính và bóng nhẹ; xanh #030382 chỉ nhấn ở hành động, biểu tượng, liên kết và vùng nhận diện.

Tài liệu ghi giao diện trang chủ đang triển khai tại `src/app/(khach-hang)/page.tsx`, `src/app/trang-chu-cung-ung.css` và `src/app/trang-chu-moi.css`. Font Be Vietnam Pro variable được tải bằng `next/font/local` ở `src/app/layout.tsx`, hỗ trợ trọng lượng 400–700 và ký tự tiếng Việt. Token nền tảng tập trung tại `src/app/bang-mau.css`; trang chủ ánh xạ token riêng mà không đổi màu nhận diện của các trang khác.

**Key Characteristics:**
- Giữ ảnh thật, tỷ lệ/cách cắt và thứ tự section hiện tại.
- H1 40–44px/700; H2 30–34px/600; H3 20–22px/600; tên sản phẩm 16px/600.
- Body 15px/400, line-height 1.6; menu và nút 500–600.
- Nút 8px, card 12px, section 16px; elevation mềm màu slate.
- Giữ sticky header, carousel chủ động, FAQ, tab sản phẩm và biểu mẫu tư vấn.

Bằng chứng: source trang chủ, CSS và font trong `public/phong-chu`; đối chiếu ảnh viewport 1440×900, 768×1024 và 390×844. Đây là bản ghi nguồn triển khai, không phải chứng nhận toàn bộ tiêu chí WCAG.

## Colors

Cập nhật ngày 15/12/2026 cho hệ B2B Industrial Modern; xanh nhận diện vẫn là **#030382**.

- Nguồn chuẩn: `src/app/bang-mau.css`; biến `--dk-home-*` chỉ được dùng trong homepage.
- Primary: #030382; hover: #02025E; tint: #EEEEFA.
- Heading: #182338; body: #263244; secondary: #475569; muted: #64748B.
- White: #FFFFFF; surface: #F1F5F9; border: #E2E8F0.
- Chỉ dùng xanh thương hiệu cho CTA, icon, liên kết, trạng thái active và nhận diện chính; chữ trên nền xanh dùng trắng.
- Bóng dùng slate trung tính, độ mờ thấp; không thêm bóng tím hoặc đổi màu nhận diện của trang khác.
- Trạng thái lỗi/thành công phân biệt bằng nội dung, nhãn và biểu tượng, không thêm đỏ/xanh lá/cam.
- Các tên biến cũ như --dk-orange, --dk-dong là bí danh tương thích của màu chủ đạo, không còn là màu cam/đồng.
- Mẫu PDF báo giá và các trang ngoài phạm vi trang chủ tiếp tục giữ hệ màu hiện có.

## Typography

**Display Font:** Be Vietnam Pro, dự phòng Arial/sans-serif.
**Body Font:** Be Vietnam Pro, dự phòng Arial/sans-serif.

Be Vietnam Pro variable được tự lưu trữ tại `public/phong-chu/be-vietnam-pro-variable.ttf`, hỗ trợ tiếng Việt và dải trọng lượng 400–700. `next/font/local` tải font với `font-display: swap` và cung cấp biến cho CSS toàn cục lẫn trang chủ.

### Hierarchy
- **H1**: 40–44px; 700/1.2, giữ tối thiểu 40px trên điện thoại.
- **H2**: 30–34px; 600/1.3.
- **H3**: 20–22px; 600/1.4. Riêng tên sản phẩm 16px/600.
- **Body**: 15px/400, line-height 1.6; secondary/muted dùng palette có tương phản.
- **Controls**: menu/nút 500–600, chiều cao nút chính 48px; input 48px và cỡ chữ 16px.

### Named Rules
**B2B hierarchy rule.** Hạn chế chữ đậm: chỉ H1 700; tiêu đề và tên sản phẩm 600; body 400; menu/nút 500–600.

## Layout

Giữ nguyên bố cục, thứ tự section, copy, hình ảnh, dữ liệu và luồng của `src/app/(khach-hang)/page.tsx`. Hero ảnh nền vẫn dùng lớp phủ trắng để chữ dễ đọc; danh mục, lợi ích, nhóm hàng, đối tác, quy trình, gallery, giới thiệu, FAQ và form tư vấn giữ nguyên thứ tự. Sticky header dùng bố cục desktop và chuyển sang menu/tìm kiếm trên mobile theo breakpoint của khung khách hàng. Các grid và carousel dùng breakpoint hiện có, không thay đổi cấu trúc component.

## Elevation & Depth

Header dùng chung sticky trên đầu trang. Hero giữ ảnh thật cùng lớp phủ trắng chuyển sắc để đảm bảo tương phản chữ; lớp cong chân ảnh không mang bóng màu. Card dùng viền slate và bóng trung tính nhẹ, không có bóng tím hoặc elevation mạnh. Chuyển động carousel/tab giữ nguyên và tuân theo `prefers-reduced-motion`.

### Named Rules
**The Industrial surface Rule.** Tách nhóm nội dung bằng mặt trắng/xám sáng và viền slate; chỉ dùng bóng mềm, lệch nhẹ, không dùng halo xanh.

## Shapes

Nút dùng bo 8px, card 12px, section 16px; nút điều khiển carousel và icon tròn giữ nguyên hình dạng bản địa. Đường viền component dùng #E2E8F0, biểu tượng điều hướng dùng SVG nét đồng nhất.

## Components

### Buttons

Nút chính cao 48px, bo 8px, nền #030382 và chữ trắng; hover dùng #02025E. Nút phụ có nền trắng, chữ #263244 và viền trung tính; trạng thái hover đảo sang xanh và chữ trắng. Menu/nút dùng trọng lượng 500–600; vòng lấy nét rõ và dùng màu chủ đạo.

### Cards / Containers

Card danh mục, sản phẩm và FAQ dùng bán kính 12px, viền #E2E8F0 và bóng neutral rất nhẹ. Section đối tác/form dùng 16px. Tên sản phẩm 16px/600; luôn giữ nguyên liên kết và nội dung dữ liệu, không biểu diễn nhóm hàng như SKU có giá/tồn kho đã xác nhận.

### Chips

Các tên mặt hàng dưới lĩnh vực là danh sách văn bản, không phải chip tương tác: nền trong suốt, đường phân cách phải, mục cuối bỏ viền. Không gán trạng thái chọn hoặc vai trò nút cho chúng.

### Navigation

Header sticky hiện có giữ nguyên chức năng tìm kiếm, giỏ hàng, yêu cầu báo giá và menu responsive. Trên mobile, menu/tìm kiếm xếp lại theo layout hiện hữu; link, điều khiển và CTA giữ vùng tương tác tối thiểu 44px. Chỉ giảm độ nặng chữ menu/CTA ở trang chủ, không đổi route hoặc hành vi của header dùng chung.

### Bộ chọn ảnh

Ba nút 44×44px, mỗi nút có nhãn riêng và `aria-pressed`; trạng thái hiện tại dùng vạch dày 4px thay vạch 2px, đồng thời nhãn ảnh thông báo `aria-live="polite"`. Ảnh nền đánh dấu trang trí, ảnh đầu tải ưu tiên; chuyển opacity 0.7s ease, không tự chạy. Chỉ lựa chọn chủ động thay ảnh.

### Báo giá và câu hỏi

FAQ dùng nút có `aria-expanded`/`aria-controls`; một câu trả lời mở tại một thời điểm, có thể đóng lại. Ảnh FAQ hiển thị cạnh danh sách trên desktop và ẩn trên điện thoại.

Form tư vấn giữ nguyên các trường tên, điện thoại, email, nội dung, trạng thái gửi và thông báo xác nhận. Input cao 48px, chữ nhập 16px để tránh zoom trên điện thoại; placeholder tương phản tối thiểu 4.5:1.

Carousel, tab sản phẩm, menu và FAQ tiếp tục hoạt động bằng các điều khiển hiện có. Chuyển động trang trí được tắt khi bật `prefers-reduced-motion`.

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
