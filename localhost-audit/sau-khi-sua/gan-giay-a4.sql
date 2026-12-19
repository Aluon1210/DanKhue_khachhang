-- Gán sản phẩm GIẤY A4 vào danh mục gốc Văn phòng phẩm.
SET NAMES utf8mb4;
START TRANSACTION;
SET @vpp=(SELECT id FROM product_categories WHERE sector_slug='van-phong-pham-tron-goi');
UPDATE products SET category_id=@vpp WHERE sku='sku122' AND slug='page-a4' AND category_id IS NULL;
INSERT IGNORE INTO product_category_links (product_id,category_id) SELECT id,@vpp FROM products WHERE sku='sku122' AND slug='page-a4' AND category_id=@vpp;
COMMIT;
