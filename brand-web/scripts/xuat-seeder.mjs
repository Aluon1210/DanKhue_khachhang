import mysql from '../frontend/node_modules/mysql2/promise.js';
import { createHash } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const databaseDirectory = fileURLToPath(new URL('../database/mariadb/', import.meta.url));
export const publicTables = [
  'product_description_media', 'product_categories', 'variant_attribute_definitions',
  'product_terms', 'products', 'product_category_links', 'product_variants',
  'product_quote_tiers', 'product_image_albums', 'product_images', 'product_variant_images', 'related_products',
  'homepage_banners', 'post_categories', 'tags', 'posts', 'article_views', 'post_tags',
];
const actorColumns = { products: ['created_by', 'updated_by'], posts: ['author_id'] };
export const sha256 = value => createHash('sha256').update(value).digest('hex');
export const identifier = name => mysql.escapeId(name);
export const normalizeSchema = sql => sql.replace(/ AUTO_INCREMENT=\d+/g, '').trim();

export function rowDigestQuery(table, columns, orderBy) {
  const values = columns.map(column => (actorColumns[table] ?? []).includes(column)
    ? "'ACTOR'"
    : `IF(${identifier(column)} IS NULL, 'N', CONCAT('V', HEX(CAST(${identifier(column)} AS BINARY))))`);
  return `SELECT SHA2(CONCAT_WS('|', ${values.join(', ')}), 256) AS row_digest FROM ${identifier(table)} ORDER BY ${orderBy.map(identifier).join(', ')}`;
}

function parentsFirst(rows, table) {
  if (!['product_categories', 'post_categories'].includes(table)) return rows;
  const ordered = [], pending = new Map(rows.map(row => [String(row.id), row]));
  while (pending.size) {
    let added = false;
    for (const [id, row] of pending) {
      if (row.parent_id === null || !pending.has(String(row.parent_id))) {
        ordered.push(row);
        pending.delete(id);
        added = true;
      }
    }
    if (!added) throw new Error(`Danh mục có vòng lặp parent_id: ${table}`);
  }
  return ordered;
}

