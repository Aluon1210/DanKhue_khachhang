# Thiết kế dữ liệu Đan Khuê

Đây là hợp đồng dữ liệu dự kiến cho MongoDB. Migration hiện tạo collection và chỉ mục; các trường dưới đây và quy tắc nghiệp vụ phải được kiểm tra bởi API khi chức năng tương ứng được triển khai. Các quan hệ dùng ID tài liệu; MongoDB không tự bảo đảm khóa ngoại.

| Collection | Trường chính | Mục đích |
| --- | --- | --- |
| `categories` | `_id`, `name`, `slug`, `parent_id`, `sort_order`, `status` | Cây danh mục; `parent_id` rỗng ở cấp gốc. |
| `brands` | `_id`, `name`, `slug`, `status` | Thương hiệu được xác nhận. |
| `products` | `_id`, `name`, `slug`, `category_ids[]`, `brand_id`, `description`, `attributes{}`, `images[]`, `documents[]`, `status`, `created_at`, `updated_at` | Thông tin chung và thông số linh hoạt; `status` là draft/published/archived. |
| `product_variants` | `_id`, `product_id`, `sku`, `name`, `attributes{}`, `unit`, `pricing_mode`, `price_vnd`, `stock_status`, `status` | Mẫu mã/SKU riêng; `pricing_mode` là fixed/quote, giá nguyên VND chỉ bắt buộc khi fixed. |
| `variant_attribute_definitions` | `field_slug`, `code`, `label`, `data_type`, `allowed_values[]`, `applies_to_groups[]`, `is_filterable`, `sort_order` | Hợp đồng thuộc tính riêng cho từng trụ cột; dùng chung cho form quản trị và bộ lọc. |
| `customers` | `_id`, `name`, `email`, `phone`, `password_hash`, `company_name`, `status`, `created_at` | Tài khoản khách mua hàng; mật khẩu phải được băm bằng thuật toán phù hợp. |
| `addresses` | `_id`, `customer_id`, `recipient`, `phone`, `address`, `is_default` | Địa chỉ khách quản lý; đơn lưu bản chụp địa chỉ lúc đặt hàng. |
| `carts` | `_id`, `customer_id`, `items[{variant_id, quantity}]`, `updated_at` | Một giỏ đang hoạt động cho mỗi khách; khi gửi cần xác minh lại SKU, giá và trạng thái. |
| `quote_requests` | `_id`, `code`, `customer_id`, `contact_snapshot`, `items[]`, `note`, `status`, `created_at` | Yêu cầu cho các dòng cần báo giá; mỗi dòng lưu tên, SKU, quy cách, số lượng và đơn vị. |
| `quotations` | `_id`, `code`, `quote_request_id`, `items[]`, `valid_until`, `terms`, `status`, `created_at` | Bản báo giá và bản chụp đơn giá; có thể lập nhiều phiên bản. |
| `orders` | `_id`, `code`, `customer_id`, `quotation_id`, `items[]`, `shipping_address`, `subtotal_vnd`, `shipping_fee_vnd`, `total_vnd`, `status`, `created_at` | Đơn từ giỏ hàng hoặc báo giá; dòng hàng và giá là bản chụp, không tự đổi theo catalogue. |
| `payments` | `_id`, `order_id`, `method`, `status`, `amount_vnd`, `provider`, `external_reference`, `created_at` | Thanh toán độc lập với trạng thái đơn; hỗ trợ bank_transfer, cod; để chỗ tích hợp online sau. Không lưu dữ liệu thẻ. |
| `shipments` | `_id`, `order_id`, `provider`, `tracking_number`, `items[]`, `status`, `provider_status`, `last_event_at` | Một đơn có thể có nhiều vận đơn và giao từng phần. |
| `shipment_events` | `_id`, `shipment_id`, `provider`, `event_id`, `provider_status`, `occurred_at`, `received_at`, `processing_status` | Lịch sử sự kiện vận chuyển; mã sự kiện duy nhất theo hãng khi hãng cung cấp. |
| `shipping_providers` | `_id`, `name`, `code`, `enabled`, `settings` | Cấu hình tích hợp không nhạy cảm; khóa bí mật đặt trong secret manager hoặc biến môi trường. |
| `invoices` | `_id`, `code`, `order_id`, `billing_snapshot`, `items[]`, `subtotal_vnd`, `tax_vnd`, `total_vnd`, `status`, `issued_at` | Bản chụp hóa đơn; quy trình hóa đơn điện tử và điều chỉnh sẽ phụ thuộc nhà cung cấp. |
| `users` | `_id`, `name`, `email`, `password_hash`, `role`, `status` | Tài khoản nhân viên, tách khỏi tài khoản khách. |
| `audit_logs` | `_id`, `actor_id`, `action`, `entity_type`, `entity_id`, `created_at` | Nhật ký thao tác quản trị, không ghi mật khẩu hoặc token. |
| `pages`, `banners`, `posts` | `_id`, `slug` hoặc vị trí, nội dung, `status`, thời gian | Nội dung landing page và bài viết. |
| `schema_migrations` | `_id`, `applied_at` | Theo dõi migration đã chạy. |

## Quy tắc thực thi ở các giai đoạn tiếp theo

- Chỉ sản phẩm và mẫu mã đã duyệt mới xuất hiện; dữ liệu mẫu luôn ở trạng thái nháp. Giá đã chốt và thông tin giao hàng được sao chụp vào giao dịch.
- Một sản phẩm là model/dòng hàng; mỗi tổ hợp thực sự có SKU, giá, tồn kho hoặc đóng gói riêng mới tạo một `product_variant`. Không sinh tự động mọi tổ hợp từ `allowed_values`.
- Thuộc tính kỹ thuật chung như tiêu chuẩn, thương hiệu hoặc tài liệu nằm ở sản phẩm. Các trục làm thay đổi SKU như kích cỡ, màu, dung tích, quy cách và đóng gói nằm ở biến thể.
- Tách giỏ theo `pricing_mode`, kiểm tra lại dữ liệu server-side và tạo đơn/yêu cầu một cách nhất quán. Thiết kế transaction hoặc cơ chế khôi phục trước khi tích hợp thao tác nhiều collection.
- Đơn cần đăng nhập. Tài khoản, phiên, đổi mật khẩu, phân quyền, xác thực đầu vào và giới hạn tần suất là trách nhiệm của backend, chưa nằm trong migration này.
- Xác thực webhook theo tài liệu hãng, chống lặp, xử lý sự kiện đến sai thứ tự và đối soát định kỳ. Đơn chỉ được đánh dấu giao đủ khi tất cả hàng cần giao đã được xác nhận, theo quy tắc nghiệp vụ đã chốt.
- MongoDB triển khai thực tế cần tài khoản ứng dụng có quyền tối thiểu, bảo vệ kết nối, sao lưu và khôi phục; không dùng tài khoản root cho ứng dụng. Replica set là điều kiện cần cho transaction nhiều tài liệu.
