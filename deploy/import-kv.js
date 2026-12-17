/* 把 kv-backup.json 导入到本地 JSON 数据库（在服务器上运行，零依赖）
     cd deploy && node import-kv.js
   数据写入 data/kv.json，与 server.js 使用的文件一致。 */
'use strict';

const fs = require('fs');
const path = require('path');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'kv.json');
const BACKUP = path.join(__dirname, 'kv-backup.json');

if (!fs.existsSync(BACKUP)) {
  console.error('找不到', BACKUP, '—— 请先把本机导出的 kv-backup.json 传上来。');
  process.exit(1);
}
const records = JSON.parse(fs.readFileSync(BACKUP, 'utf8'));

let store = {};
try { if (fs.existsSync(DATA_FILE)) store = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
catch (e) { console.error('现有数据库读取失败，将重建:', e.message); }

const now = Date.now();
let n = 0;
for (const r of records) {
  if (typeof r.k !== 'string' || typeof r.v !== 'string') continue;
  store[r.k] = {
    v: r.v,
    expires_at: r.k.startsWith('cal:') ? now + 6 * 3600 * 1000 : null
  };
  n++;
}

fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
const tmp = DATA_FILE + '.tmp';
fs.writeFileSync(tmp, JSON.stringify(store));
fs.renameSync(tmp, DATA_FILE);
console.log('已导入', n, '条到', DATA_FILE);
console.log('库内 key 总数:', Object.keys(store).length);
