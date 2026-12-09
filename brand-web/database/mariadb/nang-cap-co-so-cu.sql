SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS=0;
CREATE TABLE IF NOT EXISTS `api_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `token_hash` char(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `last_used_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `token_hash` (`token_hash`),
  KEY `fk_api_tokens_user` (`user_id`),
  KEY `idx_api_tokens_expires` (`expires_at`),
  CONSTRAINT `fk_api_tokens_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cart_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cart_id` bigint(20) unsigned NOT NULL,
  `product_id` bigint(20) unsigned NOT NULL,
  `quantity` decimal(12,3) unsigned NOT NULL,
  `note` varchar(500) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cart_items_product` (`cart_id`,`product_id`),
  KEY `idx_cart_items_product` (`product_id`),
  CONSTRAINT `cart_items_cart_id_foreign` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `carts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `token_hash` char(64) NOT NULL,
  `status` enum('active','converted','abandoned') NOT NULL DEFAULT 'active',
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_carts_token_hash` (`token_hash`),
  KEY `idx_carts_status_expiry` (`status`,`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `order_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `product_id` bigint(20) unsigned DEFAULT NULL,
  `sku_snapshot` varchar(80) NOT NULL,
  `name_snapshot` varchar(220) NOT NULL,
  `unit_snapshot` varchar(50) DEFAULT NULL,
  `quantity` decimal(12,3) unsigned NOT NULL,
  `unit_price_vnd` bigint(20) unsigned NOT NULL,
  `line_total_vnd` bigint(20) unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `order_items_order_id_foreign` (`order_id`),
  KEY `idx_order_items_product` (`product_id`),
  CONSTRAINT `order_items_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_code` varchar(32) NOT NULL,
  `cart_id` bigint(20) unsigned DEFAULT NULL,
  `company_name` varchar(180) NOT NULL,
  `contact_name` varchar(120) NOT NULL,
  `phone` varchar(32) NOT NULL,
  `email` varchar(190) DEFAULT NULL,
  `shipping_address` text NOT NULL,
  `note` text DEFAULT NULL,
  `subtotal_vnd` bigint(20) unsigned NOT NULL,
  `shipping_fee_vnd` bigint(20) unsigned DEFAULT NULL,
  `total_vnd` bigint(20) unsigned NOT NULL,
  `status` enum('pending_confirmation','confirmed','processing','partially_shipped','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending_confirmation',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_code` (`order_code`),
  UNIQUE KEY `uq_orders_cart` (`cart_id`),
  KEY `idx_orders_status_created` (`status`,`created_at`),
  CONSTRAINT `orders_cart_id_foreign` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `method` enum('bank_transfer','cod','manual') NOT NULL DEFAULT 'manual',
  `status` enum('unpaid','pending','paid','refunded','failed') NOT NULL DEFAULT 'unpaid',
  `amount_vnd` bigint(20) unsigned NOT NULL,
  `reference_code` varchar(120) DEFAULT NULL,
  `paid_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_payments_order_status` (`order_id`,`status`),
  CONSTRAINT `payments_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `post_tags` (
  `post_id` bigint(20) unsigned NOT NULL,
  `tag_id` bigint(20) unsigned NOT NULL,
  PRIMARY KEY (`post_id`,`tag_id`),
  KEY `fk_post_tags_tag` (`tag_id`),
  CONSTRAINT `fk_post_tags_post` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_post_tags_tag` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `posts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `author_id` bigint(20) unsigned NOT NULL,
  `title` varchar(220) NOT NULL,
  `slug` varchar(240) NOT NULL,
  `excerpt` varchar(320) DEFAULT NULL,
  `content` longtext NOT NULL,
  `status` enum('draft','in_review','published','archived') NOT NULL DEFAULT 'draft',
  `seo_title` varchar(70) DEFAULT NULL,
  `meta_description` varchar(160) DEFAULT NULL,
  `canonical_url` varchar(500) DEFAULT NULL,
  `og_image_url` varchar(500) DEFAULT NULL,
  `noindex` tinyint(1) NOT NULL DEFAULT 0,
  `published_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `fk_posts_author` (`author_id`),
  KEY `idx_posts_public` (`status`,`published_at`),
  FULLTEXT KEY `ft_posts_search` (`title`,`excerpt`,`content`),
  CONSTRAINT `fk_posts_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_categories` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `parent_id` bigint(20) unsigned DEFAULT NULL,
  `name` varchar(160) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `description` text DEFAULT NULL,
  `seo_title` varchar(70) DEFAULT NULL,
  `meta_description` varchar(160) DEFAULT NULL,
  `canonical_url` varchar(500) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `fk_product_categories_parent` (`parent_id`),
  CONSTRAINT `fk_product_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `product_categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS `products` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint(20) unsigned DEFAULT NULL,
  `sku` varchar(80) NOT NULL,
  `name` varchar(220) NOT NULL,
  `slug` varchar(240) NOT NULL,
  `short_description` text DEFAULT NULL,
  `description` longtext DEFAULT NULL,
  `brand_name` varchar(160) DEFAULT NULL,
  `material` varchar(160) DEFAULT NULL,
  `specifications` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`specifications`)),
  `pricing_mode` enum('fixed','quote') NOT NULL DEFAULT 'quote',
  `price_vnd` bigint(20) unsigned DEFAULT NULL,
  `unit` varchar(50) DEFAULT NULL,
  `stock_status` enum('in_stock','on_request','out_of_stock') NOT NULL DEFAULT 'on_request',
  `status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
  `seo_title` varchar(70) DEFAULT NULL,
  `meta_description` varchar(160) DEFAULT NULL,
  `canonical_url` varchar(500) DEFAULT NULL,
  `og_image_url` varchar(500) DEFAULT NULL,
  `noindex` tinyint(1) NOT NULL DEFAULT 0,
  `published_at` datetime DEFAULT NULL,
  `created_by` bigint(20) unsigned NOT NULL,
  `updated_by` bigint(20) unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `sku` (`sku`),
  UNIQUE KEY `slug` (`slug`),
  KEY `fk_products_category` (`category_id`),
  KEY `fk_products_created_by` (`created_by`),
  KEY `fk_products_updated_by` (`updated_by`),
  KEY `idx_products_public` (`status`,`published_at`),
  FULLTEXT KEY `ft_products_search` (`name`,`sku`,`short_description`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `product_categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_products_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_products_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `quote_requests` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `request_code` char(12) NOT NULL,
  `company_name` varchar(180) NOT NULL,
  `contact_name` varchar(120) NOT NULL,
  `phone` varchar(32) DEFAULT NULL,
  `email` varchar(190) DEFAULT NULL,
  `requirement_text` text NOT NULL,
  `status` enum('new','processing','quoted','closed') NOT NULL DEFAULT 'new',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `request_code` (`request_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `shipment_events` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `shipment_id` bigint(20) unsigned NOT NULL,
  `provider_event_id` varchar(160) DEFAULT NULL,
  `status` enum('pending','label_created','in_transit','delivered','exception','returned','cancelled') NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `occurred_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_shipment_events_provider_id` (`shipment_id`,`provider_event_id`),
  KEY `idx_shipment_events_timeline` (`shipment_id`,`occurred_at`),
  CONSTRAINT `shipment_events_shipment_id_foreign` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `shipment_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `shipment_id` bigint(20) unsigned NOT NULL,
  `order_item_id` bigint(20) unsigned NOT NULL,
  `quantity` decimal(12,3) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_shipment_items_order_item` (`shipment_id`,`order_item_id`),
  KEY `idx_shipment_items_order_item` (`order_item_id`),
  CONSTRAINT `shipment_items_order_item_id_foreign` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`),
  CONSTRAINT `shipment_items_shipment_id_foreign` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `shipments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `provider_name` varchar(120) DEFAULT NULL,
  `tracking_number` varchar(120) DEFAULT NULL,
  `status` enum('pending','label_created','in_transit','delivered','exception','returned','cancelled') NOT NULL DEFAULT 'pending',
  `shipped_at` timestamp NULL DEFAULT NULL,
  `delivered_at` timestamp NULL DEFAULT NULL,
  `note` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_shipments_order_status` (`order_id`,`status`),
  KEY `idx_shipments_tracking` (`provider_name`,`tracking_number`),
  CONSTRAINT `shipments_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tags` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(80) NOT NULL,
  `slug` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('customer','author','editor','admin') NOT NULL DEFAULT 'customer',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `variant_attribute_definitions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `field_slug` varchar(80) NOT NULL,
  `code` varchar(80) NOT NULL,
  `label` varchar(160) NOT NULL,
  `data_type` enum('text','integer','decimal','boolean','option') NOT NULL,
  `unit` varchar(40) DEFAULT NULL,
  `allowed_values` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`allowed_values`)),
  `applies_to_groups` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`applies_to_groups`)),
  `help_text` varchar(320) DEFAULT NULL,
  `is_required` tinyint(1) NOT NULL DEFAULT 0,
  `is_filterable` tinyint(1) NOT NULL DEFAULT 1,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(10) unsigned NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_variant_attribute_field_code` (`field_slug`,`code`),
  KEY `idx_variant_attribute_field` (`field_slug`,`is_active`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET FOREIGN_KEY_CHECKS=1;
ALTER TABLE products ADD COLUMN IF NOT EXISTS brand_name VARCHAR(160) NULL, ADD COLUMN IF NOT EXISTS material VARCHAR(160) NULL, ADD COLUMN IF NOT EXISTS specifications JSON NULL, ADD COLUMN IF NOT EXISTS pricing_mode ENUM('fixed','quote') NOT NULL DEFAULT 'quote', ADD COLUMN IF NOT EXISTS price_vnd BIGINT UNSIGNED NULL;
ALTER TABLE users MODIFY role ENUM('customer','author','editor','admin') NOT NULL DEFAULT 'customer';
CREATE TABLE IF NOT EXISTS api_rate_limits (
  rate_key CHAR(64) PRIMARY KEY,
  attempts INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX idx_rate_limits_expires (expires_at)
) ENGINE=InnoDB;


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

INSERT IGNORE INTO `product_categories` VALUES (1,NULL,'Bảo hộ lao động','bao-ho-lao-dong','Danh mục sản phẩm bảo hộ lao động.',NULL,NULL,NULL,'2026-12-04 10:06:01','2026-12-04 10:06:01'),(2,NULL,'Thiết bị vật tư','thiet-bi-vat-tu','Danh mục thiết bị và vật tư phục vụ nhu cầu vận hành.',NULL,NULL,NULL,'2026-12-04 10:06:01','2026-12-04 10:06:01'),(3,NULL,'Văn phòng phẩm trọn gói','van-phong-pham-tron-goi','Danh mục văn phòng phẩm phục vụ nhu cầu mua sắm định kỳ.',NULL,NULL,NULL,'2026-12-04 10:06:01','2026-12-04 10:06:01');

INSERT IGNORE INTO `variant_attribute_definitions` VALUES (1,'bao-ho-lao-dong','kich_co','Kích cỡ','option',NULL,'[\"S\",\"M\",\"L\",\"XL\",\"XXL\",\"35\",\"36\",\"37\",\"38\",\"39\",\"40\",\"41\",\"42\",\"43\",\"44\",\"45\",\"46\",\"47\"]','[\"trang-phuc\",\"giay-ung\",\"gang-tay\",\"ho-hap\"]','Dùng bảng cỡ của đúng nhà sản xuất; danh sách này chỉ là gợi ý nhập liệu.',0,1,1,10,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(2,'bao-ho-lao-dong','mau_sac','Màu sắc','text',NULL,NULL,'[\"dau-mat\",\"trang-phuc\",\"giay-ung\",\"gang-tay\",\"ho-hap\",\"tren-cao\"]',NULL,0,1,1,20,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(3,'bao-ho-lao-dong','chat_lieu','Chất liệu biến thể','text',NULL,NULL,'[\"trang-phuc\",\"giay-ung\",\"gang-tay\"]',NULL,0,1,1,30,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(4,'bao-ho-lao-dong','mau_trong_kinh','Màu tròng kính','option',NULL,'[\"Trong\",\"Xám\",\"Vàng\",\"Hàn\"]','[\"dau-mat\"]',NULL,0,1,1,40,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(5,'bao-ho-lao-dong','kieu_dieu_chinh','Kiểu điều chỉnh','option',NULL,'[\"Núm vặn\",\"Khóa cài\"]','[\"dau-mat\"]',NULL,0,1,1,50,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(6,'bao-ho-lao-dong','cap_loc','Cấp lọc','text',NULL,NULL,'[\"ho-hap\"]','Ví dụ N95, KN95 hoặc P2 khi cùng model có nhiều SKU cấp lọc.',0,1,1,60,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(7,'bao-ho-lao-dong','co_van','Van thở','boolean',NULL,NULL,'[\"ho-hap\"]',NULL,0,1,1,70,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(8,'bao-ho-lao-dong','muc_dien_ap','Mức điện áp','option','kV','[\"Hạ áp\",\"22 kV\",\"24 kV\",\"35 kV\"]','[\"giay-ung\"]',NULL,0,1,1,80,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(9,'bao-ho-lao-dong','so_moc','Số móc','integer',NULL,NULL,'[\"tren-cao\"]',NULL,0,1,1,90,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(10,'bao-ho-lao-dong','loai_moc','Loại móc','text',NULL,NULL,'[\"tren-cao\"]',NULL,0,1,1,100,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(11,'bao-ho-lao-dong','chieu_dai','Chiều dài','decimal','m',NULL,'[\"tren-cao\"]',NULL,0,1,1,110,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(12,'bao-ho-lao-dong','quy_cach_dong_goi','Quy cách đóng gói','text',NULL,NULL,'[\"dau-mat\",\"trang-phuc\",\"giay-ung\",\"gang-tay\",\"ho-hap\",\"tren-cao\"]',NULL,0,1,1,120,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(13,'thiet-bi-vat-tu','chat_chua_chay','Chất chữa cháy','option',NULL,'[\"Bột ABC\",\"CO2\"]','[\"pccc\"]',NULL,0,1,1,10,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(14,'thiet-bi-vat-tu','khoi_luong_nap','Khối lượng nạp','decimal','kg',NULL,'[\"pccc\"]','Ghi theo khối lượng chất chữa cháy công bố của model.',0,1,1,20,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(15,'thiet-bi-vat-tu','kich_thuoc','Kích thước','text',NULL,NULL,'[\"ban-ghe\",\"tu-ke\",\"thiet-bi-dien-tu\"]','Dùng Dài × Rộng × Cao và một đơn vị thống nhất.',0,1,1,30,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(16,'thiet-bi-vat-tu','chat_lieu','Chất liệu','text',NULL,NULL,'[\"ban-ghe\",\"tu-ke\"]',NULL,0,1,1,40,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(17,'thiet-bi-vat-tu','mau_hoan_thien','Màu hoàn thiện','text',NULL,NULL,'[\"ban-ghe\",\"tu-ke\"]',NULL,0,1,1,50,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(18,'thiet-bi-vat-tu','cau_hinh','Cấu hình','text',NULL,NULL,'[\"ban-ghe\",\"tu-ke\",\"thiet-bi-dien-tu\"]',NULL,0,1,1,60,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(19,'thiet-bi-vat-tu','so_cho_ngoi','Số chỗ ngồi','integer',NULL,NULL,'[\"ban-ghe\"]',NULL,0,1,1,70,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(20,'thiet-bi-vat-tu','so_ngan_canh','Số ngăn hoặc cánh','integer',NULL,NULL,'[\"tu-ke\"]',NULL,0,1,1,80,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(21,'thiet-bi-vat-tu','kieu_khoa','Kiểu khóa','text',NULL,NULL,'[\"tu-ke\"]',NULL,0,1,1,90,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(22,'thiet-bi-vat-tu','model_tuong_thich','Model tương thích','text',NULL,NULL,'[\"thiet-bi-dien-tu\"]',NULL,0,1,1,100,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(23,'thiet-bi-vat-tu','thoi_han_bao_hanh','Thời hạn bảo hành','integer','tháng',NULL,'[\"thiet-bi-dien-tu\"]',NULL,0,1,1,110,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(24,'thiet-bi-vat-tu','quy_cach_dong_goi','Quy cách đóng gói','text',NULL,NULL,'[\"pccc\",\"ban-ghe\",\"tu-ke\",\"thiet-bi-dien-tu\"]',NULL,0,1,1,120,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(25,'van-phong-pham-tron-goi','kho_giay','Khổ giấy','option',NULL,'[\"A3\",\"A4\",\"A5\"]','[\"giay\",\"bia\"]',NULL,0,1,1,10,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(26,'van-phong-pham-tron-goi','dinh_luong','Định lượng','integer','gsm',NULL,'[\"giay\"]',NULL,0,1,1,20,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(27,'van-phong-pham-tron-goi','so_to','Số tờ','integer','tờ',NULL,'[\"giay\",\"bia\"]',NULL,0,1,1,30,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(28,'van-phong-pham-tron-goi','mau_sac','Màu sắc','text',NULL,NULL,'[\"giay\",\"but\",\"bia\",\"dung-cu\"]',NULL,0,1,1,40,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(29,'van-phong-pham-tron-goi','mau_muc','Màu mực','option',NULL,'[\"Xanh\",\"Đen\",\"Đỏ\",\"Tím\"]','[\"but\"]',NULL,0,1,1,50,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(30,'van-phong-pham-tron-goi','co_ngoi','Cỡ ngòi','decimal','mm',NULL,'[\"but\"]',NULL,0,1,1,60,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(31,'van-phong-pham-tron-goi','do_rong_gay','Độ rộng gáy','decimal','mm',NULL,'[\"bia\"]',NULL,0,1,1,70,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(32,'van-phong-pham-tron-goi','so_cong_ngan','Số còng hoặc ngăn','integer',NULL,NULL,'[\"bia\"]',NULL,0,1,1,80,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(33,'van-phong-pham-tron-goi','ma_tuong_thich','Mã tương thích','text',NULL,NULL,'[\"dung-cu\"]','Dùng cho kim bấm, ruột bút hoặc vật tư thay thế có mã riêng.',0,1,1,90,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(34,'van-phong-pham-tron-goi','so_luong_dong_goi','Số lượng mỗi gói','decimal',NULL,NULL,'[\"giay\",\"but\",\"bia\",\"dung-cu\"]',NULL,0,1,1,100,'2026-12-04 03:06:01','2026-12-04 03:06:01'),(35,'van-phong-pham-tron-goi','don_vi_dong_goi','Đơn vị đóng gói','option',NULL,'[\"Chiếc\",\"Cây\",\"Gói\",\"Hộp\",\"Ram\",\"Cuộn\",\"Bộ\"]','[\"giay\",\"but\",\"bia\",\"dung-cu\"]',NULL,0,1,1,110,'2026-12-04 03:06:01','2026-12-04 03:06:01');
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

