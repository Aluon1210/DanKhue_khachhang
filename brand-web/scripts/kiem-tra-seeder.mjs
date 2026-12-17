import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { databaseDirectory, identifier, normalizeSchema, publicTables, rowDigestQuery, sha256 } from './xuat-seeder.mjs';

const execute = promisify(execFile);
const manifest = JSON.parse(await readFile(resolve(databaseDirectory, 'seeder-manifest.json'), 'utf8'));
const prefix = `dankhue-seed-check-${process.pid}`;
const network = `${prefix}-net`, database = `${prefix}-db`, frontend = `${prefix}-web`;
const databaseName = 'dankhue_seed_check';
const environment = {
  ...process.env,
  MARIADB_ROOT_PASSWORD: randomBytes(24).toString('hex'),
  MARIADB_DATABASE: databaseName,
  MARIADB_USER: 'seed_check_app',
  MARIADB_PASSWORD: randomBytes(24).toString('hex'),
};
environment.MYSQL_PWD = environment.MARIADB_ROOT_PASSWORD;
environment.DB_PASSWORD = environment.MARIADB_PASSWORD;
const created = { network: false, database: false, frontend: false };
const docker = async args => (await execute('docker', args, { env: environment, maxBuffer: 64 * 1024 * 1024 })).stdout.trim();
const sql = query => docker(['exec', '-e', 'MYSQL_PWD', database, 'mariadb', '--protocol=tcp', '-h127.0.0.1', '-uroot', '--default-character-set=utf8mb4', '--batch', '--raw', '--skip-column-names', databaseName, '--execute', `SET time_zone = '+00:00'; ${query}`]);
function assert(condition, message) { if (!condition) throw new Error(message); }

async function waitFor(check, container) {
  let lastError;
  for (let attempt = 0; attempt < 90; attempt++) {
    try { await check(); return; } catch (error) { lastError = error; }
    if (attempt % 10 === 9) {
      console.log(`Đang đợi ${container} (${attempt + 1}s)...`);
      if (await docker(['inspect', '--format', '{{.State.Running}}', container]) !== 'true') break;
    }
    await new Promise(resolveWait => setTimeout(resolveWait, 1000));
  }
  const logs = await execute('docker', ['logs', '--tail', '45', container], { env: environment, maxBuffer: 1024 * 1024 });
  const state = await docker(['inspect', '--format', '{{json .State}}', container]);
  throw new Error(`${container} chưa sẵn sàng: ${lastError?.message}\n${state}\n${logs.stdout}\n${logs.stderr}`);
}

async function compareSnapshot() {
  const actualTables = (await sql('SHOW TABLES')).split('\n').sort();
  assert(JSON.stringify(actualTables) === JSON.stringify(Object.keys(manifest.schema).sort()), 'Danh sách bảng khác schema nguồn.');
  for (const [table, expected] of Object.entries(manifest.schema)) {
    const definition = await sql(`SHOW CREATE TABLE ${identifier(table)}`);
    const ddl = definition.slice(definition.indexOf('\t') + 1);
    const actualSchema = sha256(normalizeSchema(ddl));
    assert(actualSchema === expected, `Schema không khớp: ${table} (dự kiến ${expected}, thực tế ${actualSchema}).`);
  }
  for (const [table, expected] of Object.entries(manifest.data)) {
    assert(Number(await sql(`SELECT COUNT(*) FROM ${identifier(table)}`)) === expected.count, `Sai số bản ghi: ${table}`);
    assert(sha256(await sql(rowDigestQuery(table, expected.columns, expected.orderBy))) === expected.sha256, `Dữ liệu/ảnh không khớp: ${table}`);
  }
  for (const table of actualTables.filter(table => !publicTables.includes(table) && table !== 'users')) {
    assert(await sql(`SELECT COUNT(*) FROM ${identifier(table)}`) === '0', `Bảng giao dịch/phiên đăng nhập không trống: ${table}`);
  }
  assert(await sql("SELECT COUNT(*) FROM users WHERE is_active = 0 AND password_hash = '!' AND role = 'author'") === '1', 'Tài khoản kỹ thuật chưa được khóa.');
  assert(await sql('SELECT COUNT(*) FROM users') === '1', 'Seeder chứa tài khoản ngoài tài khoản kỹ thuật.');
}