export async function exportSeeder() {
  const databaseName = process.env.DB_NAME || process.env.MYSQL_DATABASE;
  const databaseUser = process.env.DB_USER || process.env.MYSQL_USER;
  if (!databaseName || !databaseUser) throw new Error('Thiếu DB_NAME/DB_USER hoặc MYSQL_DATABASE/MYSQL_USER trong tệp môi trường.');
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || process.env.DB_EXTERNAL_PORT || 3306),
    user: databaseUser,
    password: process.env.DB_PASSWORD ?? process.env.MYSQL_PASSWORD,
    database: databaseName,
    timezone: 'Z', dateStrings: true, jsonStrings: true, supportBigNumbers: true, bigNumberStrings: true,
  });
  try {
    await connection.query("SET time_zone = '+00:00'");
    await connection.query('SET TRANSACTION READ ONLY');
    await connection.query('START TRANSACTION WITH CONSISTENT SNAPSHOT');
    const [[source]] = await connection.query('SELECT VERSION() AS version');
    if (!source.version.startsWith('11.4.') || !source.version.includes('MariaDB')) {
      throw new Error('Bộ khởi tạo này được kiểm tra trên MariaDB 11.4; cần kiểm tra tương thích trước khi đổi hệ quản trị.');
    }
    const [tableRows] = await connection.query('SHOW FULL TABLES WHERE Table_type = "BASE TABLE"');
    const names = tableRows.map(row => Object.values(row)[0]).sort();
    for (const table of publicTables) {
      if (!names.includes(table)) throw new Error(`Thiếu bảng nguồn ${table}; áp dụng đủ migrations trước khi xuất.`);
    }
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const manifest = { exportedAt: new Date().toISOString(), sourceVersion: source.version, schema: {}, data: {}, assets: [], sampleProductSlug: null };
    const schema = [
      `-- Schema Đan Khuê, MariaDB 11.4, cập nhật ${date}.`,
      '-- Chỉ dùng để khởi tạo database trống; nâng cấp database cũ bằng migration.',
      'SET NAMES utf8mb4;', 'SET @seed_previous_foreign_keys = @@session.foreign_key_checks;',
      'SET FOREIGN_KEY_CHECKS = 0;', '',
    ];
    const metadata = new Map();
    for (const table of names) {
      const [[definition]] = await connection.query(`SHOW CREATE TABLE ${identifier(table)}`);
      const ddl = normalizeSchema(definition['Create Table']);
      schema.push(`${ddl};`, '');
      manifest.schema[table] = sha256(ddl);
      const [fields] = await connection.query(`SHOW COLUMNS FROM ${identifier(table)}`);
      const columns = fields.filter(field => !/GENERATED/.test(field.Extra)).map(field => field.Field);
      const [indexes] = await connection.query(`SHOW INDEX FROM ${identifier(table)} WHERE Key_name = 'PRIMARY'`);
      const orderBy = indexes.sort((a, b) => a.Seq_in_index - b.Seq_in_index).map(index => index.Column_name);
      if (!orderBy.length) throw new Error(`Bảng ${table} cần khóa chính để xuất ổn định.`);
      metadata.set(table, { columns, orderBy });
    }
    schema.push('SET FOREIGN_KEY_CHECKS = @seed_previous_foreign_keys;', '');

    const seed = [
      '-- BEGIN CATALOGUE SEED',
      `-- Seeder website Đan Khuê từ database local, cập nhật ${date}.`,
      '-- Được thực thi sau phần schema trong cùng tệp; chỉ dùng để khởi tạo database trống.',
      '-- Không chứa tài khoản thật, mật khẩu, phiên đăng nhập, giỏ hàng hoặc giao dịch khách hàng.',
      'SET NAMES utf8mb4;', 'SET @seed_previous_time_zone = @@session.time_zone;',
      'SET @seed_previous_sql_mode = @@session.sql_mode;', "SET time_zone = '+00:00';",
      "SET sql_mode = 'STRICT_ALL_TABLES,NO_ENGINE_SUBSTITUTION';", 'START TRANSACTION;', '',
      '-- Dừng trước khi ghi dữ liệu nếu catalogue/nội dung đã tồn tại.',
      'CREATE TEMPORARY TABLE dankhue_seed_guard (ready TINYINT NOT NULL, CONSTRAINT seed_requires_empty_catalogue CHECK (ready = 1));',
      `INSERT INTO dankhue_seed_guard (ready) SELECT IF(${publicTables.map(table => `EXISTS(SELECT 1 FROM ${identifier(table)})`).join(' OR ')}, 0, 1);`,
      'DROP TEMPORARY TABLE dankhue_seed_guard;', '',
      '-- Tài khoản kỹ thuật bị khóa chỉ giữ quan hệ người tạo/cập nhật nội dung.',
      'INSERT INTO users (name, email, password_hash, role, is_active)',
      "VALUES ('Dữ liệu website Đan Khuê', 'dankhue-catalogue@example.invalid', '!', 'author', 0)",
      "ON DUPLICATE KEY UPDATE password_hash = '!', role = 'author', is_active = 0;",
      "SET @catalogue_actor_id = (SELECT id FROM users WHERE email = 'dankhue-catalogue@example.invalid');", '',
    ];
    for (const table of publicTables) {
      const { columns, orderBy } = metadata.get(table);
      const [rows] = await connection.query(`SELECT ${columns.map(identifier).join(', ')} FROM ${identifier(table)} ORDER BY ${orderBy.map(identifier).join(', ')}`);
      const [digests] = await connection.query(rowDigestQuery(table, columns, orderBy));
      manifest.data[table] = { count: rows.length, columns, orderBy, sha256: sha256(digests.map(row => row.row_digest).join('\n')) };
      seed.push(`-- ${table}: ${rows.length} bản ghi.`);
      // Một INSERT mỗi bản ghi để ảnh lớn không vượt kích thước gói của client.
      for (const row of parentsFirst(rows, table)) {
        const values = columns.map(column => (actorColumns[table] ?? []).includes(column) ? '@catalogue_actor_id' : connection.escape(row[column]));
        seed.push(`INSERT INTO ${identifier(table)} (${columns.map(identifier).join(', ')}) VALUES (${values.join(', ')});`);
        if (table === 'products' && row.status === 'published' && !manifest.sampleProductSlug) manifest.sampleProductSlug = row.slug;
        if (table === 'product_images' && row.image_blob) manifest.assets.push({ route: `/api/anh-san-pham/${row.id}`, mimeType: row.mime_type, sha256: sha256(row.image_blob) });
        if (table === 'homepage_banners' && row.image_data && !row.image_path) manifest.assets.push({ route: `/api/banner/${row.id}`, mimeType: row.mime_type, sha256: sha256(row.image_data) });
        if (table === 'product_description_media' && row.image_data) manifest.assets.push({ route: `/api/anh-mo-ta/${row.id}`, mimeType: row.mime_type, sha256: sha256(row.image_data) });
      }
      seed.push('');
    }
    seed.push('COMMIT;', 'SET time_zone = @seed_previous_time_zone;', 'SET sql_mode = @seed_previous_sql_mode;', '');
    await connection.rollback();
    const files = [
      ['001-khoi-tao-day-du.sql', `${schema.join('\n')}\n${seed.join('\n')}`],
      ['seeder-manifest.json', `${JSON.stringify(manifest, null, 2)}\n`],
    ];
    await mkdir(databaseDirectory, { recursive: true });
    for (const [name, content] of files) await writeFile(resolve(databaseDirectory, `${name}.tmp`), content, 'utf8');
    for (const [name] of files) await rename(resolve(databaseDirectory, `${name}.tmp`), resolve(databaseDirectory, name));
    console.log(JSON.stringify({ date, schemaTables: names.length, data: Object.fromEntries(Object.entries(manifest.data).map(([name, value]) => [name, value.count])), embeddedAssets: manifest.assets.length }, null, 2));
  } finally {
    await connection.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  exportSeeder().catch(error => { console.error(error.message); process.exitCode = 1; });
}
