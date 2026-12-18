/* 活动日历核心：日期工具 + 三视图数据打包（移植自网站 calendar-gantt.js） */
var SNAPSHOT = require('./calendar-data.js');
var DAY = 86400000;

function parseDate(value) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!m) return null;
  var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
  return d;
}
function formatDate(d) {
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
}
function addDays(value, amount) {
  var d = parseDate(value); if (!d) return value;
  d.setUTCDate(d.getUTCDate() + Number(amount || 0));
  return formatDate(d);
}
function diffDays(a, b) {
  var da = parseDate(a), db = parseDate(b);
  if (!da || !db) return 0;
  return Math.round((db - da) / DAY);
}
function startOfWeek(value) {
  var d = parseDate(value); if (!d) return value;
  var day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() - day + 1);
  return formatDate(d);
}
function daysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}
function monthRange(month) {
  var m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return null;
  var y = +m[1], mi = +m[2] - 1;
  return {
    from: y + '-' + String(mi + 1).padStart(2, '0') + '-01',
    to: y + '-' + String(mi + 1).padStart(2, '0') + '-' + String(daysInMonth(y, mi)).padStart(2, '0')
  };
}
function localToday() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function rangeOf(view, date, month) {
  if (view === 'month') return monthRange(month);
  var from = startOfWeek(date);
  var to = addDays(from, view === 'week' ? 6 : 55);
  return { from: from, to: to };
}
function cardRange(item) {
  var s = item.startDate || item.date;
  var e = item.endDate || item.date || s;
  return { startDate: s, endDate: e };
}
function intersects(item, from, to) {
  var r = cardRange(item);
  return !!(r.startDate && r.endDate && r.endDate >= from && r.startDate <= to);
}
function clip(item, from, to) {
  if (item.endDate < from || item.startDate > to) return null;
  return Object.assign({}, item, {
    clipStart: item.startDate < from ? from : item.startDate,
    clipEnd: item.endDate > to ? to : item.endDate,
    continuesBefore: item.startDate < from,
    continuesAfter: item.endDate > to
  });
}
/* 把带时间跨度的条目打包成不重叠的行（甘特车道） */
function packLanes(items) {
  var ordered = (items || []).slice().sort(function (a, b) {
    return a.startDate.localeCompare(b.startDate) || (a.sortOrder || 0) - (b.sortOrder || 0) || a.endDate.localeCompare(b.endDate);
  });
  var lanes = [];
  ordered.forEach(function (item) {
    var lane = lanes.find(function (row) {
      return row.every(function (other) { return other.endDate < item.startDate || item.endDate < other.startDate; });
    });
    if (!lane) { lane = []; lanes.push(lane); }
    lane.push(item);
  });
  return lanes;
}
var DAY_W = 130;   /* 每天列宽（rpx），一屏约 5 天 */
var LANE_H = 60;   /* 每条车道高度（rpx） */
var WEEK_CN = ['日', '一', '二', '三', '四', '五', '六'];
/* 把长途日程裁成按天像素定位的 bar（不再压缩到固定宽度） */
function toBar(item, from, totalDays) {
  var c = clip(item, from, addDays(from, totalDays - 1));
  if (!c) return null;
  var startIdx = diffDays(from, c.clipStart);
  var span = diffDays(c.clipStart, c.clipEnd) + 1;
  return {
    name: item.name, color: item.color, description: item.description || '',
    fontBold: !!item.fontBold, highlighted: !!item.highlighted,
    leftRpx: startIdx * DAY_W,
    widthRpx: span * DAY_W - 6,
    clipStart: c.clipStart, clipEnd: c.clipEnd,
    continuesBefore: c.continuesBefore, continuesAfter: c.continuesAfter,
    startDate: item.startDate, endDate: item.endDate,
    scheduleType: item.scheduleType || '', categoryName: (item.category && item.category.name) || ''
  };
}
/* 时间轴视图：按分类分组，每组内打包成车道 */
function timelineGroups(schedules, from, to) {
  var days = diffDays(from, to) + 1;
  var map = {};
  schedules.forEach(function (s) {
    if (!intersects(s, from, to)) return;
    var cat = (s.category && s.category.name) || '常规';
    if (!map[cat]) map[cat] = { name: cat, color: (s.category && s.category.color) || '#f1c995', sortOrder: (s.category && s.category.sortOrder) || 0, lanes: [] };
    var raw = [];
    if (s.scheduleType === 'composite') {
      raw.push(Object.assign({}, s, { name: s.name, color: s.color || '#f4c8ad' }));
      var kids = (s.compositeLayout === 'daily-list' ? (s.cards || []) : (s.items || []));
      kids.forEach(function (k) {
        if (intersects(k, from, to)) raw.push(Object.assign({}, k, { categoryName: cat }));
      });
    } else {
      raw.push(s);
    }
    raw.forEach(function (item) {
      var bar = toBar(Object.assign({}, item, { scheduleType: s.scheduleType }), from, days);
      if (bar) map[cat].rawBars = (map[cat].rawBars || []).concat(bar);
    });
  });
  var groups = [];
  Object.keys(map).forEach(function (k) {
    var g = map[k];
    g.lanes = packLanes((g.rawBars || []).map(function (b) {
      return { startDate: b.clipStart, endDate: b.clipEnd, _bar: b };
    })).map(function (lane) { return lane.map(function (x) { return x._bar; }); });
    delete g.rawBars;
    if (g.lanes.length) groups.push(g);
  });
  groups.sort(function (a, b) { return a.sortOrder - b.sortOrder; });
  /* 顶部日期刻度 */
  var ticks = [];
  var today = localToday();
  for (var i = 0; i < days; i++) {
    var date = addDays(from, i);
    var pd = parseDate(date);
    ticks.push({ id: 'tl-' + date, num: date.slice(8), week: WEEK_CN[pd.getUTCDay()], isToday: date === today, isWeekStart: pd.getUTCDay() === 1 });
  }
  return { days: days, groups: groups, ticks: ticks, dayWidth: DAY_W, laneHeight: LANE_H, totalWidth: days * DAY_W };
}
/* 周视图：7 天，每天按分类列出当天活动（composite 展开子卡） */
function weekDays(schedules, from) {
  var result = [];
  for (var i = 0; i < 7; i++) {
    var day = addDays(from, i);
    var items = [];
    schedules.forEach(function (s) {
      if (s.scheduleType === 'composite' && s.compositeLayout === 'daily-list') {
        (s.cards || []).forEach(function (k) {
          var r = cardRange(k);
          if (r.startDate <= day && day <= r.endDate) items.push(Object.assign({}, k, { catName: (s.category && s.category.name) || '' }));
        });
        var sr = cardRange(s);
        if (sr.startDate <= day && day <= sr.endDate) items.unshift({ name: s.name, color: s.color, description: s.description, fontBold: true, catName: (s.category && s.category.name) || '', isParent: true });
      } else if (intersects(s, day, day)) {
        items.push(Object.assign({}, s, { catName: (s.category && s.category.name) || '' }));
      }
    });
    items.sort(function (a, b) { return (b.isParent ? 1 : 0) - (a.isParent ? 1 : 0) || (a.sortOrder || 0) - (b.sortOrder || 0); });
    result.push({ date: day, label: ['周日','周一','周二','周三','周四','周五','周六'][parseDate(day).getUTCDay()], dayNum: parseDate(day).getUTCDate(), month: parseDate(day).getUTCMonth() + 1, items: items });
  }
  return result;
}
/* 月视图：按日期列出活动，用于日历格 */
function monthMap(schedules, month) {
  var r = monthRange(month); if (!r) return {};
  var map = {};
  for (var day = r.from; day <= r.to; day = addDays(day, 1)) {
    var items = [];
    schedules.forEach(function (s) {
      if (s.scheduleType === 'composite') {
        (s.cards || []).forEach(function (k) {
          var cr = cardRange(k);
          if (cr.startDate <= day && day <= cr.endDate) items.push(Object.assign({}, k, { catName: (s.category && s.category.name) || '' }));
        });
      } else if (intersects(s, day, day)) {
        items.push(Object.assign({}, s, { catName: (s.category && s.category.name) || '' }));
      }
    });
    if (items.length) map[day] = items;
  }
  return map;
}
/* 月视图格子：6 行 7 列 */
function monthGrid(schedules, month) {
  var r = monthRange(month); if (!r) return [];
  var map = monthMap(schedules, month);
  var first = startOfWeek(r.from);
  var cells = [];
  for (var i = 0; i < 42; i++) {
    var day = addDays(first, i);
    var d = parseDate(day);
    cells.push({ date: day, dayNum: d.getUTCDate(), inMonth: d.getUTCMonth() + 1 === +month.slice(5, 7), isToday: day === localToday(), count: (map[day] || []).length });
  }
  return cells;
}
/* 取指定范围日程：优先实时数据，失败回退快照 */
function pick(schedules, from, to) {
  return (schedules || []).filter(function (s) { return intersects(s, from, to); });
}
module.exports = {
  SNAPSHOT: SNAPSHOT, DAY: DAY,
  parseDate: parseDate, formatDate: formatDate, addDays: addDays, diffDays: diffDays,
  startOfWeek: startOfWeek, monthRange: monthRange, localToday: localToday, rangeOf: rangeOf,
  intersects: intersects, clip: clip, packLanes: packLanes, toBar: toBar,
  timelineGroups: timelineGroups, weekDays: weekDays, monthGrid: monthGrid, monthMap: monthMap, pick: pick
};
