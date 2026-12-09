-- Bổ sung dữ liệu quản trị trên MariaDB, có thể chạy lại.
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS brand_name VARCHAR(160),
  ADD COLUMN IF NOT EXISTS product_type ENUM('simple','variable') NULL,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS gtin VARCHAR(32),
  ADD COLUMN IF NOT EXISTS stock_quantity INT UNSIGNED NULL,
  ADD COLUMN IF NOT EXISTS sold_individually BOOLEAN NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tag_names VARCHAR(500),
  ADD COLUMN IF NOT EXISTS shipping_note VARCHAR(500),
  ADD COLUMN IF NOT EXISTS sale_price_vnd BIGINT UNSIGNED NULL;
CREATE TABLE IF NOT EXISTS product_category_links (
  product_id BIGINT UNSIGNED NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  category_id BIGINT UNSIGNED NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  PRIMARY KEY(product_id, category_id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS `product_image_albums` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint(20) unsigned NOT NULL,
  `name` varchar(160) NOT NULL DEFAULT 'Ảnh sản phẩm',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_product_image_albums_product` (`product_id`),
  CONSTRAINT `product_image_albums_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_images` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `album_id` bigint(20) unsigned NOT NULL,
  `image_url` varchar(500) NOT NULL,
  `alt_text` varchar(220) NOT NULL,
  `caption` varchar(320) DEFAULT NULL,
  `sort_order` int(10) unsigned NOT NULL DEFAULT 0,
  `is_cover` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_product_images_album_order` (`album_id`,`sort_order`,`id`),
  KEY `idx_product_images_cover` (`album_id`,`is_cover`),
  CONSTRAINT `product_images_album_id_foreign` FOREIGN KEY (`album_id`) REFERENCES `product_image_albums` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_variants` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint(20) unsigned NOT NULL,
  `sku` varchar(80) NOT NULL,
  `name` varchar(180) NOT NULL,
  `attributes` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`attributes`)),
  `unit` varchar(50) DEFAULT NULL,
  `units_per_package` decimal(12,3) unsigned DEFAULT NULL,
  `base_unit` varchar(50) DEFAULT NULL,
  `pricing_mode` enum('fixed','quote') NOT NULL DEFAULT 'quote',
  `price_vnd` bigint(20) unsigned DEFAULT NULL,
  `stock_status` enum('in_stock','on_request','out_of_stock') NOT NULL DEFAULT 'on_request',
  `status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
  `is_default` tinyint(1) NOT NULL DEFAULT 0,
  `sort_order` int(10) unsigned NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_product_variants_sku` (`sku`),
  KEY `idx_product_variants_product` (`product_id`,`status`,`sort_order`),
  KEY `idx_product_variants_default` (`product_id`,`is_default`),
  CONSTRAINT `product_variants_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE product_images ADD COLUMN IF NOT EXISTS image_blob MEDIUMBLOB NULL,
 ADD COLUMN IF NOT EXISTS mime_type VARCHAR(30) NULL;
ALTER TABLE products ADD COLUMN IF NOT EXISTS catalog_attributes TEXT NULL;
CREATE TABLE IF NOT EXISTS related_products (
  product_id BIGINT UNSIGNED NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  related_id BIGINT UNSIGNED NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  PRIMARY KEY(product_id,related_id)
) ENGINE=InnoDB;
