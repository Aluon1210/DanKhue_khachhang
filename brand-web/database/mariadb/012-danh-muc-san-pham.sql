SET NAMES utf8mb4;

ALTER TABLE product_categories
  ADD COLUMN IF NOT EXISTS display_type ENUM('default','products','children','both') NOT NULL DEFAULT 'default',
  ADD COLUMN IF NOT EXISTS image_id BIGINT UNSIGNED NULL REFERENCES product_description_media(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS sector_slug VARCHAR(80) NULL UNIQUE,
  ADD COLUMN IF NOT EXISTS sort_order INT UNSIGNED NOT NULL DEFAULT 0;

START TRANSACTION;
-- Nhận diện cả đường dẫn văn phòng phẩm được dùng trên website cũ.
UPDATE product_categories SET sector_slug=slug
WHERE sector_slug IS NULL AND slug IN ('bao-ho-lao-dong','thiet-bi-vat-tu','van-phong-pham-tron-goi')
  AND NOT EXISTS (SELECT 1 FROM (SELECT sector_slug FROM product_categories) saved WHERE saved.sector_slug=product_categories.slug);
UPDATE product_categories SET sector_slug='van-phong-pham-tron-goi'
WHERE slug='van-phong-pham' AND sector_slug IS NULL
  AND NOT EXISTS (SELECT 1 FROM (SELECT sector_slug FROM product_categories) saved WHERE saved.sector_slug='van-phong-pham-tron-goi');

INSERT INTO product_categories (name,slug,sector_slug)
SELECT roots.name,roots.slug,roots.slug FROM (
  SELECT 'Bảo hộ lao động' name,'bao-ho-lao-dong' slug UNION ALL
  SELECT 'Thiết bị vật tư','thiet-bi-vat-tu' UNION ALL
  SELECT 'Văn phòng phẩm trọn gói','van-phong-pham-tron-goi'
) roots WHERE NOT EXISTS (SELECT 1 FROM product_categories c WHERE c.sector_slug=roots.slug);
COMMIT;
