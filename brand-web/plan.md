# Kế hoạch website Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê

## 1. Định hướng sản phẩm

### Mục tiêu

Xây dựng website vừa là hồ sơ năng lực hiện đại vừa là catalogue B2B có khả năng tạo đơn hỏi giá. Trang chủ cần làm rõ ngay lời hứa “hệ sinh thái cung ứng toàn diện”, sau đó giúp khách hàng đi theo một trong ba nhu cầu mua sắm:

1. **Bảo hộ lao động** - chọn sản phẩm đúng công việc và tiêu chuẩn.
2. **Thiết bị vật tư** - tìm nguồn hàng, thông số và khả năng cung ứng.
3. **Văn phòng phẩm trọn gói** - đặt nhu cầu mua định kỳ, gộp danh mục và nhận báo giá.

### Khách hàng ưu tiên

- Người phụ trách mua hàng/hành chính tại doanh nghiệp, trường học, nhà xưởng, dự án.
- Quản lý an toàn, quản lý vận hành cần chọn nhanh thiết bị phù hợp.
- Khách hàng tổ chức cần báo giá theo số lượng, hóa đơn và một đầu mối cung ứng.

### Chuyển đổi chính

**Mua hàng hoặc nhận báo giá** là hành động chuyển đổi theo loại giá. Luồng mua đề xuất: xem danh mục → lọc/tìm sản phẩm → thêm sản phẩm có giá cố định đã xác nhận vào giỏ → điền thông tin doanh nghiệp và nhận hàng → nhận mã đơn. Sản phẩm cần thỏa thuận giá được đưa vào yêu cầu báo giá riêng. Thanh toán trực tuyến và tài khoản khách hàng vẫn là pha sau.

## 2. Chiến lược nội dung và kiến trúc thông tin

### Menu cấp một

| Khu vực | Vai trò | Nội dung chính |
| --- | --- | --- |
| Trang chủ | Tạo tin cậy và điều hướng | Lời hứa thương hiệu, 3 trụ cột, quy trình phục vụ, năng lực, CTA |
| Bảo hộ lao động | Catalogue chuyên ngành | Quần áo, giày, mũ, găng, thiết bị bảo vệ theo nhu cầu thực tế |
| Thiết bị vật tư | Catalogue kỹ thuật | Nhóm vật tư/thiết bị, bộ lọc thông số, thương hiệu, yêu cầu báo giá |
| Văn phòng phẩm trọn gói | Bán hàng định kỳ | Danh mục tiêu hao, gói cung ứng, form nhu cầu định kỳ |
| Sản phẩm | Điểm vào tìm kiếm toàn bộ | Tìm kiếm, lọc theo lĩnh vực/thương hiệu/trạng thái hàng |
| Năng lực | Chứng minh doanh nghiệp | Hồ sơ, năng lực cung ứng, chứng nhận đã xác thực, quy trình |
| Tin tức/Tư vấn | Tạo nhu cầu và SEO | Hướng dẫn chọn hàng, kiến thức an toàn, thông báo doanh nghiệp |
| Liên hệ | Chuyển đổi | Hotline, địa chỉ, form, bản đồ khi có dữ liệu được duyệt |

### Nội dung cần doanh nghiệp bàn giao trước khi xây

- Logo vector, quy chuẩn nhận diện (nếu có), thông tin pháp lý, địa chỉ, hotline, email và giờ làm việc.
- Bản hồ sơ năng lực chính thức, danh sách chứng nhận còn hiệu lực và quyền công bố.
- Catalogue/SKU, ảnh sản phẩm, thông số, đơn vị tính, tình trạng hàng, quy tắc giá và thương hiệu được phép dùng.
- Quy trình xử lý báo giá: người nhận, SLA phản hồi, điều kiện đơn tối thiểu, khu vực giao và chính sách hóa đơn.
- Các minh chứng thật: dự án, khách hàng cho phép nêu tên, năng lực kho/giao nhận, đội ngũ.

## 3. Ý tưởng giao diện

