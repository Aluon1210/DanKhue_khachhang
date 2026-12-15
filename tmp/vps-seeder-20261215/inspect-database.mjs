import mysql from '../../brand-web/frontend/node_modules/mysql2/promise.js';

process.loadEnvFile(new URL('../../brand-web/frontend/.env.local', import.meta.url));
const connection = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  timezone: 'Z',
  supportBigNumbers: true,
  bigNumberStrings: true,
});
try {
  const [info] = await connection.query('SELECT DATABASE() AS database_name, VERSION() AS server_version');
  const [tables] = await connection.query('SHOW TABLES');
  const summary = [];
  for (const row of tables) {
    const table = Object.values(row)[0];
    const [[count]] = await connection.query(`SELECT COUNT(*) AS total FROM \`${table}\``);
    const [columns] = await connection.query(`SHOW COLUMNS FROM \`${table}\``);
    summary.push({ table, count: count.total, columns: columns.map(column => column.Field) });
  }
  console.log(JSON.stringify({ info, summary }, null, 2));
} finally {
  await connection.end();
}
