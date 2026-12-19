# Kế hoạch sửa SEO

## Làm ngay (ngày 1-7)

| Việc | Ưu tiên | Nơi sửa | Công sức | Phụ thuộc | Cách kiểm tra | Dấu hiệu tốt |
|---|---|---|---|---|---|---|
| Ẩn 20 sản phẩm mẫu DK-MAU-* | Critical | Codebase/CMS | Low | Không | Không còn trang nào chứa 'Sản phẩm mẫu' | Sitemap giảm 20 URL |
| Tối ưu 3 ảnh banner trang chủ | Critical | Codebase/CMS | Medium | Không | LCP di động dưới 2,5 giây ở cùng cấu hình | Tổng ảnh trang chủ dưới 500 KB |
| Sửa tiêu đề Thiết bị vật tư, thêm H1 cho 4 danh mục | High | Codebase/CMS | Low | Không | Mỗi danh mục có 1 H1 khớp title | Trang danh mục bắt đầu có lượt hiển thị |
| Thêm canonical, Open Graph; đưa danh mục vào sitemap | High | Codebase/CMS | Low | Dùng SITE_URL | Mỗi trang có 1 canonical tuyệt đối | Search Console nhận đủ URL |
| Đặt SITE_URL và chuyển X-Forwarded-Proto | High | Hosting/DNS | Low | Cần tên miền thật | Sitemap không đổi khi Host lạ | Không có URL http trong Search Console |
| Thêm schema doanh nghiệp | High | Codebase/CMS | Low | Xác nhận thông tin ở fixes/README.md | Rich Results Test không lỗi | Google nhận diện đúng tên, địa chỉ |
| Gỡ /giao-dien-goc, noindex ?q= và /quan-tri | Medium | Codebase/CMS | Low | Không | Các URL trả 404 hoặc noindex | Không có trang rác trong chỉ mục |

## Làm tiếp (tuần 2-8)

| Việc | Ưu tiên | Nơi sửa | Công sức | Phụ thuộc | Cách kiểm tra | Dấu hiệu tốt |
|---|---|---|---|---|---|---|
| Mở trang danh mục con có sản phẩm thật | High | Codebase/CMS | Medium | Sau khi ẩn dữ liệu mẫu | Danh mục con trả 200, có ít nhất vài sản phẩm thật | Lượt hiển thị theo từng nhóm hàng |
| Cập nhật ảnh, thông số, mô tả riêng từng sản phẩm | High | Codebase/CMS | High | Cần tài liệu hãng | Độ giống nhau dưới 60% | Số sản phẩm được lập chỉ mục |
| Tạo trang Giới thiệu, Liên hệ, chính sách, may đồng phục | High | Codebase/CMS | Medium | Nội dung được duyệt | Trả 200, có ở chân trang | Số yêu cầu báo giá |
| Viết 2 bài: cấp phát theo Thông tư 25/2022, chọn găng tay | Medium | Codebase/CMS | Medium | Liên kết tới danh mục con | Có nguồn gốc, liên kết sản phẩm | Lượt hiển thị truy vấn hỏi đáp |
| Tạo hoặc kiểm tra Google Business Profile | High | Off-Site Accounts | Low | Cần địa chỉ chính xác | Tên, địa chỉ, điện thoại khớp site | Lượt gọi và chỉ đường |

## Kiểm tra lại ngày 17/01/2027

- LCP trang chủ dưới 2,5 giây trên cùng cấu hình lab.
- Không còn trang sản phẩm mẫu trong sitemap.
- Mọi trang có một canonical và một H1.
- Rich Results Test không báo lỗi trên tên miền thật.
