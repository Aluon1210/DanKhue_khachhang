# Khởi tạo website trên VPS

Bộ khởi tạo cập nhật ngày 15/12/2026 chạy trên MariaDB 11.4, dùng cùng cấu hình Docker Compose của dự án. Database mới có đủ schema tài khoản, giỏ hàng, đơn hàng, thanh toán, sản phẩm, bình luận, tư vấn và bài viết.

## VPS mới, volume database trống

1. Đưa toàn bộ thư mục `brand-web` lên VPS, gồm `database`, `frontend/public`, `frontend/src/data/faq.json`, mã nguồn và cấu hình Docker. Các font Be Vietnam Pro nằm trong `frontend/public/phong-chu` và được đóng gói khi build frontend.
2. Từ `brand-web`, tạo `.env` và chỉnh cấu hình:

   ```sh
   cp .env.example .env
   ```

   Đặt hai mật khẩu riêng cho `MYSQL_ROOT_PASSWORD` và `MYSQL_PASSWORD`. `MYSQL_USER` là tài khoản ứng dụng. `MYSQL_DATABASE` xác định database được tạo. Đặt `HTTP_PORT` theo cổng website muốn dùng, ví dụ `8082`; cổng database `DB_EXTERNAL_PORT` chỉ lắng nghe tại localhost.

3. Khởi động:

   ```sh
   docker compose up -d --build
   docker compose ps
   ```

   Đợi `db` và `frontend` có trạng thái `healthy`, rồi truy cập `http://DIA_CHI_VPS:HTTP_PORT`.

MariaDB nạp lần lượt:

- `database/mariadb/001-schema-day-du.sql`: schema hiện tại, 26 bảng.
- `database/mariadb/du-lieu-san-pham.sql`: 18 sản phẩm, 3 danh mục, 51 biến thể, 35 cấu hình thuộc tính, 3 bậc báo giá, 18 album, 20 ảnh sản phẩm và 3 banner hiện tại.

Ảnh sản phẩm và banner được lưu trực tiếp trong SQL; các ID được giữ để liên kết ảnh, biến thể và cấu hình vẫn hoạt động. Nội dung FAQ và tài nguyên tĩnh đi cùng mã nguồn. Seeder chỉ tạo một tài khoản kỹ thuật đã khóa, không chứa thông tin đăng nhập thật hoặc dữ liệu giao dịch/phiên đăng nhập từ máy local.

## Quản trị viên trên VPS

Đăng ký tài khoản thực của bạn tại `/tai-khoan`. Để cấp quyền quản trị cho tài khoản đó, mở MariaDB bằng tài khoản root, nhập `MYSQL_ROOT_PASSWORD` khi được hỏi:

```sh
docker compose exec db mariadb -u root -p
```

Trong MariaDB, thay tên database và email bằng giá trị thực:

```sql
USE dankhue_khachhang;
UPDATE users SET role = 'admin' WHERE email = 'EMAIL_DA_DANG_KY';
```

Sau đó đăng nhập và mở `/quan-tri`. Mật khẩu tài khoản do luồng đăng ký của ứng dụng tạo; seeder không đặt mật khẩu quản trị mặc định.

## VPS đã có dữ liệu

Docker chỉ chạy các tệp `/docker-entrypoint-initdb.d` khi volume database còn trống. Khởi động lại hoặc build lại frontend không nạp lại seeder. Giữ volume hiện có, sao lưu và áp dụng các migration còn thiếu theo [README MariaDB](./mariadb/README.md).

Seeder có kiểm tra các bảng nội dung trước khi ghi: nếu đã có catalogue/nội dung, lần nạp bị từ chối. Không dùng seeder này để ghi đè website đang có dữ liệu. Schema đầy đủ dành cho cài mới; nó không thay thế migration khi nâng cấp database cũ.

## Cập nhật bộ seed từ máy local

Cần Node.js 22 trở lên và dependency của `frontend`. Chạy từ `brand-web`:

```sh
node --env-file=frontend/.env.local scripts/xuat-seeder.mjs
```

Script mở transaction chỉ đọc, xuất schema và các bảng nội dung được liệt kê rõ trong script. Nó cập nhật ba tệp:

- `database/mariadb/001-schema-day-du.sql`.
- `database/mariadb/du-lieu-san-pham.sql`.
- `database/mariadb/seeder-manifest.json` chứa số bản ghi, checksum schema/dữ liệu và ảnh.

Cũng có thể dùng `--env-file=.env` nếu tệp có `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` và `DB_EXTERNAL_PORT` đúng cho database local.

Kiểm tra trước khi đưa bản mới lên VPS:

```sh
docker compose build frontend
node scripts/kiem-tra-seeder.mjs
```

Phép kiểm tra tạo mạng nội bộ và hai container riêng, không công bố cổng. Nó khởi tạo database trống bằng chính hai tệp SQL, so sánh đủ schema/checksum với nguồn, thử nạp lần hai, rồi chạy frontend để kiểm tra trang sản phẩm, danh mục, giỏ hàng, tài khoản, font và 23 ảnh. Các container và mạng kiểm tra được dọn khi kết thúc; database đang dùng không bị thay đổi.
