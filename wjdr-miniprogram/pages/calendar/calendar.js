var C = require('../../utils/calendar-core.js');
var API = 'https://wjdr.xybin.top/api/calendar/schedules';

Page({
  data: {
    view: 'timeline',           // timeline | week | month
    date: '', month: '', rangeFrom: '', rangeTo: '', rangeLabel: '',
    today: '', loading: true, source: '',
    views: [
      { k: 'timeline', n: '时间轴' }, { k: 'week', n: '周视图' }, { k: 'month', n: '月视图' }
    ],
    schedules: [],
    timeline: { days: 0, groups: [] }, laneH: 60, scrollIntoView: '',
    week: [], grid: [],
    detail: null, detailVisible: false
  },

  onLoad: function () {
    var today = C.localToday();
    this.setData({ today: today, date: C.startOfWeek(today), month: today.slice(0, 7) });
    this.reload();
  },

  /* 实时数据优先，失败回退内置快照 */
  reload: function () {
    var self = this;
    var range = C.rangeOf(this.data.view, this.data.date, this.data.month);
    // 先清空滚动定位，数据回来后再设为今天，确保每次 reload 都能重新滚到当天
    this.setData({ loading: true, rangeFrom: range.from, rangeTo: range.to, scrollIntoView: '' });
    wx.request({
      url: API + '?from=' + range.from + '&to=' + range.to,
      method: 'GET',
      header: { Accept: 'application/json' },
      timeout: 8000,
      success: function (res) {
        if (res.statusCode === 200 && res.data && Array.isArray(res.data.schedules)) {
          self.apply(range, res.data.schedules, '实时');
        } else {
          self.fallback(range);
        }
      },
      fail: function () { self.fallback(range); }
    });
  },

  fallback: function (range) {
    var list = C.pick(C.SNAPSHOT, range.from, range.to);
    this.apply(range, list, '快照');
  },

  apply: function (range, schedules, source) {
    var view = this.data.view;
    var label = view === 'month'
      ? this.data.month.replace('-', '年') + '月'
      : range.from + ' 至 ' + range.to;
    var patch = { schedules: schedules, source: source, loading: false, rangeLabel: label };
    if (view === 'timeline') {
      patch.timeline = C.timelineGroups(schedules, range.from, range.to);
      // 滚动定位到当天：当天在当前段内就滚到它，否则滚到段首（当天列在最前）
      var target = this.data.today;
      if (target < range.from || target > range.to) target = range.from;
      patch.scrollIntoView = 'tl-' + target;
    }
    else if (view === 'week') patch.week = C.weekDays(schedules, range.from);
    else {
      var mm = C.monthMap(schedules, this.data.month);
      var grid = [];
      Object.keys(mm).forEach(function (day) { grid.push({ date: day, dayNum: +day.slice(8), items: mm[day] }); });
      patch.grid = grid;
    }
    this.setData(patch);
  },

  setView: function (e) {
    var v = e.currentTarget.dataset.k;
    if (v === this.data.view) return;
    this.setData({ view: v }, this.reload);
  },

  shift: function (e) {
    var dir = Number(e.currentTarget.dataset.dir);
    if (this.data.view === 'month') {
      var m = /^(\d{4})-(\d{2})$/.exec(this.data.month);
      var y = +m[1], mi = +m[2] - 1 + dir;
      if (mi < 0) { y--; mi = 11; } else if (mi > 11) { y++; mi = 0; }
      this.setData({ month: y + '-' + String(mi + 1).padStart(2, '0') }, this.reload);
    } else {
      var step = (this.data.view === 'week' ? 7 : 56) * dir;
      this.setData({ date: C.addDays(this.data.date, step) }, this.reload);
    }
  },

  goToday: function () {
    var today = C.localToday();
    this.setData({ date: C.startOfWeek(today), month: today.slice(0, 7) }, this.reload);
  },

  onMonthChange: function (e) { this.setData({ month: e.detail.value }, this.reload); },
  onWeekChange: function (e) {
    var m = /^(\d{4})-W(\d{2})$/.exec(e.detail.value);
    if (!m) return;
    var jan4 = m[1] + '-01-04';
    var monday = C.addDays(C.startOfWeek(jan4), (+m[2] - 1) * 7);
    this.setData({ date: monday }, this.reload);
  },

  openDetail: function (e) {
    var d = e.currentTarget.dataset;
    var item = null;
    if (d.bar) item = d.bar;
    else if (d.day != null && d.idx != null) {
      var arr = this.data.week[d.day].items;
      item = arr[d.idx];
    } else if (d.date && d.idx != null) {
      var gi = -1;
      for (var i = 0; i < this.data.grid.length; i++) { if (this.data.grid[i].date === d.date) { gi = i; break; } }
      if (gi >= 0) item = this.data.grid[gi].items[d.idx];
    }
    if (!item) return;
    this.setData({ detail: item, detailVisible: true });
  },
  closeDetail: function () { this.setData({ detailVisible: false }); },
  noop: function () {},

  copyDetail: function () {
    var d = this.data.detail; if (!d) return;
    var text = d.name + '\n' + (d.startDate || '') + (d.endDate && d.endDate !== d.startDate ? ' 至 ' + d.endDate : '') + (d.description ? '\n' + d.description : '');
    wx.setClipboardData({ data: text });
  }
});
