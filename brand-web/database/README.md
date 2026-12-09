# Cơ sở dữ liệu MongoDB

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
