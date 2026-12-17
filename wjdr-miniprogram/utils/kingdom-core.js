/* 区服信息查询引擎 · 复刻原站 */
var DB = require('./kingdom-data.js');

var NAMES = { f: '霜龙霸主', s: '雪域兵器联赛', m: '王国移民' };
var GATE = { f: 7, s: 5, m: 2 };
var LABELS = DB.labels;
var time = function (t) { return Date.parse(t + 'T00:00:00Z'); };
var add = function (d, n) { return new Date(time(d) + n * 86400000).toISOString().slice(0, 10); };
var date = function (d) { return String(d).replace(/-/g, '.'); };
var md = function (d) { return String(d).slice(5).replace('-', '/'); };
var elapsed = function (a, b) { return Math.round((time(b) - time(a)) / 86400000); };
var cohort = function (id) { return DB.cohorts.find(function (c) { return c[0] <= id && id <= c[1]; }); };
var active = function (id) { return DB.merge[id] || id; };
var inGroup = function (z, id) { return z.groups.findIndex(function (g) { return g[0] <= id && id <= g[1]; }); };
var pending = function (z, j) { return z.open && j === z.groups.length - 1; };
var prefix = function (k, i) { return '第 ' + (i + 1) + (k === 'm' ? ' 组' : ' 赛区'); };
var span = function (g) { return g[0] + '–' + g[1]; };
var stage = function (id, d) { var c = cohort(id); return c ? c[2].filter(function (x) { return x <= d; }).length : 0; };
var stageName = function (t) { return (DB.hero[t] ? DB.hero[t] + ' 代英雄' : '未到三代') + (DB.sys[t] ? ' · ' + DB.sys[t] : ''); };