### Ý tưởng chủ đạo: “Hệ điều phối cung ứng đáng tin cậy”

Không dùng ngôn ngữ bán lẻ vui nhộn hay hình ảnh công nghiệp nặng nề. Giao diện cần tạo cảm giác của một đối tác vận hành: rõ ràng, chuẩn mực, có tổ chức và sẵn sàng đáp ứng. Điểm khác biệt thị giác là ba “luồng cung ứng” cùng xuất phát từ một thương hiệu, thay vì ba website/danh mục rời rạc.

### Bảng màu đề xuất

| Token | Màu | Vai trò |
| --- | --- | --- |
| Navy tin cậy | `#082F49` | Header, tiêu đề chính, nền khối năng lực |
| Xanh công nghiệp | `#0E7490` | Liên kết, trạng thái hỗ trợ, lớp phụ |
| Cam an toàn | `#F97316` | CTA chính, điểm nhấn có chủ đích |
| Vàng cảnh báo nhạt | `#FEF3C7` | Tag/hộp lưu ý, không dùng cho chữ nhỏ |
| Xám thép | `#E2E8F0` | Viền, nền phân tách, icon phụ |
| Trắng lạnh | `#F8FAFC` | Nền chính |
| Mực | `#0F172A` | Nội dung văn bản |

Màu cam chỉ dùng để dẫn hành động. Ba lĩnh vực được phân biệt bằng ảnh, icon và nhãn; không tạo ba hệ màu cạnh tranh. Khi nhận logo/brand guide chính thức, palette này phải được đối chiếu và hiệu chỉnh, không xem là nhận diện đã phê duyệt.

### Typography và hình ảnh

- Chữ sans-serif tiếng Việt dễ đọc (ví dụ Be Vietnam Pro hoặc Inter), hierarchy đậm và tiết chế; số liệu/SKU có thể dùng tabular numerals.
- Ảnh hero ưu tiên ảnh thật: đội ngũ, hàng hóa, bối cảnh kho/công trình/văn phòng. Ảnh sản phẩm nền sạch, nhất quán góc chụp.
- Dùng các nét tuyến tính “điểm kết nối - tuyến cung ứng” rất nhẹ cho đồ họa hỗ trợ; không dùng icon bảo hộ chung chung làm hình ảnh chủ đạo.

## 4. Bố cục trang chủ

1. **Thanh tiện ích:** hotline, email, tra cứu/đăng nhập nếu có; không làm loãng navigation.
2. **Header sticky:** logo, menu, tìm kiếm nổi bật, nút Danh sách báo giá có số lượng.
3. **Hero:** thông điệp ngắn “Một đầu mối cho nhu cầu vận hành mỗi ngày”, mô tả hệ sinh thái, CTA `Khám phá danh mục` và `Nhận báo giá`; ảnh thật thể hiện ba bối cảnh sử dụng.
4. **Bộ chọn 3 trụ cột:** ba thẻ lớn có ảnh, nhu cầu giải quyết, vài nhóm hàng và link đi sâu. Đây là điểm điều hướng quan trọng nhất của màn hình đầu.
5. **Khối “Cung ứng theo nhu cầu, không chỉ theo SKU”:** ba bước Gửi nhu cầu → Đan Khuê tư vấn/báo giá → Giao hàng/hỗ trợ; chỉ dùng SLA khi có số liệu phê duyệt.
6. **Danh mục/sản phẩm nổi bật:** lưới tối đa 4-8 item thật; có nút xem tất cả, không hiển thị giá chưa xác thực.
7. **Năng lực doanh nghiệp:** hồ sơ, chứng nhận, nguồn hàng, quy trình - mỗi điều có bằng chứng liên kết tới trang Năng lực.
8. **Lĩnh vực phục vụ hoặc tình huống mua:** công trình, nhà xưởng, văn phòng, trường học… chỉ chọn các lĩnh vực có xác nhận.
9. **Khối yêu cầu báo giá:** form tối giản, có thể đính kèm danh sách/SKU; CTA rõ ràng.
10. **Bài viết hữu ích:** 3 bài mới nhất về chọn sản phẩm/cung ứng; phục vụ SEO có ích, không đăng tin mỏng.
11. **Footer:** thông tin pháp lý, liên hệ, danh mục nhanh, chính sách bảo mật và liên kết xã hội đã xác thực.

