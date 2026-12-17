/* 存储层：MySQL 替代 Cloudflare KV，等价提供 get/put/delete/list
   连接参数（环境变量，均有默认值）：
     MYSQL_HOST     默认 127.0.0.1
     MYSQL_PORT     默认 3306
     MYSQL_USER     默认 wjdr
     MYSQL_PASSWORD 默认空 —— 也可用 deploy/mysql-pass.txt 文件提供（宝塔 PM2 面板无法填环境变量时用）
     MYSQL_DATABASE 默认 wjdr
   依赖：mysql2（npm install）。首次运行会自动建 kv 表。 */
'use strict';

const fs = require('fs');
const path = require('path');

// mysql2 延迟到 init() 里加载，内存测试模式下无需安装依赖
let mysql = null;

// 密码优先取环境变量；未设置时读同目录的 mysql-pass.txt（一行明文密码）
function resolvePassword() {
  if (process.env.MYSQL_PASSWORD) return process.env.MYSQL_PASSWORD;
  try {
    const file = path.join(__dirname, 'mysql-pass.txt');
    if (fs.existsSync(file)) {
      const p = fs.readFileSync(file, 'utf8').trim();
      if (p) return p;
    }
  } catch (e) { /* 读文件失败时返回空，交由 MySQL 连接报错提示 */ }
  return '';
}

const CFG = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER || 'wjdr',
  password: resolvePassword(),
  database: process.env.MYSQL_DATABASE || 'wjdr'
};

let pool = null;
let memoryMode = false;                    // MEM_FALLBACK=1 且 MySQL 不可用时的内存兜底（仅测试用）
const mem = new Map();

async function init() {
  if (process.env.MEM_FALLBACK === '1' && process.env.FORCE_MEMORY === '1') {
    memoryMode = true;
    console.log('存储模式：内存（测试用，重启数据丢失）');
    return;
  }
  try {
    mysql = require('mysql2/promise');
    pool = mysql.createPool(Object.assign({}, CFG, {
      waitForConnections: true,
      connectionLimit: 8,
      charset: 'utf8mb4'
    }));
    await pool.execute(
      'CREATE TABLE IF NOT EXISTS kv (' +
      ' k VARCHAR(191) NOT NULL PRIMARY KEY,' +
      ' v LONGTEXT NOT NULL,' +
      ' expires_at BIGINT DEFAULT NULL,' +
      ' updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP' +
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    await pool.query('SELECT 1');
    console.log('MySQL 已连接:', CFG.host + ':' + CFG.port + '/' + CFG.database);
  } catch (e) {
    if (process.env.MEM_FALLBACK === '1') {
      memoryMode = true;
      console.error('MySQL 连接失败，临时启用内存模式（仅测试用）:', e.message);
    } else {
      throw e;
    }
  }
}

function enc(value) { return typeof value === 'string' ? value : JSON.stringify(value); }

const kv = {
  async get(key, json) {
    let v, expires;
    if (memoryMode) {
      const rec = mem.get(key);
      if (!rec) return null;
      if (rec.expires_at && rec.expires_at <= Date.now()) { mem.delete(key); return null; }
      v = rec.v;
    } else {
      const [rows] = await pool.execute('SELECT v, expires_at FROM kv WHERE k = ?', [key]);
      if (!rows.length) return null;
      const rec = rows[0];
      if (rec.expires_at && Number(rec.expires_at) <= Date.now()) {
        await pool.execute('DELETE FROM kv WHERE k = ?', [key]);
        return null;
      }
      v = rec.v;
    }
    if (!json) return v;
    try { return JSON.parse(v); } catch (e) { return null; }
  },
  async put(key, value, opts) {
    const ttl = opts && opts.expirationTtl ? Number(opts.expirationTtl) * 1000 : null;
    const expires = ttl ? Date.now() + ttl : null;
    const v = enc(value);
    if (memoryMode) { mem.set(key, { v, expires_at: expires }); return; }
    await pool.execute(
      'INSERT INTO kv (k, v, expires_at) VALUES (?, ?, ?) ' +
      'ON DUPLICATE KEY UPDATE v = VALUES(v), expires_at = VALUES(expires_at)',
      [key, v, expires]
    );
  },
  async delete(key) {
    if (memoryMode) { mem.delete(key); return; }
    await pool.execute('DELETE FROM kv WHERE k = ?', [key]);
  },
  async list(prefix) {
    const p = prefix || '';
    if (memoryMode) return Array.from(mem.keys()).filter(k => k.startsWith(p)).sort();
    // MySQL 的 LIKE 中 % 和 _ 是通配符，先转义再查询，最后用 startsWith 二次过滤确保精确
    const escaped = p.replace(/[\\%_]/g, '\\$&');
    const [rows] = await pool.execute(
      "SELECT k FROM kv WHERE k LIKE ? ESCAPE '\\\\' ORDER BY k ASC",
      [escaped + '%']
    );
    return rows.map(r => r.k).filter(k => k.startsWith(p));
  },
  async close() { if (pool) await pool.end(); }
};

module.exports = { init, kv, CFG };
