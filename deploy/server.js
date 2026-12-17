/* 自有服务器后端：等价替代 Cloudflare Worker 的 /api 接口
   静态文件由 Nginx 托管，本服务只处理 /api/*。
   零依赖：只用 Node 内置模块。数据存储为 JSON 文件（data/kv.json），替代 Cloudflare KV。
   运行：node server.js     要求 Node >= 20 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/* 管理口令哈希：与 worker.js 完全一致（sha256('wbs1:' + 口令)）。
   沿用同一个哈希意味着管理口令无需更改。若需更换，见 README 文末。 */
const ADMIN_HASH = 'bf92f9e2d48fb5736be14487efbd9bcb9d12ae783a6d8a6e7097457ab3b00a5b';
const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || '127.0.0.1';
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'kv.json');
const CALENDAR_UPSTREAM = 'https://wjgl.store/api/calendar/schedules';
const CALENDAR_TTL = 6 * 3600;

/* ---- 存储层：内存 Map + 原子写盘，等价于 Cloudflare KV 的 get/put/list/delete ---- */
fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
let store = {};
try {
  if (fs.existsSync(DATA_FILE)) store = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
} catch (e) { console.error('读取数据库失败，将使用空库:', e.message); }

function flush() {
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(store));
  fs.renameSync(tmp, DATA_FILE);
}
const kv = {
  get(key, json) {
    const rec = store[key];
    if (!rec) return null;
    if (rec.expires_at && rec.expires_at <= Date.now()) {
      delete store[key]; flush(); return null;
    }
    if (!json) return rec.v;
    try { return JSON.parse(rec.v); } catch (e) { return null; }
  },
  put(key, value, opts) {
    const ttl = opts && opts.expirationTtl ? Number(opts.expirationTtl) * 1000 : null;
    store[key] = {
      v: typeof value === 'string' ? value : JSON.stringify(value),
      expires_at: ttl ? Date.now() + ttl : null
    };
    flush();
  },
  delete(key) { delete store[key]; flush(); },
  list(prefix) {
    const p = prefix || '';
    return Object.keys(store).filter(k => k.startsWith(p)).sort();
  }
};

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

function readBody(req) {
  return new Promise(resolve => {
    const chunks = [];
    let size = 0;
    req.on('data', c => { size += c.length; if (size <= 16 * 1024 * 1024) chunks.push(c); });
    req.on('end', () => {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch (e) { resolve({}); }
    });
  });
}