Trên mobile, hero ngắn hơn; ba trụ cột chuyển thành danh sách cuộn dọc; thanh Danh sách báo giá luôn dễ tiếp cận và form không quá nhiều trường.

## 5. Luồng thương mại điện tử đề xuất

### Catalogue và tìm kiếm

- Tìm theo tên, mã SKU, thương hiệu và nhóm hàng; gợi ý khi nhập từ 2-3 ký tự.
- Bộ lọc riêng từng trụ cột: kích cỡ/chất liệu/tiêu chuẩn với bảo hộ; thông số/đơn vị với vật tư; quy cách/nhãn hàng với văn phòng phẩm.
- Thẻ sản phẩm hiển thị ảnh, tên, SKU, trạng thái hàng và CTA báo giá. Dữ liệu thiếu không được che bằng nội dung giả.

### Trang chi tiết sản phẩm

- Album nhiều ảnh, breadcrumb, tên/SKU, thương hiệu, chất liệu, trạng thái hàng, thông số cấu trúc, đơn vị tính, chế độ giá, tài liệu đính kèm và sản phẩm liên quan.
- Chọn số lượng và đơn vị tính; sản phẩm có giá cố định được thêm vào giỏ hàng, sản phẩm cần thỏa thuận được thêm vào yêu cầu báo giá.
- Với hàng bảo hộ: diễn giải cách chọn theo môi trường làm việc chỉ khi có tài liệu chuẩn; không tuyên bố mức bảo vệ ngoài thông số nhà sản xuất.

### Giỏ hàng, đơn hàng và yêu cầu báo giá

- Giỏ hàng chỉ chứa dòng có giá cố định; kiểm tra lại giá và trạng thái hàng phía máy chủ trước khi tạo đơn, lưu ảnh chụp SKU/tên/đơn vị/đơn giá để giữ lịch sử.
- Form tạo đơn lưu thông tin liên hệ và địa chỉ nhận hàng tối thiểu; mã đơn và trạng thái thanh toán được theo dõi riêng, chưa tích hợp thanh toán trực tuyến.
- Yêu cầu báo giá vẫn hỗ trợ mặt hàng cần thỏa thuận hoặc nhu cầu chưa có SKU; lỗi gửi form không làm mất dữ liệu đang nhập.
- Một đơn có thể có nhiều vận đơn; nhân viên cập nhật trạng thái thủ công cho đến khi có quyết định và thông tin tích hợp hãng vận chuyển.

## 6. Đánh giá hạ tầng hiện có và kế hoạch VPS

### Phát hiện từ mã nguồn hiện tại (kiểm tra tĩnh)

- Kiến trúc Docker có bốn dịch vụ hợp lý cho khởi đầu: **Nginx 1.27**, **Next.js 16**, **PHP-FPM 8.3** và **MariaDB 11.4**; database có healthcheck, container có `restart: unless-stopped`, mạng nội bộ riêng và log rotation 10 MB × 3.
- Nginx hiện chỉ publish `80:80`; chưa có TLS, chuyển hướng HTTPS, HSTS, healthcheck cho các dịch vụ web hay header bảo mật.
- Tệp `.env` hiện mang mật khẩu mẫu. Đây là rủi ro nghiêm trọng nếu từng được commit hoặc dùng trên VPS; phải thay secret, loại khỏi Git và kiểm tra lịch sử trước khi triển khai.
- MariaDB không expose port ra host, là lựa chọn tốt. Upload được mount giữa backend và Nginx; cần bổ sung chính sách quyền, xác thực loại tệp, quét/giới hạn upload và quy trình backup trước khi cho người dùng tải lên.
- Chưa có thông tin IP/tên miền/SSH hoặc quyền truy cập VPS trong workspace, nên chưa thể khẳng định máy chủ đang hoạt động hay áp dụng cấu hình trực tiếp.

