/**
 * 小程序一键自动编译 + 全页面冒烟验证
 * ---------------------------------------------------------------
 * 做什么：
 *   1. 自动开启微信开发者工具的"服务端口"（CLI 询问时自动回答 y）
 *   2. 自动开启自动化端口（9421）
 *   3. 重编译项目并逐页打开所有页面，采集 console 错误 / app-error / 请求失败
 *   4. 生成报告 + 关键页面截图
 *
 * 用在哪：每次改完 wjdr-miniprogram 代码后直接跑，无需手动点编译。
 *
 * 运行：node tools/auto-compile/auto-build.js
 *   （内部会自动装依赖、开端口，幂等，可重复运行；也可被其它脚本 require 调用）
 */
'use strict';

var path = require('path');
var fs = require('fs');
var cp = require('child_process');

var ROOT = path.resolve(__dirname, '../..');
var PROJECT = path.join(ROOT, 'wjdr-miniprogram');
var AUTODIR = path.join(ROOT, '.tmp-auto');
var AUTO_PORT = 9421;
var CLI = 'D:/Program Files/Tencent/微信web开发者工具/cli.bat';
var REPORT = path.join(__dirname, 'last-report.json');
var SHOTDIR = path.join(__dirname, 'shots');

function log() { console.log.apply(console, arguments); }

function ensureAutomator() {
  var entry = path.join(AUTODIR, 'node_modules', 'miniprogram-automator', 'package.json');
  if (!fs.existsSync(entry)) {
    log('[依赖] 首次运行，安装 miniprogram-automator ...');
    if (!fs.existsSync(AUTODIR)) fs.mkdirSync(AUTODIR, { recursive: true });
    var pkg = path.join(AUTODIR, 'package.json');
    if (!fs.existsSync(pkg)) fs.writeFileSync(pkg, '{"name":"wb-auto","private":true}');
    cp.execSync('npm install miniprogram-automator --registry=https://registry.npmmirror.com',
      { cwd: AUTODIR, stdio: 'inherit' });
  }
  return require(path.join(AUTODIR, 'node_modules', 'miniprogram-automator'));
}

// CLI 询问"是否开启服务端口"时自动喂入 y；过滤掉工具 stderr 的噪音
function cliRun(args, timeout) {
  var r = cp.spawnSync(CLI, args, {
    input: 'y\ny\ny\n',
    encoding: 'utf8',
    shell: true,
    timeout: timeout || 60000,
    maxBuffer: 8 * 1024 * 1024
  });
  var out = (r.stdout || '') + (r.stderr || '');
  return {
    code: r.status,
    ok: r.status === 0,
    raw: out,
    clean: out.split(/\r?\n/).filter(function (l) {
      return !/crashpad|DeprecationWarning|trace-deprecation|punycode|node:internal/i.test(l);
    }).join('\n')
  };
}

function isLoginOk(r) {
  // CLI 成功退出即代表服务端口可用且已登录；兼容 stdout/stderr 两种输出位置
  return r.ok || /"login"\s*:\s*true/.test(r.raw || '');
}

function openServicePort() {
  // islogin 会在服务端口关闭时提示确认；回答 y 即自动开启。登录态正常返回 login:true
  var r = cliRun(['islogin']);
  log('[服务端口] ' + (isLoginOk(r) ? '已就绪' : '检测未通过（继续尝试连接）'));
  return r;
}

function openAutoPort() {
  var r = cp.spawnSync(CLI,
    ['auto', '--project', PROJECT, '--auto-port', String(AUTO_PORT)],
    { input: 'y\n', encoding: 'utf8', shell: true, timeout: 60000, maxBuffer: 8 * 1024 * 1024 });
  var out = (r.stdout || '') + (r.stderr || '');
  var ok = /autoPort/.test(out) || r.status === 0;
  log('[自动化端口] ' + (ok ? '已开启 ' + AUTO_PORT : '尝试复用已有端口 ' + AUTO_PORT));
  return ok;
}

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function loadPages() {
  var appJson = JSON.parse(fs.readFileSync(path.join(PROJECT, 'app.json'), 'utf8'));
  return appJson.pages || [];
}

async function connectWithRetry(automator, tries) {
  for (var i = 0; i < (tries || 6); i++) {
    try {
      var mp = await automator.connect({
        wsEndpoint: 'ws://127.0.0.1:' + AUTO_PORT
      });
      return mp;
    } catch (e) {
      if (i === (tries || 6) - 1) throw e;
      await sleep(800);
    }
  }
}

function startCatchers(mp, bucket) {
  mp.on('console', function (msg) {
    try {
      var type = msg.type ? msg.type() : 'log';
      var text = msg.text ? msg.text() : '';
      if (type === 'error' || /fail|错误|exception/i.test(text)) {
        bucket.push('[console.' + type + '] ' + text);
      }
    } catch (e) {}
  });
  mp.on('app-error', function (e) { bucket.push('[app-error] ' + JSON.stringify(e)); });
  mp.on('page-not-found', function (p) { bucket.push('[page-not-found] ' + (p && p.path)); });
}

