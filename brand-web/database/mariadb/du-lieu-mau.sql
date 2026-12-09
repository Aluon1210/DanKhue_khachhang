-- Dữ liệu mẫu cho cơ sở dữ liệu phát triển đã áp dụng schema và migrations.
-- Nguồn: 003-du-lieu-nen, 004-banner-trang-chu, 005-du-lieu-mau-admin,
-- 010-bien-the-linh-vuc và 012-danh-muc-san-pham.
SET NAMES utf8mb4;
START TRANSACTION;

-- Tài khoản kỹ thuật bị khóa để giữ liên kết created_by và updated_by.
-- Khóa duy nhất trên email cũng tuần tự hóa các lượt chạy seeder đồng thời.
INSERT INTO users (name, email, password_hash, role, is_active)
VALUES ('Đan Khuê Demo', 'dankhue-seed@example.invalid', '!', 'author', 0)
ON DUPLICATE KEY UPDATE id = users.id;

INSERT INTO product_categories (name, slug, sector_slug, description)
VALUES
  ('Bảo hộ lao động', 'bao-ho-lao-dong', 'bao-ho-lao-dong', 'Danh mục sản phẩm bảo hộ lao động.'),
  ('Thiết bị vật tư', 'thiet-bi-vat-tu', 'thiet-bi-vat-tu', 'Danh mục thiết bị và vật tư phục vụ nhu cầu vận hành.'),
  ('Văn phòng phẩm trọn gói', 'van-phong-pham-tron-goi', 'van-phong-pham-tron-goi', 'Danh mục văn phòng phẩm phục vụ nhu cầu mua sắm định kỳ.'),
  ('Thiết bị văn phòng', 'thiet-bi-van-phong', NULL, 'Thiết bị và vật tư văn phòng mẫu.')
ON DUPLICATE KEY UPDATE description = COALESCE(product_categories.description, VALUES(description));

