/* 自有服务器后端：等价替代 Cloudflare Worker 的 /api 接口
   静态文件由 Nginx 托管，本服务只处理 /api/*。
   存储：MySQL（db.js 封装，依赖 mysql2），等价替代 Cloudflare KV。
   运行：node server.js     要求 Node >= 20 */
'use strict';

const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { init: initDb, kv } = require('./db');

/* ---- 地心推演 OCR：懒加载，缺依赖也不影响其它 API ----
   仅小程序 /api/ocr 使用；网站 earth 页面仍走浏览器本地识别，未改动。 */
const OCR_SITE_ROOT = process.env.OCR_SITE_ROOT || path.join(__dirname, '..', 'earth');
const OCR_LANG_PATH = path.join(OCR_SITE_ROOT, 'runtime', 'battle-ocr');
let ocrEnginePromise = null, ocrTemplates = null, ocrLock = Promise.resolve();
function getOcrEngine() {
  if (!ocrEnginePromise) {
    ocrEnginePromise = (async () => {
      const { create } = require('./ocr-engine.js');
      if (!ocrTemplates) {
        ocrTemplates = JSON.parse(fs.readFileSync(path.join(__dirname, 'ocr-templates.json'), 'utf8'));
      }
      return create({ langPath: OCR_LANG_PATH, templates: ocrTemplates });
    })().catch(e => { ocrEnginePromise = null; throw e; });
  }
  return ocrEnginePromise;
}
/* 单例 worker 必须串行，避免并发互相 terminate；同时控制内存峰值 */
function withOcrLock(task) {
  const run = ocrLock.then(task, task);
  ocrLock = run.catch(() => {});
  return run;
}

/* 管理口令哈希：与 worker.js 完全一致。
   沿用同一个哈希意味着管理口令无需更改。若需更换，见 README 文末。 */
const ADMIN_HASH = 'bf92f9e2d48fb5736be14487efbd9bcb9d12ae783a6d8a6e7097457ab3b00a5b';
const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || '127.0.0.1';
const CALENDAR_UPSTREAM = 'https://wjgl.store/api/calendar/schedules';
const CALENDAR_TTL = 6 * 3600;

/* ---- 工具函数 ---- */
function sha256(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
function validKey(k) { return typeof k === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(k); }
function actOf(v) { return String(v || 'default').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40) || 'default'; }
function cidOf(v) { return String(v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64); }
function isDateStr(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v); }
function adminOk(pass) { return typeof pass === 'string' && sha256('wbs1:' + pass) === ADMIN_HASH; }

function send(res, obj, status) {
  const body = Buffer.from(JSON.stringify(obj));
  res.writeHead(status || 200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': body.length
  });
  res.end(body);
}

function readBody(req, maxBytes) {
  const limit = maxBytes || 16 * 1024 * 1024;
  return new Promise(resolve => {
    const chunks = [];
    let size = 0;
    req.on('data', c => { size += c.length; if (size <= limit) chunks.push(c); });
    req.on('end', () => {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch (e) { resolve({}); }
    });
  });
}