async function run() {
  var t0 = Date.now();
  log('===== 小程序自动编译 + 冒烟验证 =====');

  var automator = ensureAutomator();

  // 快速探测：自动化端口若已开（工具常驻），直接复用，省去 CLI 启动开销
  var mp = null;
  try {
    mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:' + AUTO_PORT });
    log('[连接] 复用已开启的自动化端口 ' + AUTO_PORT);
  } catch (e) {
    log('[端口] 自动化端口未开，正在自动开启 ...');
    openServicePort();
    openAutoPort();
    mp = await connectWithRetry(automator);
    log('[连接] 成功 ws://127.0.0.1:' + AUTO_PORT);
  }

  if (!fs.existsSync(SHOTDIR)) fs.mkdirSync(SHOTDIR, { recursive: true });

  var errBucket = [];
  startCatchers(mp, errBucket);

  var pages = loadPages();
  // 快速模式：node auto-build.js pages/chain/chain pages/calendar/calendar
  var only = process.argv.slice(2).filter(function (a) { return /^pages\//.test(a); });
  if (only.length) {
    pages = pages.filter(function (p) { return only.indexOf(p) >= 0; });
    log('[快速模式] 仅验证 ' + pages.length + ' 个指定页面');
  }
  var results = [];

  log('[编译] 逐页重载验证（代码改动已由工具自动编译）...');

  async function checkPage(route, isRetry) {
    var pageErrs = [];
    errBucket.length = 0;
    var status = 'OK', detail = '';
    try {
      await mp.reLaunch('/' + route);
      await sleep(700);
      var pg = await mp.currentPage();
      var data = null;
      try { data = await pg.data(); } catch (e) {}
      pageErrs = errBucket.slice();
      if (pageErrs.length) { status = 'WARN'; detail = pageErrs.join(' | '); }
      if (!pg) { status = 'FAIL'; detail = '页面无法打开'; }
      else {
        // 仅页面实例存在不等于渲染成功：模块加载失败时 data 只有框架的 __webviewId__
        var keys = data ? Object.keys(data).filter(function (k) { return k !== '__webviewId__'; }) : [];
        if (keys.length === 0) {
          status = 'FAIL';
          detail = '页面空白：未取到有效 data（模块加载失败或 WXML 编译错误）';
        }
      }
      if (/pages\/(index\/index|chain\/chain|calendar\/calendar|fortress\/fortress)$/.test(route)) {
        var shot = path.join(SHOTDIR, route.replace(/[\\/]/g, '_') + '.png');
        try { await mp.screenshot({ path: shot }); } catch (e) {}
      }
    } catch (e) {
      status = 'FAIL';
      detail = e.message || String(e);
    }
    // 偶发 automator timeout 重试一次
    if (status === 'FAIL' && !isRetry && /timeout|response/i.test(detail)) {
      await sleep(600);
      return checkPage(route, true);
    }
    return { page: route, status: status, detail: detail };
  }

  for (var i = 0; i < pages.length; i++) {
    var r = await checkPage(pages[i], false);
    results.push(r);
    log('  ' + (r.status === 'OK' ? '✅' : r.status === 'WARN' ? '⚠️ ' : '❌') + ' ' + r.page + (r.detail ? '  ' + r.detail.slice(0, 120) : ''));
  }

  var report = {
    time: new Date().toISOString(),
    project: PROJECT,
    durationSec: Math.round((Date.now() - t0) / 1000),
    autoPort: AUTO_PORT,
    pages: results,
    summary: {
      total: results.length,
      ok: results.filter(function (r) { return r.status === 'OK'; }).length,
      warn: results.filter(function (r) { return r.status === 'WARN'; }).length,
      fail: results.filter(function (r) { return r.status === 'FAIL'; }).length
    }
  };
  fs.writeFileSync(REPORT, JSON.stringify(report, null, 2));
  log('\n===== 汇总 =====');
  log('页面 ' + report.summary.total + ' 个：正常 ' + report.summary.ok +
      ' / 警告 ' + report.summary.warn + ' / 失败 ' + report.summary.fail);
  log('报告：' + REPORT);
  log('截图：' + SHOTDIR);
  log('耗时：' + report.durationSec + 's');
  return report;
}

if (require.main === module) {
  run().then(function (r) {
    process.exit(r.summary.fail > 0 ? 1 : 0);
  }).catch(function (e) {
    console.error('❌ 自动编译失败：' + (e.stack || e.message));
    process.exit(2);
  });
} else {
  module.exports = { run: run, openServicePort: openServicePort, openAutoPort: openAutoPort };
}
