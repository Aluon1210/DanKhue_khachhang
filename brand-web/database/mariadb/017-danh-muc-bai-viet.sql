CREATE TABLE IF NOT EXISTS post_categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  parent_id BIGINT UNSIGNED NULL,
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  description TEXT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_post_categories_parent FOREIGN KEY (parent_id)
    REFERENCES post_categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @post_category_migration = IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'posts' AND COLUMN_NAME = 'category_id'),
  'SELECT 1',
  'ALTER TABLE posts ADD COLUMN category_id BIGINT UNSIGNED NULL,
     ADD CONSTRAINT fk_posts_category FOREIGN KEY (category_id) REFERENCES post_categories(id) ON DELETE SET NULL'
);
PREPARE post_category_stmt FROM @post_category_migration;
EXECUTE post_category_stmt;
DEALLOCATE PREPARE post_category_stmt;
