/* 把 kv-backup.json 导入 MySQL（在服务器上运行）
     cd /www/wwwroot/wjdr/deploy && node import-kv.js
   连接参数与 server.js 相同；密码优先取环境变量 MYSQL_PASSWORD，
   未设置时读同目录的 mysql-pass.txt（宝塔 PM2 面板无法填环境变量时用）。
   重复导入会覆盖同名字段，可安全重跑。 */
'use strict';

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const BACKUP = path.join(__dirname, 'kv-backup.json');
function resolvePassword() {
  if (process.env.MYSQL_PASSWORD) return process.env.MYSQL_PASSWORD;
  try {
    const file = path.join(__dirname, 'mysql-pass.txt');
    if (fs.existsSync(file)) {
      const p = fs.readFileSync(file, 'utf8').trim();
      if (p) return p;
    }
  } catch (e) { /* 忽略，交由 MySQL 连接报错提示 */ }
  return '';
}
const CFG = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER || 'wjdr',
  password: resolvePassword(),
  database: process.env.MYSQL_DATABASE || 'wjdr',
  charset: 'utf8mb4'
};

if (!fs.existsSync(BACKUP)) {
  console.error('找不到', BACKUP, '—— 请先把本机导出的 kv-backup.json 传上来。');
  process.exit(1);
}
const records = JSON.parse(fs.readFileSync(BACKUP, 'utf8'));

(async () => {
  const conn = await mysql.createConnection(CFG);
  try {
    await conn.execute(
      'CREATE TABLE IF NOT EXISTS kv (' +
      ' k VARCHAR(191) NOT NULL PRIMARY KEY,' +
      ' v LONGTEXT NOT NULL,' +
      ' expires_at BIGINT DEFAULT NULL,' +
      ' updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP' +
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    const sql =
      'INSERT INTO kv (k, v, expires_at) VALUES (?, ?, ?) ' +
      'ON DUPLICATE KEY UPDATE v = VALUES(v), expires_at = VALUES(expires_at)';
    const now = Date.now();
    let n = 0;
    for (const r of records) {
      if (typeof r.k !== 'string' || typeof r.v !== 'string') continue;
      const expires = r.k.startsWith('cal:') ? now + 6 * 3600 * 1000 : null;
      await conn.execute(sql, [r.k, r.v, expires]);
      n++;
    }
    const [rows] = await conn.query('SELECT COUNT(*) AS c FROM kv');
    console.log('已导入', n, '条到 MySQL（库:', CFG.database + '）');
    console.log('库内 key 总数:', rows[0].c);
    console.log('下一步：启动 API 服务（pm2 start server.js --name wjdr）');
  } finally {
    await conn.end();
  }
})().catch(e => {
  console.error('导入失败:', e.message);
  process.exit(1);
});
