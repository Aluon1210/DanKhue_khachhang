# Cơ sở dữ liệu

## Seeder website cho VPS

[`mariadb/001-khoi-tao-day-du.sql`](./mariadb/001-khoi-tao-day-du.sql) là tệp SQL chuẩn duy nhất để khởi tạo một database mới. Tệp gồm schema và dữ liệu catalogue/banner hiện tại, được cập nhật từ database local ngày 15/12/2026. Bộ khởi tạo dùng MariaDB 11.4, gồm 27 bảng, 18 sản phẩm, 3 danh mục, 51 biến thể, 35 cấu hình thuộc tính, 20 ảnh sản phẩm, 3 banner và 3 bậc báo giá; ảnh được nhúng trực tiếp trong SQL.

Với VPS và volume MariaDB mới, sao chép `brand-web/.env.example` thành `.env`, đặt mật khẩu riêng, rồi chạy `docker compose up -d --build` từ `brand-web`. Docker Compose nạp tệp chuẩn vào database `MYSQL_DATABASE`. Schema đã bao gồm giỏ hàng tài khoản và lịch sử đơn hàng. Không chạy thêm dữ liệu mẫu hoặc chuỗi migration cũ khi khởi tạo theo cách này.

Với volume đã có dữ liệu, Docker không tự chạy lại các tệp khởi tạo. Dùng migration tương ứng để nâng cấp schema; seeder dừng trước khi ghi nếu phát hiện nội dung đã có. Seeder không mang theo tài khoản thật, phiên đăng nhập, giỏ hàng, tư vấn hay giao dịch khách hàng. Một tài khoản kỹ thuật bị khóa giữ quan hệ người tạo nội dung.

## Bộ đếm thông báo chưa xem

Schema đầy đủ có `viewed_at` cho yêu cầu tư vấn và bình luận. Khi nâng cấp volume MariaDB hiện hữu, sao lưu trước rồi chạy migration `020-theo-doi-thong-bao-da-xem.sql` từ thư mục `brand-web`:

```powershell
docker compose cp database/mariadb/020-theo-doi-thong-bao-da-xem.sql db:/tmp/020-theo-doi-thong-bao-da-xem.sql
docker compose exec db mariadb -u TEN_NGUOI_DUNG -p TEN_DATABASE --execute 'source /tmp/020-theo-doi-thong-bao-da-xem.sql'
```

Sau migration, yêu cầu tư vấn cũ và bình luận đang chờ duyệt được tính là chưa xem. Mở nội dung từng mục sẽ đánh dấu đã xem; duyệt hoặc ẩn bình luận cũng đồng thời đánh dấu đã xem. Bộ đếm bình luận chỉ tính bình luận đang chờ duyệt.

## Lượt xem bài viết

Schema đầy đủ có bảng `article_views` để đếm lượt mở trang chi tiết theo bài viết hoặc bài hướng dẫn. Với volume MariaDB hiện hữu, sao lưu trước rồi chạy migration `022-luot-xem-bai-viet.sql` từ thư mục `brand-web`:

```powershell
docker compose cp database/mariadb/022-luot-xem-bai-viet.sql db:/tmp/022-luot-xem-bai-viet.sql
docker compose exec db mariadb -u TEN_NGUOI_DUNG -p TEN_DATABASE --execute 'source /tmp/022-luot-xem-bai-viet.sql'
```

Mỗi lần người đọc mở trang chi tiết được tính là một lượt xem; tải lại trang được tính thêm. Bộ đếm gửi yêu cầu sau khi trang mở để tránh tính các lượt tải trước nội dung như lượt xem. Thời gian đăng hiển thị theo mốc `published_at` đã lưu; bài hướng dẫn tĩnh không có ngày đăng được xác nhận nên chỉ hiện lượt xem.

Hướng dẫn dựng VPS, tạo quản trị viên và cập nhật seeder: [TRIEN-KHAI-VPS.md](./TRIEN-KHAI-VPS.md).

Xuất lại tệp chuẩn từ database local bằng Node.js 22 trở lên, sau khi đã cài dependency trong `frontend`:

```sh
node --env-file=frontend/.env.local scripts/xuat-seeder.mjs
docker compose build frontend
node scripts/kiem-tra-seeder.mjs
```

Chạy từ `brand-web`. Phép kiểm tra tạo database và frontend Docker riêng, khởi tạo từ một tệp SQL, đối chiếu schema, số lượng, checksum dữ liệu/ảnh, thử chặn nạp trùng và kiểm tra các trang/API trên database mới; sau đó dọn tài nguyên kiểm tra. [`mariadb/seeder-manifest.json`](./mariadb/seeder-manifest.json) ghi số bản ghi và checksum của lần xuất.

## Dữ liệu mẫu MariaDB và MySQL

Sau khi khởi tạo schema và chạy các migration của ứng dụng, nhập [`mariadb/du-lieu-mau.sql`](./mariadb/du-lieu-mau.sql) vào database phát triển. Seeder gộp 4 danh mục, 35 cấu hình thuộc tính biến thể, 3 banner và 2 sản phẩm mẫu từ các tệp SQL. Sản phẩm dùng một tài khoản kỹ thuật đã khóa để giữ liên kết người tạo và người cập nhật.

Với Docker Compose, chạy từ `brand-web`. Điền `TEN_NGUOI_DUNG` và `TEN_DATABASE` theo `MYSQL_USER` và `MYSQL_DATABASE` trong `.env`, rồi nhập mật khẩu khi được hỏi.

```powershell
docker compose cp database/mariadb/du-lieu-mau.sql db:/tmp/dankhue-du-lieu-mau.sql
docker compose exec db mariadb --default-character-set=utf8mb4 -u TEN_NGUOI_DUNG -p -D TEN_DATABASE --execute 'source /tmp/dankhue-du-lieu-mau.sql'
```

