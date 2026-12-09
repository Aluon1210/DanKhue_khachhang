-- Chạy một lần cho cơ sở dữ liệu đã được tạo trước khi có giá quản trị.
ALTER TABLE products
  ADD COLUMN pricing_mode ENUM('fixed', 'quote') NOT NULL DEFAULT 'quote' AFTER unit,
  ADD COLUMN price_vnd BIGINT UNSIGNED NULL AFTER pricing_mode,
  ADD COLUMN sale_price_vnd BIGINT UNSIGNED NULL AFTER price_vnd;
