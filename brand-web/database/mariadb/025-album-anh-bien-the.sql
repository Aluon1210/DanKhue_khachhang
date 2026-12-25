-- Album ảnh riêng cho từng biến thể, dùng chung thư viện product_description_media.
-- image_ids trong dữ liệu quản trị là ID ảnh, theo thứ tự ảnh đại diện trước.
-- Chạy lặp được trên database đã có dữ liệu.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS product_variant_images (
  variant_id BIGINT UNSIGNED NOT NULL,
  media_id BIGINT UNSIGNED NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (variant_id, media_id),
  UNIQUE KEY uq_product_variant_images_order (variant_id, sort_order),
  KEY idx_product_variant_images_media (media_id),
  CONSTRAINT fk_product_variant_images_variant FOREIGN KEY (variant_id)
    REFERENCES product_variants(id) ON DELETE CASCADE,
  CONSTRAINT fk_product_variant_images_media FOREIGN KEY (media_id)
    REFERENCES product_description_media(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
