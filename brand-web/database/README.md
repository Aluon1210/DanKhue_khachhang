# Cơ sở dữ liệu

## Catalogue sản phẩm cho VPS

[`mariadb/du-lieu-san-pham.sql`](./mariadb/du-lieu-san-pham.sql) chứa catalogue từ cơ sở dữ liệu local ngày 10/12/2026. Bản xuất gồm 18 sản phẩm đã xuất bản, 4 danh mục, 51 biến thể, 20 ảnh được lưu trong SQL và 3 bậc báo giá. Một tài khoản kỹ thuật bị khóa giữ liên kết người tạo và người cập nhật sản phẩm.

Với volume MariaDB mới, chạy `docker compose up -d --build` từ `brand-web`. Docker Compose nạp catalogue vào database `MYSQL_DATABASE` sau khi hoàn tất các migration. Các lần khởi động sau dùng dữ liệu trong volume.

Với volume đã khởi tạo, giữ nguyên volume. Nếu database chưa có sản phẩm và đã chạy đủ các migration từ 006 đến 015, nạp catalogue một lần từ thư mục `brand-web`. Bản nạp cập nhật bốn danh mục theo slug.

```sh
docker compose exec -T db sh -c 'mariadb --default-character-set=utf8mb4 -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" < /docker-entrypoint-initdb.d/016-du-lieu-san-pham.sql'
```

## Dữ liệu mẫu MariaDB và MySQL

Sau khi khởi tạo schema và chạy các migration của ứng dụng, nhập [`mariadb/du-lieu-mau.sql`](./mariadb/du-lieu-mau.sql) vào database phát triển. Seeder gộp 4 danh mục, 35 cấu hình thuộc tính biến thể, 3 banner và 2 sản phẩm mẫu từ các tệp SQL. Sản phẩm dùng một tài khoản kỹ thuật đã khóa để giữ liên kết người tạo và người cập nhật.

Với Docker Compose, chạy từ `brand-web`. Điền `TEN_NGUOI_DUNG` và `TEN_DATABASE` theo `MYSQL_USER` và `MYSQL_DATABASE` trong `.env`, rồi nhập mật khẩu khi được hỏi.

```powershell
docker compose cp database/mariadb/du-lieu-mau.sql db:/tmp/dankhue-du-lieu-mau.sql
docker compose exec db mariadb --default-character-set=utf8mb4 -u TEN_NGUOI_DUNG -p -D TEN_DATABASE --execute 'source /tmp/dankhue-du-lieu-mau.sql'
```

Với phpMyAdmin, chọn database phát triển, mở tab **Nhập** và chọn cùng tệp SQL. Seeder chạy theo yêu cầu, giữ các bản ghi đã có và bổ sung mô tả còn trống cho danh mục mẫu. Hai sản phẩm mẫu được đặt ở trạng thái xuất bản để có thể xem trên giao diện phát triển.

## Cơ sở dữ liệu MongoDB

MongoDB được bổ sung riêng, chưa thay thế API MariaDB hiện tại. Dữ liệu mẫu chỉ dùng để phát triển, có `is_demo: true` và sản phẩm ở trạng thái `draft`; giá và SKU là minh họa, không công bố cho khách.

Schema MariaDB đang dùng cho API, album nhiều ảnh, giỏ hàng và vận đơn được mô tả riêng tại [`mariadb/README.md`](./mariadb/README.md). Các bảng MongoDB bên dưới vẫn là thiết kế tham khảo, chưa phải luồng nghiệp vụ đang hoạt động.

Migration Laravel và seeder danh mục dùng cho API nằm trong [`backend/database`](../backend/database); hướng dẫn chạy tại [`mariadb/README.md`](./mariadb/README.md).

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