function localDay(d) {
  d = d || new Date();
  return [String(d.getFullYear()).padStart(4, '0'), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}
function valid(v) {
  v = String(v || '').normalize ? String(v).normalize('NFKC').trim().replace(/^#\s*/, '').replace(/\s*区$/, '') : String(v || '').trim();
  return /^\d+$/.test(v) && +v > 0 && +v <= DB.max ? +v : 0;
}
function firstMatch(k, id, ref) {
  var arr = DB.events[k];
  return arr.findIndex(function (z) { return z.end >= ref && inGroup(z, id) >= 0; });
}
function bestTerm(k, id, ref) {
  var i = firstMatch(k, id, ref);
  if (i !== -1) return i;
  var a = DB.events[k], j = a.findIndex(function (z) { return z.end >= ref; });
  return j >= 0 ? j : a.length - 1;
}
function currentSystem(id, ref) {
  return DB.sys[stage(id, ref)] || (earlyProgress(id).fire <= ref ? '火晶三' : '');
}
function earlyProgress(id) {
  var exact = DB.opening[id];
  if (exact) return exact;
  var c = cohort(id);
  var hero = c[2][0], zone = addDay(hero, 1 - DB.heroDay), fire = addDay(zone, DB.fireDay - 1);
  return { zone: zone, hero: hero, fire: fire, through: addDay(fire, 13) };
}
function addDay(d, n) { return new Date(Date.parse(d + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10); }
function elapsed(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000); }
function date(d) { return String(d).replace(/-/g, '.'); }
function md(d) { return String(d).slice(5).replace('-', '/'); }
function span(g) { return g[0] + '–' + g[1]; }
function prefix(k, i) { return '第 ' + (i + 1) + (k === 'm' ? ' 组' : ' 赛区'); }
function pending(z, j) { return z.open && j === z.groups.length - 1; }
function inGroup(z, id) { return z.groups.findIndex(function (g) { return g[0] <= id && id <= g[1]; }); }
function active(id) { return DB.merge[id] || id; }

// 核心查询：返回结构化结果
function lookup(rawId, ref) {
  ref = ref || localDay();
  var originalId = valid(rawId);
  if (!originalId) return { error: '请输入 1–' + DB.max + ' 的整数区号' };
  var king = active(originalId);
  var c = cohort(king), t = stage(king, ref), sys = currentSystem(king, ref);
  var notices = [];
  if (ref > DB.until) notices.push('已超出预测范围，进度仅显示到 2027 年底。');
  if (ref < DB.asof) notices.push('查看日期早于资料日期，较早活动记录可能不完整。');
  if (originalId !== king) notices.push('#' + originalId + ' 已合入 #' + king + '，按承接服显示。');
  if (c && c[0] === 4586) notices.push('4586–4588 区进度为暂估，末组范围待补全。');

  // 进度路线
  var o = earlyProgress(king);
  var ms = c ? c[2].map(function (d, i) { return { d: i === 0 ? o.hero : d, name: DB.labels[i + 1] }; }) : [];
  ms.unshift({ d: o.fire, name: '火晶三', through: o.through });
  var nextIdx = ms.filter(function (m) { return m.d <= ref; }).length;
  var road = ms.filter(function (m) { return m.d >= ref; }).slice(0, 4).map(function (m) {
    var delta = elapsed(ref, m.d);
    var tag = m.through ? '区间估算' : delta > 0 ? delta + ' 天后' : !delta ? '当日开放' : ms[nextIdx - 1] === m ? '当前阶段' : '已开放';
    return { when: m.through ? date(m.d) + ' 至 ' + date(m.through) : date(m.d), name: m.name, tag: tag };
  });

  // 活动概览
  var agenda = [];
  ['w', 'f', 's', 'm'].forEach(function (k) {
    if (k === 'w') {
      var first = firstWar(king);
      var z = DB.war.find(function (e) { return e.end >= ref && (!first || e.start >= first.start); });
      if (z) agenda.push({ k: k, name: '最强王国（国战）', sub: date(z.start) + ' 备战', status: warState(z, first, king, ref), detail: date(z.fight) + ' 18:00' });
    } else {
      var idx = firstMatch(k, king, ref), arr = DB.events[k];
      var zi = idx >= 0 ? idx : (function () { var j = arr.findIndex(function (e) { return e.end >= ref; }); return j >= 0 ? j : arr.length - 1; })();
      var z2 = arr[zi];
      var j = inGroup(z2, king), eligible = idx >= 0;
      var flag = eligible && z2.start <= ref && z2.end >= ref;
      var title = ({ f: '霜龙霸主', s: '雪域兵器联赛', m: '王国移民' })[k] + (k === 's' ? ' S' + z2.number : '');
      agenda.push({
        k: k, name: title,
        sub: (flag ? '预计进行中 · ' : '') + date(z2.start) + ' ' + (k === 'm' ? '开放' : '预告'),
        status: !eligible ? '暂无后续安排' : j >= 0 ? prefix(k, j) : '未达门槛',
        detail: !eligible ? '年内未达门槛' : j >= 0 ? (pending(z2, j) ? '末组范围未定' : span(z2.groups[j]) + ' 区') : '需' + DB.labels[({ f: 7, s: 5, m: 2 })[k]]
      });
    }
  });

  return {
    id: originalId, king: king, cohort: c ? c[0] + '–' + c[1] + ' 区' : '',
    hero: DB.hero[t] ? DB.hero[t] + ' 代英雄' : '未到三代', sys: sys || '',
    notices: notices, road: road, agenda: agenda,
    ref: ref, stage: t
  };
}

function firstWar(id) {
  var o = DB.opening[id];
  return o ? DB.war.find(function (z) { return z.start >= addDay(o.server, DB.warDayEstimate - 1); }) : null;
}
function warState(z, first, id, ref) {
  if (first && z.start < DB.opening[id].server) return '尚未开服';
  if (first && z.start < first.start) return '预计未开放';
  if (z.end < ref) return '已过';
  if (z.match <= ref) {
    if (ref < z.start) return ref === z.match ? '匹配日' : '公布对手';
    if (ref < z.fight) return '备战中';
    if (ref === z.fight) return '开战日';
    return '复活阶段';
  }
  return z === first ? '首期预估' : '全服开战';
}

// 分组详情：某活动某期次的分组表
function groups(k, idx, probeId) {
  var z = DB.events[k][idx];
  var who = active(probeId);
  var j = inGroup(z, who);
  var rows = z.groups.map(function (g, n) {
    return {
      name: prefix(k, n), range: span(g) + (pending(z, n) ? ' *' : ''),
      stage: stageName(g[2]), count: g[3] + (pending(z, n) ? ' *' : ''),
      selected: n === j
    };
  });
  var answer;
  if (j < 0) {
    var first = DB.events[k].find(function (e) { return e.start > z.start && inGroup(e, who) >= 0; });
    answer = '#' + (who !== probeId ? probeId + ' 已合入 ' : '') + who + ' 本期未入组，' + md(z.cut) + ' 未达' + DB.labels[({ f: 7, s: 5, m: 2 })[k]] + '。';
    if (first) answer += ' 可查看 ' + date(first.start) + ' 期。';
    else answer += ' 截至 2027 年底暂无可参加期次。';
  } else {
    answer = '#' + (who !== probeId ? probeId + ' 已合入 ' : '') + who + ' 预计在 ' + prefix(k, j) + ' · ' + (pending(z, j) ? '末组未定，暂列 ' + span(z.groups[j]) + ' 区' : span(z.groups[j]) + ' 区');
  }
  return { kind: k, name: ({ f: '霜龙霸主', s: '雪域兵器联赛', m: '王国移民' })[k] + (k === 's' ? ' S' + z.number : ''), start: z.start, end: z.end, rows: rows, answer: answer };
}

function eventTerms(k, id, ref) {
  var arr = DB.events[k];
  var best = bestTerm(k, id, ref);
  return arr.map(function (e, i) { return { i: i, label: (k === 's' ? 'S' + e.number + ' · ' : '') + date(e.start) + (k === 'm' ? ' 开启' : ' 预告') }; });
}

module.exports = {
  DB: DB, lookup: lookup, groups: groups, eventTerms: eventTerms, valid: valid,
  localDay: localDay, date: date, active: active, stageName: stageName,
  firstMatch: firstMatch, bestTerm: bestTerm, inGroup: inGroup
};
