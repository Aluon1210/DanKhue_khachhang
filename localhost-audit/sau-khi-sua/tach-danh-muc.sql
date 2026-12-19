-- Tách "Đồng phục" và "Thiết bị vật tư" thành hai danh mục gốc. Dừng ở lỗi đầu tiên thì toàn bộ được hoàn tác.
SET NAMES utf8mb4;
START TRANSACTION;
UPDATE product_categories SET slug='trang-phuc-dong-phuc', sector_slug='trang-phuc-dong-phuc'
  WHERE name='Đồng phục' AND parent_id IS NULL AND sector_slug='thiet-bi-vat-tu';
SET @dong_phuc=(SELECT id FROM product_categories WHERE sector_slug='trang-phuc-dong-phuc');
INSERT INTO product_categories (name,slug,sector_slug) VALUES ('Thiết bị vật tư','thiet-bi-vat-tu','thiet-bi-vat-tu');
SET @thiet_bi=LAST_INSERT_ID();
UPDATE product_category_links l JOIN products p ON p.id=l.product_id SET l.category_id=@thiet_bi
  WHERE l.category_id=@dong_phuc AND p.sku IN ('DK-TB-PCCC','DK-TB-BAN-GHE','DK-TB-TU-KE');
UPDATE products SET category_id=@thiet_bi WHERE category_id=@dong_phuc AND sku IN ('DK-TB-PCCC','DK-TB-BAN-GHE','DK-TB-TU-KE');
UPDATE products SET category_id=@dong_phuc
  WHERE category_id IS NULL AND sku IN ('DK-DP-DONG-PHUC-LAO-DONG','DK-DP-AO-POLO','DK-DP-THE-THAO','DK-DP-HOI-NHOM');
INSERT IGNORE INTO product_category_links (product_id,category_id)
  SELECT id,@dong_phuc FROM products WHERE category_id=@dong_phuc AND sku LIKE 'DK-DP-%';
COMMIT;
