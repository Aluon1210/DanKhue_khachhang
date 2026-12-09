-- Giữ các thương hiệu và thẻ được tạo trước khi có sản phẩm sử dụng.
CREATE TABLE IF NOT EXISTS product_terms (
  kind ENUM('brand','tag') NOT NULL,
  name VARCHAR(160) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  PRIMARY KEY (kind,name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
