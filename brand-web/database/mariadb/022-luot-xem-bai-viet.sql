CREATE TABLE IF NOT EXISTS article_views (
  article_type ENUM('post', 'guide') NOT NULL,
  article_slug VARCHAR(240) NOT NULL,
  view_count BIGINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (article_type, article_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;
