/* 从 Cloudflare KV 导出全部数据到 kv-backup.json
   在本机项目根目录运行（需已 wrangler login）：
     node deploy/export-kv.js
   原理：调用 wrangler kv key list 列出所有 key，再逐个 kv key get 取回原始值。
   产出：deploy/kv-backup.json  —— 把它传到服务器，供 import-kv.js 导入。 */
'use strict';

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const NS_ID = process.env.KV_ID || '0ceb0110e8bc4f2ab16590cdd3193643';
const OUT = path.join(__dirname, 'kv-backup.json');

function wrangler(args) {
  const cmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  return execFileSync(cmd, ['wrangler', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

console.log('读取 KV namespace:', NS_ID);
let keys;
try {
  const raw = wrangler(['kv', 'key', 'list', '--namespace-id=' + NS_ID, '--json']);
  keys = JSON.parse(raw);
} catch (e) {
  console.error('列出 key 失败。请先运行 npx wrangler login 登录。');
  console.error(String(e.stderr || e.message || e));
  process.exit(1);
}
console.log('共发现', keys.length, '个 key');

const records = [];
for (let i = 0; i < keys.length; i++) {
  const name = keys[i].name;
  try {
    const v = wrangler(['kv', 'key', 'get', name, '--namespace-id=' + NS_ID]);
    records.push({ k: name, v: v });
    process.stdout.write('\r导出中 ' + (i + 1) + '/' + keys.length + '  ' + name.padEnd(28).slice(0, 28));
  } catch (e) {
    console.error('\n跳过 ' + name + '（读取失败）:', String(e.message || e).slice(0, 120));
  }
}
console.log('');
fs.writeFileSync(OUT, JSON.stringify(records));
console.log('已导出', records.length, '条 ->', OUT);
console.log('下一步：把该文件传到服务器的 deploy/ 目录，运行 node import-kv.js');
