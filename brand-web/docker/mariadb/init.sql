CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer', 'author', 'editor', 'admin') NOT NULL DEFAULT 'customer',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE api_tokens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  last_used_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_api_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_api_tokens_expires (expires_at)
) ENGINE=InnoDB;

CREATE TABLE product_categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  parent_id BIGINT UNSIGNED NULL,
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  description TEXT NULL,
  seo_title VARCHAR(70) NULL,
  meta_description VARCHAR(160) NULL,
  canonical_url VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_categories_parent FOREIGN KEY (parent_id) REFERENCES product_categories(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE products (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id BIGINT UNSIGNED NULL,
  sku VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(220) NOT NULL,
  slug VARCHAR(240) NOT NULL UNIQUE,
  short_description TEXT NULL,
  description LONGTEXT NULL,
  unit VARCHAR(50) NULL,
  pricing_mode ENUM('fixed', 'quote') NOT NULL DEFAULT 'quote',
  price_vnd BIGINT UNSIGNED NULL,
  sale_price_vnd BIGINT UNSIGNED NULL,
  stock_status ENUM('in_stock', 'on_request', 'out_of_stock') NOT NULL DEFAULT 'on_request',
  status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft',
  seo_title VARCHAR(70) NULL,
  meta_description VARCHAR(160) NULL,
  canonical_url VARCHAR(500) NULL,
  og_image_url VARCHAR(500) NULL,
  noindex TINYINT(1) NOT NULL DEFAULT 0,
  published_at DATETIME NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  updated_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES product_categories(id) ON DELETE SET NULL,
  CONSTRAINT fk_products_created_by FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT fk_products_updated_by FOREIGN KEY (updated_by) REFERENCES users(id),
  INDEX idx_products_public (status, published_at),
  FULLTEXT KEY ft_products_search (name, sku, short_description)
) ENGINE=InnoDB;

CREATE TABLE tags (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE posts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  author_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(220) NOT NULL,
  slug VARCHAR(240) NOT NULL UNIQUE,
  excerpt VARCHAR(320) NULL,
  content LONGTEXT NOT NULL,
  status ENUM('draft', 'in_review', 'published', 'archived') NOT NULL DEFAULT 'draft',
  seo_title VARCHAR(70) NULL,
  meta_description VARCHAR(160) NULL,
  canonical_url VARCHAR(500) NULL,
  og_image_url VARCHAR(500) NULL,
  noindex TINYINT(1) NOT NULL DEFAULT 0,
  published_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_posts_author FOREIGN KEY (author_id) REFERENCES users(id),
  INDEX idx_posts_public (status, published_at),
  FULLTEXT KEY ft_posts_search (title, excerpt, content)
) ENGINE=InnoDB;

CREATE TABLE article_views (
  article_type ENUM('post', 'guide') NOT NULL,
  article_slug VARCHAR(240) NOT NULL,
  view_count BIGINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (article_type, article_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

CREATE TABLE post_tags (
  post_id BIGINT UNSIGNED NOT NULL,
  tag_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (post_id, tag_id),
  CONSTRAINT fk_post_tags_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  CONSTRAINT fk_post_tags_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE quote_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  request_code CHAR(12) NOT NULL UNIQUE,
  company_name VARCHAR(180) NOT NULL,
  contact_name VARCHAR(120) NOT NULL,
  phone VARCHAR(32) NULL,
  email VARCHAR(190) NULL,
  requirement_text TEXT NOT NULL,
  status ENUM('new', 'processing', 'quoted', 'closed') NOT NULL DEFAULT 'new',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS homepage_banners (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  image_path VARCHAR(255) NULL,
  image_data MEDIUMBLOB NULL,
  mime_type VARCHAR(30) NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS api_rate_limits (
  rate_key CHAR(64) PRIMARY KEY,
  attempts INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX idx_rate_limits_expires (expires_at)
) ENGINE=InnoDB;
