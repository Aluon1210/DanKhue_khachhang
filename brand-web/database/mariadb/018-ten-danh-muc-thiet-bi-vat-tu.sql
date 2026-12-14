-- Sửa tên cũ bị gán nhầm cho danh mục Thiết bị vật tư.
UPDATE product_categories
SET name = 'Thiết bị vật tư'
WHERE slug = 'thiet-bi-vat-tu'
  AND sector_slug = 'thiet-bi-vat-tu'
  AND parent_id IS NULL
  AND name = 'Đồng Phục';
