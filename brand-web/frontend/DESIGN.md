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
  bannerNavy: "#021642"
  bannerDeep: "#010C28"
typography:
  display:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "clamp(36px,calc(34px + 1vw),44px)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  hero:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "clamp(40px,calc(18px + 3.4vw),72px)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.028em"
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
  header:
    backgroundColor: "{colors.white}"
    textColor: "{colors.heading}"
    height: "76px"
  header-quote:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.white}"
    rounded: "10px"
    height: "44px"
  banner:
    backgroundColor: "{colors.bannerNavy}"
    textColor: "{colors.white}"
    typography: "{typography.hero}"
  banner-frame:
    rounded: "20px"
  banner-tab:
    backgroundColor: "transparent"
    textColor: "{colors.white}"
    height: "104px"
---

# Design System: Đan Khuê

## Overview

**Creative North Star: "B2B Industrial Modern"**

Giữ nguyên thứ tự section, nội dung, hình ảnh, dữ liệu và chức năng của trang chủ hiện có. Tạo cảm giác công nghiệp hiện đại bằng chữ dễ quét, bề mặt trắng/xám sáng, đường viền trung tính và bóng nhẹ; xanh #030382 chỉ nhấn ở hành động, biểu tượng, liên kết và vùng nhận diện.

Tài liệu ghi giao diện trang chủ đang triển khai tại `src/app/(khach-hang)/page.tsx`, `src/app/trang-chu-cung-ung.css` và `src/app/trang-chu-moi.css`. Header dùng chung nằm ở `src/app/dieu-huong-chung.tsx` + `src/app/dau-trang.css` (lớp `dt-`); banner trang chủ ở `src/app/banner-ba-nganh.tsx` + `src/app/banner-ba-nganh.css` (lớp `bn-`). Font Be Vietnam Pro variable được tải bằng `next/font/local` ở `src/app/layout.tsx`, hỗ trợ trọng lượng 400–700 và ký tự tiếng Việt. Token nền tảng tập trung tại `src/app/bang-mau.css`; trang chủ ánh xạ token riêng mà không đổi màu nhận diện của các trang khác.

**Key Characteristics:**
- Giữ ảnh thật, tỷ lệ/cách cắt và thứ tự section hiện tại.
- Banner H1 40–72px/700; H1 trang khác 40–44px/700; H2 30–34px/600; H3 20–22px/600; tên sản phẩm 16px/600.
- Body 15px/400, line-height 1.6; menu và nút 500–600.
- Nút 8px, card 12px, section 16px; elevation mềm màu slate.
- Header trắng một hàng dùng chung mọi trang; banner trang chủ là bảng điều khiển ba ngành trên nền xanh hải quân sâu.
- Giữ tab sản phẩm, FAQ và biểu mẫu tư vấn.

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
- **H1 banner trang chủ**: 40–72px; 700/1.08, tracking -0.028em; ba dòng ngành, dòng đang chọn trắng, dòng khác trắng 34% (≥3:1 trên nền banner). Điện thoại 32–40px.
- **H1 trang khác**: 40–44px; 700/1.2.
- **H2**: 30–34px; 600/1.3.
- **H3**: 20–22px; 600/1.4. Riêng tên sản phẩm 16px/600.
- **Body**: 15px/400, line-height 1.6; secondary/muted dùng palette có tương phản.
- **Controls**: menu/nút 500–600, chiều cao nút chính 48px; input 48px và cỡ chữ 16px.

### Named Rules
**B2B hierarchy rule.** Hạn chế chữ đậm: chỉ H1 700; tiêu đề và tên sản phẩm 600; body 400; menu/nút 500–600.

## Layout

Giữ nguyên bố cục, thứ tự section, copy, hình ảnh, dữ liệu và luồng của `src/app/(khach-hang)/page.tsx`. Banner trang chủ: lưới hai cột (chữ trái, khung ảnh ngành phải), dải ba tab ngành ở chân banner; điện thoại xếp ảnh trước, chữ sau, tab cuộn ngang. Ngay dưới là hàng bốn lợi ích nền trắng. Danh mục, lợi ích, nhóm hàng, đối tác, quy trình, gallery, giới thiệu, FAQ và form tư vấn giữ nguyên thứ tự. Header một hàng: từ 1180px hiện menu ngang; nhỏ hơn dùng ngăn kéo bên phải; dưới 768px ẩn tài khoản và nút báo giá khỏi hàng (có trong ngăn kéo). Các grid và carousel dùng breakpoint hiện có, không thay đổi cấu trúc component.

## Elevation & Depth

