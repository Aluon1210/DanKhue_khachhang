# Cơ sở dữ liệu MariaDB của Đan Khuê

Docker Compose hiện chạy MariaDB 11.4 riêng trong dịch vụ `db`, dùng volume `dankhue_mariadb_data`. Frontend kết nối tới `db:3306` qua mạng nội bộ. Cổng database trên máy chủ chỉ được bind vào `127.0.0.1`; website dùng `HTTP_PORT` trong `.env`.

Với VPS mới, sao chép `.env.example` thành `.env`, đặt `MYSQL_ROOT_PASSWORD`, `MYSQL_PASSWORD`, tên database và cổng website, rồi từ `brand-web` chạy:

```powershell
docker compose up -d --build
docker compose ps
```

Với volume mới, Docker nạp duy nhất `001-khoi-tao-day-du.sql`, gồm schema và catalogue/banner hiện tại. Bản xuất ngày 19/12/2026 có 28 bảng. Xem [hướng dẫn VPS](../TRIEN-KHAI-VPS.md) và [manifest kiểm tra](./seeder-manifest.json).

Với VPS đã có dữ liệu, dùng `024-nang-cap-vps-19-12-2026.sql` theo [hướng dẫn VPS](../TRIEN-KHAI-VPS.md#vps-đã-có-dữ-liệu).

Các tệp SQL 002–023 và `nang-cap-co-so-cu.sql` được giữ làm migration/tư liệu cho cơ sở dữ liệu cũ. Không nạp chúng chồng lên bộ khởi tạo đầy đủ trên database mới. Với volume hiện hữu, chỉ áp dụng migration còn thiếu sau khi sao lưu; không xóa volume để chạy lại seeder.

Các bản sao lưu cũ có thể chứa dữ liệu riêng tư; chúng không thuộc seeder website. Bộ khởi tạo hiện được kiểm tra trên MariaDB 11.4, không dùng làm bộ migration MySQL 8.4 khi chưa kiểm tra tương thích.

## Lịch sử đơn hàng trên MariaDB 11.4

Schema đầy đủ đã chứa các bảng/cột của `019-lich-su-don-hang.sql`. Với volume MariaDB cũ còn thiếu chức năng này, sao lưu trước rồi chạy từ thư mục `brand-web` trước khi cập nhật frontend. Thay `TEN_NGUOI_DUNG` và `TEN_DATABASE` theo `.env`, nhập mật khẩu khi được hỏi.

```powershell
docker compose cp database/mariadb/019-lich-su-don-hang.sql db:/tmp/019-lich-su-don-hang.sql
docker compose exec db mariadb -u TEN_NGUOI_DUNG -p TEN_DATABASE --execute 'source /tmp/019-lich-su-don-hang.sql'
```

Migration bổ sung các bảng đơn hàng, chi tiết, thanh toán và liên kết tài khoản cho đơn hàng, yêu cầu báo giá và tư vấn. Chỉ bản ghi có `user_id` từ phiên đăng nhập mới hiện trong lịch sử. Bản ghi cũ và giao dịch vãng lai vẫn được giữ nguyên. Cần xác minh chủ sở hữu trước khi gắn bản ghi cũ với tài khoản.

## Báo giá theo bậc số lượng

Migration `011-bao-gia-theo-bac.sql` bổ sung giá nền báo giá và bảng bậc giảm theo sản phẩm cho MariaDB. Schema đầy đủ đã chứa phần này; chỉ áp dụng migration nếu database cũ còn thiếu.

Với database cũ đã tồn tại, sau khi sao lưu và khởi động dịch vụ `db`, chạy từ thư mục `brand-web`:

```powershell
docker compose cp database/mariadb/011-bao-gia-theo-bac.sql db:/tmp/011-bao-gia-theo-bac.sql
docker compose exec db mariadb -u TEN_NGUOI_DUNG -p TEN_DATABASE --execute 'source /tmp/011-bao-gia-theo-bac.sql'
```

Database MySQL dùng chung với môi trường khác cần chạy cùng nội dung migration qua kênh quản trị database đã được phê duyệt; không chạy vào database TTS hoặc áp dụng trực tiếp khi chưa xác nhận đúng tên database.

## Hồ sơ liên hệ khách hàng

Migration `014-thong-tin-lien-he-tai-khoan.sql` bổ sung số điện thoại và địa chỉ vào hồ sơ tài khoản, đồng thời lưu địa chỉ cùng yêu cầu tư vấn/báo giá. Tệp có thể chạy lặp lại an toàn. Với database đã tồn tại, sau khi sao lưu và khởi động dịch vụ `db`, chạy:

```powershell
docker compose cp database/mariadb/014-thong-tin-lien-he-tai-khoan.sql db:/tmp/014-thong-tin-lien-he-tai-khoan.sql
docker compose exec db mariadb -u TEN_NGUOI_DUNG -p TEN_DATABASE --execute 'source /tmp/014-thong-tin-lien-he-tai-khoan.sql'
```

Sau khi cập nhật frontend, khách hàng hiện hữu cần đăng nhập và lưu số điện thoại, địa chỉ trong trang tài khoản. Hồ sơ được dùng để điền nhanh biểu mẫu; người dùng có thể sửa thông tin giao hàng cho từng yêu cầu. Thông tin liên hệ và địa chỉ được gửi tới Zalo nội bộ để nhân viên xác nhận.

## Cấu hình thuộc tính và biến thể

Migration `015-cau-hinh-bien-the.sql` thêm cấu hình thuộc tính và lựa chọn mặc định cho từng sản phẩm trên MariaDB, có thể chạy lặp và giữ dữ liệu sản phẩm cùng biến thể hiện có. Schema đầy đủ đã chứa phần này. Với cơ sở dữ liệu cũ còn thiếu, áp dụng migration trước khi dùng trình chỉnh sửa biến thể mới.

Migration `025-album-anh-bien-the.sql` thêm album ảnh riêng cho từng biến thể. Ảnh dùng chung thư viện mô tả, ảnh đầu tiên trong thứ tự là ảnh đại diện của biến thể; migration có thể chạy lặp lại trên cơ sở dữ liệu hiện có.

```powershell
docker compose cp database/mariadb/015-cau-hinh-bien-the.sql db:/tmp/015-cau-hinh-bien-the.sql
docker compose exec db mariadb -u TEN_NGUOI_DUNG -p TEN_DATABASE --execute 'source /tmp/015-cau-hinh-bien-the.sql'
```

## Thông báo yêu cầu qua Zalo Bot

Website gửi tin nhắn từ phía máy chủ sau khi lưu đơn chờ xác nhận hoặc yêu cầu báo giá/tư vấn. Nhân viên nhận được mã tiếp nhận, tên, số điện thoại và nội dung cần trao đổi để chủ động gọi khách; tin nhắn không có nghĩa là đơn đã được xác nhận.

1. Tạo bot trên Zalo Bot Manager, nhắn tin cho bot từ tài khoản nhận thông báo rồi gọi `getUpdates` theo tài liệu Zalo để lấy `chat.id`.
2. Điền `ZALO_BOT_TOKEN` và `ZALO_CHAT_ID` trong `brand-web/.env` (Docker Compose), hoặc trong `frontend/.env.local` khi chạy Next.js trực tiếp. Không dùng tiền tố `NEXT_PUBLIC_` và không đưa token vào mã nguồn.
3. Khởi động lại ứng dụng để nạp biến môi trường. Với Docker Compose, chạy `docker compose up -d --build frontend`.
4. Gửi thử một yêu cầu báo giá; danh sách có sản phẩm sẽ tạo phiếu PDF và gửi kèm tin Zalo. Nếu Bot API không nhận được tệp, ứng dụng vẫn gửi nội dung tin nhắn và ghi rõ lỗi PDF trong log.
5. Gửi thử một đơn chờ xác nhận; kiểm tra tin nhắn ở đúng cuộc trò chuyện đã lấy `chat_id`.

Nếu thiếu cấu hình hoặc Bot API lỗi, dữ liệu đơn/yêu cầu vẫn được lưu và website ghi log tình trạng gửi Zalo; đơn vẫn ở trạng thái chờ nhân viên xác nhận, không tự động chốt hoặc thanh toán. Trạng thái thành công trên website phân biệt email, tin nhắn Zalo và tệp PDF để không báo đã gửi tệp khi chỉ có tin nhắn.

## Lịch sử phiên bản bài viết

Migration `023-lich-su-phien-ban-bai-viet.sql` thêm bảng `post_revisions`, có thể chạy lặp lại an toàn. Schema đầy đủ đã chứa bảng này. Với database cũ, sao lưu rồi chạy trước khi cập nhật frontend; thiếu bảng này thì không lưu được bài viết.

```powershell
docker compose cp database/mariadb/023-lich-su-phien-ban-bai-viet.sql db:/tmp/023-lich-su-phien-ban-bai-viet.sql
docker compose exec db mariadb -u TEN_NGUOI_DUNG -p TEN_DATABASE --execute 'source /tmp/023-lich-su-phien-ban-bai-viet.sql'
```
