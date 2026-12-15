ALTER TABLE consultation_requests
  ADD COLUMN IF NOT EXISTS viewed_at DATETIME DEFAULT NULL AFTER email_error,
  ADD INDEX IF NOT EXISTS idx_consultation_requests_viewed (viewed_at, created_at);

ALTER TABLE product_comments
  ADD COLUMN IF NOT EXISTS viewed_at DATETIME DEFAULT NULL AFTER status,
  ADD INDEX IF NOT EXISTS idx_product_comments_viewed (status, viewed_at, created_at);
