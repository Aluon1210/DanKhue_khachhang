# Cơ sở dữ liệu dùng chung với TTS AzMedia

Đan Khuê kết nối tới MySQL 8.4 của dự án TTS AzMedia qua mạng Docker `tts_azmedia_default`. Database Đan Khuê là `dankhue_khachhang`; tài khoản `app_azmedia` chỉ được cấp quyền trên database này. Database `tts_azmedia` vẫn tách riêng.

Khởi động Docker Compose của TTS AzMedia trước để tạo mạng và chạy MySQL, sau đó từ `brand-web` chạy:

```powershell
docker compose up -d --build
docker compose ps
```

Trang Đan Khuê mặc định tại `http://localhost:8082` theo `HTTP_PORT` trong `.env`. phpMyAdmin chung tại `http://localhost:8081`; đăng nhập bằng `MYSQL_USER` và `MYSQL_PASSWORD` của Đan Khuê trong `.env` để xem database Đan Khuê. Muốn xem database TTS, đăng nhập bằng tài khoản có quyền tương ứng của TTS.

Bản sao SQL trước khi chuyển nằm trong `database/sao-luu-chuyen-mysql/` và có thể chứa dữ liệu riêng tư. Volume MariaDB cũ `brand-web_mariadb_data` cùng bản sao volume vẫn được giữ lại; không xóa nếu chưa xác nhận chính sách sao lưu. Nếu khôi phục, kiểm tra lại vì dữ liệu tại bản sao sẽ không bao gồm thay đổi sau thời điểm chuyển.

Khóa công khai MySQL `docker/mysql/tts-public-key.pem` được cố định để xác thực an toàn. Nếu MySQL TTS được tạo lại với khóa mới, cần lấy lại khóa từ máy chủ tin cậy và thay tệp này trước khi chạy lại Đan Khuê.

Các tệp SQL và bản sao migration Laravel trong thư mục này là tư liệu khởi tạo và khôi phục. Không chạy tập lệnh nâng cấp MariaDB trực tiếp trên MySQL 8.4 khi chưa kiểm tra tương thích và sao lưu.

## Báo giá theo bậc số lượng

Migration `011-bao-gia-theo-bac.sql` bổ sung giá nền báo giá và bảng bậc giảm theo sản phẩm. Tệp dùng cú pháp tương thích MariaDB/MySQL 8; sao lưu database và chạy một lần trên đúng database ứng dụng trước khi phát hành frontend mới.

Với Docker Compose cục bộ, tệp được mount khi khởi tạo database mới. Với database đã tồn tại, sau khi sao lưu và khởi động dịch vụ `db`, chạy từ thư mục `brand-web`:

```powershell
docker compose exec -T db sh -c 'mariadb -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" < /docker-entrypoint-initdb.d/011-bao-gia-theo-bac.sql'
```

Database MySQL dùng chung với môi trường khác cần chạy cùng nội dung migration qua kênh quản trị database đã được phê duyệt; không chạy vào database TTS hoặc áp dụng trực tiếp khi chưa xác nhận đúng tên database.

## Hồ sơ liên hệ khách hàng

Migration `014-thong-tin-lien-he-tai-khoan.sql` bổ sung số điện thoại và địa chỉ vào hồ sơ tài khoản, đồng thời lưu địa chỉ cùng yêu cầu tư vấn/báo giá. Tệp có thể chạy lặp lại an toàn. Với database đã tồn tại, sau khi sao lưu và khởi động dịch vụ `db`, chạy:

```powershell
docker compose exec -T db sh -c 'mariadb -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" < /docker-entrypoint-initdb.d/014-thong-tin-lien-he-tai-khoan.sql'
```

Sau khi cập nhật frontend, khách hàng hiện hữu cần đăng nhập và lưu số điện thoại, địa chỉ trong trang tài khoản. Hồ sơ được dùng để điền nhanh biểu mẫu; người dùng có thể sửa thông tin giao hàng cho từng yêu cầu. Thông tin liên hệ và địa chỉ được gửi tới Zalo nội bộ để nhân viên xác nhận.

## Cấu hình thuộc tính và biến thể

Migration `015-cau-hinh-bien-the.sql` thêm cấu hình thuộc tính và lựa chọn mặc định cho từng sản phẩm. Tệp tương thích với MariaDB và MySQL 8, có thể chạy lặp, và giữ dữ liệu sản phẩm cùng biến thể hiện có. Với cơ sở dữ liệu đã tồn tại, áp dụng tệp vào cơ sở dữ liệu Đan Khuê trước khi dùng trình chỉnh sửa biến thể mới.

```powershell
docker compose exec -T db sh -c 'mariadb -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" < /docker-entrypoint-initdb.d/015-cau-hinh-bien-the.sql'
```

## Thông báo yêu cầu qua Zalo Bot

Website gửi tin nhắn từ phía máy chủ sau khi lưu đơn chờ xác nhận hoặc yêu cầu báo giá/tư vấn. Nhân viên nhận được mã tiếp nhận, tên, số điện thoại và nội dung cần trao đổi để chủ động gọi khách; tin nhắn không có nghĩa là đơn đã được xác nhận.

1. Tạo bot trên Zalo Bot Manager, nhắn tin cho bot từ tài khoản nhận thông báo rồi gọi `getUpdates` theo tài liệu Zalo để lấy `chat.id`.
2. Điền `ZALO_BOT_TOKEN` và `ZALO_CHAT_ID` trong `brand-web/.env` (Docker Compose), hoặc trong `frontend/.env.local` khi chạy Next.js trực tiếp. Không dùng tiền tố `NEXT_PUBLIC_` và không đưa token vào mã nguồn.
3. Khởi động lại ứng dụng để nạp biến môi trường. Với Docker Compose, chạy `docker compose up -d --build frontend`.
4. Gửi thử một yêu cầu báo giá hoặc đơn chờ xác nhận; kiểm tra tin nhắn ở đúng cuộc trò chuyện đã lấy `chat_id`.

Nếu thiếu cấu hình hoặc Bot API lỗi, dữ liệu đơn/yêu cầu vẫn được lưu và website ghi log tình trạng gửi Zalo; đơn vẫn ở trạng thái chờ nhân viên xác nhận, không tự động chốt hoặc thanh toán.