/* ---- 路由处理 ---- */
async function handleApi(req, res, url) {
  const p = url.pathname, m = req.method, q = url.searchParams;

  /* ===== 接龙 /api/chain/* ===== */
  if (p === '/api/chain/acts' && m === 'GET')
    return send(res, { acts: kv.get('cacts', true) || [] });

  if (p === '/api/chain/config' && m === 'GET') {
    const act = actOf(q.get('act'));
    return send(res, { config: kv.get('ccfg:' + act, true) || null });
  }

  if (p === '/api/chain/mine' && m === 'GET') {
    const act = actOf(q.get('act')), cid = cidOf(q.get('cid'));
    return send(res, { entry: cid ? kv.get('csub:' + act + ':' + cid, true) : null });
  }

  if (p === '/api/chain/submit' && m === 'POST') {
    const b = await readBody(req), act = actOf(q.get('act')), cid = cidOf(b.cid);
    if (!cid) return send(res, { error: 'NO_CID' }, 400);
    const cfg = kv.get('ccfg:' + act, true);
    if (cfg && cfg.deadline && new Date(cfg.deadline).getTime() <= Date.now())
      return send(res, { error: 'DEADLINE_PASSED', deadline: cfg.deadline }, 403);
    const old = kv.get('csub:' + act + ':' + cid, true);
    const entry = {
      id: (old && old.id) || cid, cid: cid,
      data: (b.data && typeof b.data === 'object') ? b.data : {},
      submittedAt: (old && old.submittedAt) || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    kv.put('csub:' + act + ':' + cid, entry);
    return send(res, { ok: true, entry });
  }

  if (p === '/api/chain/admin' && m === 'POST') {
    const b = await readBody(req);
    if (!adminOk(b.passcode)) return send(res, { error: 'INVALID_PASSCODE' }, 403);
    const act = actOf(q.get('act'));
    const keys = kv.list('csub:' + act + ':');
    const entries = keys.map(k => kv.get(k, true)).filter(Boolean)
      .sort((a, b2) => String(a.submittedAt || '').localeCompare(String(b2.submittedAt || '')));
    return send(res, { ok: true, config: kv.get('ccfg:' + act, true), entries,
      acts: kv.get('cacts', true) || [], updated_at: new Date().toISOString() });
  }

  if (p === '/api/chain/config-save' && m === 'POST') {
    const b = await readBody(req);
    if (!adminOk(b.passcode)) return send(res, { error: 'INVALID_PASSCODE' }, 403);
    if (!b.config || typeof b.config !== 'object') return send(res, { error: 'BAD_CONFIG' }, 400);
    const act = actOf(q.get('act'));
    const cfg = Object.assign({}, b.config, { updated_at: new Date().toISOString() });
    if (cfg.deadline && isNaN(new Date(cfg.deadline).getTime())) delete cfg.deadline;
    kv.put('ccfg:' + act, cfg);
    const all = kv.get('cacts', true) || [];
    const item = { id: act, title: cfg.title || act, deadline: cfg.deadline || '',
      fieldCount: Array.isArray(cfg.fields) ? cfg.fields.length : 0, updated_at: new Date().toISOString() };
    const i = all.findIndex(a => a.id === act);
    if (i >= 0) all[i] = item; else all.push(item);
    kv.put('cacts', all);
    return send(res, { ok: true, config: cfg });
  }

  if (p === '/api/chain/clear' && m === 'POST') {
    const b = await readBody(req);
    if (!adminOk(b.passcode)) return send(res, { error: 'INVALID_PASSCODE' }, 403);
    const act = actOf(q.get('act'));
    if (b.cid) { kv.delete('csub:' + act + ':' + cidOf(b.cid)); return send(res, { ok: true, removed: 1 }); }
    const keys = kv.list('csub:' + act + ':');
    keys.forEach(k => kv.delete(k));
    return send(res, { ok: true, removed: keys.length });
  }

  if (p === '/api/chain/delete-act' && m === 'POST') {
    const b = await readBody(req);
    if (!adminOk(b.passcode)) return send(res, { error: 'INVALID_PASSCODE' }, 403);
    const act = actOf(q.get('act'));
    const keys = kv.list('csub:' + act + ':');
    keys.forEach(k => kv.delete(k));
    kv.delete('ccfg:' + act);
    const all = kv.get('cacts', true) || [];
    kv.put('cacts', all.filter(a => a.id !== act));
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
    const cached = kv.get(cacheKey, true);
    try {
      const r = await fetch(CALENDAR_UPSTREAM + '?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to), {
        headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; WJDR-Calendar/1.0)' },
        signal: AbortSignal.timeout(12000)
      });
      if (!r.ok) throw new Error('UPSTREAM_' + r.status);
      const data = await r.json();
      if (!data || !Array.isArray(data.schedules)) throw new Error('BAD_UPSTREAM');
      const out = Object.assign({}, data, { from: data.from || from, to: data.to || to });
      kv.put(cacheKey, out, { expirationTtl: CALENDAR_TTL });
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
      const v = kv.get('tool:' + key);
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
      kv.put('tool:' + b.key, { payload: b.payload, updated_at });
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

server.listen(PORT, HOST, () => {
  console.log('WJDR API 已启动: http://' + HOST + ':' + PORT);
  console.log('数据文件:', DATA_FILE);
});