Với phpMyAdmin, chọn database phát triển, mở tab **Nhập** và chọn cùng tệp SQL. Seeder chạy theo yêu cầu, giữ các bản ghi đã có và bổ sung mô tả còn trống cho danh mục mẫu. Hai sản phẩm mẫu được đặt ở trạng thái xuất bản để có thể xem trên giao diện phát triển.

## Nhập thư mục ảnh bảo hộ lao động

[`scripts/nhap-anh-bhld.mjs`](../scripts/nhap-anh-bhld.mjs) nhập các thư mục lá trong `uploads/bhld` thành sản phẩm đã xuất bản. Mỗi thư mục lá là một sản phẩm, toàn bộ ảnh trong thư mục được lưu vào album; sản phẩm dùng `pricing_mode='quote'` nên giao diện hiển thị **Liên hệ báo giá** và không hiển thị đơn giá. Tệp `.heic` được lưu nguyên dạng `image/heic`; nếu cần hỗ trợ mọi trình duyệt, hãy chuyển chúng sang JPG/PNG trước khi nhập.

Chạy từ thư mục `brand-web` sau khi database đã có đủ schema và migration:

```sh
node --env-file=.env scripts/nhap-anh-bhld.mjs --dry-run
node --env-file=.env scripts/nhap-anh-bhld.mjs
```

Script có thể chạy lại an toàn cho các SKU bắt đầu bằng `BHLD-IMPORT` do script quản lý; ảnh của các sản phẩm đã nhập sẽ được đồng bộ lại. Có thể đổi thư mục nguồn bằng biến `BHLD_IMAGE_DIR`, hoặc dùng `--skip-heic` để bỏ qua ảnh HEIC.

Trên production, tiến trình `dankhue-khachhang` chạy bằng PM2 và kết nối MariaDB native tại `127.0.0.1:3306`; không dùng cổng container `3308`.

## Cơ sở dữ liệu MongoDB

MongoDB được bổ sung riêng, chưa thay thế API MariaDB hiện tại. Dữ liệu mẫu chỉ dùng để phát triển, có `is_demo: true` và sản phẩm ở trạng thái `draft`; giá và SKU là minh họa, không công bố cho khách.

Schema MariaDB đang dùng cho API, album nhiều ảnh, giỏ hàng và vận đơn được mô tả riêng tại [`mariadb/README.md`](./mariadb/README.md). Các bảng MongoDB bên dưới vẫn là thiết kế tham khảo, chưa phải luồng nghiệp vụ đang hoạt động.

Ứng dụng đang chạy là Next.js, kết nối trực tiếp MariaDB qua `frontend/src/lib/co-so-du-lieu.ts`. Thông tin schema và migration cũ nằm trong [`mariadb/README.md`](./mariadb/README.md).

Trong `brand-web/.env`, đặt `MONGO_ROOT_USER`, `MONGO_ROOT_PASSWORD` bằng thông tin riêng. Chạy từ `brand-web`:

```powershell
docker compose -f docker-compose.yml -f docker-compose.mongo.yml up -d mongodb
docker compose -f docker-compose.yml -f docker-compose.mongo.yml exec mongodb mongosh --username $env:MONGO_ROOT_USER --password $env:MONGO_ROOT_PASSWORD --authenticationDatabase admin /workspace/database/di-tru/001-khoi-tao.js
docker compose -f docker-compose.yml -f docker-compose.mongo.yml exec -e MONGO_SEED_DEMO=yes mongodb mongosh --username $env:MONGO_ROOT_USER --password $env:MONGO_ROOT_PASSWORD --authenticationDatabase admin /workspace/database/du-lieu-mau/001-catalogue.js
```

Các biến PowerShell cần được thiết lập trong phiên làm việc; Compose đọc `.env` nhưng PowerShell không tự nạp nó. Không đưa mật khẩu vào mã nguồn. Mặc định tên cơ sở dữ liệu là `dankhue`; có thể truyền `MONGO_DATABASE` vào container khi chạy script.

## Quy ước thiết kế

- `products` lưu thuộc tính chung linh hoạt; `product_variants` lưu SKU duy nhất, thuộc tính riêng, `pricing_mode` (`fixed` hoặc `quote`), giá VND theo số nguyên và đơn vị.
- `carts` thuộc khách hàng; khi chốt tách dòng giá cố định sang đơn hàng và dòng cần báo giá sang yêu cầu. Các bước này chưa được API thực hiện.
- `quote_requests`, `quotations`, `orders`, `invoices` chứa bản chụp dòng hàng để bảo toàn lịch sử; giá dùng số nguyên VND. Mã nghiệp vụ được đánh chỉ mục duy nhất.
- `orders` có trạng thái xử lý riêng với `payments`. Phương thức dự kiến `bank_transfer`, `cod`, và dành chỗ cho cổng thanh toán sau này; không lưu thông tin thẻ.
- Một `orders` có nhiều `shipments`. `shipment_events` lưu sự kiện, chỉ mục duy nhất theo hãng và mã sự kiện khi có; backend tương lai phải xác thực webhook, xử lý lặp/sai thứ tự và tổng hợp trạng thái đơn.
- `customers` là tài khoản mua hàng; `users` là nhân viên. Đăng nhập, phân quyền và bảo vệ dữ liệu cá nhân chưa được triển khai trong migration.
- Đây là thiết kế nền và chỉ mục, không phải API hoặc ràng buộc nghiệp vụ hoàn chỉnh. Các thao tác nhiều tài liệu cần chiến lược giao dịch/replica set và kiểm thử trước khi đưa vào vận hành.
