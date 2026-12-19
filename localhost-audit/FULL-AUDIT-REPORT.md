# Báo cáo SEO: Đan Khuê (localhost:8082)

Ngày 18/12/2026.

## Kết luận

**Điểm: 46/100.** Nền kỹ thuật ổn: trang tải nhanh từ máy chủ, đọc được không cần JavaScript, không có liên kết nội bộ hỏng. Site chưa nên mở cho Google vì hơn nửa trang sản phẩm là dữ liệu mẫu. Việc có lợi nhất lúc này là ẩn dữ liệu mẫu và hoàn thiện các trang danh mục.

1. 20/38 trang sản phẩm là dữ liệu mẫu công khai, 16 trang có giá chưa xác nhận.
2. LCP trang chủ trên di động khoảng 19,2 giây (lab).
3. Danh mục không có H1, không có trong sitemap; Thiết bị vật tư mang tiêu đề Đồng phục.

## Phạm vi và giới hạn

Đã thu thập 59 URL (57 trang HTML, 1 PDF, 1 chuyển hướng); sitemap có 45 URL.

- Audit trên localhost: không có tên miền, HTTPS, dữ liệu Google, backlink hay thứ hạng thật.
- Công cụ thu thập của plugin chặn localhost nên đã dùng trình thu thập riêng, chỉ đọc, giới hạn 150 trang (không chạm giới hạn).
- Hiệu năng là số đo lab bằng Chromium, không phải Lighthouse hay dữ liệu người dùng; chưa đo INP.
- Phân tích chạy trực tiếp, không dùng các tác nhân phụ; không chạy Lighthouse Agentic Browsing.
- Không tra tên thương hiệu trên web để tránh gửi thông tin dự án ra ngoài.
- Điểm số là đánh giá có căn cứ theo phát hiện, không phải số của Google.

## Điểm từng phần

| Phần | Trọng số | Điểm | Đóng góp |
|---|---|---|---|
| Technical SEO | 22 | 58 | 12.8 |
| Content Quality | 23 | 42 | 9.7 |
| On-Page SEO | 20 | 48 | 9.6 |
| Schema / Structured Data | 10 | 20 | 2.0 |
| Performance (CWV) | 10 | 45 | 4.5 |
| AI Search Readiness | 10 | 50 | 5.0 |
| Images | 5 | 55 | 2.8 |

## Số đo hiệu năng (trung vị 3 lần, lab)

| Thiết bị, trang | LCP (ms) | CLS | Chặn luồng chính (ms) | Ảnh (KB) |
|---|---|---|---|---|
| mobile / | 19200 | 0.0 | 649 | 3152 |
| mobile /danh-muc/bao-ho-lao-dong | 2184 | 0 | 57 | 45 |
| mobile /san-pham/gang-tay-bao-ho | 1548 | 0.0 | 541 | 10 |
| mobile /bai-viet/cach-chon-giay-bao-ho-lao-dong | 1816 | 0 | 94 | 95 |
| desktop / | 228 | 0.0 | 0 | 3289 |
| desktop /danh-muc/bao-ho-lao-dong | 164 | 0.0 | 0 | 37 |
| desktop /san-pham/gang-tay-bao-ho | 192 | 0.0 | 22 | 34 |
| desktop /bai-viet/cach-chon-giay-bao-ho-lao-dong | 168 | 0.0 | 0 | 108 |

## Phát hiện chi tiết

### Technical SEO

Điểm tốt: robots.txt và sitemap.xml trả 200; trang không tồn tại trả đúng 404; Nội dung có sẵn trong HTML máy chủ, không phụ thuộc JavaScript; Không có liên kết nội bộ hỏng trong 59 URL đã thu thập.

**[High] Chưa cố định tên miền chính thức (SITE_URL trống)**

Gửi Host: vi-du.test thì sitemap trả về http://vi-du.test/. Nginx cũng không chuyển X-Forwarded-Proto, nên khi TLS kết thúc ở nginx thì canonical và sitemap vẫn ghi http. Nguồn: brand-web/frontend/src/lib/dia-chi-goc.ts, brand-web/docker/nginx/default.conf.

- Cách sửa: Đặt SITE_URL=https://<tên miền thật> trên máy chủ thật trước khi mở cho Google; trang chủ cũng nên dùng diaChiGoc() thay vì tự đọc Host.
- Kiểm tra: Gọi sitemap.xml với Host lạ: URL vẫn phải là tên miền chính thức.

