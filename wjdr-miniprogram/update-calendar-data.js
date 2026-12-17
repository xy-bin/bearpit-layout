/* 刷新小程序活动日历离线快照：从线上接口抓 6 个月并精简写入 utils/calendar-data.js
   用法：node _test/update-miniprogram-calendar.js [from] [to]
   默认 from=当月-2月 到=当月+3月（受接口 200 天限制） */
const fs = require('fs');
const path = require('path');
const https = require('https');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'wjdr-miniprogram', 'utils', 'calendar-data.js');

function localDay(offsetMonth) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offsetMonth);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-01';
}
const from = process.argv[2] || localDay(-2);
const toArg = process.argv[3];
let to = toArg;
if (!to) {
  const d = new Date(localDay(3));
  // 取目标月最后一天
  const y = d.getFullYear(), m = d.getMonth();
  to = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(new Date(y, m + 1, 0).getDate()).padStart(2, '0');
}

function card(c) {
  return { name: c.name, startDate: c.startDate || c.date, endDate: c.endDate || c.date, color: c.color, description: c.description || '', fontBold: !!c.fontBold, highlighted: !!c.highlighted, sortOrder: c.sortOrder || 0 };
}
function slim(s) {
  const o = { name: s.name, startDate: s.startDate, endDate: s.endDate, color: s.color, description: s.description || '', fontBold: !!s.fontBold, sortOrder: s.sortOrder || 0, scheduleType: s.scheduleType || 'recurring', category: { name: (s.category && s.category.name) || '常规', code: (s.category && s.category.code) || 'regular', color: (s.category && s.category.color) || '#f1c995', sortOrder: (s.category && s.category.sortOrder) || 0 } };
  if (s.scheduleType === 'composite') {
    o.compositeLayout = s.compositeLayout || '';
    o.childColorMode = s.childColorMode || '';
    if (s.cards) o.cards = s.cards.map(card);
    if (s.items) o.items = s.items.map(card);
    if (s.firstCardDate) o.firstCardDate = s.firstCardDate;
    if (s.lastCardDate) o.lastCardDate = s.lastCardDate;
  }
  return o;
}
function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { Accept: 'application/json', 'User-Agent': 'WJDR-Calendar/1.0' } }, res => {
      let buf = '';
      res.on('data', c => buf += c);
      res.on('end', () => { try { resolve(JSON.parse(buf)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

(async () => {
  const url = 'https://wjdr.xybin.top/api/calendar/schedules?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to);
  console.log('抓取:', url);
  const data = await fetchJson(url);
  if (!data || !Array.isArray(data.schedules)) throw new Error('接口返回异常');
  const out = data.schedules.map(slim);
  const header = '/* 活动日历离线快照：' + from + ' ~ ' + to + '，线上接口精简。实时数据优先用 wx.request 拉取。 */\nmodule.exports = ';
  fs.writeFileSync(OUT, header + JSON.stringify(out) + ';\n');
  console.log('已更新:', path.relative(ROOT, OUT), '|', out.length, '条 |', (fs.statSync(OUT).size / 1024).toFixed(1) + 'KB');
})().catch(e => { console.error('更新失败:', e.message); process.exit(1); });
