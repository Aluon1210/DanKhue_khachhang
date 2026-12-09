CREATE TABLE IF NOT EXISTS `consultation_requests` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `email` varchar(190) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `status` enum('new','processing','done','closed') NOT NULL DEFAULT 'new',
  `email_status` enum('pending','sent','failed') NOT NULL DEFAULT 'pending',
  `email_error` varchar(500) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_consultation_requests_status` (`status`),
  KEY `idx_consultation_requests_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
