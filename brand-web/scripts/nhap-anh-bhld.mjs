import mysql from '../frontend/node_modules/mysql2/promise.js';
import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import { basename, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Nhập mỗi thư mục lá trong uploads/bhld thành một sản phẩm. Tệp ảnh được lưu
// trực tiếp vào product_images để API /api/anh-san-pham có thể phục vụ ảnh.
const sourceDirectory = resolve(process.env.BHLD_IMAGE_DIR || fileURLToPath(new URL('../uploads/bhld', import.meta.url)));
const dryRun = process.argv.includes('--dry-run');
const skipHeic = process.argv.includes('--skip-heic');
const categoryByRoot = {
  'ao-bhld': 'quan-ao-bhlld',
  'day-dai-an-toan': 'day-dai-ban-than',
  'dep-ro': 'dep-ro',
  'giay-bhld-ung': 'giay-ung-bhld',
  'non-bhld': 'non-bao-ho-pho-thong',
};
const words = new Map([
  ['ao', 'Áo'], ['bhld', 'bảo hộ lao động'], ['cong', 'công'], ['nhan', 'nhân'],
  ['ghi', 'ghi'], ['le', 'lê'], ['tui', 'túi'], ['suc', 'sọc'], ['luoi', 'lưới'],
  ['phan', 'phản'], ['quang', 'quang'], ['3m', '3M'], ['day', 'dây'], ['dai', 'đai'],
  ['an', 'an'], ['toan', 'toàn'], ['ban', 'bán'], ['than', 'thân'], ['loai', 'loại'],
  ['pho', 'phổ'], ['thong', 'thông'], ['tot', 'tốt'], ['be', 'bẻ'], ['thung', 'thùng'],
  ['moc', 'móc'], ['sat', 'sắt'], ['co', 'có'], ['giam', 'giảm'], ['soc', 'sốc'],
  ['ro', 'rọ'], ['giay', 'giày'], ['ung', 'ủng'], ['bao', 'bảo'], ['ho', 'hộ'],
  ['jogger', 'Jogger'], ['safety', 'Safety'], ['bestrun', 'Bestrun'], ['rush', 'Rush'],
  ['src', 'SRC'], ['raptor', 'Raptor'], ['ziben', 'Ziben'], ['hans', 'Hans'],
  ['tanizawa', 'Tanizawa'], ['sseda', 'Sseda'], ['cov', 'COV'], ['nhap', 'nhập'],
  ['khau', 'khẩu'], ['trang', 'trang'], ['nón', 'nón'], ['non', 'nón'], ['mau', 'màu'],
  ['cam', 'cam'], ['do', 'đỏ'], ['vang', 'vàng'], ['xanh', 'xanh'], ['chuoi', 'chuối'],
  ['duong', 'dương'], ['reu', 'rêu'], ['bien', 'biển'], ['xam', 'xám'], ['trang', 'trắng'],
]);

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 230);
}

function titleFromSlug(value) {
  return value.split('-').map((part) => {
    if (/^n\d/.test(part) || /^\d/.test(part) || /^[a-z]{1,3}\d+$/i.test(part)) return part.toUpperCase();
    return words.get(part) ?? (part ? part[0].toUpperCase() + part.slice(1) : part);
  }).join(' ').replace(/\s+/g, ' ').trim();
}

function categorySlugForGroup(relativeDirectory) {
  const parts = relativeDirectory.split('/');
  if (parts[0] === 'day-dai-an-toan') return parts.includes('day-dai-toan-than') ? 'day-dai-toan-than' : 'day-dai-ban-than';
  if (parts[0] === 'non-bhld' && /cov|sseda|tanizawa/.test(relativeDirectory)) return 'non-bao-ho-nhap-khau-cov-sseda-tanizawa';
  return categoryByRoot[parts[0]] ?? 'bao-ho-lao-dong';
}

async function leafDirectories(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile());
  const children = entries.filter((entry) => entry.isDirectory());
  if (files.length) return [{ directory, files }];
  const result = [];
  for (const child of children) result.push(...await leafDirectories(join(directory, child.name)));
  return result;
}

