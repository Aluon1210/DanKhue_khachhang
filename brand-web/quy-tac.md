# Quy tắc triển khai website Đan Khuê

## 1. Mục tiêu và phạm vi

- Website là điểm chạm B2B ưu tiên: giới thiệu năng lực, giúp khách hàng tìm hàng nhanh và chuyển nhu cầu thành yêu cầu báo giá/đơn hàng.
- Ba trụ cột phải luôn xuất hiện đúng tên, không thay thế hay gộp chung: **Bảo hộ lao động**, **Thiết bị vật tư**, **Văn phòng phẩm trọn gói**.
- Không dùng số liệu doanh thu, số năm hoạt động, logo khách hàng, chứng nhận, thương hiệu phân phối hoặc cam kết giao hàng nếu chưa có tài liệu được duyệt từ Đan Khuê.
- Giai đoạn đầu là “catalogue thương mại điện tử + yêu cầu báo giá”; chỉ bật thanh toán trực tuyến khi đã có quy trình giá, tồn kho, hóa đơn, giao nhận và đối soát được phê duyệt.

## 2. Nguyên tắc thương hiệu và nội dung

- Giọng điệu: chuẩn xác, chủ động, thực tế, hỗ trợ doanh nghiệp mua sắm; tránh sáo ngữ và hô hào không có bằng chứng.
- Mỗi trang sản phẩm phải có: ảnh thật, mã SKU, tình trạng hàng, đơn vị tính, thông số, tài liệu kỹ thuật nếu có, lĩnh vực, nút “Thêm vào yêu cầu báo giá” và nút liên hệ nhanh.
- Nội dung an toàn lao động phải dùng hướng dẫn/kỹ thuật do nhà sản xuất hoặc hồ sơ doanh nghiệp xác thực; không thay thế tư vấn an toàn chuyên môn.
- Ảnh phải có quyền sử dụng, tên tệp có nghĩa, văn bản thay thế (alt) tiếng Việt. Ảnh chứng từ/chứng nhận chỉ hiển thị khi đã xác minh còn hiệu lực.
- Mọi biểu mẫu phải nêu mục đích thu thập dữ liệu và chỉ yêu cầu thông tin tối thiểu để xử lý báo giá.

## 3. Quy tắc UX và giao diện

- Ưu tiên một hành động chính theo ngữ cảnh: **Nhận báo giá** trên trang giới thiệu; **Thêm vào yêu cầu báo giá** trên danh mục/sản phẩm. Không cạnh tranh bằng nhiều CTA chính trong cùng một khối.
- Luôn cho phép đi vào từng trụ cột trong tối đa một thao tác từ trang chủ, tìm kiếm ở mọi trang desktop/mobile, và xem giỏ yêu cầu báo giá liên tục.
- Thiết kế mobile-first; các thao tác chạm có vùng kích hoạt tối thiểu 44 × 44 px; không chỉ truyền đạt trạng thái bằng màu.
- Bảo đảm tương phản chữ/màu đạt WCAG 2.2 AA, điều hướng bàn phím đầy đủ, focus nhìn thấy được, nhãn form rõ ràng và thông báo lỗi có ích.
- Không tự chạy carousel, video có âm thanh, pop-up che nội dung hoặc hiệu ứng làm chậm thao tác mua hàng. Chuyển động chỉ để phản hồi thao tác và tôn trọng `prefers-reduced-motion`.
- Trang chủ không là catalogue vô hạn: kể một câu chuyện năng lực ngắn rồi dẫn khách đến danh mục phù hợp.

## 4. Quy tắc chức năng và dữ liệu

- Mô hình dữ liệu sản phẩm tối thiểu: mã, tên, lĩnh vực, nhóm hàng, thương hiệu, thông số, đơn vị tính, ảnh, trạng thái hàng, giá/cờ “liên hệ”, thứ tự hiển thị và SEO metadata.
- Giá B2B có thể khác theo số lượng/khách hàng. Nếu chưa có bảng giá công khai, hiển thị “Liên hệ nhận giá” thay vì giá suy đoán.
- Giỏ báo giá phải lưu ít nhất SKU, số lượng, đơn vị tính và ghi chú; gửi xác nhận cho khách và lưu yêu cầu có mã tra cứu cho nhân viên.
- Quản trị phải phân quyền tối thiểu: quản trị hệ thống, biên tập catalogue và xử lý báo giá. Không chia sẻ tài khoản dùng chung.
- Có chống spam biểu mẫu (rate limit/CAPTCHA phù hợp), kiểm tra dữ liệu phía máy chủ, nhật ký thao tác quản trị và sao lưu dữ liệu.