Header sticky nền trắng 88% có blur; khi cuộn thu 76→64px (mobile 64→58px), bỏ viền đáy và thêm bóng mềm. Banner: ảnh banner quản trị là lớp nền (độ mờ 62%) dưới các lớp phủ xanh hải quân đậm dần sang trái để chữ luôn đạt tương phản; khung ảnh ngành nổi bằng bóng sâu ba lớp, thẻ chú thích trắng đè mép trái khung. Ba bậc bóng trang chủ (`--dk-bong-1/2/3`, sắc #02224A) ở `src/app/chieu-sau-trang-chu.css`. Card dùng viền slate và bóng trung tính nhẹ, không có bóng tím hoặc elevation mạnh. Chuyển động carousel/tab giữ nguyên và tuân theo `prefers-reduced-motion`.

### Named Rules
**The Industrial surface Rule.** Tách nhóm nội dung bằng mặt trắng/xám sáng và viền slate; chỉ dùng bóng mềm, lệch nhẹ, không dùng halo xanh.

## Shapes

Nút dùng bo 8px, card 12px, section 16px; khung ảnh banner bo 20px (điện thoại 16px), nút tạm dừng banner tròn. Đường viền component dùng #E2E8F0, biểu tượng điều hướng dùng SVG nét đồng nhất.

## Components

### Buttons

Nút chính cao 48px, bo 8px, nền #030382 và chữ trắng; hover dùng #02025E. Nút phụ có nền trắng, chữ #263244 và viền trung tính; trạng thái hover đảo sang xanh và chữ trắng. Menu/nút dùng trọng lượng 500–600; vòng lấy nét rõ và dùng màu chủ đạo.

### Cards / Containers

Card danh mục, sản phẩm và FAQ dùng bán kính 12px, viền #E2E8F0 và bóng neutral rất nhẹ. Section đối tác/form dùng 16px. Tên sản phẩm 16px/600; luôn giữ nguyên liên kết và nội dung dữ liệu, không biểu diễn nhóm hàng như SKU có giá/tồn kho đã xác nhận.

### Chips

Các tên mặt hàng dưới lĩnh vực là danh sách văn bản, không phải chip tương tác: nền trong suốt, đường phân cách phải, mục cuối bỏ viền. Không gán trạng thái chọn hoặc vai trò nút cho chúng.

### Navigation

Header một hàng dùng chung mọi trang khách hàng: logo trái, menu giữa (Trang chủ, Về Đan Khuê, Giải pháp, Sản phẩm ▾, Bài viết ▾, Hỗ trợ), phải là tìm kiếm, tài khoản, giỏ hàng và nút "Yêu cầu báo giá" (#030382, bo 10px, cao 44px). Mục menu có gạch chân xanh 3px mọc từ giữa khi rê chuột/lấy nét và đứng yên ở mục đang xem (`aria-current`). Kính lúp mở thành ô tìm kiếm chiếm chỗ menu; từ 1440px nút tìm kiếm có chữ gợi ý. 1180–1279px ẩn dòng phụ logo và thu nút báo giá thành biểu tượng. Menu con và menu tài khoản là thẻ trắng bo 12px chỉ dùng bóng, không viền. Menu tài khoản là disclosure (`aria-expanded`, Esc đóng). Ngăn kéo là `<dialog>` modal trượt từ phải, chia nhóm Ngành hàng / Khám phá / Tài khoản. Mọi điều khiển tối thiểu 44px.

### Banner ba ngành

Dải ba tab (`role="tablist"`, phím mũi tên/Home/End, roving tabindex) gồm biểu tượng, tên ngành và mô tả ngắn. Tab đang chọn có thanh tiến trình trắng 3px ở mép trên chạy 7 giây rồi chuyển ngành; dừng khi rê chuột, lấy nét trong banner hoặc bấm nút tạm dừng 44px; tắt hẳn khi `prefers-reduced-motion`. Chọn ngành thì dòng tương ứng trong H1 sáng lên, ảnh ngành hiện bằng clip-path từ phải (1s, ease-out) và thẻ chú thích đổi nội dung kèm liên kết vào danh mục ngành. Ảnh ngành lấy từ `/trang-chu-*.webp`; ảnh banner quản trị chỉ làm nền.

### Báo giá và câu hỏi

FAQ dùng nút có `aria-expanded`/`aria-controls`; một câu trả lời mở tại một thời điểm, có thể đóng lại. Ảnh FAQ hiển thị cạnh danh sách trên desktop và ẩn trên điện thoại.

Form tư vấn giữ nguyên các trường tên, điện thoại, email, nội dung, trạng thái gửi và thông báo xác nhận. Input cao 48px, chữ nhập 16px để tránh zoom trên điện thoại; placeholder tương phản tối thiểu 4.5:1.

Tab sản phẩm, menu và FAQ tiếp tục hoạt động bằng các điều khiển hiện có. Chuyển động trang trí được tắt khi bật `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** giữ phạm vi hệ trang chủ, kiểm tra CSS kế thừa trước khi áp dụng cho trang khác.
- **Do** dùng ảnh thật có nguồn, giữ đường dẫn hồ sơ và văn bản tiếng Việt có dấu.
- **Do** cho banner tự chuyển chỉ khi có nút tạm dừng, dừng khi rê chuột/lấy nét và tôn trọng giảm chuyển động.

### Don't:
- **Don't** biến nhóm hàng thành sản phẩm có giá hoặc cam kết thương mại chưa được xác nhận.
- **Don't** biến bố cục mở đầu riêng thành khuôn bắt buộc cho mọi trang đọc hoặc danh mục.
- **Don't** nhân rộng ký tự văn bản dùng làm biểu tượng hoặc chữ phụ quá nhỏ thành quy chuẩn.

Không chuẩn hóa hoặc sửa trong lượt ghi nhận: các glyph ✓, +, ↑ còn ở checklist/FAQ/chân trang; sai khác cascade ảnh lĩnh vực tại 951–1150px; PRODUCT.md còn mô tả thiếu liên hệ trong khi giao diện đã trích nguồn hồ sơ. Đây là lỗi/độ lệch cần xem xét riêng, không phải quyết định hệ thống. Phần chỉ báo môi trường phát triển trong ảnh chụp không thuộc giao diện sản phẩm.