**[High] Chỉ 1 trong 57 trang HTML có canonical**

Chỉ bài viết trong CSDL có canonical. Trang chủ, danh mục, sản phẩm, tư vấn đều thiếu; /bai-viet?q=... và ?chu-de=... cũng vào chỉ mục được với cùng một tiêu đề.

- Cách sửa: Thêm alternates.canonical cho mọi loại trang; đặt noindex cho kết quả tìm kiếm ?q=.
- Kiểm tra: Mỗi trang có đúng một canonical tuyệt đối, không kèm tham số.

**[High] 4 trang danh mục không có trong sitemap**

sitemap.ts chỉ liệt kê trang chủ, bài viết, tư vấn, sản phẩm (45 URL), không có /danh-muc/*.

- Cách sửa: Thêm các trang danh mục đang dùng vào sitemap.ts.
- Kiểm tra: sitemap.xml chứa đủ /danh-muc/*.

**[Medium] Trang giao diện cũ /giao-dien-goc đang mở**

Trả 200, không có noindex, dùng cùng tiêu đề với trang chủ. Không có liên kết nội bộ trỏ tới.

- Cách sửa: Xóa route này hoặc đặt noindex.
- Kiểm tra: /giao-dien-goc trả 404 hoặc có noindex.

**[Low] Menu đi qua chuyển hướng tạm 307**

/danh-muc/van-phong-pham được liên kết từ mọi trang nhưng chuyển 307 sang /danh-muc/van-phong-pham-tron-goi.

- Cách sửa: Trỏ thẳng liên kết tới URL cuối; dùng permanentRedirect cho chuyển hướng lâu dài.
- Kiểm tra: Không còn liên kết nội bộ nào trả 3xx.

**[Low] /quan-tri chỉ chặn bằng robots.txt**

robots.txt chặn thu thập nhưng không ngăn URL bị hiện trong kết quả. Trang cũng dùng chung tiêu đề với trang chủ.

- Cách sửa: Thêm X-Robots-Tag: noindex cho /quan-tri; bỏ Disallow tương ứng để Google đọc được thẻ này.
- Kiểm tra: Header X-Robots-Tag xuất hiện ở /quan-tri.

**[Low] Thiếu header bảo mật**

Phản hồi trang chủ không có CSP, X-Content-Type-Options, Referrer-Policy và còn lộ X-Powered-By.

- Cách sửa: Thêm header ở nginx và đặt poweredByHeader: false.
- Kiểm tra: curl -I hiển thị các header mới.

### Content Quality

Điểm tốt: Bài chọn giày bảo hộ khoảng 1.580 từ, có dẫn nguồn thông tư và tài liệu tiêu chuẩn; 4 bài tư vấn có nguồn tham khảo; Trang chủ công bố tên công ty, mã số thuế, địa chỉ, điện thoại.

**[Critical] 20 trong 38 trang sản phẩm là dữ liệu mẫu đang công khai**

Các trang SKU DK-MAU-001 đến DK-MAU-020 ghi 'Sản phẩm mẫu đang chờ cập nhật thông tin chính thức' và không có ảnh. 16 sản phẩm trong số đó hiện giá niêm yết và giá khuyến mãi. Chúng nằm trong sitemap, 12 sản phẩm hiện ngay trên trang chủ.

- Cách sửa: Chuyển 20 sản phẩm mẫu sang trạng thái không công khai cho tới khi có ảnh, thông số và giá thật.
- Kiểm tra: Tìm 'Sản phẩm mẫu' trên toàn site phải ra 0 trang; sitemap giảm 20 URL.

**[High] Trang sản phẩm gần như giống nhau**

145 trong 703 cặp trang sản phẩm giống nhau từ 60% trở lên (cao nhất 81%). Phần lớn chữ là biểu mẫu và khối hỗ trợ dùng chung; phần riêng thường chỉ 1-2 câu.

- Cách sửa: Viết riêng cho mỗi sản phẩm: công dụng, tiêu chuẩn, chất liệu, cỡ, môi trường dùng, ảnh thật, tài liệu hãng.
- Kiểm tra: Đo lại độ giống nhau: dưới 60% với sản phẩm đã cập nhật.

**[High] Trang danh mục quá mỏng**

Phần nội dung chính chỉ 95-176 từ, chủ yếu là tên nhóm hàng. Phần hướng dẫn và checklist đã có trong du-lieu-danh-muc.ts nhưng không hiện trên trang.

- Cách sửa: Hiện lại phần giới thiệu, checklist và liên kết bài tư vấn đã có sẵn trong mã.
- Kiểm tra: Mỗi danh mục có đoạn mở đầu, hướng dẫn chọn và liên kết bài viết.

**[Medium] Thiếu trang Giới thiệu, Liên hệ và chính sách**

/gioi-thieu và /lien-he trả 404; chân trang không có chính sách giao hàng, đổi trả, bảo mật dù site thu thập thông tin cá nhân.

- Cách sửa: Tạo trang Giới thiệu, Liên hệ và các chính sách đã được doanh nghiệp duyệt.
- Kiểm tra: Các trang trả 200 và có liên kết ở chân trang.

### On-Page SEO

Điểm tốt: Mọi trang đều có tiêu đề và mô tả; Đường dẫn ngắn, tiếng Việt không dấu; Ngôn ngữ trang khai báo đúng là vi.

**[High] Trang Thiết bị vật tư mang tiêu đề 'Đồng phục'**

/danh-muc/thiet-bi-vat-tu có title 'Đồng phục | Đan Khuê' nhưng nội dung là PCCC, bàn ghế, tủ kệ. Trong bảng product_categories, bản ghi id 2 tên 'Đồng phục' lại có slug và sector_slug là thiet-bi-vat-tu.

- Cách sửa: Sửa bản ghi id 2 trong quản trị cho khớp, hoặc lấy tiêu đề từ field.name.
- Kiểm tra: Title của trang là 'Thiết bị vật tư ...'.

**[High] Cả 4 trang danh mục không có H1**

Không có H1 cả trong HTML máy chủ lẫn sau khi chạy JavaScript; trên di động không có chữ nào cho biết đang ở danh mục gì.

- Cách sửa: Thêm H1 và đoạn giới thiệu ngắn ở đầu bo-loc-danh-muc.tsx.
- Kiểm tra: Mỗi trang danh mục có đúng một H1.

**[Medium] H1 trang chủ thay đổi theo băng chuyền**

H1 trong HTML là 'Bảo hộ lao động', rồi tự đổi thành 'Đồng phục', 'Văn phòng phẩm'. Trang chủ không có H1 nói Đan Khuê là ai, ở đâu.

- Cách sửa: Đặt một H1 cố định về công ty và khu vực; tiêu đề từng slide dùng thẻ p hoặc h2.
- Kiểm tra: H1 không đổi sau 30 giây.

**[Medium] Tiêu đề thiếu từ khóa và khu vực**

Title trang chủ và danh mục không nhắc Đà Nẵng; nhiều title sản phẩm dưới 30 ký tự. Hai sản phẩm trùng title 'Áo polo đồng phục'. page-a4 có 2 H1 và slug không mô tả sản phẩm.

- Cách sửa: Dùng bảng đề xuất fixes/04-titles-and-descriptions.csv.
- Kiểm tra: Không còn title trùng; title chính có khu vực.

**[Medium] Chỉ 2 trang có ảnh và tiêu đề khi chia sẻ**

Chỉ trang chủ và bài viết trong CSDL có Open Graph. Chia sẻ danh mục, sản phẩm hoặc bài tư vấn qua Zalo, Facebook có thể không hiện ảnh đúng.

- Cách sửa: Thêm openGraph dùng ảnh sản phẩm/danh mục.
- Kiểm tra: og:image có trên mọi loại trang.

### Schema / Structured Data

Điểm tốt: Bài viết trong CSDL có BlogPosting JSON-LD hợp lệ về cú pháp.

**[High] Thiếu dữ liệu cấu trúc của doanh nghiệp**

Chỉ 1 trong 57 trang HTML có JSON-LD. Tên, địa chỉ, điện thoại, mã số thuế chỉ ở dạng chữ.

- Cách sửa: Dán fixes/01-organization-schema.jsonld vào trang chủ.
- Kiểm tra: Rich Results Test đọc được Store không lỗi.

**[Medium] Sản phẩm và đường dẫn chưa có schema**

Trang sản phẩm có breadcrumb nhìn thấy được nhưng không có BreadcrumbList hoặc Product.

- Cách sửa: Thêm BreadcrumbList cho danh mục, sản phẩm, bài viết. Chỉ thêm Product/Offer cho sản phẩm có ảnh và giá thật.
- Kiểm tra: Rich Results Test không báo lỗi.

### Performance (CWV)

Điểm tốt: CLS gần 0 trên cả 4 trang đo; LCP di động 1,5-2,2 giây ở trang danh mục, sản phẩm, bài viết; TTFB cục bộ dưới 60 ms.

**[Critical] LCP trang chủ trên di động khoảng 19,2 giây**

Trung vị 3 lần đo phòng lab (mạng 1,6 Mbps, CPU chậm 4 lần). Ba ảnh /api/banner/1-3 là JPEG gốc 1920x2560, tổng 2,8 MB, tải cùng lúc. Nguồn: banner-ba-nganh.tsx đặt unoptimized; API trả Cache-Control: no-store nên lần xem sau vẫn tải lại.

- Cách sửa: Bỏ unoptimized cho ảnh banner, chỉ tải slide đầu rồi mới tải slide sau, và cho phép cache ảnh kèm phiên bản trong URL.
- Kiểm tra: Đo lại cùng cấu hình: LCP dưới 2,5 giây, ảnh trang chủ dưới 500 KB.

**[Low] JavaScript khoảng 300 KB mỗi trang**

Mọi trang đo được tải 298-310 KB JavaScript đã nén; thời gian chặn luồng chính trên di động 649 ms ở trang chủ, 541 ms ở trang sản phẩm.

- Cách sửa: Tải chậm hộp báo giá, PDF và phần bình luận.
- Kiểm tra: Thời gian chặn dưới 200 ms trên cùng cấu hình.

### AI Search Readiness

Điểm tốt: robots.txt không chặn bot AI; Nội dung đọc được không cần JavaScript; Bài chọn giày có cấu trúc rõ và dẫn nguồn.

**[Medium] Thông tin nhận diện doanh nghiệp yếu**

Không có schema doanh nghiệp, trang Giới thiệu hay liên kết hồ sơ ngoài (Google Business Profile, Facebook).

- Cách sửa: Thêm schema, trang Giới thiệu; nối sameAs khi có hồ sơ thật.
- Kiểm tra: Tên, địa chỉ, điện thoại giống nhau ở site và hồ sơ ngoài.

**[Info] Không có llms.txt**

/llms.txt trả 404. Google Search không dùng tệp này nên không cần ưu tiên.

- Cách sửa: Có thể bỏ qua.
- Kiểm tra: Không áp dụng.

### Images

Điểm tốt: Không có ảnh thiếu thuộc tính alt; không có ảnh hỏng trong 55 ảnh đã tải; Ảnh danh mục và sản phẩm được tối ưu theo kích thước màn hình.

**[Medium] Ảnh nội dung dùng alt rỗng**

Trang danh mục và phần lớn ảnh trang chủ có alt="" (25 trong 28 ảnh trang chủ), kể cả ảnh nhóm hàng, nên Google Hình ảnh thiếu mô tả.

- Cách sửa: Dùng tên nhóm hàng làm alt cho ảnh sản phẩm trong lưới; giữ alt rỗng cho ảnh trang trí.
- Kiểm tra: Ảnh nhóm hàng có alt là tên nhóm.

**[Medium] 20 sản phẩm chưa có ảnh**

Cả 20 sản phẩm mẫu hiện 'Chưa có ảnh sản phẩm'.

- Cách sửa: Chụp ảnh thật trước khi công khai lại.
- Kiểm tra: Không còn trang sản phẩm thiếu ảnh.

## Từ khóa nên nhắm

Chưa đo lượng tìm kiếm hay thứ hạng; độ khó ước lượng từ kết quả tìm kiếm.

| Từ khóa | Ý định | Độ khó | Cơ hội | Việc nên làm | Trang |
|---|---|---|---|---|---|
| bảo hộ lao động đà nẵng | Commercial | High | High | Trang chủ + danh mục | /danh-muc/bao-ho-lao-dong |
| giày bảo hộ lao động đà nẵng | Transactional | Medium | High | Mở trang danh mục con | Chưa có |
| găng tay bảo hộ lao động | Commercial | High | Medium | Mở trang danh mục con | Chưa có |
| găng tay chống hóa chất | Commercial | High | Medium | Trang sản phẩm đủ tiêu chuẩn + bài hướng dẫn | Chưa có |
| áo phản quang đà nẵng | Transactional | Medium | High | Tối ưu trang hiện có | /san-pham/ao-phan-quang |
| mũ bảo hộ lao động | Transactional | High | Medium | Mở trang danh mục con | Chưa có |
| mặt nạ phòng độc | Transactional | High | Medium | Thay trang mẫu bằng sản phẩm thật | Chưa có |
| dây đai an toàn toàn thân | Transactional | Medium | Medium | Tối ưu trang hiện có | /san-pham/trang-bi-an-toan-tren-cao |
| may đồng phục bảo hộ lao động đà nẵng | Commercial | Medium | High | Tạo trang dịch vụ may, in, thêu | Chưa có |
| đồng phục công nhân đà nẵng | Commercial | Medium | High | Mở trang danh mục con | Chưa có |
| áo polo đồng phục in logo đà nẵng | Commercial | Medium | Medium | Tối ưu trang hiện có | /san-pham/ao-polo-dong-phuc |
| văn phòng phẩm đà nẵng | Commercial | High | High | Tối ưu danh mục | /danh-muc/van-phong-pham-tron-goi |
| văn phòng phẩm trọn gói cho doanh nghiệp | Commercial | Medium | High | Tối ưu danh mục | /danh-muc/van-phong-pham-tron-goi |
| giày bảo hộ S1 S2 S3 khác nhau | Informational | Medium | High | Đã có bài, thêm liên kết tới sản phẩm | /bai-viet/cach-chon-giay-bao-ho-lao-dong |
| danh mục trang cấp bảo hộ theo thông tư 25/2022 | Informational | Medium | High | Viết bài mới | Chưa có |

## Câu hỏi khách thường quan tâm

Suy ra từ các trang cùng ngành, không phải dữ liệu 'Mọi người cũng hỏi' của Google.

| Câu hỏi | Site đã trả lời |
|---|---|
| S1, S2, S3 trên giày bảo hộ khác nhau thế nào? | Có |
| Doanh nghiệp phải cấp bảo hộ lao động cho vị trí nào? | Chưa |
| Chọn găng tay chống hóa chất theo tiêu chuẩn nào? | Chưa |
| Đặt hàng số lượng ít có được không? | Chưa |
| Có xuất hóa đơn VAT không? | Chưa |
| Giao hàng ở đâu, phí thế nào? | Chưa |

## So với đối thủ tại Đà Nẵng

Đối chiếu danasafety.vn, baoholaodongnama.com, baoholaodongdanang.com.

| Tiêu chí | Đan Khuê | Đối thủ | Lợi thế |
|---|---|---|---|
| Tiêu đề trang chủ | Không nhắc Đà Nẵng | Cả 3 đều có 'Bảo hộ lao động Đà Nẵng' | Đối thủ |
| Danh mục con | 404 (24 danh mục con có trong CSDL, không có trang) | Có trang riêng cho giày, găng tay, mũ, áo phản quang (Nam Á, baoholaodongdanang.com) | Đối thủ |
| Hướng dẫn chuyên sâu | 1 bài dài có dẫn nguồn, 4 bài tư vấn | Chưa đối chiếu đủ | Chưa kết luận |
| Câu hỏi VAT, số lượng ít, giao hàng | Chưa trả lời cụ thể | Nam Á trả lời ngay trên trang chủ | Đối thủ |

## Nội dung còn thiếu

| Chủ đề | Vì sao | Ưu tiên |
|---|---|---|
| Trang danh mục con (giày, găng tay, mũ, áo phản quang...) | 2 trong 3 đối thủ có trang riêng cho từng nhóm | High |
| May, in, thêu đồng phục tại Đà Nẵng | Có xưởng riêng nhưng không có trang dịch vụ | High |
| Giới thiệu, liên hệ, VAT, giao hàng, đổi trả | Người mua doanh nghiệp cần trước khi gửi yêu cầu | High |
| Danh mục cấp phát bảo hộ theo Thông tư 25/2022 | Các trang cùng ngành đã có bài về chủ đề này | Medium |
| Chọn găng tay theo EN 388, EN ISO 374 | Nhiều trang cùng ngành đã có bài | Medium |