try {
  await docker(['network', 'create', '--internal', network]);
  created.network = true;
  await docker([
    'run', '-d', '--name', database, '--network', network, '--network-alias', 'db',
    '--tmpfs', '/var/lib/mysql:rw,size=512m',
    '-e', 'MARIADB_ROOT_PASSWORD', '-e', 'MARIADB_DATABASE', '-e', 'MARIADB_USER', '-e', 'MARIADB_PASSWORD',
    '--mount', `type=bind,source=${resolve(databaseDirectory, '001-khoi-tao-day-du.sql')},target=/docker-entrypoint-initdb.d/001-khoi-tao-day-du.sql,readonly`,
    'mariadb:11.4', '--character-set-server=utf8mb4', '--collation-server=utf8mb4_unicode_ci',
  ]);
  created.database = true;
  console.log('Đang khởi tạo MariaDB riêng từ schema + seeder, không công bố cổng.');
  await waitFor(() => sql('SELECT 1'), database);
  await compareSnapshot();
  console.log(`PASS: ${Object.keys(manifest.schema).length} schema bảng và toàn bộ dữ liệu/ảnh khớp checksum nguồn.`);

  let rejected = false;
  try {
    await docker([
      'exec', '-e', 'MYSQL_PWD', database, 'sh', '-c',
      'awk \'found || /^-- BEGIN CATALOGUE SEED$/ { found=1 } found { print }\' /docker-entrypoint-initdb.d/001-khoi-tao-day-du.sql | mariadb --protocol=tcp -h127.0.0.1 -uroot --default-character-set=utf8mb4 "$MARIADB_DATABASE"',
    ]);
  } catch (error) {
    rejected = /seed_requires_empty_catalogue/.test(error.stderr ?? error.message);
  }
  assert(rejected, 'Seeder không chặn lần nạp thứ hai trên database đã có dữ liệu.');
  await compareSnapshot();
  console.log('PASS: nạp lại bị chặn và dữ liệu đã có được giữ nguyên.');

  await docker([
    'run', '-d', '--name', frontend, '--network', network,
    '-e', 'DB_HOST=db', '-e', 'DB_PORT=3306', '-e', `DB_NAME=${databaseName}`, '-e', `DB_USER=${environment.MARIADB_USER}`, '-e', 'DB_PASSWORD',
    process.env.SEED_CHECK_FRONTEND_IMAGE || 'brand-web-frontend:latest',
  ]);
  created.frontend = true;
  const fetchReady = "fetch('http://127.0.0.1:3000/').then(r => { if (!r.ok) process.exit(1); }).catch(() => process.exit(1));";
  await waitFor(() => docker(['exec', frontend, 'node', '-e', fetchReady]), frontend);
  const routes = ['/', '/yeu-cau-bao-gia', '/gio-hang', '/tai-khoan', '/api/danh-muc-san-pham', '/phong-chu/be-vietnam-pro-500-vietnamese.woff2'];
  if (manifest.sampleProductSlug) routes.push(`/san-pham/${encodeURIComponent(manifest.sampleProductSlug)}`);
  const webCheck = `
    (async () => {
      const { createHash } = require('node:crypto');
      for (const route of ${JSON.stringify(routes)}) {
        const response = await fetch('http://127.0.0.1:3000' + route);
        if (!response.ok) throw new Error(route + ': HTTP ' + response.status);
      }
      for (const asset of ${JSON.stringify(manifest.assets)}) {
        const response = await fetch('http://127.0.0.1:3000' + asset.route);
        if (!response.ok) throw new Error(asset.route + ': HTTP ' + response.status);
        if (!response.headers.get('content-type')?.includes(asset.mimeType)) throw new Error('Sai MIME: ' + asset.route);
        const bytes = Buffer.from(await response.arrayBuffer());
        if (createHash('sha256').update(bytes).digest('hex') !== asset.sha256) throw new Error('Sai ảnh: ' + asset.route);
      }
      console.log('PASS: ${routes.length} trang/API/font và ${manifest.assets.length} ảnh trả đúng nội dung từ database mới.');
    })().catch(error => { console.error(error.message); process.exitCode = 1; });
  `;
  console.log(await docker(['exec', frontend, 'node', '-e', webCheck]));
} finally {
  if (created.frontend) await docker(['rm', '-f', frontend]);
  if (created.database) await docker(['rm', '-f', database]);
  if (created.network) await docker(['network', 'rm', network]);
}