## 5. Quy tắc kỹ thuật, bảo mật và vận hành VPS

- Bí mật không được commit vào Git, giao diện hoặc log. Tệp `.env` trên máy chủ phải có quyền đọc giới hạn; thay ngay mọi mật khẩu mẫu/mật khẩu đã từng lộ.
- Bản production chỉ mở cổng cần thiết: 80/443 công khai; SSH dùng khóa, tắt đăng nhập root/mật khẩu khi có thể; MariaDB và PHP-FPM chỉ ở mạng Docker nội bộ.
- HTTPS là bắt buộc: chứng chỉ tự gia hạn, chuyển hướng HTTP sang HTTPS và đặt HSTS sau khi tên miền hoạt động ổn định.
- Cấu hình reverse proxy phải chuyển tiếp `Host`, `X-Forwarded-Proto`, IP khách và giới hạn kích thước/tốc độ upload; thêm security headers sau khi kiểm thử tương thích.
- Mọi deployment phải có: build lặp lại được, kiểm tra sức khỏe cho frontend/backend/database, bản sao lưu trước khi cập nhật, khả năng rollback và nhật ký giới hạn dung lượng.
- Sao lưu MariaDB hằng ngày, giữ bản off-server theo chính sách được phê duyệt; định kỳ diễn tập khôi phục, không chỉ kiểm tra có tệp backup.
- Theo dõi uptime, dung lượng đĩa, CPU/RAM, lỗi 5xx, hết hạn chứng chỉ, thất bại backup và dung lượng log; có người nhận cảnh báo rõ ràng.

## 6. Chuẩn nghiệm thu

- Không phát hành khi còn dữ liệu mẫu, link hỏng, nội dung placeholder, secret mẫu, lỗi console hoặc form không gửi được.
- Kiểm tra tối thiểu: Chrome/Edge/Safari mobile, 360 px, 768 px, 1280 px; tìm kiếm, lọc, thêm/sửa/xóa giỏ báo giá, form lỗi/thành công, ảnh lỗi, không có hàng và API/database không sẵn sàng.
- Lighthouse/performance, accessibility và SEO được đo sau khi có giao diện; ảnh dùng kích thước phù hợp, lazy-load ngoài màn hình đầu tiên, không đưa thư viện không cần thiết vào trang chủ.
- Mọi thay đổi production đều có người phụ trách, thời điểm, phạm vi, phương án rollback và kết quả kiểm tra sau triển khai.

## 7. Quy ước ngôn ngữ, chú thích và tên tệp

- Toàn bộ nội dung do dự án tạo hoặc chỉnh sửa phải viết bằng tiếng Việt, gồm giao diện, thông báo, tài liệu, nội dung mẫu, nhật ký hướng dẫn và chú thích mã nguồn. Giữ nguyên các thuật ngữ kỹ thuật, tên thư viện, khóa cấu hình, giao thức và nội dung do bên thứ ba quy định khi việc dịch làm thay đổi cách hệ thống hoạt động.
- Mỗi hàm, lớp, mô-đun hoặc khối xử lý nghiệp vụ phải có chú thích bằng tiếng Việt đặt ngay trước phần khai báo. Chú thích phải nói rõ thành phần đó làm gì, dữ liệu hoặc sự kiện nào nó xử lý, và kết quả hay tác động chính mà nó tạo ra.
- Khi sửa một hàm hoặc khối nghiệp vụ, phải cập nhật chú thích tương ứng để phản ánh đúng chức năng hiện tại; không giữ lại chú thích mơ hồ, lỗi thời hoặc chỉ lặp lại tên mã nguồn.
- Tệp mới do dự án tạo phải dùng tên tiếng Việt không dấu, có ý nghĩa và dùng dấu gạch nối để phân tách từ, ví dụ `danh-sach-san-pham.ts` hoặc `xu-ly-yeu-cau-bao-gia.ts`. Không dùng tên chung chung như `utils.ts`, `helper.ts` hoặc `test1.ts`.
- Giữ nguyên tên tệp bắt buộc bởi framework, công cụ, giao thức hoặc hệ điều hành, ví dụ `package.json`, `page.tsx`, `.env`, `docker-compose.yml` và `Dockerfile`; chỉ đặt tên tiếng Việt cho tệp do dự án tự định nghĩa.
