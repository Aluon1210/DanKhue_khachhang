-- Chạy một lần trên database đã khởi tạo của ứng dụng.
SET @quote_base_column_exists := (
  SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema=DATABASE() AND table_name='products' AND column_name='quote_base_price_vnd'
);
SET @quote_base_column_sql := IF(
  @quote_base_column_exists=0,
  'ALTER TABLE products ADD COLUMN quote_base_price_vnd BIGINT UNSIGNED NULL AFTER sale_price_vnd',
  'SELECT 1'
);
PREPARE quote_base_column_stmt FROM @quote_base_column_sql;
EXECUTE quote_base_column_stmt;
DEALLOCATE PREPARE quote_base_column_stmt;

CREATE TABLE product_quote_tiers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id BIGINT UNSIGNED NOT NULL,
  quantity_from INT UNSIGNED NOT NULL,
  quantity_to INT UNSIGNED NOT NULL,
  discount_type ENUM('percent','amount') NOT NULL,
  discount_value DECIMAL(15,2) UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_product_quote_tier_range (product_id, quantity_from, quantity_to),
  KEY idx_product_quote_tier_product_range (product_id, quantity_from, quantity_to),
  CONSTRAINT fk_product_quote_tiers_product
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT chk_product_quote_tier_range CHECK (quantity_from > 0 AND quantity_to >= quantity_from),
  CONSTRAINT chk_product_quote_tier_discount CHECK (discount_value > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
