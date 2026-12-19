/* 20 sản phẩm mẫu để xem bố cục danh mục và trang chủ. */
SET NAMES utf8mb4;

INSERT INTO products (
  category_id, sku, name, slug, short_description, description, unit,
  pricing_mode, price_vnd, sale_price_vnd, stock_status, status,
  published_at, created_by, updated_by
)
SELECT c.id, s.sku, s.name, s.slug, s.short_description,
  'Sản phẩm mẫu đang chờ cập nhật thông tin chính thức.', s.unit,
  s.pricing_mode, s.price_vnd, s.sale_price_vnd, s.stock_status, 'published',
  NOW(), 2, 2
FROM (
  SELECT 8 AS category_id, 'DK-MAU-001' AS sku, 'Mũ bảo hộ màu vàng' AS name, 'mu-bao-ho-mau-vang' AS slug, 'Mũ bảo hộ công trường phổ thông.' AS short_description, 'cái' AS unit, 'fixed' AS pricing_mode, 85000 AS price_vnd, 69000 AS sale_price_vnd, 'in_stock' AS stock_status
  UNION ALL SELECT 8,'DK-MAU-002','Mũ bảo hộ khóa vặn','mu-bao-ho-khoa-van','Mũ bảo hộ điều chỉnh dễ dàng.','cái','fixed',120000,99000,'in_stock'
  UNION ALL SELECT 9,'DK-MAU-003','Giày bảo hộ mũi thép','giay-bao-ho-mui-thep','Giày bảo hộ dành cho công trình.','đôi','fixed',450000,399000,'in_stock'
  UNION ALL SELECT 9,'DK-MAU-004','Ủng cao su chống trượt','ung-cao-su-chong-truot','Ủng bảo hộ cho khu vực ướt.','đôi','fixed',280000,250000,'in_stock'
  UNION ALL SELECT 10,'DK-MAU-005','Găng tay vải bạt','gang-tay-vai-bat','Găng tay bảo vệ khi làm việc.','đôi','fixed',18000,15000,'in_stock'
  UNION ALL SELECT 10,'DK-MAU-006','Găng tay cao su công nghiệp','gang-tay-cao-su-cong-nghiep','Găng tay chống dầu và hóa chất nhẹ.','đôi','fixed',65000,55000,'in_stock'
  UNION ALL SELECT 11,'DK-MAU-007','Kính chống bụi','kinh-chong-bui','Kính bảo hộ trong suốt.','cái','fixed',45000,39000,'in_stock'
  UNION ALL SELECT 11,'DK-MAU-008','Kính hàn cơ bản','kinh-han-co-ban','Kính bảo vệ mắt khi hàn.','cái','fixed',90000,79000,'in_stock'
  UNION ALL SELECT 12,'DK-MAU-009','Khẩu trang y tế 3 lớp','khau-trang-y-te-3-lop','Khẩu trang dành cho môi trường làm việc.','hộp','fixed',60000,49000,'in_stock'
  UNION ALL SELECT 12,'DK-MAU-010','Mặt nạ phòng độc','mat-na-phong-doc','Mặt nạ bảo vệ hô hấp.','cái','quote',NULL,NULL,'on_request'
  UNION ALL SELECT 13,'DK-MAU-011','Nút tai chống ồn','nut-tai-chong-on','Bịt tai giảm ồn cơ bản.','đôi','fixed',35000,29000,'in_stock'
  UNION ALL SELECT 14,'DK-MAU-012','Dây đai toàn thân','day-dai-toan-than','Dây đai an toàn làm việc trên cao.','bộ','quote',NULL,NULL,'on_request'
  UNION ALL SELECT 15,'DK-MAU-013','Áo phản quang nhựa PVC','ao-phan-quang-nhua-pvc','Áo gile phản quang công trường.','cái','fixed',95000,79000,'in_stock'
  UNION ALL SELECT 16,'DK-MAU-014','Bình chữa cháy bột 4kg','binh-chua-chay-bot-4kg','Thiết bị PCCC thông dụng.','bình','fixed',650000,590000,'in_stock'
  UNION ALL SELECT 18,'DK-MAU-015','Đồng phục công sở','dong-phuc-cong-so-mau','Đồng phục may theo yêu cầu.','bộ','quote',NULL,NULL,'on_request'
  UNION ALL SELECT 26,'DK-MAU-016','Áo polo đồng phục','ao-polo-dong-phuc-mau','May áo polo in hoặc thêu logo.','cái','quote',NULL,NULL,'on_request'
  UNION ALL SELECT 28,'DK-MAU-017','Giấy A4 70gsm','giay-a4-70gsm','Giấy photocopy văn phòng.','ram','fixed',95000,79000,'in_stock'
  UNION ALL SELECT 29,'DK-MAU-018','Bút bi xanh','but-bi-xanh','Bút bi dành cho văn phòng.','cây','fixed',5000,4000,'in_stock'
  UNION ALL SELECT 31,'DK-MAU-019','Bìa còng văn phòng','bia-cong-van-phong','Bìa lưu trữ hồ sơ.','cái','fixed',32000,28000,'in_stock'
  UNION ALL SELECT 37,'DK-MAU-020','Hộp bút để bàn','hop-but-de-ban','Dụng cụ để bàn gọn gàng.','cái','fixed',55000,49000,'in_stock'
) s
JOIN product_categories c ON c.id = s.category_id
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  slug = VALUES(slug),
  short_description = VALUES(short_description),
  description = VALUES(description),
  unit = VALUES(unit),
  pricing_mode = VALUES(pricing_mode),
  price_vnd = VALUES(price_vnd),
  sale_price_vnd = VALUES(sale_price_vnd),
  stock_status = VALUES(stock_status),
  status = VALUES(status),
  published_at = NOW(),
  updated_by = VALUES(updated_by),
  updated_at = NOW();