/* ---- 路由处理 ---- */
async function handleApi(req, res, url) {
  const p = url.pathname, m = req.method, q = url.searchParams;

  /* ===== 地心推演 OCR /api/ocr ===== */
  if (p === '/api/ocr') {
    if (m !== 'POST') return send(res, { error: 'METHOD_NOT_ALLOWED' }, 405);
    try {
      const b = await readBody(req, 12 * 1024 * 1024);
      const dataUrl = String(b.image || '');
      const mm = dataUrl.match(/^data:image\/(?:png|jpe?g|webp);base64,(.+)$/i);
      const b64 = mm ? mm[1] : dataUrl;
      if (!b64 || b64.length > 12 * 1024 * 1024 || !/^[A-Za-z0-9+/=]+$/.test(b64))
        return send(res, { error: 'INVALID_IMAGE' }, 400);
      const { loadImage } = require('@napi-rs/canvas');
      const image = await loadImage(Buffer.from(b64, 'base64'));
      const result = await withOcrLock(async () => {
        const ocr = await getOcrEngine();
        const fields = [];
        const meta = await ocr.recognize(image, f => fields.push(f));
        await ocr.terminate();
        return { fields, meta };
      });
      return send(res, { ok: true, fields: result.fields, meta: result.meta });
    } catch (e) {
      return send(res, { error: 'OCR_FAILED', message: String(e.message || e) }, 200);
    }
  }

  /* ===== 接龙 /api/chain/* ===== */
  if (p === '/api/chain/acts' && m === 'GET')
    return send(res, { acts: await kv.get('cacts', true) || [] });

  if (p === '/api/chain/config' && m === 'GET') {
    const act = actOf(q.get('act'));
    return send(res, { config: await kv.get('ccfg:' + act, true) || null });
  }

  if (p === '/api/chain/mine' && m === 'GET') {
    const act = actOf(q.get('act')), cid = cidOf(q.get('cid'));
    return send(res, { entry: cid ? await kv.get('csub:' + act + ':' + cid, true) : null });
  }

  if (p === '/api/chain/submit' && m === 'POST') {
    // 兼容小程序把 act 放在 body（避免 URL 带 query 触发 path not allowed）与网站的 query 两种传法
    const b = await readBody(req), act = actOf(q.get('act') || b.act), cid = cidOf(b.cid);
    if (!cid) return send(res, { error: 'NO_CID' }, 400);
    const cfg = await kv.get('ccfg:' + act, true);
    if (cfg && cfg.deadline && new Date(cfg.deadline).getTime() <= Date.now())
      return send(res, { error: 'DEADLINE_PASSED', deadline: cfg.deadline }, 403);
    const old = await kv.get('csub:' + act + ':' + cid, true);
    const entry = {
      id: (old && old.id) || cid, cid: cid,
      data: (b.data && typeof b.data === 'object') ? b.data : {},
      submittedAt: (old && old.submittedAt) || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await kv.put('csub:' + act + ':' + cid, entry);
    return send(res, { ok: true, entry });
  }

  if (p === '/api/chain/admin' && m === 'POST') {
    const b = await readBody(req);
    if (!adminOk(b.passcode)) return send(res, { error: 'INVALID_PASSCODE' }, 403);
    const act = actOf(q.get('act'));
    const keys = await kv.list('csub:' + act + ':');
    const entries = (await Promise.all(keys.map(k => kv.get(k, true)))).filter(Boolean)
      .sort((a, b2) => String(a.submittedAt || '').localeCompare(String(b2.submittedAt || '')));
    return send(res, { ok: true, config: await kv.get('ccfg:' + act, true), entries,
      acts: await kv.get('cacts', true) || [], updated_at: new Date().toISOString() });
  }

  if (p === '/api/chain/config-save' && m === 'POST') {
    const b = await readBody(req);
    if (!adminOk(b.passcode)) return send(res, { error: 'INVALID_PASSCODE' }, 403);
    if (!b.config || typeof b.config !== 'object') return send(res, { error: 'BAD_CONFIG' }, 400);
    const act = actOf(q.get('act'));
    const cfg = Object.assign({}, b.config, { updated_at: new Date().toISOString() });
    if (cfg.deadline && isNaN(new Date(cfg.deadline).getTime())) delete cfg.deadline;
    await kv.put('ccfg:' + act, cfg);
    const all = await kv.get('cacts', true) || [];
    const item = { id: act, title: cfg.title || act, deadline: cfg.deadline || '',
      fieldCount: Array.isArray(cfg.fields) ? cfg.fields.length : 0, updated_at: new Date().toISOString() };
    const i = all.findIndex(a => a.id === act);
    if (i >= 0) all[i] = item; else all.push(item);
    await kv.put('cacts', all);
    return send(res, { ok: true, config: cfg });
  }

  if (p === '/api/chain/clear' && m === 'POST') {
    const b = await readBody(req);
    if (!adminOk(b.passcode)) return send(res, { error: 'INVALID_PASSCODE' }, 403);
    const act = actOf(q.get('act'));
    if (b.cid) { await kv.delete('csub:' + act + ':' + cidOf(b.cid)); return send(res, { ok: true, removed: 1 }); }
    const keys = await kv.list('csub:' + act + ':');
    await Promise.all(keys.map(k => kv.delete(k)));
    return send(res, { ok: true, removed: keys.length });
  }

  if (p === '/api/chain/delete-act' && m === 'POST') {
    const b = await readBody(req);
    if (!adminOk(b.passcode)) return send(res, { error: 'INVALID_PASSCODE' }, 403);
    const act = actOf(q.get('act'));
    const keys = await kv.list('csub:' + act + ':');
    await Promise.all(keys.map(k => kv.delete(k)));
    await kv.delete('ccfg:' + act);
    const all = await kv.get('cacts', true) || [];
    await kv.put('cacts', all.filter(a => a.id !== act));
    return send(res, { ok: true, removed: keys.length, act });
  }

  if (p.startsWith('/api/chain/'))
    return send(res, { error: 'CHAIN_NOT_FOUND' }, 404);

  /* ===== 活动日历代理 ===== */
  if (p === '/api/calendar/schedules' && m === 'GET') {
    const from = q.get('from'), to = q.get('to');
    if (!isDateStr(from) || !isDateStr(to)) return send(res, { error: 'BAD_DATE' }, 400);
    const span = (new Date(to + 'T00:00:00Z') - new Date(from + 'T00:00:00Z')) / 86400000;
    if (span < 0 || span > 200) return send(res, { error: 'RANGE_TOO_LARGE' }, 400);
    const cacheKey = 'cal:' + from + ':' + to;
    const cached = await kv.get(cacheKey, true);
    try {
      const r = await fetch(CALENDAR_UPSTREAM + '?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to), {
        headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; WJDR-Calendar/1.0)' },
        signal: AbortSignal.timeout(12000)
      });
      if (!r.ok) throw new Error('UPSTREAM_' + r.status);
      const data = await r.json();
      if (!data || !Array.isArray(data.schedules)) throw new Error('BAD_UPSTREAM');
      const out = Object.assign({}, data, { from: data.from || from, to: data.to || to });
      await kv.put(cacheKey, out, { expirationTtl: CALENDAR_TTL });
      return send(res, out);
    } catch (e) {
      if (cached) return send(res, Object.assign({}, cached, { stale: true }));
      return send(res, { error: 'UPSTREAM_FAILED', from, to, schedules: [] });
    }
  }
  if (p.startsWith('/api/calendar/'))
    return send(res, { error: 'CALENDAR_NOT_FOUND' }, 404);

  /* ===== 通用数据 /api/data ===== */
  if (p === '/api/data') {
    if (m === 'GET') {
      const key = q.get('key');
      if (!validKey(key)) return send(res, { error: 'BAD_KEY' }, 400);
      const v = await kv.get('tool:' + key);
      return send(res, v ? JSON.parse(v) : null);
    }
    if (m === 'POST') {
      const b = await readBody(req);
      if (!b || typeof b.passcode !== 'string') return send(res, { ok: false });
      return send(res, { ok: adminOk(b.passcode) });
    }
    if (m === 'PUT') {
      const b = await readBody(req);
      if (!b || !validKey(b.key) || typeof b.passcode !== 'string' || b.payload === undefined)
        return send(res, { error: 'BAD_REQUEST' }, 400);
      if (!adminOk(b.passcode)) return send(res, { error: 'INVALID_PASSCODE' }, 403);
      const updated_at = new Date().toISOString();
      await kv.put('tool:' + b.key, { payload: b.payload, updated_at });
      return send(res, { ok: true, updated_at });
    }
    return send(res, { error: 'METHOD_NOT_ALLOWED' }, 405);
  }

  return send(res, { error: 'NOT_FOUND' }, 404);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) {
    res.writeHead(404); return res.end('Not found');
  }
  handleApi(req, res, url).catch(e => {
    console.error('处理出错:', e);
    if (!res.headersSent) send(res, { error: 'INTERNAL_ERROR' }, 500);
  });
});

initDb().then(() => {
  server.listen(PORT, HOST, () => {
    console.log('WJDR API 已启动: http://' + HOST + ':' + PORT);
  });
}).catch(e => {
  console.error('数据库初始化失败，服务无法启动:', e.message);
  process.exit(1);
});