function mimeFor(file) {
  const extension = extname(file).toLowerCase();
  return { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.heic': 'image/heic' }[extension] ?? null;
}

async function filesInSource() {
  const groups = await leafDirectories(sourceDirectory);
  return groups.map(({ directory, files }) => ({
    directory,
    relativeDirectory: relative(sourceDirectory, directory).replaceAll('\\', '/'),
    files: files.sort((a, b) => a.name.localeCompare(b.name, 'en')).map((file) => join(directory, file.name)),
  })).filter((group) => group.files.some((file) => mimeFor(file)));
}

function databaseOptions() {
  return {
    host: process.env.DB_HOST || '127.0.0.1',
    // Production chạy MariaDB native ở 3306; 3308 là cổng publish của container
    // cũ và không phải cổng mà tiến trình dankhue-khachhang đang sử dụng.
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || process.env.MYSQL_USER || 'dankhue',
    password: process.env.DB_PASSWORD ?? process.env.MYSQL_PASSWORD ?? '',
    database: process.env.DB_NAME || process.env.MYSQL_DATABASE || 'dankhue',
    timezone: 'Z', supportBigNumbers: true, bigNumberStrings: true,
  };
}

async function main() {
  const groups = await filesInSource();
  const imageCount = groups.reduce((count, group) => count + group.files.filter((file) => mimeFor(file)).length, 0);
  const heicCount = groups.reduce((count, group) => count + group.files.filter((file) => extname(file).toLowerCase() === '.heic').length, 0);
  console.log(`Nguồn: ${sourceDirectory}`);
  console.log(`Sẽ nhập ${groups.length} sản phẩm và ${imageCount - (skipHeic ? heicCount : 0)} ảnh${skipHeic ? ` (bỏ qua ${heicCount} HEIC)` : ''}.`);
  if (dryRun) {
    for (const group of groups) console.log(`- ${titleFromSlug(basename(group.directory))}: ${group.files.length} tệp`);
    return;
  }

  const db = await mysql.createConnection(databaseOptions());
  let productCount = 0, importedImageCount = 0, heicCountImported = 0;
  try {
    await db.query('SET NAMES utf8mb4');
    await db.beginTransaction();
    await db.query(`INSERT INTO users (name,email,password_hash,role,is_active)
      VALUES ('Dữ liệu nhập ảnh bảo hộ lao động','bhld-import@example.invalid','!','author',0)
      ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id), password_hash='!', role='author', is_active=0`);
    const [[actor]] = await db.query(`SELECT id FROM users WHERE email='bhld-import@example.invalid' LIMIT 1`);
    const actorId = actor.id;
    const [categoryRows] = await db.query('SELECT id,slug FROM product_categories');
    const categories = new Map(categoryRows.map((row) => [row.slug, row.id]));

    for (const group of groups) {
      const images = [];
      for (const file of group.files) {
        const mime = mimeFor(file);
        if (!mime || (skipHeic && mime === 'image/heic')) continue;
        const bytes = await readFile(file);
        const fileStat = await stat(file);
        if (fileStat.size > 16 * 1024 * 1024) throw new Error(`Ảnh vượt giới hạn MEDIUMBLOB: ${file}`);
        images.push({ file, mime, bytes });
      }
      if (!images.length) continue;

      const relativeDirectory = group.relativeDirectory;
      const slug = `bhld-${slugify(relativeDirectory)}`.slice(0, 240);
      const sku = `BHLD-IMPORT-${createHash('sha1').update(relativeDirectory).digest('hex').slice(0, 14).toUpperCase()}`;
      const name = titleFromSlug(basename(group.directory)).slice(0, 220);
      const root = relativeDirectory.split('/')[0];
      const categoryId = categories.get(categorySlugForGroup(relativeDirectory)) ?? categories.get('bao-ho-lao-dong') ?? null;
      const description = `Sản phẩm ${name} thuộc nhóm bảo hộ lao động. Vui lòng liên hệ Đan Khuê để được tư vấn quy cách và báo giá.`;
      const [existing] = await db.query('SELECT id FROM products WHERE sku=? LIMIT 1', [sku]);
      let productId;
      if (existing.length) {
        productId = existing[0].id;
        await db.query(`UPDATE products SET category_id=?,name=?,slug=?,short_description=?,description=?,unit='cái',
          pricing_mode='quote',price_vnd=NULL,sale_price_vnd=NULL,quote_base_price_vnd=NULL,stock_status='on_request',
          status='published',published_at=COALESCE(published_at,NOW()),updated_by=? WHERE id=?`,
        [categoryId, name, slug, description, description, actorId, productId]);
        await db.query('DELETE FROM product_category_links WHERE product_id=?', [productId]);
        await db.query('DELETE FROM product_image_albums WHERE product_id=?', [productId]);
      } else {
        const [result] = await db.query(`INSERT INTO products
          (category_id,sku,name,slug,short_description,description,unit,pricing_mode,price_vnd,sale_price_vnd,quote_base_price_vnd,
           stock_status,status,published_at,created_by,updated_by)
          VALUES (?,?,?,?,?,?,?,'quote',NULL,NULL,NULL,'on_request','published',NOW(),?,?)`,
        [categoryId, sku, name, slug, description, description, 'cái', actorId, actorId]);
        productId = result.insertId;
      }
      if (categoryId) await db.query('INSERT INTO product_category_links (product_id,category_id) VALUES (?,?)', [productId, categoryId]);
      const [albumResult] = await db.query(`INSERT INTO product_image_albums (product_id,name,created_at,updated_at)
        VALUES (?, ?, NOW(), NOW())`, [productId, `Ảnh ${name}`]);
      const albumId = albumResult.insertId;
      for (let index = 0; index < images.length; index += 1) {
        const image = images[index];
        const fileName = basename(image.file);
        await db.query(`INSERT INTO product_images
          (album_id,image_url,alt_text,caption,sort_order,is_cover,created_at,updated_at,image_blob,mime_type)
          VALUES (?, '', ?, ?, ?, ?, NOW(), NOW(), ?, ?)`,
        [albumId, name, `${name} – ${fileName}`, index, index === 0 ? 1 : 0, image.bytes, image.mime]);
        importedImageCount += 1;
        if (image.mime === 'image/heic') heicCountImported += 1;
      }
      productCount += 1;
      console.log(`Đã nhập: ${name} (${images.length} ảnh)`);
    }
    await db.commit();
    console.log(`Hoàn tất: ${productCount} sản phẩm, ${importedImageCount} ảnh (HEIC: ${heicCountImported}).`);
    if (heicCountImported) console.log('Lưu ý: HEIC đã lưu nguyên dạng; trình duyệt có thể cần ảnh JPG/PNG để hiển thị.');
  } catch (error) {
    await db.rollback();
    throw error;
  } finally {
    await db.end();
  }
}

main().catch((error) => { console.error(`Nhập ảnh thất bại: ${error.message}`); process.exitCode = 1; });
