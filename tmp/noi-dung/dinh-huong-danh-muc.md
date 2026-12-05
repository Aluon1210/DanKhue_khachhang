# Bốn trang danh mục và danh sách báo giá

Người dùng yêu cầu làm tiếp các trang Bảo hộ lao động, Thiết bị vật tư, Văn phòng phẩm và đã chọn thêm trang Trang phục/Đồng phục riêng. Phạm vi là mở rộng website hiện hữu, chế độ Operate: tìm nhóm hàng và chuẩn bị yêu cầu. Giữ hệ thống giao diện đang có; không thiết kế lại trang chủ.

## Direction contract

THESIS: Tìm theo nhóm hàng có nguồn, chọn nhu cầu từ nhiều lĩnh vực và chuẩn bị một danh sách rõ quy cách, số lượng để trao đổi.

OWN-WORLD: Navy #082f49, trắng, nền xanh nhạt #f2f6f6, điểm nhấn cam cho hành động chính. Giữ chữ và nhận diện trang chủ, ảnh thật trong hồ sơ. Viền nhẹ, điều khiển quen thuộc, trạng thái chọn thể hiện bằng chữ và màu.

STORY: Điều hướng giữa bốn lĩnh vực → giới thiệu ngắn và ảnh → tìm kiếm/lọc nhóm → thêm vào danh sách chung → sửa quy cách, số lượng, đơn vị → kiểm tra nội dung và mở email hoặc sao chép sang Zalo. Không giả lập API tiếp nhận hay xác nhận đã gửi.

FIRST VIEWPORT: Header chung, breadcrumb, tiêu đề lĩnh vực bên trái và ảnh thật bên phải trên máy tính; một cột trên điện thoại. Nút Khám phá nhóm hàng dẫn vào bộ lọc. Desktop có cột lọc trái và hai cột nhóm hàng; mobile chuyển bộ lọc thành các nút xuống dòng, thẻ một cột. Số nhóm đã chọn luôn truy cập được từ header. Chuyển động chỉ dùng phản hồi chọn.

FORM: seed: none (pinned). Mở rộng mẫu danh mục hiện hữu theo yêu cầu “Thiết kế tiếp” và “Thêm trang riêng Trang phục/Đồng phục”; đường tương tác cụ thể đã được nêu cho người dùng. Code-led, không đổi thế giới hình ảnh hay làm comp thay thế.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Nội dung và xác minh

Ảnh và nhóm từ hồ sơ được phép công khai: trang 4–5, 8–11, 13–15. Không tạo SKU, giá, tồn kho, chứng nhận hay khách hàng. Chỉ giới thiệu nhóm hàng. Danh sách trên thiết bị lưu nhu cầu, không thu thập thông tin cá nhân; có thông báo khi trình duyệt chặn lưu trữ. Email do khách tự kiểm tra và gửi trong ứng dụng thư. Có đường sao chép khi danh sách dài.

Hệ thống thiết kế hiện hữu được giữ nguyên; đây không phải yêu cầu thay DESIGN.md. Nghiệm thu: bốn route, danh sách báo giá, các liên kết trang chủ, tìm có/không dấu, lọc rỗng/reset, chọn qua nhiều trang, lưu sau tải lại, xóa, validation, chuẩn bị email, clipboard fallback, mobile/desktop, lint/build.
