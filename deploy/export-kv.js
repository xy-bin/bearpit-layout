/* 从 Cloudflare KV 导出全部数据到 kv-backup.json
   在本机运行（需先 wrangler login）：
     node deploy/export-kv.js       （在项目根目录）
     node export-kv.js              （在 deploy 目录）
   原理：调用 wrangler kv key list 列出所有 key，再逐个 kv key get 取回原始值。
   产出：deploy/kv-backup.json  —— 把它传到服务器，供 import-kv.js 导入。

   Windows 注意：npx 在 Windows 上是 npx.cmd 批处理，不能用 execFileSync 直接
   执行（会报 EINVAL），必须走 shell。本脚本已处理，无需手动改命令。 */
'use strict';

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const NS_ID = process.env.KV_ID || '0ceb0110e8bc4f2bb16590cdd3193643';
const OUT = path.join(__dirname, 'kv-backup.json');

// 统一调用 wrangler，兼容 Windows / macOS / Linux
function wrangler(args) {
  const exe = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  // 含空格或引号的参数加引号，避免 key 名里有空格时被拆开
  const line = [exe, 'wrangler', ...args].map(function (a) {
    const s = String(a);
    return /[\s"]/.test(s) ? '"' + s.replace(/"/g, '\\"') + '"' : s;
  }).join(' ');
  return execSync(line, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    shell: true,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

// 兼容 --json 输出和表格输出两种格式，取出全部 key 名
function parseKeys(raw) {
  try {
    const j = JSON.parse(raw);
    if (Array.isArray(j)) {
      return j
        .map(function (x) { return typeof x === 'string' ? { name: x } : x; })
        .filter(function (x) { return x && x.name; })
        .map(function (x) { return { name: String(x.name) }; });
    }
  } catch (e) { /* 不是 JSON，走表格解析 */ }

  const names = [];
  raw.split(/\r?\n/).forEach(function (line) {
    const m = line.match(/^\s*│\s*([^│]+?)\s*│/);
    if (m) {
      const n = m[1].trim();
      if (n && !/^name$/i.test(n)) names.push(n);
    }
  });
  return names.map(function (n) { return { name: n }; });
}

console.log('读取 KV namespace:', NS_ID);
let keys;
try {
  let raw;
  try {
    raw = wrangler(['kv', 'key', 'list', '--namespace-id=' + NS_ID, '--json']);
  } catch (e1) {
    // 某些 wrangler 版本不支持 --json，退化成表格输出再解析
    console.log('--json 不可用，改用默认列表输出…');
    raw = wrangler(['kv', 'key', 'list', '--namespace-id=' + NS_ID]);
  }
  keys = parseKeys(raw);
} catch (e) {
  console.error('列出 key 失败。请先运行 npx wrangler login 登录。');
  console.error(String(e.stderr || e.message || e).slice(0, 800));
  process.exit(1);
}
console.log('共发现', keys.length, '个 key');

const records = [];
for (let i = 0; i < keys.length; i++) {
  const name = keys[i].name;
  try {
    const v = wrangler(['kv', 'key', 'get', name, '--namespace-id=' + NS_ID, '--text']);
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