### Checklist cấu hình production trước khi go-live

1. **Bảo mật bí mật:** sinh mật khẩu dài/riêng, đặt `.env` ngoài repository hoặc trong secret manager, giới hạn quyền `600`, xoay toàn bộ secret mẫu.
2. **Tên miền và TLS:** trỏ DNS, tạo chứng chỉ Let’s Encrypt, tự gia hạn, Nginx lắng nghe `443`, redirect 80 → 443, chuyển tiếp `X-Forwarded-Proto`.
3. **Host hardening:** tạo user deploy không phải root, SSH key-only, firewall chỉ mở 22 (giới hạn IP nếu được), 80, 443; cập nhật bảo mật định kỳ và bật fail2ban/giải pháp tương đương.
4. **Docker vận hành:** dùng Docker Compose production, image/tag bất biến, healthcheck cho frontend/backend/Nginx, resource limits phù hợp cấu hình thực tế, không dùng `latest` cho image tự vận hành.
5. **Dữ liệu:** backup MariaDB tự động mỗi ngày sang nơi khác VPS, retention rõ ràng, mã hóa nơi lưu nếu cần; thử restore vào môi trường cô lập trước go-live.
6. **Quan sát:** uptime check URL công khai, cảnh báo chứng chỉ, disk/RAM/CPU, lỗi 5xx và backup; thiết lập người chịu trách nhiệm nhận cảnh báo.
7. **Kiểm thử release:** build sạch, chạy migration/init theo kiểm soát, test API/form/ảnh upload, test rollback và kiểm tra header HTTPS bằng công cụ bên ngoài.

### Thông tin cần để kiểm tra VPS trực tiếp ở bước tiếp theo

- IP hoặc domain, phương thức truy cập SSH (user + private-key qua kênh an toàn), hệ điều hành và thông số CPU/RAM/disk.
- DNS/quyền quản lý domain, chính sách backup mong muốn và người nhận cảnh báo.
- Xác nhận môi trường là VPS production hay staging, cùng cửa sổ bảo trì được phép cấu hình.

## 7. Lộ trình triển khai không vượt phạm vi

| Pha | Kết quả bàn giao | Điều kiện hoàn thành |
| --- | --- | --- |
| 0. Chuẩn bị | Nội dung nguồn, catalogue chuẩn hóa, tài sản thương hiệu, quyền VPS | Không còn dữ liệu/claim chưa được xác thực |
| 1. Thiết kế UX/UI | Sitemap, wireframe, design system, desktop/mobile prototype | Doanh nghiệp duyệt luồng báo giá và nội dung trang chủ |
| 2. Nền tảng catalogue | Quản trị sản phẩm, API, danh mục, tìm kiếm/lọc, upload an toàn | Nhập và hiển thị được SKU thật |
| 3. Chuyển đổi | Giỏ yêu cầu báo giá, email/CRM, analytics có consent | Form được test end-to-end và có chủ sở hữu xử lý |
| 4. Production | VPS hardened, HTTPS, backup, monitoring, runbook | Diễn tập deploy/rollback và backup restore thành công |
| 5. Tối ưu | SEO nội dung, performance, đo funnel, cải tiến catalogue | Quyết định dựa trên dữ liệu truy cập/yêu cầu thật |

## 8. Giả định và quyết định cần xác nhận

- Bản kế hoạch này suy luận từ yêu cầu và cấu trúc dự án hiện có; chưa xác minh trực quan nội dung hồ sơ PDF vì môi trường thiếu công cụ render PDF.
- Website ưu tiên khách hàng doanh nghiệp và luồng báo giá, không mặc định là web bán lẻ thanh toán tức thì.
- Màu sắc/giao diện là hướng đề xuất, phải được đối chiếu logo và nhận diện chính thức trước khi thiết kế màn hình.
- Chưa có quyền truy cập VPS nên phần hạ tầng là đánh giá cấu hình tĩnh và checklist, không phải xác nhận vận hành thực tế.
