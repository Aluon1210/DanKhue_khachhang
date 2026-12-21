const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { loadEnvFile } = require('node:process');

const root = path.resolve(__dirname, '..');
const frontend = path.join(root, 'frontend');

loadEnvFile(path.join(root, '.env'));

const env = {
  ...process.env,
  NODE_ENV: 'production',
  DB_HOST: '127.0.0.1',
  DB_PORT: '3306',
  DB_NAME: process.env.MYSQL_DATABASE,
  DB_USER: process.env.MYSQL_USER,
  DB_PASSWORD: process.env.MYSQL_PASSWORD,
  SITE_URL: 'https://dankhue.azmedia.com.vn',
  TRUST_PROXY: 'false',
  PORT: '3102',
  HOSTNAME: '127.0.0.1'
};

delete env.MYSQL_ROOT_PASSWORD;

if (!env.DB_NAME || !env.DB_USER || !env.DB_PASSWORD) {
  throw new Error('Missing database configuration');
}

const mode = process.argv[2];
let args;

if (mode === 'build') {
  args = [
    path.join(frontend, 'node_modules/next/dist/bin/next'),
    'build'
  ];
} else if (mode === 'start') {
  const fs = require('node:fs');
  const server = path.join(frontend, '.next/standalone/frontend/server.js');

  if (!fs.existsSync(server)) {
    throw new Error('Standalone server not found');
  }

  args = [server];
} else {
  throw new Error('Use build or start');
}

const result = spawnSync(process.execPath, args, {
  cwd: frontend,
  env,
  stdio: 'inherit'
});

process.exit(result.status ?? 1);
