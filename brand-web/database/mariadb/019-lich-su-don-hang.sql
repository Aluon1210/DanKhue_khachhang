-- Giỏ hàng tài khoản dùng account_carts, không phụ thuộc bảng carts của hệ thống cũ.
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
  KEY `idx_orders_status_created` (`status`,`created_at`)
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

-- Chỉ liên kết qua phiên đã xác thực. Không suy đoán chủ sở hữu từ email giao hàng.
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS user_id BIGINT UNSIGNED NULL,
  ADD INDEX IF NOT EXISTS idx_orders_user_created (user_id, created_at, id),
  ADD CONSTRAINT fk_orders_user FOREIGN KEY IF NOT EXISTS fk_orders_user (user_id) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE consultation_requests
  ADD COLUMN IF NOT EXISTS user_id BIGINT UNSIGNED NULL,
  ADD INDEX IF NOT EXISTS idx_consultations_user_created (user_id, created_at, id),
  ADD CONSTRAINT fk_consultations_user FOREIGN KEY IF NOT EXISTS fk_consultations_user (user_id) REFERENCES users(id) ON DELETE SET NULL;
