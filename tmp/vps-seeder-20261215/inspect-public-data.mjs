import mysql from '../../brand-web/frontend/node_modules/mysql2/promise.js';
process.loadEnvFile(new URL('../../brand-web/frontend/.env.local', import.meta.url));
const connection = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME });
try {
  const [categories] = await connection.query('SELECT id,parent_id,name,slug,sector_slug,image_id FROM product_categories ORDER BY id');
  const [banners] = await connection.query('SELECT id,title,image_path,LENGTH(image_data) AS image_bytes,mime_type FROM homepage_banners ORDER BY id');
  const [images] = await connection.query('SELECT COUNT(*) AS total, SUM(image_blob IS NOT NULL) AS embedded, SUM(LENGTH(image_blob)) AS image_bytes FROM product_images');
  const [foreignKeys] = await connection.query('SELECT TABLE_NAME,COLUMN_NAME,REFERENCED_TABLE_NAME,REFERENCED_COLUMN_NAME FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL ORDER BY TABLE_NAME,COLUMN_NAME');
  console.log(JSON.stringify({categories,banners,images,foreignKeys}, null, 2));
} finally { await connection.end(); }
