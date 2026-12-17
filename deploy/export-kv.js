/* 从 Cloudflare KV 导出全部数据到 kv-backup.json
   运行方式（必须先登录 npx wrangler login）：
     node deploy/export-kv.js     —— 在【项目根目录】运行，脚本会自动切到根目录

   原理：调用 wrangler kv key list 列出所有 key，再逐个 kv key get 取回原始值。
   产出：deploy/kv-backup.json —— 把它传到服务器，供 import-kv.js 导入。

   已兼容 wrangler 4.x 的几个坑：
     - Windows 下 npx 是 .cmd 批处理，必须走 shell（否则 spawnSync EINVAL）
     - 新版 --json 参数已废弃，默认就输出 JSON 数组
     - 新版 --namespace-id 有 bug（会报 namespace not found），改用 --binding 读配置
     - 必须加 --remote，否则读的是本地空存储 */
'use strict';

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');           // 项目根目录（含 wrangler.jsonc）
const OUT = path.join(__dirname, 'kv-backup.json');
const BINDING = process.env.KV_BINDING || 'KV_DATA';  // wrangler.jsonc 里的 binding 名

// 统一调用 wrangler；cwd 固定为项目根目录，wrangler 才能读到配置里的 binding
function wrangler(args) {
  const exe = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const line = [exe, 'wrangler', ...args].map(function (a) {
    const s = String(a);
    return /[\s"]/.test(s) ? '"' + s.replace(/"/g, '\\"') + '"' : s;
  }).join(' ');
  return execSync(line, {
    encoding: 'utf8',
    cwd: ROOT,
    maxBuffer: 64 * 1024 * 1024,
    shell: true,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: Object.assign({}, process.env, { CI: '1' })
  });
}

console.log('读取 KV binding:', BINDING, '（项目根目录:', ROOT + '）');
let keys;
try {
  const raw = wrangler(['kv', 'key', 'list', '--binding', BINDING, '--remote']);
  const j = JSON.parse(raw);
  keys = (j || []).map(function (x) {
    return { name: String(typeof x === 'string' ? x : x.name) };
  }).filter(function (x) { return x.name; });
} catch (e) {
  console.error('列出 key 失败。请先运行 npx wrangler login 登录，');
  console.error('并确认在项目根目录运行（wrangler.jsonc 所在目录）。');
  console.error(String(e.stderr || e.message || e).slice(0, 800));
  process.exit(1);
}
console.log('共发现', keys.length, '个 key');

const records = [];
for (let i = 0; i < keys.length; i++) {
  const name = keys[i].name;
  try {
    const v = wrangler(['kv', 'key', 'get', name, '--binding', BINDING, '--remote', '--text']);
    records.push({ k: name, v: v });
    process.stdout.write('\r导出中 ' + (i + 1) + '/' + keys.length + '  ' + name.padEnd(32).slice(0, 32));
  } catch (e) {
    console.error('\n跳过 ' + name + '（读取失败）:', String(e.message || e).slice(0, 120));
  }
}
console.log('');
fs.writeFileSync(OUT, JSON.stringify(records));
console.log('已导出', records.length, '条 ->', OUT);
console.log('下一步：把该文件传到服务器的 deploy/ 目录，运行 node import-kv.js');