INSERT INTO `variant_attribute_definitions` (field_slug,code,label,data_type,unit,allowed_values,applies_to_groups,help_text,is_required,is_filterable,is_active,sort_order,created_at,updated_at) VALUES
('bao-ho-lao-dong','kich_co','Kích cỡ','option',NULL,'["S","M","L","XL","XXL","35","36","37","38","39","40","41","42","43","44","45","46","47"]','["trang-phuc","giay-ung","gang-tay","ho-hap"]','Dùng bảng cỡ của đúng nhà sản xuất; danh sách này chỉ là gợi ý nhập liệu.',0,1,1,10,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','mau_sac','Màu sắc','text',NULL,NULL,'["dau-mat","trang-phuc","giay-ung","gang-tay","ho-hap","tren-cao"]',NULL,0,1,1,20,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','chat_lieu','Chất liệu biến thể','text',NULL,NULL,'["trang-phuc","giay-ung","gang-tay"]',NULL,0,1,1,30,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','mau_trong_kinh','Màu tròng kính','option',NULL,'["Trong","Xám","Vàng","Hàn"]','["dau-mat"]',NULL,0,1,1,40,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','kieu_dieu_chinh','Kiểu điều chỉnh','option',NULL,'["Núm vặn","Khóa cài"]','["dau-mat"]',NULL,0,1,1,50,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','cap_loc','Cấp lọc','text',NULL,NULL,'["ho-hap"]','Ví dụ N95, KN95 hoặc P2 khi cùng model có nhiều SKU cấp lọc.',0,1,1,60,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','co_van','Van thở','boolean',NULL,NULL,'["ho-hap"]',NULL,0,1,1,70,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','muc_dien_ap','Mức điện áp','option','kV','["Hạ áp","22 kV","24 kV","35 kV"]','["giay-ung"]',NULL,0,1,1,80,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','so_moc','Số móc','integer',NULL,NULL,'["tren-cao"]',NULL,0,1,1,90,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','loai_moc','Loại móc','text',NULL,NULL,'["tren-cao"]',NULL,0,1,1,100,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','chieu_dai','Chiều dài','decimal','m',NULL,'["tren-cao"]',NULL,0,1,1,110,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('bao-ho-lao-dong','quy_cach_dong_goi','Quy cách đóng gói','text',NULL,NULL,'["dau-mat","trang-phuc","giay-ung","gang-tay","ho-hap","tren-cao"]',NULL,0,1,1,120,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','chat_chua_chay','Chất chữa cháy','option',NULL,'["Bột ABC","CO2"]','["pccc"]',NULL,0,1,1,10,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','khoi_luong_nap','Khối lượng nạp','decimal','kg',NULL,'["pccc"]','Ghi theo khối lượng chất chữa cháy công bố của model.',0,1,1,20,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','kich_thuoc','Kích thước','text',NULL,NULL,'["ban-ghe","tu-ke","thiet-bi-dien-tu"]','Dùng Dài × Rộng × Cao và một đơn vị thống nhất.',0,1,1,30,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','chat_lieu','Chất liệu','text',NULL,NULL,'["ban-ghe","tu-ke"]',NULL,0,1,1,40,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','mau_hoan_thien','Màu hoàn thiện','text',NULL,NULL,'["ban-ghe","tu-ke"]',NULL,0,1,1,50,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','cau_hinh','Cấu hình','text',NULL,NULL,'["ban-ghe","tu-ke","thiet-bi-dien-tu"]',NULL,0,1,1,60,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','so_cho_ngoi','Số chỗ ngồi','integer',NULL,NULL,'["ban-ghe"]',NULL,0,1,1,70,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','so_ngan_canh','Số ngăn hoặc cánh','integer',NULL,NULL,'["tu-ke"]',NULL,0,1,1,80,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','kieu_khoa','Kiểu khóa','text',NULL,NULL,'["tu-ke"]',NULL,0,1,1,90,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','model_tuong_thich','Model tương thích','text',NULL,NULL,'["thiet-bi-dien-tu"]',NULL,0,1,1,100,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','thoi_han_bao_hanh','Thời hạn bảo hành','integer','tháng',NULL,'["thiet-bi-dien-tu"]',NULL,0,1,1,110,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('thiet-bi-vat-tu','quy_cach_dong_goi','Quy cách đóng gói','text',NULL,NULL,'["pccc","ban-ghe","tu-ke","thiet-bi-dien-tu"]',NULL,0,1,1,120,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','kho_giay','Khổ giấy','option',NULL,'["A3","A4","A5"]','["giay","bia"]',NULL,0,1,1,10,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','dinh_luong','Định lượng','integer','gsm',NULL,'["giay"]',NULL,0,1,1,20,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','so_to','Số tờ','integer','tờ',NULL,'["giay","bia"]',NULL,0,1,1,30,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','mau_sac','Màu sắc','text',NULL,NULL,'["giay","but","bia","dung-cu"]',NULL,0,1,1,40,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','mau_muc','Màu mực','option',NULL,'["Xanh","Đen","Đỏ","Tím"]','["but"]',NULL,0,1,1,50,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','co_ngoi','Cỡ ngòi','decimal','mm',NULL,'["but"]',NULL,0,1,1,60,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','do_rong_gay','Độ rộng gáy','decimal','mm',NULL,'["bia"]',NULL,0,1,1,70,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','so_cong_ngan','Số còng hoặc ngăn','integer',NULL,NULL,'["bia"]',NULL,0,1,1,80,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','ma_tuong_thich','Mã tương thích','text',NULL,NULL,'["dung-cu"]','Dùng cho kim bấm, ruột bút hoặc vật tư thay thế có mã riêng.',0,1,1,90,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','so_luong_dong_goi','Số lượng mỗi gói','decimal',NULL,NULL,'["giay","but","bia","dung-cu"]',NULL,0,1,1,100,'2026-12-04 03:06:01','2026-12-04 03:06:01'),
('van-phong-pham-tron-goi','don_vi_dong_goi','Đơn vị đóng gói','option',NULL,'["Chiếc","Cây","Gói","Hộp","Ram","Cuộn","Bộ"]','["giay","but","bia","dung-cu"]',NULL,0,1,1,110,'2026-12-04 03:06:01','2026-12-04 03:06:01')
ON DUPLICATE KEY UPDATE id = variant_attribute_definitions.id;

INSERT INTO homepage_banners (title, sort_order, image_path)
SELECT sample.title, sample.sort_order, sample.image_path
FROM (
  SELECT 'Không gian trưng bày Đan Khuê' AS title, 1 AS sort_order, '/khong-gian-trung-bay.jpg' AS image_path
  UNION ALL SELECT 'Khu trưng bày bảo hộ lao động', 2, '/khong-gian-bao-ho.jpg'
  UNION ALL SELECT 'Khu trưng bày văn phòng phẩm', 3, '/khong-gian-van-phong-pham.jpg'
) AS sample
WHERE NOT EXISTS (
  SELECT 1
  FROM homepage_banners AS existing
  WHERE existing.image_path = sample.image_path OR existing.title = sample.title
);

INSERT INTO products (
  category_id, sku, name, slug, short_description, description, unit,
  pricing_mode, price_vnd, sale_price_vnd, stock_status, status, published_at, created_by, updated_by
)
SELECT category.id, sample.sku, sample.name, sample.slug, sample.short_description,
  'Sản phẩm mẫu cho môi trường phát triển.', sample.unit, sample.pricing_mode,
  sample.price_vnd, sample.sale_price_vnd, sample.stock_status, 'published', NOW(), actor.id, actor.id
FROM (
  SELECT 'bao-ho-lao-dong' AS category_slug, 'DK-DEMO-001' AS sku,
    'Mũ bảo hộ công trình Đan Khuê' AS name, 'mu-bao-ho-cong-trinh-dan-khue' AS slug,
    'Mũ bảo hộ mẫu dùng để kiểm tra giao diện catalogue.' AS short_description, 'cái' AS unit,
    'fixed' AS pricing_mode, 125000 AS price_vnd, 99000 AS sale_price_vnd, 'in_stock' AS stock_status
  UNION ALL
  SELECT 'thiet-bi-van-phong', 'DK-DEMO-002', 'Bộ văn phòng phẩm doanh nghiệp', 'bo-van-phong-pham-doanh-nghiep',
    'Bộ sản phẩm mẫu để kiểm tra danh mục và tìm kiếm.', 'bộ', 'quote', NULL, NULL, 'on_request'
) AS sample
JOIN product_categories AS category ON category.slug = sample.category_slug
JOIN users AS actor ON actor.email = 'dankhue-seed@example.invalid'
ON DUPLICATE KEY UPDATE id = products.id;

COMMIT;
