# Khởi tạo website trên VPS

Bộ khởi tạo cập nhật ngày 19/12/2026 chạy trên MariaDB 11.4, dùng cùng cấu hình Docker Compose của dự án. Database mới có đủ schema tài khoản, giỏ hàng, đơn hàng, thanh toán, sản phẩm, bình luận, tư vấn và bài viết.

## VPS mới, volume database trống

1. Đưa toàn bộ thư mục `brand-web` lên VPS, gồm `database`, `frontend/public`, `frontend/src/data/faq.json`, mã nguồn và cấu hình Docker. Các font Be Vietnam Pro nằm trong `frontend/public/phong-chu` và được đóng gói khi build frontend.
2. Từ `brand-web`, tạo `.env` và chỉnh cấu hình:

   ```sh
   cp .env.example .env
   ```

   Đặt hai mật khẩu riêng cho `MYSQL_ROOT_PASSWORD` và `MYSQL_PASSWORD`. `MYSQL_USER` là tài khoản ứng dụng. `MYSQL_DATABASE` xác định database được tạo. Đặt `HTTP_PORT` theo cổng website muốn dùng, ví dụ `8082`; cổng database `DB_EXTERNAL_PORT` chỉ lắng nghe tại localhost.

   Để gửi thông báo email như Zalo, điền `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER` và `SMTP_PASSWORD`; Gmail dùng mật khẩu ứng dụng, không dùng mật khẩu đăng nhập. `SMTP_USER` là tài khoản dùng xác thực SMTP, thường trùng với địa chỉ gửi trong `SMTP_FROM`. `SMTP_FROM` có thể để trống để dùng tài khoản SMTP. Đặt `SMTP_TO` thành địa chỉ nhận riêng để lọc thư theo người nhận; để trống thì hệ thống dùng `CONSULTATION_TO`, sau đó mới dùng `SMTP_USER`. Thư trả lời khách hàng trong trang quản trị vẫn gửi trực tiếp đến địa chỉ khách hàng. Các trường email được chuyển vào container frontend nhưng chỉ dùng ở máy chủ; khi chưa cấu hình SMTP, yêu cầu vẫn được lưu và trạng thái gửi được ghi log.

3. Khởi động:

   ```sh
   docker compose up -d --build
   docker compose ps
   ```

   Đợi `db` và `frontend` có trạng thái `healthy`, rồi truy cập `http://DIA_CHI_VPS:HTTP_PORT`.

MariaDB nạp duy nhất tệp khởi tạo chuẩn:

- `database/mariadb/001-khoi-tao-day-du.sql`: schema 29 bảng cùng 38 sản phẩm (20 sản phẩm mẫu `DK-MAU-*` ở trạng thái nháp), 35 danh mục, 51 biến thể, 35 cấu hình thuộc tính, 3 bậc báo giá, 18 album, 20 ảnh sản phẩm, 3 banner, 1 bài viết và 4 ảnh mô tả.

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

Docker chỉ chạy các tệp `/docker-entrypoint-initdb.d` khi volume database còn trống. Khởi động lại hoặc build lại frontend không nạp lại seeder. Giữ volume hiện có, không chạy `docker compose down -v`.

Để đưa VPS lên trạng thái ngày 19/12/2026, cập nhật mã nguồn rồi chạy từ `brand-web`. Chỉ chạy bước sau khi bước trước thành công:

```sh
# 1. Sao lưu, kiểm tra tệp có dung lượng và kết thúc bằng "Dump completed"
docker compose exec -T db sh -c 'mariadb-dump --single-transaction -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > ../sao-luu-truoc-024.sql
tail -n 1 ../sao-luu-truoc-024.sql

# 2. Nâng cấp database
docker compose exec -T db sh -c 'mariadb --default-character-set=utf8mb4 -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < database/mariadb/024-nang-cap-vps-19-12-2026.sql

# 2b. Bật album ảnh riêng cho biến thể
docker compose exec -T db sh -c 'mariadb --default-character-set=utf8mb4 -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < database/mariadb/025-album-anh-bien-the.sql

# 3. Build lại website
docker compose up -d --build frontend
docker compose ps
```

Tệp 024 đã gộp các migration 014, 015, 017–020, 022 và 023, nên không cần chạy riêng. Nó bổ sung danh mục, gán lại sản phẩm, cập nhật giá hai sản phẩm nếu chưa sửa trên VPS, và thêm bài viết giày bảo hộ. Tệp chạy lại được, giữ tài khoản và đơn hàng. Đã thử với bộ khởi tạo ngày 17/12 và 18/12; database cũ hơn cần áp dụng trước các migration 002–013 còn thiếu. Không chạy `021-san-pham-mau-them.sql` trên VPS vì tệp đó đăng công khai sản phẩm mẫu.

Migration `025-album-anh-bien-the.sql` thêm bảng liên kết album ảnh cho từng biến thể và có thể chạy lặp lại an toàn. Cài mới đã có bảng này trong `001-khoi-tao-day-du.sql`.

Seeder có kiểm tra các bảng nội dung trước khi ghi: nếu đã có catalogue/nội dung, lần nạp bị từ chối. Không dùng seeder này để ghi đè website đang có dữ liệu. Schema đầy đủ dành cho cài mới; nó không thay thế migration khi nâng cấp database cũ.

## Cập nhật bộ seed từ máy local

Cần Node.js 22 trở lên và dependency của `frontend`. Chạy từ `brand-web`:

```sh
node --env-file=frontend/.env.local scripts/xuat-seeder.mjs
```

Script mở transaction chỉ đọc, xuất schema và các bảng nội dung được liệt kê rõ trong script. Nó cập nhật hai tệp:

- `database/mariadb/001-khoi-tao-day-du.sql`, gồm cả schema và dữ liệu catalogue/banner.
- `database/mariadb/seeder-manifest.json` chứa số bản ghi, checksum schema/dữ liệu và ảnh.

Cũng có thể dùng `--env-file=.env` nếu tệp có `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` và `DB_EXTERNAL_PORT` đúng cho database local.

Kiểm tra trước khi đưa bản mới lên VPS:

```sh
docker compose build frontend
node scripts/kiem-tra-seeder.mjs
```

Phép kiểm tra tạo mạng nội bộ và hai container riêng, không công bố cổng. Nó khởi tạo database trống bằng tệp SQL chuẩn, so sánh đủ schema/checksum với nguồn, thử nạp lại phần seeder để xác nhận dữ liệu trùng bị từ chối, rồi chạy frontend để kiểm tra trang sản phẩm, danh mục, giỏ hàng, tài khoản, font và 27 ảnh. Các container và mạng kiểm tra được dọn khi kết thúc; database đang dùng không bị thay đổi.
