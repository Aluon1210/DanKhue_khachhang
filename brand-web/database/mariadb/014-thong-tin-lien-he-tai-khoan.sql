SET @sql = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='phone')=0,
  'ALTER TABLE users ADD COLUMN phone varchar(32) DEFAULT NULL AFTER email',
  'SELECT 1'
);
PREPARE them_phone_tai_khoan FROM @sql;
EXECUTE them_phone_tai_khoan;
DEALLOCATE PREPARE them_phone_tai_khoan;

SET @sql = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='address')=0,
  'ALTER TABLE users ADD COLUMN address varchar(500) DEFAULT NULL AFTER phone',
  'SELECT 1'
);
PREPARE them_dia_chi_tai_khoan FROM @sql;
EXECUTE them_dia_chi_tai_khoan;
DEALLOCATE PREPARE them_dia_chi_tai_khoan;

SET @sql = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='consultation_requests' AND COLUMN_NAME='address')=0,
  'ALTER TABLE consultation_requests ADD COLUMN address varchar(500) DEFAULT NULL AFTER phone',
  'SELECT 1'
);
PREPARE them_dia_chi_yeu_cau FROM @sql;
EXECUTE them_dia_chi_yeu_cau;
DEALLOCATE PREPARE them_dia_chi_yeu_cau;
